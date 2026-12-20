# 一周 MVP：支出记录器

**层级：20% Core（20% 核心）**

## 任务目标

用标准库实现一个支出记录库，完成从输入文本到分类汇总报告的完整流程：

1. 解析单行支出记录并校验字段。
2. 解析多行输入，跳过空行，并传播第一个错误。
3. 把记录保存到 `ExpenseStore`，支持新增、计数、总额和按分类筛选。
4. 用 `HashMap`、迭代器和闭包计算分类汇总。
5. 通过 `Summary` Trait 输出固定格式的报告，并让泛型函数 `render_summary` 接受任意实现。

这个任务只涉及本包的五个核心概念，不引入第三方 crate。所有练习都在 `practice/mvp-expense-report/` 中完成。

## 数据格式与校验规则

一行记录包含三个由英文逗号分隔的字段：

```text
分类,描述,金额
```

示例：

```text
food,午餐,35
transport,地铁,20
other,停车,10
```

解析规则如下：

- `parse_expense` 按英文逗号切分字段。字段数少于三个返回 `MissingField`，多于三个返回 `TooManyFields`。
- 分类字段去掉首尾空白后按不区分大小写匹配 `food`、`transport`、`other`。其他内容返回 `UnknownCategory`，变体保存去掉首尾空白后的原始文本。
- 描述字段去掉首尾空白。空描述返回 `EmptyDescription`。描述中不能包含逗号；包含逗号时会表现为字段过多。
- 金额字段去掉首尾空白后解析为 `u32`。解析失败或值为 0 时返回 `InvalidAmount`，变体保存去掉首尾空白后的原始文本。
- 校验顺序为：字段数量、分类、描述、金额。
- `parse_expenses` 逐行处理输入，跳过去掉首尾空白后为空的行；遇到错误时立即返回该错误。
- `parse_category` 和 `parse_amount` 分别实现分类和金额的解析规则，供 `parse_expense` 复用。

`Category` 的 `label()` 返回 `"food"`、`"transport"` 或 `"other"`。`ExpenseStore::from_input` 调用 `parse_expenses`，把结果保存到存储中。

## 存储、汇总与报告

`ExpenseStore` 保存记录并暴露以下行为：

- `new()` 和 `Default` 创建空存储。
- `add(expense)` 把记录移动到存储中，`len()` 和 `is_empty()` 报告记录数量。
- `total()` 返回所有记录金额之和。
- `totals_by_category()` 返回 `HashMap<Category, u32>`，没有记录的分类不插入条目。
- `filter_by_category(category)` 按原顺序返回匹配记录的借用引用。

`Summary` Trait 定义 `summary(&self) -> String`，`ExpenseStore` 实现它。报告使用固定分类顺序和固定文本格式：

```text
总支出: 70
food: 35
transport: 20
other: 15
```

第一行是总额；随后三行依次为 `food`、`transport`、`other`。没有记录的分类显示为 0。报告用换行符连接各行，末尾不加换行。`render_summary<T: Summary>(value: &T)` 直接返回 `value.summary()`，因此任何实现 `Summary` 的类型都可以传入。

`ExpenseError` 的 `Display` 输出使用以下文本：

- `MissingField`：`字段不足，需要 分类,描述,金额`
- `TooManyFields`：`字段过多，只需要 分类,描述,金额`
- `EmptyDescription`：`描述不能为空`
- `InvalidAmount(value)`：`金额无效: {value}`
- `UnknownCategory(value)`：`未知分类: {value}`

## 七天里程碑

| 天数 | 里程碑 | 验证方式 |
| --- | --- | --- |
| 第 1 天 | 实现 `parse_category` 和 `parse_amount`，覆盖大小写、空白、0 和非法数字 | `cargo test -p mvp-expense-report --offline` 中解析相关测试 |
| 第 2 天 | 实现 `parse_expense`，明确字段数量和校验顺序 | 字段不足、字段过多、空描述、未知分类和非法金额测试 |
| 第 3 天 | 实现 `parse_expenses` 和 `ExpenseStore::from_input`，用 `?` 传播错误 | 多行输入、空行跳过和首个错误测试 |
| 第 4 天 | 实现 `ExpenseStore::new`、`add`、`len` 和 `is_empty` | 空存储、添加后计数和所有权转移测试 |
| 第 5 天 | 用迭代器和闭包实现 `total`、`totals_by_category` 和 `filter_by_category` | 总额、分类金额和顺序保持测试 |
| 第 6 天 | 实现 `Summary`、`render_summary` 和错误类型的 `Display` | 报告文本和错误文本测试 |
| 第 7 天 | 运行全部公开测试，检查错误顺序、空输入和边界值 | 公开测试全部通过；完成 README 中的检查清单 |

## 核心概念在任务中的用途

| 概念 | 在 MVP 中的用途 |
| --- | --- |
| C1 所有权与借用 | 解析函数借用 `&str`；`add` 把 `Expense` 移动到存储；`filter_by_category` 返回借用引用 |
| C2 结构体、枚举与模式匹配 | `Expense` 保存字段；`Category` 表示互斥分类；`ExpenseError` 表示互斥错误；`match` 处理分类和错误 |
| C3 Trait 与泛型 | `Summary` 定义报告能力；`ExpenseStore` 实现该 Trait；`render_summary` 用泛型约束调用它 |
| C4 Result、Option 与错误传播 | 解析和批量解析返回 `Result`；`?` 传播错误；自定义错误实现 `Display` 和 `Error` |
| C5 集合、迭代器与闭包 | `Vec` 保存记录；`HashMap` 汇总分类；迭代器、闭包和 `fold` 完成统计与筛选 |

## 完成标准

在 `practice/` 目录运行 `cargo test -p mvp-expense-report --offline`，公开测试全部通过。实现应保持 starter 中的公开类型和函数签名，不引入第三方 crate，也不在解析路径中使用 `unwrap()` 处理预期输入错误。

如果某个测试失败，先判断它对应上表中的哪一天和哪一个核心概念。MVP 的目标是完成一个可读、可测试的小库，不添加命令行界面、文件读取或额外配置项。
