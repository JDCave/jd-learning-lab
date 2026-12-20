# traits-generics-01：通知渠道：Trait、泛型与动态分发

**层级：20% Core（20% 核心）**

## 目标

实现一个通知接口，让 `Email` 和 `Sms` 提供相同的调用方式，并分别通过泛型参数和 Trait 对象调用它们。

## 需要实现

打开 `practice/traits-generics-01/src/lib.rs`，实现以下内容，不要修改公开类型、Trait 和函数签名：

1. `Notifier` Trait 的默认方法 `notify_twice(&self, message: &str) -> [String; 2]`
   返回一个数组，包含两次 `self.notify(message)` 的结果。
2. 为 `Email` 实现 `Notifier`
   - `channel()` 返回 `"email"`。
   - `notify(message)` 返回 `email:{address}:{message}`。
3. 为 `Sms` 实现 `Notifier`
   - `channel()` 返回 `"sms"`。
   - `notify(message)` 返回 `sms:{number}:{message}`。
4. `notify_each<N: Notifier>(notifier, messages)`
   按输入顺序对每条消息调用一次 `notify`，返回结果列表。消息为空时返回空列表。
5. `broadcast(notifiers, message)`
   对传入的每个 `&dyn Notifier` 调用 `notify`，按切片顺序返回结果。

构造方法 `Email::new` 和 `Sms::new` 已经提供，不需要修改。

## 行为示例

```rust
let email = Email::new("dev@example.com");
assert_eq!(email.channel(), "email");
assert_eq!(email.notify("构建完成"), "email:dev@example.com:构建完成");
assert_eq!(
    email.notify_twice("ping"),
    [
        "email:dev@example.com:ping".to_owned(),
        "email:dev@example.com:ping".to_owned(),
    ]
);
```

## 运行测试

在 `practice/` 目录运行：

```bash
cargo test -p traits-generics-01 --offline
```

公开测试位于 `tests/public.rs`。初始代码中的 `todo!()` 会触发 panic；实现后测试才会通过。

## 提示

- 默认方法放在 Trait 定义中，`impl` 块只需要实现 `channel` 和 `notify`。
- `notify_each` 的约束已经写在函数签名上；函数体可以调用约束提供的 `notify` 方法。
- `broadcast` 的参数是 `&[&dyn Notifier]`，每个元素拿到的是 Trait 对象引用。
- 返回列表时使用 `Vec<String>`；`map` 和 `collect` 可以保持输入顺序。
