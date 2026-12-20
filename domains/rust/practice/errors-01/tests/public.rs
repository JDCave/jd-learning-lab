use errors_01::{parse_pair, parse_port, parse_setting, ConfigError, PortError, Setting};

#[test]
fn parses_valid_configuration_values() {
    assert_eq!(
        parse_pair(" host = localhost "),
        Ok(("host", "localhost"))
    );
    assert_eq!(parse_port(" 8080 "), Ok(8080));
    assert_eq!(
        parse_setting(" port = 5432 "),
        Ok(Setting {
            key: "port".to_owned(),
            port: 5432,
        })
    );
}

#[test]
fn propagates_and_displays_errors() {
    assert_eq!(parse_pair("host"), Err(ConfigError::MissingSeparator));
    assert_eq!(parse_port("0"), Err(PortError::Zero));
    assert_eq!(
        parse_setting("port = abc"),
        Err(ConfigError::Port(PortError::NotANumber(
            "abc".to_owned()
        )))
    );
    assert_eq!(PortError::NotANumber("abc".to_owned()).to_string(), "无效端口: abc");
    assert_eq!(ConfigError::EmptyValue.to_string(), "值不能为空");
}
