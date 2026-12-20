# Result、Option 与错误传播

**层级：20% Core（20% 核心）**

## 为什么重要

一个函数可能返回空结果，也可能因为输入无效而失败。如果这些情况只写在文档或注释里，调用方容易漏掉处理。Rust 把两种可能性放进返回类型：`Option<T>` 表示有值或没有值，`Result<T, E>` 表示成功值或错误值。调用方需要取出内部值或显式传播失败；`match`、组合子和 `?` 是常用方式，失败路径因此成为接口的一部分。

## 类比

> 类比：寄送包裹时，回执会写明“已交付”或“退回并注明原因”；收件方按回执处理，不需要猜是否成功。

对应的机制：`Option` 和 `Result` 把结果与失败原因放进返回值，调用方需要显式分支，或者用 `?` 把失败继续交给上层。

## Option 与 Result 的分工

`Option<T>` 用于“没有值”是正常情况之一的场景，例如查找不到元素：

```rust
fn find_user(ids: &[u32], target: u32) -> Option<usize> {
    for (index, id) in ids.iter().enumerate() {
        if *id == target {
            return Some(index);
        }
    }
    None
}
```

`Result<T, E>` 用于失败需要携带原因的场景，例如解析输入：

```rust
fn parse_positive(input: &str) -> Result<u32, String> {
    let value: u32 = input
        .trim()
        .parse()
        .map_err(|_| format!("无效数字: {input}"))?;
    if value == 0 {
        return Err("必须是正整数".to_owned());
    }
    Ok(value)
}
```

判断依据是调用方是否需要知道“为什么失败”。只需要知道有没有结果时用 `Option`；需要展示错误、记录日志或按错误类型重试时用 `Result`。两者都能通过 `match` 处理。

## ? 运算符与错误转换

`?` 用在返回 `Result` 的函数中时，遇到 `Ok(value)` 会取出 `value` 继续执行；遇到 `Err(error)` 会提前返回错误。提前返回时，如果当前函数的错误类型与 `error` 的类型不同，编译器会尝试通过 `From` 转换。

```rust
#[derive(Debug)]
enum ConfigError {
    InvalidPort,
}

fn parse_port(input: &str) -> Result<u16, ConfigError> {
    input.parse::<u16>().map_err(|_| ConfigError::InvalidPort)
}

fn load_port(text: &str) -> Result<u16, ConfigError> {
    let port = parse_port(text.trim())?;
    Ok(port)
}
```

当 `?` 两侧的错误类型相同，转换不需要额外工作；类型不同时，需要为目标错误类型实现 `From<源错误类型>`。`?` 也可以用在返回 `Option` 的函数中，遇到 `None` 时提前返回。

## 自定义错误类型

库接口通常需要让调用方区分不同失败原因。错误枚举可以让每种失败成为一个可匹配的变体，并在变体中保留必要的上下文：

```rust
use std::fmt;

#[derive(Debug)]
enum ParseError {
    MissingSeparator,
    InvalidNumber(String),
}

impl fmt::Display for ParseError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            ParseError::MissingSeparator => write!(f, "缺少分隔符"),
            ParseError::InvalidNumber(value) => write!(f, "无效数字: {value}"),
        }
    }
}

impl std::error::Error for ParseError {}
```

实现 `Display` 后，错误可以用于面向用户的输出；实现 `std::error::Error` 后，错误可以参与标准库的错误处理接口和常用组合方式。错误枚举只应保留调用方真正需要的信息，避免把无用的大对象放进错误值。

## 错误、缺失与 panic

- 预期内的失败（格式错误、未找到、校验失败）用 `Result` 或 `Option` 返回，让调用方决定处理方式。
- `unwrap()` 和 `expect()` 在值是 `None` 或 `Err` 时触发 panic。它们适合表达“这个不变量一旦破坏，程序就无法继续”的情况。
- `panic!` 表示程序进入不可恢复状态，不应当作为业务错误的常规返回方式。

是否使用 panic 取决于程序对失败的约定，而不是由错误看起来是否严重决定。库代码把可恢复的失败作为返回值，通常更容易被不同调用场景复用。

## 常见错误

- 在解析和校验路径上直接 `unwrap()`，让一个输入错误终止整个程序。
- 自定义错误枚举缺少上下文，调用方只能看到“失败”而无法区分原因。
- 用 `?` 传播错误，却没有为目标错误类型实现 `From`，导致编译器无法完成转换。
- 把 `Option` 的 `None` 当成异常处理。`None` 表示没有值，是否需要报错应由当前函数决定。

完成 `errors-01` 练习后，你应该能定义错误枚举、实现 `Display` 和 `std::error::Error`，并用 `?` 在不同错误类型之间传播错误。
