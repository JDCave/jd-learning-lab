//! 错误处理练习。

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
        todo!("按 README 的错误文本实现 PortError 的 Display")
    }
}

impl fmt::Display for ConfigError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        todo!("按 README 的错误文本实现 ConfigError 的 Display")
    }
}

impl std::error::Error for PortError {}
impl std::error::Error for ConfigError {}

impl From<PortError> for ConfigError {
    fn from(error: PortError) -> Self {
        todo!("把 PortError 包装为 ConfigError::Port")
    }
}

/// 按第一个 '=' 拆分并修剪键和值。
pub fn parse_pair(line: &str) -> Result<(&str, &str), ConfigError> {
    todo!("拆分并修剪配置行")
}

/// 解析 1 到 65535 的端口。
pub fn parse_port(input: &str) -> Result<u16, PortError> {
    todo!("解析端口并拒绝 0")
}

/// 解析一行端口配置。
pub fn parse_setting(line: &str) -> Result<Setting, ConfigError> {
    todo!("组合 parse_pair 和 parse_port")
}
