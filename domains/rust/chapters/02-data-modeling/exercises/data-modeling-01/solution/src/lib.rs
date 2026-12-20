//! 结构体、枚举与模式匹配练习参考实现。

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
        Self {
            title: title.to_owned(),
            priority,
            resolved: false,
        }
    }

    /// 把工单标记为已解决。
    pub fn resolve(&mut self) {
        self.resolved = true;
    }

    /// 返回状态和优先级的标签。
    pub fn label(&self) -> &'static str {
        match (self.priority, self.resolved) {
            (_, true) => "resolved",
            (Priority::High, false) => "open-high",
            (Priority::Normal, false) => "open-normal",
            (Priority::Low, false) => "open-low",
        }
    }

    /// 仅当工单未解决且优先级为 High 时返回 true。
    pub fn is_urgent(&self) -> bool {
        match self.resolved {
            true => false,
            false if self.priority == Priority::High => true,
            false => false,
        }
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
    match change {
        TicketChange::Rename(title) => ticket.title = title,
        TicketChange::SetPriority(priority) => ticket.priority = priority,
        TicketChange::Resolve => ticket.resolve(),
    }
}

/// 解析优先级文本。
pub fn parse_priority(input: &str) -> Option<Priority> {
    match input.trim().to_ascii_lowercase().as_str() {
        "low" => Some(Priority::Low),
        "normal" => Some(Priority::Normal),
        "high" => Some(Priority::High),
        _ => None,
    }
}

/// 返回下一个更高的优先级。
pub fn next_priority(priority: Priority) -> Option<Priority> {
    match priority {
        Priority::Low => Some(Priority::Normal),
        Priority::Normal => Some(Priority::High),
        Priority::High => None,
    }
}

/// 按输入顺序返回未解决工单的标题借用。
pub fn open_titles(tickets: &[Ticket]) -> Vec<&str> {
    tickets
        .iter()
        .filter(|ticket| !ticket.resolved)
        .map(|ticket| ticket.title.as_str())
        .collect()
}

/// 返回第一个未解决且标题匹配的工单下标。
pub fn find_open_index(tickets: &[Ticket], title: &str) -> Option<usize> {
    for (index, ticket) in tickets.iter().enumerate() {
        if !ticket.resolved && ticket.title == title {
            return Some(index);
        }
    }
    None
}
