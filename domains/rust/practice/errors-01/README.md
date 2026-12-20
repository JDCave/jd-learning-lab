# errors-01：配置解析：自定义错误与 ? 传播

**层级：20% Core（20% 核心）**

## 目标

定义两个错误枚举，实现 `Display`、`std::error::Error` 和 `From`，并在解析函数中用 `?` 传播和转换错误。

## 需要实现

打开 `practice/errors-01/src/lib.rs`，实现以下内容，不要修改公开类型、字段和函数签名：

1. `PortError` 和 `ConfigError` 的 `Display`
   使用“错误文本”一节规定的文本。`std::error::Error` 的空实现已经提供。
2. `From<PortError> for ConfigError`
   把 `PortError` 包装为 `ConfigError::Port`。
3. `parse_pair(line) -> Result<(&str, &str), ConfigError>`
   去掉整行首尾空白，按第一个 `=` 切成键和值，再分别去掉首尾空白。没有 `=` 返回 `MissingSeparator`，键为空返回 `EmptyKey`，值为空返回 `EmptyValue`。值中可以包含 `=`。
4. `parse_port(input) -> Result<u16, PortError>`
   去掉首尾空白后解析为 `u16`。解析失败返回 `NotANumber`，变体保存去掉首尾空白后的原始文本；解析结果为 0 时返回 `Zero`。
5. `parse_setting(line) -> Result<Setting, ConfigError>`
   先用 `parse_pair` 得到键和值，再用 `parse_port` 解析端口，返回包含自有键和端口的 `Setting`。用 `?` 传播两个步骤的错误。

## 错误文本

| 值 | `Display` 输出 |
| --- | --- |
| `PortError::NotANumber(value)` | `无效端口: {value}` |
| `PortError::Zero` | `端口不能为 0` |
| `ConfigError::MissingSeparator` | `缺少 '=' 分隔符` |
| `ConfigError::EmptyKey` | `键不能为空` |
| `ConfigError::EmptyValue` | `值不能为空` |
| `ConfigError::Port(error)` | 使用内部 `PortError` 的文本 |

## 运行测试

在 `practice/` 目录运行：

```bash
cargo test -p errors-01 --offline
```

公开测试位于 `tests/public.rs`。初始代码中的 `todo!()` 会触发 panic；实现后测试才会通过。

## 提示

- `str::split_once('=')` 只按第一个分隔符切分，适合“值中可以包含 `=`”的要求。
- `str::parse::<u16>()` 返回 `Result`；用 `map_err` 可以把解析错误转成 `PortError::NotANumber`。
- `parse_setting` 中第二次 `?` 要把 `PortError` 转成 `ConfigError`，因此必须实现 `From<PortError> for ConfigError`。
- `Display` 的输出用 `write!` 写入 `Formatter`；不要修改错误测试要求的文本。
