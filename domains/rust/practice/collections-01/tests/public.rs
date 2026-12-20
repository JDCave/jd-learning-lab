use collections_01::{top_words, word_frequencies};

#[test]
fn counts_normalized_words() {
    let counts = word_frequencies("Rust, rust! 2024.");
    assert_eq!(counts.get("rust"), Some(&2));
    assert_eq!(counts.get("2024"), Some(&1));
    assert_eq!(counts.len(), 2);
}

#[test]
fn sorts_by_count_then_word_and_respects_limit() {
    assert_eq!(
        top_words("b b a c c c", 2),
        vec![("c".to_owned(), 3), ("b".to_owned(), 2)]
    );
    assert_eq!(
        top_words("b a b a", 2),
        vec![("a".to_owned(), 2), ("b".to_owned(), 2)]
    );
    assert!(top_words("a b c", 0).is_empty());
}
