use traits_generics_01::{broadcast, notify_each, Email, Notifier, Sms};

struct ConsoleNotifier;

impl Notifier for ConsoleNotifier {
    fn channel(&self) -> &'static str {
        "console"
    }

    fn notify(&self, message: &str) -> String {
        format!("console:{message}")
    }
}

#[test]
fn email_and_sms_format_their_messages() {
    let email = Email::new("dev@example.com");
    let sms = Sms::new("13800000000");

    assert_eq!(email.channel(), "email");
    assert_eq!(email.notify("构建完成"), "email:dev@example.com:构建完成");
    assert_eq!(sms.channel(), "sms");
    assert_eq!(sms.notify("构建完成"), "sms:13800000000:构建完成");
}

#[test]
fn default_method_calls_notify_twice() {
    let email = Email::new("dev@example.com");
    assert_eq!(
        email.notify_twice("ping"),
        [
            "email:dev@example.com:ping".to_owned(),
            "email:dev@example.com:ping".to_owned()
        ]
    );
}

#[test]
fn generic_function_accepts_any_notifier() {
    let email = Email::new("ops@example.com");
    assert_eq!(
        notify_each(&email, &["one", "two"]),
        vec![
            "email:ops@example.com:one".to_owned(),
            "email:ops@example.com:two".to_owned()
        ]
    );
    assert!(notify_each(&email, &[]).is_empty());

    let console = ConsoleNotifier;
    assert_eq!(notify_each(&console, &["hi"]), vec!["console:hi".to_owned()]);
}

#[test]
fn broadcast_accepts_different_concrete_types() {
    let email = Email::new("ops@example.com");
    let sms = Sms::new("10086");
    let notifiers: [&dyn Notifier; 2] = [&email, &sms];

    assert_eq!(
        broadcast(&notifiers, "heartbeat"),
        vec![
            "email:ops@example.com:heartbeat".to_owned(),
            "sms:10086:heartbeat".to_owned()
        ]
    );
}

#[test]
fn broadcast_handles_empty_slice() {
    assert!(broadcast(&[], "unused").is_empty());
}
