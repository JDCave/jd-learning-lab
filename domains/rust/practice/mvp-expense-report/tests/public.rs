use mvp_expense_report::{
    parse_category, parse_expense, parse_expenses, render_summary, Category, Expense, ExpenseError,
    ExpenseStore, Summary,
};

#[test]
fn parses_valid_lines_and_skips_blank_lines() {
    let expenses = parse_expenses(" food, 午餐, 35\n\n transport, 地铁, 20 \n")
        .expect("valid input should parse");
    assert_eq!(expenses.len(), 2);
    assert_eq!(expenses[0].category, Category::Food);
    assert_eq!(expenses[1].description, "地铁");

    assert_eq!(
        parse_expense("food,午餐,35"),
        Ok(Expense {
            category: Category::Food,
            description: "午餐".to_owned(),
            amount: 35,
        })
    );
    assert_eq!(parse_category("transport"), Ok(Category::Transport));
}

#[test]
fn rejects_invalid_input_in_documented_order() {
    assert_eq!(parse_expense("food,午餐"), Err(ExpenseError::MissingField));
    assert_eq!(
        parse_expense("food,午餐,35,extra"),
        Err(ExpenseError::TooManyFields)
    );
    assert_eq!(
        parse_expense("food,,35"),
        Err(ExpenseError::EmptyDescription)
    );
    assert_eq!(
        parse_expense("food,午餐,0"),
        Err(ExpenseError::InvalidAmount("0".to_owned()))
    );
}

#[test]
fn aggregates_records_and_renders_a_summary() {
    let store = ExpenseStore::from_input(
        "food,午餐,35\ntransport,地铁,20\nother,停车,15\n",
    )
    .expect("valid input should build a store");

    assert_eq!(store.len(), 3);
    assert_eq!(store.total(), 70);
    assert_eq!(store.filter_by_category(Category::Food).len(), 1);
    assert_eq!(
        store.totals_by_category().get(&Category::Other),
        Some(&15)
    );
    assert_eq!(
        store.summary(),
        "总支出: 70\nfood: 35\ntransport: 20\nother: 15"
    );
    assert_eq!(render_summary(&store), store.summary());
    assert_eq!(ExpenseError::EmptyDescription.to_string(), "描述不能为空");
}
