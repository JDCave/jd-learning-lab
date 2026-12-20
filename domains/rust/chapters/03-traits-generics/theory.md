# Trait 与泛型

**层级：20% Core（20% 核心）**

## 为什么重要

当多个类型需要提供同一种能力时，重复为每个类型写一套调用逻辑会增加维护成本。Trait 描述“能做什么”，泛型描述“对任何满足条件的类型都成立”。两者配合后，函数只依赖所需的方法，具体类型可以在调用处决定；编译器仍会检查类型是否满足约束。Trait 对象 `dyn Trait` 则允许在运行时保存并调用不同具体类型。

## 类比

> 类比：不同品牌的设备只要符合同一插口标准，就能接入同一个插座；插座只要求接口匹配。

对应的机制：Trait 规定插口包含哪些方法，泛型函数接受任何满足约束的类型；`&dyn Trait` 通过运行时的虚表调用具体实现。

## 定义与实现 Trait

```rust
trait Area {
    fn area(&self) -> f64;
    fn describe(&self) -> String {
        format!("area = {:.2}", self.area())
    }
}

struct Rectangle {
    width: f64,
    height: f64,
}

impl Area for Rectangle {
    fn area(&self) -> f64 {
        self.width * self.height
    }
}
```

`Area` 声明了必须实现的方法 `area`，并提供了一个使用已有方法的默认实现 `describe`。`Rectangle` 实现 `area` 后，自动获得 `describe`，除非它选择覆盖默认实现。

为类型实现 Trait 需要遵守孤儿规则：Trait 或类型至少有一个是在当前 crate 中定义的，才能写这个实现。这样可以避免两个外部 crate 对同一对 Trait 和类型提供冲突实现。

## 泛型与 Trait 约束

泛型函数把类型作为参数：

```rust
fn print_area<T: Area>(shape: &T) {
    println!("{}", shape.describe());
}
```

`T: Area` 是 Trait 约束，表示 `T` 必须实现 `Area`。函数体可以调用 `Area` 定义的方法，编译器在调用处为每个实际类型检查约束。

泛型也适用于结构体和枚举。`Vec<T>` 中的 `T` 要求存储类型在容量增长时能够被安全移动；Rust 的类型系统会在编译期检查相关约束。多个约束可以写成 `T: Area + Clone`，也可以在 `where` 子句中列出。

参数位置的 `impl Trait` 是泛型参数的简写：

```rust
fn print_area_impl(shape: &impl Area) {
    println!("{}", shape.describe());
}
```

## 泛型与 Trait 对象

泛型通常采用静态分派：编译器为每个具体类型生成对应的函数版本，调用目标在编译期确定。编译器可以进行内联等优化，代价是可能为多个类型生成多份代码。

当需要在同一个集合或函数参数中保存不同具体类型时，可以使用 Trait 对象：

```rust
fn total_area(shapes: &[&dyn Area]) -> f64 {
    shapes.iter().map(|shape| shape.area()).sum()
}

fn main() {
    let rectangle = Rectangle { width: 2.0, height: 3.0 };
    let shapes: [&dyn Area; 1] = [&rectangle];
    println!("total = {}", total_area(&shapes));
}
```

`&dyn Area` 是 Trait 对象引用。调用 `area` 时需要经过虚表查找，具体实现由运行时的值决定。它的取舍是换取了类型擦除和运行时多态，调用路径多了间接分派；是否需要这种行为取决于接口设计，而不是一律优先使用。

## 常用标准库 Trait

- `Debug`：用 `{:?}` 格式化，常用于测试输出和调试。
- `Display`：用 `{}` 输出面向用户的文本，需要手写实现。
- `PartialEq`：用 `==` 和 `!=` 比较两个值。
- `Ord`：为类型提供全序比较，可用于排序。
- `From` / `Into`：在类型之间进行转换，`?` 运算符会使用 `From` 转换错误类型。
- `Iterator`：定义迭代器必须提供的 `next` 方法，适配器建立在它之上。

标准库 Trait 需要时查阅其文档并实现所需方法。不要为了让一个类型“看起来完整”而提前实现所有 Trait；只实现当前接口确实要求的那些。

## 常见错误

- 调用 Trait 方法时 Trait 不在作用域内。使用 `use` 导入 Trait 后，方法解析才能找到它。
- 泛型函数缺少必要约束，导致函数体无法调用所需方法。把约束写在函数签名上，编译器会指出缺失的 Trait。
- 在同一个 crate 中为同一类型重复实现同一 Trait。需要区分不同行为时，考虑新增一个 Trait，或让包装类型提供新的实现。
- 为需要保存不同类型实现的场景使用泛型。泛型参数在单次调用中只能对应一个具体类型；需要异构集合时使用 Trait 对象。

完成 `traits-generics-01` 练习后，你应该能实现 Trait、覆盖默认方法，并分别通过泛型参数和 `&dyn Trait` 调用同一个接口。
