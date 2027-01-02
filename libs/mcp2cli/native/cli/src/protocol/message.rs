use serde::de::IgnoredAny;
use serde::{Deserialize, Serialize};
use serde_json::{Map, Value};

use super::json::Text;

#[derive(Deserialize)]
pub enum Version {
    #[serde(rename = "2.0")]
    Two,
}

#[derive(Deserialize)]
pub struct Problem<'a> {
    pub code: i32,
    #[serde(borrow)]
    pub message: Text<'a>,
    pub data: Option<Value>,
}

#[derive(Deserialize)]
pub struct Supporting<'a> {
    #[serde(borrow)]
    pub supported: Vec<Text<'a>>,
}

#[derive(Deserialize)]
#[serde(untagged)]
pub enum Id<'a> {
    Number(u64),
    #[serde(borrow)]
    Digits(Text<'a>),
}

impl Id<'_> {
    pub fn is(&self, wanted: u64) -> bool {
        match self {
            Self::Number(number) => *number == wanted,
            Self::Digits(digits) => digits.0.parse() == Ok(wanted),
        }
    }
}

#[derive(Deserialize)]
#[serde(bound(deserialize = "R: Deserialize<'de>"))]
pub struct Response<'a, R> {
    #[serde(rename = "jsonrpc")]
    _version: Version,
    #[serde(borrow)]
    pub id: Id<'a>,
    pub result: R,
}

#[derive(Deserialize)]
pub struct Refused<'a> {
    #[serde(rename = "jsonrpc")]
    _version: Version,
    #[serde(borrow)]
    pub id: Option<Id<'a>>,
    pub error: Problem<'a>,
}

#[derive(Deserialize)]
pub struct Message<'a> {
    #[serde(rename = "jsonrpc")]
    _version: Version,
    pub id: Option<Value>,
    #[serde(borrow)]
    pub method: Option<Text<'a>>,
    pub params: Option<Value>,
    pub result: Option<IgnoredAny>,
    pub error: Option<IgnoredAny>,
}

#[derive(Deserialize)]
pub struct Extensions {
    #[serde(rename = "io.modelcontextprotocol/skills")]
    pub skills: Option<IgnoredAny>,
}

#[derive(Default, Deserialize)]
pub struct Capabilities {
    pub tools: Option<IgnoredAny>,
    pub resources: Option<IgnoredAny>,
    pub prompts: Option<IgnoredAny>,
    pub extensions: Option<Extensions>,
}

impl Capabilities {
    pub fn skills(&self) -> Option<IgnoredAny> {
        self.extensions.as_ref()?.skills
    }
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Discovered<'a> {
    #[serde(borrow)]
    pub supported_versions: Vec<Text<'a>>,
    pub capabilities: Capabilities,
    pub instructions: Option<Text<'a>>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Initialized<'a> {
    #[serde(borrow)]
    pub protocol_version: Text<'a>,
    pub capabilities: Capabilities,
    pub instructions: Option<Text<'a>>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Wanted {
    #[serde(rename = "resultType")]
    pub kind: String,
    pub input_requests: Option<Map<String, Value>>,
    pub request_state: Option<String>,
}

#[derive(Serialize)]
pub struct Sent<'a> {
    pub jsonrpc: &'static str,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub id: Option<u64>,
    pub method: &'a str,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub params: Option<&'a Map<String, Value>>,
}
