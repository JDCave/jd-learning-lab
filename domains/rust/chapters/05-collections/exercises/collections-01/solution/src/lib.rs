//! 集合、迭代器与闭包练习参考实现。

use std::collections::HashMap;

/// 统计文本中的词频。
pub fn word_frequencies(text: &str) -> HashMap<String, usize> {
    text.split_whitespace()
        .map(|token| {
            token
                .trim_matches(|c: char| !c.is_alphanumeric())
                .to_lowercase()
        })
        .filter(|token| !token.is_empty())
        .fold(HashMap::new(), |mut counts, token| {
            *counts.entry(token).or_insert(0) += 1;
            counts
        })
}

/// 返回按次数降序、同次数按字典序升序排列的前 limit 个词。
pub fn top_words(text: &str, limit: usize) -> Vec<(String, usize)> {
    let mut entries: Vec<(String, usize)> = word_frequencies(text).into_iter().collect();
    entries.sort_by(|left, right| {
        right
            .1
            .cmp(&left.1)
            .then_with(|| left.0.cmp(&right.0))
    });
    entries.truncate(limit);
    entries
}
