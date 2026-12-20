# mvp-expense-report：支出记录器：解析、存储与汇总报告

**层级：20% Core（20% 核心）**

## 目标

用标准库完成一个支出记录库，把“分类,描述,金额”文本解析成记录，保存到 `ExpenseStore`，计算分类汇总，再通过 `Summary` Trait 输出固定格式的报告。这个 MVP 覆盖本包的全部五个核心概念。

## 需要实现

打开 `practice/mvp-expense-report/src/lib.rs`，实现以下内容，不要修改公开类型、字段、Trait 和函数签名：

1. `Category::label()`
   返回 `"food"`、`"transport"` 或 `"other"`。
2. `ExpenseError` 的 `Display`
   使用“错误文本”一节规定的文本。`std::error::Error` 的空实现已经提供。
3. `parse_category`、`parse_amount`、`parse_expense` 和 `parse_expenses`
   按下文的输入规则解析并校验。
4. `ExpenseStore` 的方法
   `new`、`from_input`、`add`、`len`、`is_empty`、`total`、`totals_by_category` 和 `filter_by_category`。
5. `Summary` Trait 的实现和 `render_summary`
   `ExpenseStore` 实现 `Summary`；`render_summary` 接受任意实现 `Summary` 的类型。

## 输入规则

每行记录的格式为：

```text
分类,描述,金额
```

一段完整输入可以包含多行：

```text
food,午餐,35
transport,地铁,20
other,停车,10
```

解析和校验规则：

- `parse_expense` 按英文逗号切分字段。少于三个字段返回 `ExpenseError::MissingField`，多于三个字段返回 `ExpenseError::TooManyFields`。
- 字段数量检查通过后，先解析分类。分类去掉首尾空白并忽略大小写，只接受 `food`、`transport`、`other`。其他内容返回 `ExpenseError::UnknownCategory`，变体保存去掉首尾空白后的原始文本。
- 然后检查描述。描述去掉首尾空白，空描述返回 `ExpenseError::EmptyDescription`。
- 最后解析金额。金额去掉首尾空白后按 `u32` 解析；解析失败或值为 0 时返回 `ExpenseError::InvalidAmount`，变体保存去掉首尾空白后的原始文本。
- 校验顺序固定为：字段数量、分类、描述、金额。
- `parse_category` 和 `parse_amount` 分别实现分类、金额的规则，`parse_expense` 调用它们。
- `parse_expenses` 逐行处理输入，跳过去掉首尾空白后为空的行；遇到第一个错误时立即返回该错误。
- `ExpenseStore::from_input` 调用 `parse_expenses`，把成功结果放入新存储；错误通过 `?` 传播。

## 存储与汇总规则

- `new()` 返回空存储；`Default` 也创建空存储。
- `add(expense)` 把记录移动到 `Vec` 中；添加后调用方不再拥有该记录。
- `len()` 返回记录数量；`is_empty()` 在数量为 0 时返回 `true`。
- `total()` 返回所有记录金额之和。
- `totals_by_category()` 返回 `HashMap<Category, u32>`；没有记录的分类不插入条目。
- `filter_by_category(category)` 返回按输入顺序排列的匹配记录借用 `Vec<&Expense>`。

## 报告格式

`ExpenseStore` 的 `summary()` 返回以下文本，末尾不加换行：

```text
总支出: 70
food: 35
transport: 20
other: 15
```

第一行是总额，随后固定按 `food`、`transport`、`other` 输出三行。没有记录的分类显示为 0。`render_summary<T: Summary>(value: &T) -> String` 返回 `value.summary()`。

## 错误文本

| 值 | `Display` 输出 |
| --- | --- |
| `ExpenseError::MissingField` | `字段不足，需要 分类,描述,金额` |
| `ExpenseError::TooManyFields` | `字段过多，只需要 分类,描述,金额` |
| `ExpenseError::EmptyDescription` | `描述不能为空` |
| `ExpenseError::InvalidAmount(value)` | `金额无效: {value}` |
| `ExpenseError::UnknownCategory(value)` | `未知分类: {value}` |

## 七天里程碑

- 第 1 天：实现 `parse_category` 和 `parse_amount`。
- 第 2 天：实现 `parse_expense`，检查字段数量和校验顺序。
- 第 3 天：实现 `parse_expenses` 和 `ExpenseStore::from_input`。
- 第 4 天：实现 `ExpenseStore` 的空存储、添加和计数。
- 第 5 天：实现 `total`、`totals_by_category` 和 `filter_by_category`。
- 第 6 天：实现 `Summary`、`render_summary` 和 `ExpenseError` 的 `Display`。
- 第 7 天：运行全部公开测试，检查空输入、空行、错误顺序和没有记录的汇总结果。

## 运行测试

在 `practice/` 目录运行：

```bash
cargo test -p mvp-expense-report --offline
```

公开测试位于 `tests/public.rs`。初始代码中的 `todo!()` 会触发 panic；实现后测试才会通过。

## 提示

- 解析分类时可以先修剪并转成小写，再使用 `match` 匹配三个候选值；错误变体保留修剪后的原始文本。
- 解析金额时使用 `str::parse::<u32>()`，通过 `map_err` 把解析错误转换成 `InvalidAmount`，然后单独检查 0。
- 批量解析中不要使用 `unwrap()`；把 `parse_expense(trimmed)?` 放进循环即可在第一个错误处返回。
- 总额可以用 `iter().map(...).sum()`；分类汇总可以用 `entry(...).or_insert(0)` 累加。
- 报告需要固定分类顺序，遍历 `CATEGORIES` 并用 `totals.get(&category)` 取金额；缺失时显示 0。
- 报告行可以先放进 `Vec<String>`，再用 `join("\n")` 连接，这样不会产生末尾换行。
- 需要返回记录引用时，`iter()` 加 `filter` 再用 `collect::<Vec<&Expense>>()` 收集；不要克隆记录。
