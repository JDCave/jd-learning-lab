//! 支出记录器 MVP。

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
        todo!("返回 food / transport / other")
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
        todo!("按 README 的错误文本实现 Display")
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
        todo!("创建空存储")
    }

    /// 解析多行输入并创建存储。
    pub fn from_input(input: &str) -> Result<Self, ExpenseError> {
        todo!("解析输入并创建存储")
    }

    /// 把一条支出记录移动到存储中。
    pub fn add(&mut self, expense: Expense) {
        todo!("把 expense 加入存储")
    }

    /// 返回记录数量。
    pub fn len(&self) -> usize {
        todo!("返回记录数量")
    }

    /// 判断存储是否为空。
    pub fn is_empty(&self) -> bool {
        todo!("判断存储是否为空")
    }

    /// 返回所有记录的金额之和。
    pub fn total(&self) -> u32 {
        todo!("计算总金额")
    }

    /// 按分类汇总金额。
    pub fn totals_by_category(&self) -> HashMap<Category, u32> {
        todo!("计算各分类金额")
    }

    /// 按输入顺序返回指定分类的记录引用。
    pub fn filter_by_category(&self, category: Category) -> Vec<&Expense> {
        todo!("筛选指定分类的记录引用")
    }
}

pub trait Summary {
    /// 返回汇总报告文本。
    fn summary(&self) -> String;
}

impl Summary for ExpenseStore {
    fn summary(&self) -> String {
        todo!("生成固定格式的汇总报告")
    }
}

/// 用泛型约束接受任意 Summary 实现。
pub fn render_summary<T: Summary>(value: &T) -> String {
    todo!("返回 value.summary()")
}

/// 解析分类字段。
pub fn parse_category(input: &str) -> Result<Category, ExpenseError> {
    todo!("解析分类字符串")
}

/// 解析金额字段。
pub fn parse_amount(input: &str) -> Result<u32, ExpenseError> {
    todo!("解析金额字符串")
}

/// 解析单行支出记录。
pub fn parse_expense(line: &str) -> Result<Expense, ExpenseError> {
    todo!("解析单行并执行校验")
}

/// 解析多行输入，跳过空行。
pub fn parse_expenses(input: &str) -> Result<Vec<Expense>, ExpenseError> {
    todo!("解析多行输入")
}
