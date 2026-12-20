//! Trait 与泛型练习。

pub trait Notifier {
    /// 返回渠道名称。
    fn channel(&self) -> &'static str;

    /// 生成一条通知内容。
    fn notify(&self, message: &str) -> String;

    /// 生成两次相同消息的通知。
    fn notify_twice(&self, message: &str) -> [String; 2] {
        todo!("使用 self.notify 实现默认方法")
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Email {
    pub address: String,
}

impl Email {
    pub fn new(address: &str) -> Self {
        Self {
            address: address.to_owned(),
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Sms {
    pub number: String,
}

impl Sms {
    pub fn new(number: &str) -> Self {
        Self {
            number: number.to_owned(),
        }
    }
}

impl Notifier for Email {
    fn channel(&self) -> &'static str {
        todo!("返回 email")
    }

    fn notify(&self, message: &str) -> String {
        todo!("生成 email 通知内容")
    }
}

impl Notifier for Sms {
    fn channel(&self) -> &'static str {
        todo!("返回 sms")
    }

    fn notify(&self, message: &str) -> String {
        todo!("生成 sms 通知内容")
    }
}

/// 对每条消息调用同一个 Notifier。
pub fn notify_each<N: Notifier>(notifier: &N, messages: &[&str]) -> Vec<String> {
    todo!("按顺序生成每条消息的通知")
}

/// 对一组具体类型不同的 Notifier 调用同一条消息。
pub fn broadcast(notifiers: &[&dyn Notifier], message: &str) -> Vec<String> {
    todo!("按顺序生成每个通知渠道的消息")
}
