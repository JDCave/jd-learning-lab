use data_modeling_01::{
    apply_change, find_open_index, next_priority, open_titles, parse_priority, Priority, Ticket,
    TicketChange,
};

#[test]
fn new_ticket_is_open_and_resolves() {
    let mut ticket = Ticket::new("修复登录", Priority::High);
    assert!(!ticket.resolved);
    assert_eq!(ticket.title, "修复登录");
    assert_eq!(ticket.priority, Priority::High);
    assert_eq!(ticket.label(), "open-high");
    assert!(ticket.is_urgent());

    ticket.resolve();
    assert!(ticket.resolved);
    assert_eq!(ticket.label(), "resolved");
    assert!(!ticket.is_urgent());
}

#[test]
fn label_covers_each_open_priority() {
    assert_eq!(Ticket::new("a", Priority::Low).label(), "open-low");
    assert_eq!(Ticket::new("b", Priority::Normal).label(), "open-normal");
    assert_eq!(Ticket::new("c", Priority::High).label(), "open-high");
    assert!(!Ticket::new("d", Priority::Low).is_urgent());
    assert!(!Ticket::new("e", Priority::Normal).is_urgent());
}

#[test]
fn priority_parsing_is_trimmed_and_case_insensitive() {
    assert_eq!(parse_priority(" low "), Some(Priority::Low));
    assert_eq!(parse_priority("NORMAL"), Some(Priority::Normal));
    assert_eq!(parse_priority("High"), Some(Priority::High));
    assert_eq!(parse_priority("urgent"), None);
    assert_eq!(parse_priority(""), None);
}

#[test]
fn next_priority_returns_none_after_high() {
    assert_eq!(next_priority(Priority::Low), Some(Priority::Normal));
    assert_eq!(next_priority(Priority::Normal), Some(Priority::High));
    assert_eq!(next_priority(Priority::High), None);
}

#[test]
fn apply_change_moves_data_and_updates_the_ticket() {
    let mut ticket = Ticket::new("旧标题", Priority::Low);

    apply_change(&mut ticket, TicketChange::Rename("新标题".to_owned()));
    assert_eq!(ticket.title, "新标题");

    apply_change(&mut ticket, TicketChange::SetPriority(Priority::High));
    assert_eq!(ticket.priority, Priority::High);

    apply_change(&mut ticket, TicketChange::Resolve);
    assert!(ticket.resolved);
}

#[test]
fn open_titles_preserve_order_and_skip_resolved_tickets() {
    let mut first = Ticket::new("a", Priority::Low);
    let second = Ticket::new("b", Priority::Normal);
    let third = Ticket::new("c", Priority::High);
    first.resolve();

    let tickets = vec![first, second, third];
    assert_eq!(open_titles(&tickets), vec!["b", "c"]);
    assert_eq!(find_open_index(&tickets, "c"), Some(2));
    assert_eq!(find_open_index(&tickets, "b"), Some(1));
    assert_eq!(find_open_index(&tickets, "a"), None);
    assert_eq!(find_open_index(&tickets, "missing"), None);
}
