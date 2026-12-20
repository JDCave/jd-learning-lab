use ownership_01::{copy_for_archive, emphasize, take_ownership, word_count};

#[test]
fn take_ownership_returns_a_prefixed_string() {
    assert_eq!(
        take_ownership(String::from("ledger")),
        "owned:ledger"
    );
}

#[test]
fn borrowing_leaves_the_original_available() {
    let text = String::from("rust");
    assert_eq!(word_count(&text), 1);
    assert_eq!(copy_for_archive(&text), "rust (copy)");
    assert_eq!(text, "rust");
}

#[test]
fn mutable_borrowing_changes_the_original() {
    let mut text = String::from("ready");
    emphasize(&mut text);
    assert_eq!(text, "ready!");
    emphasize(&mut text);
    assert_eq!(text, "ready!!");
}
