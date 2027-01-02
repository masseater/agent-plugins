use serde::de::IgnoredAny;
use serde::{Deserialize, Deserializer};
use serde_json::{Map, Value};

use super::content::{Block, Role};
use super::json::Text;

#[derive(Deserialize)]
pub struct Hints<'a> {
    #[serde(rename = "destructiveHint")]
    pub destructive: Option<bool>,
    #[serde(rename = "idempotentHint")]
    pub idempotent: Option<bool>,
    #[serde(rename = "openWorldHint")]
    pub open_world: Option<bool>,
    #[serde(rename = "readOnlyHint")]
    pub read_only: Option<bool>,
    #[serde(borrow)]
    pub title: Option<Text<'a>>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase", bound(deserialize = "S: Deserialize<'de>"))]
pub struct Tool<'a, S> {
    #[serde(borrow)]
    pub name: Text<'a>,
    pub description: Option<Text<'a>>,
    pub input_schema: S,
    pub output_schema: Option<S>,
    pub annotations: Option<Hints<'a>>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Resource<'a> {
    #[serde(alias = "uriTemplate", borrow)]
    pub uri: Text<'a>,
    pub name: Text<'a>,
    pub description: Option<Text<'a>>,
}

#[derive(Deserialize)]
pub struct Argument<'a> {
    #[serde(borrow)]
    pub name: Text<'a>,
}

#[derive(Deserialize)]
pub struct Prompt<'a> {
    #[serde(borrow)]
    pub name: Text<'a>,
    pub description: Option<Text<'a>>,
    pub arguments: Option<Vec<Argument<'a>>>,
}

#[derive(Deserialize)]
#[serde(bound(deserialize = "T: Deserialize<'de>"))]
pub struct Page<'a, T> {
    #[serde(
        alias = "tools",
        alias = "resources",
        alias = "resourceTemplates",
        alias = "prompts",
        alias = "skills"
    )]
    pub items: Vec<T>,
    #[serde(rename = "nextCursor", borrow)]
    pub next: Option<Text<'a>>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Called<'a> {
    #[serde(rename = "resultType")]
    pub kind: Option<Text<'a>>,
    #[serde(borrow)]
    pub content: Option<Vec<Block<'a>>>,
    #[serde(default, deserialize_with = "present")]
    pub structured_content: Option<Value>,
    pub is_error: Option<bool>,
    #[serde(rename = "_meta")]
    _meta: Option<IgnoredAny>,
    #[serde(flatten)]
    pub others: Map<String, Value>,
}

fn present<'de, D: Deserializer<'de>>(found: D) -> Result<Option<Value>, D::Error> {
    Deserialize::deserialize(found).map(Some)
}

#[derive(Deserialize)]
pub struct Said<'a> {
    pub role: Role,
    #[serde(borrow)]
    pub content: Block<'a>,
}

#[derive(Deserialize)]
pub struct Expanded<'a> {
    #[serde(borrow)]
    pub messages: Vec<Said<'a>>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Contents<'a> {
    #[serde(borrow, rename = "uri")]
    _uri: Text<'a>,
    pub text: Option<Text<'a>>,
    pub blob: Option<Text<'a>>,
}

#[derive(Deserialize)]
pub struct Read<'a> {
    #[serde(borrow)]
    pub contents: Vec<Contents<'a>>,
}

#[derive(Deserialize)]
pub struct Frontmatter {
    pub name: String,
    pub description: String,
}

#[derive(Deserialize)]
pub struct SkillFile {
    pub uri: String,
    pub digest: String,
    pub size: u64,
}

#[derive(Deserialize)]
pub enum Dynamic {
    #[serde(rename = "dynamic")]
    Dynamic,
}

#[derive(Deserialize)]
#[serde(untagged)]
pub enum SkillFiles {
    Listed(Vec<SkillFile>),
    Unlisted(Dynamic),
}

#[derive(Deserialize)]
pub struct Skill {
    pub uri: String,
    pub frontmatter: Frontmatter,
    pub resources: SkillFiles,
}

impl Skill {
    pub fn directory(&self) -> &str {
        self.uri.strip_suffix("SKILL.md").unwrap_or(&self.uri)
    }

    pub fn files(&self) -> Option<&[SkillFile]> {
        match &self.resources {
            SkillFiles::Listed(files) => Some(files),
            SkillFiles::Unlisted(Dynamic::Dynamic) => None,
        }
    }
}

#[derive(Deserialize)]
pub struct GotSkill {
    pub skill: Skill,
}
