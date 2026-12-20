# data-modeling-01：工单建模：结构体、枚举与模式匹配

**层级：20% Core（20% 核心）**

## 目标

用结构体保存工单，用带数据的枚举表示修改操作，并用 `match` 和 `Option` 处理分类、状态和查找结果。

## 需要实现

打开 `practice/data-modeling-01/src/lib.rs`，实现以下内容，不要修改公开类型、字段和函数签名：

1. `Ticket::new(title, priority)`
   创建未解决的工单，`title` 转成自有的 `String`。
2. `Ticket::resolve(&mut self)`
   把 `resolved` 设为 `true`。
3. `Ticket::label(&self) -> &'static str`
   已解决返回 `"resolved"`；否则按优先级返回 `"open-high"`、`"open-normal"` 或 `"open-low"`。
4. `Ticket::is_urgent(&self) -> bool`
   仅当工单未解决且优先级为 `High` 时返回 `true`。
5. `apply_change(ticket, change)`
   按 `TicketChange` 的变体修改工单：`Rename` 替换标题，`SetPriority` 修改优先级，`Resolve` 解决工单。
6. `parse_priority(input) -> Option<Priority>`
   去掉首尾空白并忽略大小写，匹配 `low`、`normal`、`high`；其他输入返回 `None`。
7. `next_priority(priority) -> Option<Priority>`
   `Low` 返回 `Some(Normal)`，`Normal` 返回 `Some(High)`，`High` 返回 `None`。
8. `open_titles(tickets) -> Vec<&str>`
   按输入顺序返回未解决工单的标题借用。不要克隆标题。
9. `find_open_index(tickets, title) -> Option<usize>`
   返回第一个未解决且标题精确匹配的工单下标；没有匹配时返回 `None`。

## 运行测试

在 `practice/` 目录运行：

```bash
cargo test -p data-modeling-01 --offline
```

公开测试位于 `tests/public.rs`。初始代码中的 `todo!()` 会触发 panic；实现后测试才会通过。

## 提示

- `Ticket::label` 可以同时匹配 `(priority, resolved)`，先处理已解决，再按优先级分类。
- `is_urgent` 适合使用带守卫条件的 `match`，或者明确写出两个条件。
- `apply_change` 接收 `TicketChange` 的所有权，`Rename(String)` 中的字符串可以直接移动到工单里。
- `open_titles` 返回借用，因此返回 `Vec<&str>`，可以遍历、筛选并收集 `ticket.title.as_str()`。
- `find_open_index` 需要同时检查状态和标题，返回的是下标而不是引用。
