# 结构体、枚举与模式匹配

**层级：20% Core（20% 核心）**

## 为什么重要

业务代码需要两种基本建模方式：把一组相关字段放在一起，以及在多个互斥状态中选择一个。Rust 用结构体表达前者，用枚举表达后者；枚举变体还可以携带不同数量和类型的数据。`match` 负责解构这些值并检查分支是否完整。由于 Rust 不支持类继承，结构体、枚举和 Trait 的组合承担了大部分数据建模工作。

## 类比

> 类比：一张点菜单把菜名、数量和备注放在同一张单子上，而就餐方式只能从堂食、外带、配送中选择一项；后厨按选择分别处理。

对应的机制：结构体组合固定字段，枚举列出互斥选项，每个变体可以携带不同数据；`match` 要求为每种可能的变体提供处理分支。

## 结构体与方法

命名结构体给每个字段一个名字，适合字段较多或可读性重要的数据：

```rust
struct Task {
    title: String,
    done: bool,
}

impl Task {
    fn new(title: &str) -> Self {
        Self {
            title: title.to_owned(),
            done: false,
        }
    }

    fn complete(&mut self) {
        self.done = true;
    }
}
```

`impl` 块中的函数分为两类：第一个参数是 `&self` 或 `&mut self` 的是方法，通过实例调用；没有 `self` 参数的是关联函数，通过类型名调用，例如 `Task::new("写测试")`。

Rust 还有元组结构体和单元结构体：

```rust
struct Meters(u32);
struct Marker;
```

元组结构体适合字段含义由类型名和位置表达的场景；单元结构体没有字段，常用于只需要一个类型标记值的地方。字段默认私有，在模块外访问时需要 `pub`。

## 枚举与代数数据类型

枚举的每个变体可以不带数据、带元组数据，或带命名字段：

```rust
enum Command {
    Add { title: String },
    Complete(usize),
    Quit,
}
```

同一个枚举的值可以携带不同类型和数量的数据。这种“枚举变体组合不同数据”的能力让状态机、命令和结果类型可以由一个类型表达。

`Option<T>` 是标准库中的典型枚举：

```rust
enum Option<T> {
    Some(T),
    None,
}
```

它表示一个值可能存在，也可能不存在。调用方可以通过 `match` 分支处理两种可能，而不是在缺少空值检查时继续访问。

## match 与模式匹配

`match` 按顺序比较模式，并解构匹配到的值：

```rust
fn describe(command: Command) -> String {
    match command {
        Command::Add { title } => format!("add: {title}"),
        Command::Complete(index) => format!("complete: {index}"),
        Command::Quit => "quit".to_owned(),
    }
}
```

编译器会检查 `match` 是否覆盖枚举的所有变体。给 `Command` 增加新变体后，没有处理新变体的 `match` 会产生编译错误。这是枚举适合表达状态变化的原因之一；只有在确实需要忽略其余情况时才使用 `_`。

模式还可以包含守卫条件：

```rust
fn priority_label(done: bool, urgent: bool) -> &'static str {
    match (done, urgent) {
        (true, _) => "resolved",
        (false, true) => "open-urgent",
        (false, false) => "open",
    }
}
```

`if let` 是只关心一个变体时的简写，适合分支较少的场景；当需要明确列出多种情况时，`match` 更容易检查覆盖关系。

## 常见错误

- `match` 漏掉枚举变体。编译器会报错；如果使用 `_` 忽略了未来可能新增的变体，`match` 会继续编译通过，需要自行确认新变体是否也要处理。
- 用多个布尔字段表示互斥状态。互斥状态适合放进枚举，避免出现多个字段同时为真等无效组合。
- 需要比较或打印自定义类型时，没有实现相应能力。`#[derive(Debug, PartialEq)]` 可以生成调试输出和相等比较的实现，适合测试和简单数据。

完成 `data-modeling-01` 练习后，你应该能用结构体保存记录、用带数据的枚举表达操作，并用 `match` 穷尽处理每个变体。
