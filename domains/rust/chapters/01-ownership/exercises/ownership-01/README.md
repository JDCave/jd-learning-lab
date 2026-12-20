# ownership-01：字符串所有权：移动与借用

**层级：20% Core（20% 核心）**

## 目标

通过四个函数区分取得所有权、只读借用、可变借用和显式复制，并理解每种接口对调用方的约束。

## 需要实现

打开 `practice/ownership-01/src/lib.rs`，实现以下函数，不要修改函数签名：

1. `take_ownership(text: String) -> String`
   取得 `text` 的所有权，返回一个新字符串，内容为 `owned:` 加上原文本。例如输入 `"ledger"` 返回 `"owned:ledger"`。
2. `word_count(text: &str) -> usize`
   只借用 `text`，返回由空白分隔的词数。空字符串返回 0，连续空白不产生空词。
3. `emphasize(text: &mut String)`
   可变借用 `text`，在原字符串末尾追加一个 `!`。每调用一次追加一个。
4. `copy_for_archive(text: &str) -> String`
   只借用 `text`，返回内容为 `{text} (copy)` 的独立副本。调用结束后原字符串保持不变。

## 行为示例

```rust
let mut label = String::from("ready");
assert_eq!(word_count(&label), 1);
emphasize(&mut label);
assert_eq!(label, "ready!");
assert_eq!(copy_for_archive(&label), "ready! (copy)");
```

## 运行测试

在 `practice/` 目录运行：

```bash
cargo test -p ownership-01 --offline
```

公开测试位于 `tests/public.rs`。初始代码中的 `todo!()` 会触发 panic；实现后测试才会通过。

## 提示

- `take_ownership` 接收的是 `String`，调用方已经把所有权交给函数；返回新字符串时不需要修改原值。
- `word_count` 的参数是 `&str`。`split_whitespace()` 会按空白切分并忽略连续空白。
- `emphasize` 的参数是 `&mut String`。`push('!')` 直接修改被借用的字符串。
- `copy_for_archive` 需要返回独立数据，可以用 `to_owned()` 或 `clone()` 复制，再用 `push_str` 追加后缀。
- 如果编译器提示值已经被移动，先检查函数签名是否要求取得所有权；只有确实需要独立副本时才使用复制。
