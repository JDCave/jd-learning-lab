//! 结构体、枚举与模式匹配练习。

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Priority {
    Low,
    Normal,
    High,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Ticket {
    pub title: String,
    pub priority: Priority,
    pub resolved: bool,
}

impl Ticket {
    /// 创建一个未解决的工单。
    pub fn new(title: &str, priority: Priority) -> Self {
        todo!("创建未解决工单并保存 title 的独立副本")
    }

    /// 把工单标记为已解决。
    pub fn resolve(&mut self) {
        todo!("把 resolved 设为 true")
    }

    /// 返回状态和优先级的标签。
    pub fn label(&self) -> &'static str {
        todo!("return resolved / open-high / open-normal / open-low")
    }

    /// 仅当工单未解决且优先级为 High 时返回 true。
    pub fn is_urgent(&self) -> bool {
        todo!("判断工单是否紧急")
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum TicketChange {
    Rename(String),
    SetPriority(Priority),
    Resolve,
}

/// 把修改应用到工单。
pub fn apply_change(ticket: &mut Ticket, change: TicketChange) {
    todo!("按 TicketChange 的变体修改 ticket")
}

/// 解析优先级文本。
pub fn parse_priority(input: &str) -> Option<Priority> {
    todo!("忽略大小写和首尾空白解析优先级")
}

/// 返回下一个更高的优先级。
pub fn next_priority(priority: Priority) -> Option<Priority> {
    todo!("返回下一个优先级或 None")
}

/// 按输入顺序返回未解决工单的标题借用。
pub fn open_titles(tickets: &[Ticket]) -> Vec<&str> {
    todo!("收集未解决工单的标题借用")
}

/// 返回第一个未解决且标题匹配的工单下标。
pub fn find_open_index(tickets: &[Ticket], title: &str) -> Option<usize> {
    todo!("查找第一个未解决且标题匹配的工单下标")
}
