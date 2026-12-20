use errors_01::{parse_pair, parse_port, parse_setting, ConfigError, PortError, Setting};

fn render_error<E: std::error::Error>(error: &E) -> String {
    error.to_string()
}

#[test]
fn parse_pair_trims_both_sides_and_keeps_equals_in_value() {
    assert_eq!(
        parse_pair("  host = localhost  "),
        Ok(("host", "localhost"))
    );
    assert_eq!(
        parse_pair("token = a=b=c"),
        Ok(("token", "a=b=c"))
    );
}

#[test]
fn parse_pair_reports_missing_separator_and_empty_parts() {
    assert_eq!(
        parse_pair("host localhost"),
        Err(ConfigError::MissingSeparator)
    );
    assert_eq!(parse_pair(" = localhost"), Err(ConfigError::EmptyKey));
    assert_eq!(parse_pair("host = "), Err(ConfigError::EmptyValue));
}

#[test]
fn parse_port_accepts_valid_values_and_rejects_invalid_ones() {
    assert_eq!(parse_port(" 8080 "), Ok(8080));
    assert_eq!(parse_port("65535"), Ok(65535));
    assert_eq!(parse_port("0"), Err(PortError::Zero));
    assert_eq!(
        parse_port("abc"),
        Err(PortError::NotANumber("abc".to_owned()))
    );
    assert_eq!(
        parse_port("65536"),
        Err(PortError::NotANumber("65536".to_owned()))
    );
}

#[test]
fn parse_setting_converts_port_errors() {
    assert_eq!(
        parse_setting(" port = 5432 "),
        Ok(Setting {
            key: "port".to_owned(),
            port: 5432,
        })
    );
    assert_eq!(
        parse_setting("port = abc"),
        Err(ConfigError::Port(PortError::NotANumber(
            "abc".to_owned()
        )))
    );
    assert_eq!(
        parse_setting("port = 0"),
        Err(ConfigError::Port(PortError::Zero))
    );
    assert_eq!(
        parse_setting("port"),
        Err(ConfigError::MissingSeparator)
    );
}

#[test]
fn from_wraps_port_error() {
    assert_eq!(
        ConfigError::from(PortError::Zero),
        ConfigError::Port(PortError::Zero)
    );
}

#[test]
fn display_and_error_trait_are_implemented() {
    assert_eq!(PortError::Zero.to_string(), "端口不能为 0");
    assert_eq!(
        PortError::NotANumber("abc".to_owned()).to_string(),
        "无效端口: abc"
    );
    assert_eq!(ConfigError::MissingSeparator.to_string(), "缺少 '=' 分隔符");
    assert_eq!(ConfigError::EmptyKey.to_string(), "键不能为空");
    assert_eq!(ConfigError::EmptyValue.to_string(), "值不能为空");
    assert_eq!(
        ConfigError::Port(PortError::Zero).to_string(),
        "端口不能为 0"
    );
    assert_eq!(render_error(&ConfigError::EmptyKey), "键不能为空");
}
