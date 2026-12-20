//! 支出记录器 MVP 参考实现。

use std::collections::HashMap;
use std::fmt;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum Category {
    Food,
    Transport,
    Other,
}

/// 报告和汇总使用的固定分类顺序。
pub const CATEGORIES: [Category; 3] = [Category::Food, Category::Transport, Category::Other];

impl Category {
    /// 返回分类的文本标签。
    pub fn label(self) -> &'static str {
        match self {
            Category::Food => "food",
            Category::Transport => "transport",
            Category::Other => "other",
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Expense {
    pub category: Category,
    pub description: String,
    pub amount: u32,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum ExpenseError {
    MissingField,
    TooManyFields,
    EmptyDescription,
    InvalidAmount(String),
    UnknownCategory(String),
}

impl fmt::Display for ExpenseError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            ExpenseError::MissingField => write!(f, "字段不足，需要 分类,描述,金额"),
            ExpenseError::TooManyFields => write!(f, "字段过多，只需要 分类,描述,金额"),
            ExpenseError::EmptyDescription => write!(f, "描述不能为空"),
            ExpenseError::InvalidAmount(value) => write!(f, "金额无效: {value}"),
            ExpenseError::UnknownCategory(value) => write!(f, "未知分类: {value}"),
        }
    }
}

impl std::error::Error for ExpenseError {}

#[derive(Debug, Default, Clone, PartialEq, Eq)]
pub struct ExpenseStore {
    expenses: Vec<Expense>,
}

impl ExpenseStore {
    /// 创建一个空存储。
    pub fn new() -> Self {
        Self::default()
    }

    /// 解析多行输入并创建存储。
    pub fn from_input(input: &str) -> Result<Self, ExpenseError> {
        Ok(Self {
            expenses: parse_expenses(input)?,
        })
    }

    /// 把一条支出记录移动到存储中。
    pub fn add(&mut self, expense: Expense) {
        self.expenses.push(expense);
    }

    /// 返回记录数量。
    pub fn len(&self) -> usize {
        self.expenses.len()
    }

    /// 判断存储是否为空。
    pub fn is_empty(&self) -> bool {
        self.expenses.is_empty()
    }

    /// 返回所有记录的金额之和。
    pub fn total(&self) -> u32 {
        self.expenses.iter().map(|expense| expense.amount).sum()
    }

    /// 按分类汇总金额。
    pub fn totals_by_category(&self) -> HashMap<Category, u32> {
        self.expenses
            .iter()
            .fold(HashMap::new(), |mut totals, expense| {
                *totals.entry(expense.category).or_insert(0) += expense.amount;
                totals
            })
    }

    /// 按输入顺序返回指定分类的记录引用。
    pub fn filter_by_category(&self, category: Category) -> Vec<&Expense> {
        self.expenses
            .iter()
            .filter(|expense| expense.category == category)
            .collect()
    }
}

pub trait Summary {
    /// 返回汇总报告文本。
    fn summary(&self) -> String;
}

impl Summary for ExpenseStore {
    fn summary(&self) -> String {
        let totals = self.totals_by_category();
        let mut lines = Vec::with_capacity(CATEGORIES.len() + 1);
        lines.push(format!("总支出: {}", self.total()));
        for category in CATEGORIES {
            let amount = totals.get(&category).copied().unwrap_or(0);
            lines.push(format!("{}: {}", category.label(), amount));
        }
        lines.join("\n")
    }
}

/// 用泛型约束接受任意 Summary 实现。
pub fn render_summary<T: Summary>(value: &T) -> String {
    value.summary()
}

/// 解析分类字段。
pub fn parse_category(input: &str) -> Result<Category, ExpenseError> {
    let input = input.trim();
    match input.to_ascii_lowercase().as_str() {
        "food" => Ok(Category::Food),
        "transport" => Ok(Category::Transport),
        "other" => Ok(Category::Other),
        _ => Err(ExpenseError::UnknownCategory(input.to_owned())),
    }
}

/// 解析金额字段。
pub fn parse_amount(input: &str) -> Result<u32, ExpenseError> {
    let input = input.trim();
    let amount = input
        .parse::<u32>()
        .map_err(|_| ExpenseError::InvalidAmount(input.to_owned()))?;
    if amount == 0 {
        return Err(ExpenseError::InvalidAmount(input.to_owned()));
    }
    Ok(amount)
}

/// 解析单行支出记录。
pub fn parse_expense(line: &str) -> Result<Expense, ExpenseError> {
    let mut fields = line.split(',');
    let category = fields.next().ok_or(ExpenseError::MissingField)?;
    let description = fields.next().ok_or(ExpenseError::MissingField)?;
    let amount = fields.next().ok_or(ExpenseError::MissingField)?;
    if fields.next().is_some() {
        return Err(ExpenseError::TooManyFields);
    }

    let category = parse_category(category)?;
    let description = description.trim();
    if description.is_empty() {
        return Err(ExpenseError::EmptyDescription);
    }
    let amount = parse_amount(amount)?;

    Ok(Expense {
        category,
        description: description.to_owned(),
        amount,
    })
}

/// 解析多行输入，跳过空行。
pub fn parse_expenses(input: &str) -> Result<Vec<Expense>, ExpenseError> {
    let mut expenses = Vec::new();
    for line in input.lines() {
        let line = line.trim();
        if line.is_empty() {
            continue;
        }
        expenses.push(parse_expense(line)?);
    }
    Ok(expenses)
}
