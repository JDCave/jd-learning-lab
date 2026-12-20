use mvp_expense_report::{
    parse_amount, parse_category, parse_expense, parse_expenses, render_summary, Category, Expense,
    ExpenseError, ExpenseStore, Summary, CATEGORIES,
};

#[test]
fn category_labels_and_parsing_are_stable() {
    assert_eq!(Category::Food.label(), "food");
    assert_eq!(Category::Transport.label(), "transport");
    assert_eq!(Category::Other.label(), "other");
    assert_eq!(parse_category(" Food "), Ok(Category::Food));
    assert_eq!(parse_category("TRANSPORT"), Ok(Category::Transport));
    assert_eq!(parse_category("other"), Ok(Category::Other));
    assert_eq!(
        parse_category(" drinks "),
        Err(ExpenseError::UnknownCategory("drinks".to_owned()))
    );
    assert_eq!(
        parse_category(""),
        Err(ExpenseError::UnknownCategory(String::new()))
    );
    assert_eq!(CATEGORIES, [Category::Food, Category::Transport, Category::Other]);
}

#[test]
fn amount_parsing_requires_a_positive_u32() {
    assert_eq!(parse_amount(" 35 "), Ok(35));
    assert_eq!(parse_amount("0"), Err(ExpenseError::InvalidAmount("0".to_owned())));
    assert_eq!(
        parse_amount(" 12x "),
        Err(ExpenseError::InvalidAmount("12x".to_owned()))
    );
    assert_eq!(
        parse_amount(""),
        Err(ExpenseError::InvalidAmount(String::new()))
    );
}

#[test]
fn parse_expense_trims_fields_and_checks_validation_order() {
    assert_eq!(
        parse_expense(" food , 午餐 , 35 "),
        Ok(Expense {
            category: Category::Food,
            description: "午餐".to_owned(),
            amount: 35,
        })
    );
    assert_eq!(
        parse_expense("food,午餐"),
        Err(ExpenseError::MissingField)
    );
    assert_eq!(
        parse_expense("food,午餐,35,extra"),
        Err(ExpenseError::TooManyFields)
    );
    assert_eq!(
        parse_expense("food,,35"),
        Err(ExpenseError::EmptyDescription)
    );
    assert_eq!(
        parse_expense(" food , 午餐 , 0 "),
        Err(ExpenseError::InvalidAmount("0".to_owned()))
    );
    assert_eq!(
        parse_expense(" drinks,咖啡,12"),
        Err(ExpenseError::UnknownCategory("drinks".to_owned()))
    );
    assert_eq!(
        parse_expense(", ,0"),
        Err(ExpenseError::UnknownCategory(String::new()))
    );
    assert_eq!(
        parse_expense("food, ,0"),
        Err(ExpenseError::EmptyDescription)
    );
}

#[test]
fn parse_expenses_skips_blank_lines_and_propagates_the_first_error() {
    let expenses = parse_expenses(" food, 午餐, 35\n\n transport, 地铁, 20 \n")
        .expect("valid input should parse");
    assert_eq!(expenses.len(), 2);
    assert_eq!(expenses[0].description, "午餐");
    assert_eq!(expenses[1].category, Category::Transport);
    assert!(parse_expenses("\n   \n").expect("blank input is valid").is_empty());
    assert_eq!(
        parse_expenses("food,午餐,35\nbad\n"),
        Err(ExpenseError::MissingField)
    );
    assert_eq!(
        parse_expenses("food,午餐,35\nfood,晚餐,0"),
        Err(ExpenseError::InvalidAmount("0".to_owned()))
    );
}

#[test]
fn store_aggregates_records_and_filters_without_cloning() {
    let mut store = ExpenseStore::from_input(
        "food,午餐,35\ntransport,地铁,20\nfood,咖啡,15\nother,停车,10\n",
    )
    .expect("valid input should build a store");

    assert_eq!(store.len(), 4);
    assert!(!store.is_empty());
    assert_eq!(store.total(), 80);

    let totals = store.totals_by_category();
    assert_eq!(totals.get(&Category::Food), Some(&50));
    assert_eq!(totals.get(&Category::Transport), Some(&20));
    assert_eq!(totals.get(&Category::Other), Some(&10));

    let food = store.filter_by_category(Category::Food);
    assert_eq!(food.len(), 2);
    assert_eq!(food[0].description, "午餐");
    assert_eq!(food[1].description, "咖啡");

    let transport = store.filter_by_category(Category::Transport);
    assert_eq!(transport.len(), 1);
    assert_eq!(transport[0].description, "地铁");

    let empty = ExpenseStore::new();
    assert!(empty.is_empty());
    assert_eq!(empty.total(), 0);
    assert!(empty.totals_by_category().is_empty());

    store.add(Expense {
        category: Category::Other,
        description: "书籍".to_owned(),
        amount: 5,
    });
    assert_eq!(store.len(), 5);
    assert_eq!(store.total(), 85);
}

#[test]
fn from_input_propagates_parse_errors() {
    assert_eq!(
        ExpenseStore::from_input("food,午餐,35\nfood,晚餐,abc"),
        Err(ExpenseError::InvalidAmount("abc".to_owned()))
    );
}

#[test]
fn summary_uses_fixed_category_order_and_zero_for_missing_categories() {
    let store = ExpenseStore::from_input(
        "food,午餐,35\ntransport,地铁,20\nother,停车,15\n",
    )
    .expect("valid input should build a store");
    assert_eq!(
        store.summary(),
        "总支出: 70\nfood: 35\ntransport: 20\nother: 15"
    );

    let food_only = ExpenseStore::from_input("food,午餐,35").expect("valid input");
    assert_eq!(
        food_only.summary(),
        "总支出: 35\nfood: 35\ntransport: 0\nother: 0"
    );
}

#[test]
fn render_summary_accepts_any_summary_implementation() {
    struct FixedSummary;

    impl Summary for FixedSummary {
        fn summary(&self) -> String {
            "fixed".to_owned()
        }
    }

    assert_eq!(render_summary(&FixedSummary), "fixed");

    let store = ExpenseStore::from_input("food,午餐,35").expect("valid input");
    assert_eq!(render_summary(&store), store.summary());
}

#[test]
fn display_and_error_trait_are_implemented() {
    fn render_error<E: std::error::Error>(error: &E) -> String {
        error.to_string()
    }

    assert_eq!(
        ExpenseError::MissingField.to_string(),
        "字段不足，需要 分类,描述,金额"
    );
    assert_eq!(
        ExpenseError::TooManyFields.to_string(),
        "字段过多，只需要 分类,描述,金额"
    );
    assert_eq!(ExpenseError::EmptyDescription.to_string(), "描述不能为空");
    assert_eq!(
        ExpenseError::InvalidAmount("0".to_owned()).to_string(),
        "金额无效: 0"
    );
    assert_eq!(
        ExpenseError::UnknownCategory("drinks".to_owned()).to_string(),
        "未知分类: drinks"
    );
    assert_eq!(
        render_error(&ExpenseError::EmptyDescription),
        "描述不能为空"
    );
}
