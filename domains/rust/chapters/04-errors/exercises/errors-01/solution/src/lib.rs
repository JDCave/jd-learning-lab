//! 错误处理练习参考实现。

use std::fmt;

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum PortError {
    NotANumber(String),
    Zero,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum ConfigError {
    MissingSeparator,
    EmptyKey,
    EmptyValue,
    Port(PortError),
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Setting {
    pub key: String,
    pub port: u16,
}

impl fmt::Display for PortError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            PortError::NotANumber(value) => write!(f, "无效端口: {value}"),
            PortError::Zero => write!(f, "端口不能为 0"),
        }
    }
}

impl fmt::Display for ConfigError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            ConfigError::MissingSeparator => write!(f, "缺少 '=' 分隔符"),
            ConfigError::EmptyKey => write!(f, "键不能为空"),
            ConfigError::EmptyValue => write!(f, "值不能为空"),
            ConfigError::Port(error) => write!(f, "{error}"),
        }
    }
}

impl std::error::Error for PortError {}
impl std::error::Error for ConfigError {}

impl From<PortError> for ConfigError {
    fn from(error: PortError) -> Self {
        Self::Port(error)
    }
}

/// 按第一个 '=' 拆分并修剪键和值。
pub fn parse_pair(line: &str) -> Result<(&str, &str), ConfigError> {
    let line = line.trim();
    let (key, value) = line
        .split_once('=')
        .ok_or(ConfigError::MissingSeparator)?;
    let key = key.trim();
    let value = value.trim();
    if key.is_empty() {
        return Err(ConfigError::EmptyKey);
    }
    if value.is_empty() {
        return Err(ConfigError::EmptyValue);
    }
    Ok((key, value))
}

/// 解析 1 到 65535 的端口。
pub fn parse_port(input: &str) -> Result<u16, PortError> {
    let input = input.trim();
    let port = input
        .parse::<u16>()
        .map_err(|_| PortError::NotANumber(input.to_owned()))?;
    if port == 0 {
        return Err(PortError::Zero);
    }
    Ok(port)
}

/// 解析一行端口配置。
pub fn parse_setting(line: &str) -> Result<Setting, ConfigError> {
    let (key, value) = parse_pair(line)?;
    let port = parse_port(value)?;
    Ok(Setting {
        key: key.to_owned(),
        port,
    })
}
