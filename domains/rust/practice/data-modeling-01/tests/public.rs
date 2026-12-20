use data_modeling_01::{
    apply_change, find_open_index, open_titles, parse_priority, Priority, Ticket, TicketChange,
};

#[test]
fn ticket_lifecycle_and_labels() {
    let mut ticket = Ticket::new("修复登录", Priority::High);
    assert_eq!(ticket.label(), "open-high");
    assert!(ticket.is_urgent());

    ticket.resolve();
    assert_eq!(ticket.label(), "resolved");
    assert!(!ticket.is_urgent());
    assert_eq!(parse_priority(" LOW "), Some(Priority::Low));
}

#[test]
fn ticket_changes_update_the_model() {
    let mut ticket = Ticket::new("旧标题", Priority::Low);
    apply_change(&mut ticket, TicketChange::Rename("新标题".to_owned()));
    apply_change(&mut ticket, TicketChange::SetPriority(Priority::Normal));
    assert_eq!(ticket.title, "新标题");
    assert_eq!(ticket.priority, Priority::Normal);
    assert_eq!(ticket.label(), "open-normal");
}

#[test]
fn open_ticket_queries_use_references_and_options() {
    let first = Ticket::new("a", Priority::Low);
    let second = Ticket::new("b", Priority::Normal);
    let tickets = vec![first, second];

    assert_eq!(open_titles(&tickets), vec!["a", "b"]);
    assert_eq!(find_open_index(&tickets, "b"), Some(1));
    assert_eq!(find_open_index(&tickets, "missing"), None);
}
