# 集合、迭代器与闭包

**层级：20% Core（20% 核心）**

## 为什么重要

许多程序的工作是处理一组数量在运行时确定的数据：保存记录、按分类统计、筛选符合条件的内容，再把结果整理成另一种集合或文本。`Vec` 和 `HashMap` 提供这些数据结构，迭代器提供统一的遍历方式，闭包让每一步操作可以就地表达。理解集合方法对所有权的影响，能减少不必要的克隆，并让借用关系保持清晰。

## 类比

> 类比：流水线上每个工位只做一种处理，传送带把物品依次送到下一站；筛选、改装和聚合可以按顺序装配。

对应的机制：迭代器适配器描述每一步转换，闭包说明每一步如何操作；适配器在遇到 `collect`、`fold` 等消费操作时才执行。

## Vec 与 HashMap

`Vec<T>` 按插入顺序保存同类型元素，适合需要遍历和按下标访问的列表：

```rust
let mut names = Vec::new();
names.push("rust".to_owned());
names.push("cargo".to_owned());
println!("{}", names.len());
```

`HashMap<K, V>` 按键查找值，适合计数和分类汇总：

```rust
use std::collections::HashMap;

let mut counts: HashMap<String, usize> = HashMap::new();
let word = "rust".to_owned();
*counts.entry(word).or_insert(0) += 1;
```

`entry` 在一次查找中取得键对应的可变位置；如果键不存在，`or_insert` 会插入给定值。`HashSet<T>` 适合只关心成员是否存在的场景，不保存重复值。

## 迭代器与所有权

集合提供三种遍历方式，它们的元素类型不同：

- `iter()` 产生 `&T`，只读借用集合。
- `iter_mut()` 产生 `&mut T`，可修改元素但不能同时借用整个集合做其他操作。
- `into_iter()` 消耗集合，产生 `T`，原集合在遍历后不能再使用。

```rust
let values = vec![1, 2, 3];
let doubled: Vec<i32> = values.iter().map(|&value| value * 2).collect();
let total: i32 = values.iter().copied().sum();
```

`map`、`filter` 等适配器是惰性的：它们只返回新的迭代器，直到调用 `collect`、`fold`、`sum` 或 `count` 等消费操作才开始执行。适配器本身通常只包装状态，不额外分配缓冲区；`collect` 等操作是否分配取决于目标集合和具体写法。

## 常用的适配器与消费操作

- `map`：把每个元素转换成另一个值。
- `filter`：保留闭包返回 `true` 的元素。
- `fold`：用一个累加值和闭包把序列合并成一个结果。
- `collect`：把迭代器收集成 `Vec`、`HashMap` 等集合。
- `find`：返回第一个满足条件的元素，结果为 `Option`。

```rust
let even: Vec<i32> = (1..=6).filter(|value| value % 2 == 0).collect();
let sum: i32 = even.iter().copied().fold(0, |acc, value| acc + value);
```

链式写法把“筛掉什么、转换什么、聚合成什么”分开表达。和手写循环相比，哪种写法更清楚取决于步骤数量和闭包复杂程度；步骤很少时，直接循环也可以更易读。

## 闭包与捕获

闭包可以捕获定义位置的环境：

```rust
let minimum = 3;
let values = vec![1, 4, 2, 5];
let large: Vec<i32> = values
    .iter()
    .copied()
    .filter(|value| *value >= minimum)
    .collect();
```

闭包按使用方式实现 `Fn`、`FnMut` 或 `FnOnce`：只读捕获环境时通常是 `Fn`，需要修改捕获值时是 `FnMut`，取得捕获值所有权时是 `FnOnce`。`move` 闭包会取得环境中被使用值的所有权，常用于把闭包交给其他线程或异步任务；本包的练习还不涉及这些场景。

## 常见错误

- 持有指向 `Vec` 元素的引用时修改 `Vec`。编译器会拒绝这种借用重叠；可以先结束引用的使用，或先收集要删除、修改的下标。
- `collect` 的目标类型无法从上下文推断时，编译器会报错。为变量写清楚目标类型，例如 `Vec<String>` 或 `HashMap<String, usize>`。
- 调用 `into_iter()` 后又使用原集合。`into_iter()` 会消耗集合；只需要读取时使用 `iter()`。
- 闭包参数的类型和引用层级导致比较失败。迭代器对 `&T` 调用 `filter` 时，闭包接收的是 `&Self::Item`；根据元素类型加上解引用，或先用 `copied()` 得到值。

完成 `collections-01` 练习后，你应该能用 `Vec` 和 `HashMap` 保存数据，用迭代器适配器完成转换和统计，并用闭包表达筛选和排序条件。
