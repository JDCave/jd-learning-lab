use ownership_01::{copy_for_archive, emphasize, take_ownership, word_count};

#[test]
fn taking_ownership_returns_the_new_owner() {
    let text = String::from("ledger");
    let result = take_ownership(text);
    assert_eq!(result, "owned:ledger");
}

#[test]
fn borrowing_leaves_the_original_available() {
    let text = String::from("rust lab");
    assert_eq!(word_count(&text), 2);
    assert_eq!(text, "rust lab");

    let copy = copy_for_archive(&text);
    assert_eq!(copy, "rust lab (copy)");
    assert_eq!(text, "rust lab");
}

#[test]
fn word_count_handles_empty_and_repeated_whitespace() {
    assert_eq!(word_count(""), 0);
    assert_eq!(word_count("   "), 0);
    assert_eq!(word_count("  one   two\tthree  "), 3);
}

#[test]
fn mutable_borrow_updates_the_original_string() {
    let mut text = String::from("ready");
    emphasize(&mut text);
    assert_eq!(text, "ready!");
    emphasize(&mut text);
    assert_eq!(text, "ready!!");
}

#[test]
fn archived_copy_is_independent_of_the_input() {
    let text = String::from("report");
    let copy = copy_for_archive(&text);
    assert_eq!(copy, "report (copy)");

    let taken = take_ownership(copy);
    assert_eq!(taken, "owned:report (copy)");
    assert_eq!(text, "report");
}
