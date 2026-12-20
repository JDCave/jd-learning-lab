//! 所有权与借用练习。

/// 取得 `text` 的所有权，返回带 `owned:` 前缀的新字符串。
pub fn take_ownership(text: String) -> String {
    todo!("取得 text 的所有权并返回 owned:{text}")
}

/// 只读借用 `text`，返回由空白分隔的词数。
pub fn word_count(text: &str) -> usize {
    todo!("统计 text 中由空白分隔的词数")
}

/// 可变借用 `text`，在末尾追加一个感叹号。
pub fn emphasize(text: &mut String) {
    todo!("在 text 末尾追加一个感叹号")
}

/// 只读借用 `text`，返回一份带 ` (copy)` 后缀的独立副本。
pub fn copy_for_archive(text: &str) -> String {
    todo!("生成 text 的独立副本并追加后缀")
}
