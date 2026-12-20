use traits_generics_01::{broadcast, notify_each, Email, Notifier, Sms};

#[test]
fn concrete_notifiers_use_the_same_interface() {
    let email = Email::new("dev@example.com");
    let sms = Sms::new("10086");

    assert_eq!(email.channel(), "email");
    assert_eq!(sms.channel(), "sms");
    assert_eq!(email.notify("hello"), "email:dev@example.com:hello");
    assert_eq!(sms.notify("hello"), "sms:10086:hello");
    assert_eq!(
        email.notify_twice("hello"),
        [
            "email:dev@example.com:hello".to_owned(),
            "email:dev@example.com:hello".to_owned()
        ]
    );
}

#[test]
fn generic_and_dynamic_calls_keep_order() {
    let email = Email::new("ops@example.com");
    let sms = Sms::new("10086");

    assert_eq!(
        notify_each(&email, &["one", "two"]),
        vec![
            "email:ops@example.com:one".to_owned(),
            "email:ops@example.com:two".to_owned()
        ]
    );

    let notifiers: [&dyn Notifier; 2] = [&email, &sms];
    assert_eq!(
        broadcast(&notifiers, "ping"),
        vec![
            "email:ops@example.com:ping".to_owned(),
            "sms:10086:ping".to_owned()
        ]
    );
}
