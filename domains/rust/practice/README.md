# Rust 练习工作区

**层级：20% Core（20% 核心）**

这个 Cargo 工作区包含本学习包的全部核心练习。每个 crate 的 `src/` 初始内容与对应练习的 `starter/` 一致，`tests/public.rs` 是本地公开测试。

## 运行单个练习

在 `practice/` 目录运行：

```bash
cargo test -p ownership-01 --offline
cargo test -p data-modeling-01 --offline
cargo test -p traits-generics-01 --offline
cargo test -p errors-01 --offline
cargo test -p collections-01 --offline
cargo test -p mvp-expense-report --offline
```

初始代码中的 `todo!()` 会触发 panic，所以实现前测试失败是预期结果。实现对应 crate 的 `src/lib.rs` 后，再运行同一个命令。

## 练习顺序

1. `ownership-01`：所有权与借用。
2. `data-modeling-01`：结构体、枚举与模式匹配。
3. `traits-generics-01`：Trait 与泛型。
4. `errors-01`：Result、Option 与错误传播。
5. `collections-01`：集合、迭代器与闭包。
6. `mvp-expense-report`：一周 MVP，组合前五个概念。

每个 crate 的 `README.md` 给出完整任务、行为约定和提示。公开测试用于本地反馈；可信测试位于学习包的练习目录，由维护者运行验证脚本执行。
