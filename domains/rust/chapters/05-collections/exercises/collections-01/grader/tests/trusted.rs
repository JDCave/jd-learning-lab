use collections_01::{top_words, word_frequencies};

#[test]
fn frequencies_ignore_case_and_surrounding_punctuation() {
    let counts = word_frequencies("Rust, rust! 2024.");
    assert_eq!(counts.get("rust"), Some(&2));
    assert_eq!(counts.get("2024"), Some(&1));
    assert_eq!(counts.len(), 2);
}

#[test]
fn frequencies_keep_internal_punctuation_and_ignore_empty_tokens() {
    let counts = word_frequencies("lab-lab ... !!!");
    assert_eq!(counts.get("lab-lab"), Some(&1));
    assert_eq!(counts.len(), 1);
    assert!(word_frequencies("   ").is_empty());
}

#[test]
fn top_words_sort_by_count_then_word() {
    let top = top_words("b b a c c c", 3);
    assert_eq!(
        top,
        vec![
            ("c".to_owned(), 3),
            ("b".to_owned(), 2),
            ("a".to_owned(), 1)
        ]
    );

    let tied = top_words("b a b a", 2);
    assert_eq!(
        tied,
        vec![("a".to_owned(), 2), ("b".to_owned(), 2)]
    );
}

#[test]
fn top_words_respect_limit() {
    assert_eq!(
        top_words("b b a c c c", 2),
        vec![("c".to_owned(), 3), ("b".to_owned(), 2)]
    );
    assert!(top_words("a b c", 0).is_empty());
    assert_eq!(top_words("a b", 10).len(), 2);
    assert!(top_words("", 5).is_empty());
}
