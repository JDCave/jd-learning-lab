# collections-01：词频统计：集合、迭代器与闭包

**层级：20% Core（20% 核心）**

## 目标

用 `HashMap` 统计词频，再用迭代器和闭包完成清洗、筛选、排序和截断。

## 需要实现

打开 `practice/collections-01/src/lib.rs`，实现以下函数，不要修改函数签名：

1. `word_frequencies(text: &str) -> HashMap<String, usize>`
   按空白切分 `text`。对每个片段，先去掉首尾所有非字母数字字符，再转换成小写；处理后的片段为空时忽略。返回每个词出现的次数。
2. `top_words(text: &str, limit: usize) -> Vec<(String, usize)>`
   使用 `word_frequencies` 取得计数，按“次数从高到低、次数相同时按单词字典序升序”排序，最多返回 `limit` 项。`limit` 为 0 时返回空列表。

## 行为示例

```rust
let counts = word_frequencies("Rust, rust! 2024.");
assert_eq!(counts.get("rust"), Some(&2));
assert_eq!(counts.get("2024"), Some(&1));
assert_eq!(counts.len(), 2);

let top = top_words("b a b a", 2);
assert_eq!(top, vec![("a".to_owned(), 2), ("b".to_owned(), 2)]);
```

## 运行测试

在 `practice/` 目录运行：

```bash
cargo test -p collections-01 --offline
```

公开测试位于 `tests/public.rs`。初始代码中的 `todo!()` 会触发 panic；实现后测试才会通过。

## 提示

- `split_whitespace()` 已经按空白切分并忽略连续空白。
- `trim_matches` 接收一个字符判断闭包；`char::is_alphanumeric` 可以判断首尾字符是否保留。
- `to_lowercase()` 返回新的 `String`，适合作为 `HashMap` 的键。
- 统计时使用 `HashMap::entry` 和 `or_insert(0)`，避免先查找再插入。
- 排序时先比较计数，再比较单词；`sort_by` 的比较闭包适合处理两个条件。
- `HashMap` 的迭代顺序不固定，所以测试只通过排序后的 `top_words` 或键查找来检查结果。
