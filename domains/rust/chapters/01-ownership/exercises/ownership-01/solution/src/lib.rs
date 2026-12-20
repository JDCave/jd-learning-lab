//! 所有权与借用练习参考实现。

/// 取得 `text` 的所有权，返回带 `owned:` 前缀的新字符串。
pub fn take_ownership(text: String) -> String {
    format!("owned:{text}")
}

/// 只读借用 `text`，返回由空白分隔的词数。
pub fn word_count(text: &str) -> usize {
    text.split_whitespace().count()
}

/// 可变借用 `text`，在末尾追加一个感叹号。
pub fn emphasize(text: &mut String) {
    text.push('!');
}

/// 只读借用 `text`，返回一份带 ` (copy)` 后缀的独立副本。
pub fn copy_for_archive(text: &str) -> String {
    let mut copy = text.to_owned();
    copy.push_str(" (copy)");
    copy
}
