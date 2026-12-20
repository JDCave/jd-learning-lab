//! Trait 与泛型练习参考实现。

pub trait Notifier {
    /// 返回渠道名称。
    fn channel(&self) -> &'static str;

    /// 生成一条通知内容。
    fn notify(&self, message: &str) -> String;

    /// 生成两次相同消息的通知。
    fn notify_twice(&self, message: &str) -> [String; 2] {
        [self.notify(message), self.notify(message)]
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
        "email"
    }

    fn notify(&self, message: &str) -> String {
        format!("email:{}:{}", self.address, message)
    }
}

impl Notifier for Sms {
    fn channel(&self) -> &'static str {
        "sms"
    }

    fn notify(&self, message: &str) -> String {
        format!("sms:{}:{}", self.number, message)
    }
}

/// 对每条消息调用同一个 Notifier。
pub fn notify_each<N: Notifier>(notifier: &N, messages: &[&str]) -> Vec<String> {
    messages
        .iter()
        .map(|message| notifier.notify(message))
        .collect()
}

/// 对一组具体类型不同的 Notifier 调用同一条消息。
pub fn broadcast(notifiers: &[&dyn Notifier], message: &str) -> Vec<String> {
    notifiers
        .iter()
        .map(|notifier| notifier.notify(message))
        .collect()
}
