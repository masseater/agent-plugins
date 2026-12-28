import { enableCompileCache, setSourceMapsSupport } from "node:module";
import { c as sha256Of, n as localStore$1, o as layer, s as reasonOf$1 } from "./local-state-dda0a95d.js";
import { $ as map$2, $a as exists, $i as isArray, Ai as toMillis, Bi as every$1, Ca as zip, Cs as ownEnumerableKeys, Da as fail, Es as pipeArguments, F as fn, Fi as dedupe, Ft as suspend, Gi as flatMap$1, H as fromOption, Hi as findFirst, Ht as transposeOption, Ia as succeed, Ii as drop, Ji as get, Ki as flatten, Ks as pipe, L as forEach, La as try_, Li as dropWhile, M as filterOrFail, Ma as isSuccess, N as flatMap$2, Ni as chunksOf, Nt as succeed$1, Pi as contains, Qa as contains$1, Qi as headNonEmpty, Sa as takeWhile, Ui as findFirstIndex, Us as identity, Vi as filter$1, Vs as dual, W as gen, X as logError, Xi as groupBy, Yi as getSomes, Za as all, Zi as head, _n as effectContext, _o as toArray, _s as isTruthy, aa as last, ao as fromUndefinedOr, ba as tailNonEmpty, bn as provide$1, bs as not, ca as map$1, cs as isNotUndefined, da as matchLeft, eo as filter, fa as matchRight, fo as map, fs as isObject, ft as orDie, ga as reduce, go as some, ha as range, hn as build, ho as orElse$2, hs as isString, ht as provide, ia as join, io as fromNullishOr, ja as isResult, ka as getSuccess, la as mapAccum, ln as spaced, lo as isSome, mo as none, na as isReadonlyArrayEmpty, no as flatMap, ns as hasProperty, oa as lastNonEmpty, oo as getOrElse, po as match, pt as orElseSucceed, qi as fromIterable, ra as isReadonlyArrayNonEmpty, ro as flatMapNullishOr, to as firstSomeOf, tt as mapError, uo as liftPredicate, va as some$1, vs as isUndefined, wa as zipWith, wn as unwrap, xa as take, xi as fromInputUnsafe, xn as provideMerge, zt as tapError } from "./PlatformError.js";
import { S as run, h as make, i as decodeText, r as FileSystem, t as layer$1, y as mkString } from "./NodeFileSystem.js";
import { i as Path, t as layer$2 } from "./NodePath.js";
import { E as values, S as keys, T as toEntries, a as argumentKind, b as get$1, d as Stdio, i as String$2, n as provide$2, o as isParam, s as variadic$1, t as make$1, w as map$3, x as isEmptyRecord, y as filter$2 } from "./Command.js";
import { $ as decodeUnknownOption, At as takeRight, B as NullOr, Ct as padStart, Dt as split, Et as slice, F as Int, Ft as isLessThan, G as TaggedError, H as String$3, I as Json, It as max, J as Union, L as Literal, Lt as multiply, Mt as trim, Nt as trimStart, O as ArraySchema, Ot as startsWith, P as Finite, Pt as isGreaterThan, Q as decodeUnknownEffect, R as Literals, St as length, Tt as replaceAll, V as Record, Vt as currentTimeMillis, W as Struct, X as check, Y as Unknown, Z as decodeEffect, _t as endsWith, a as SqlClient, at as isEndingWith, bt as isEmpty, ct as isStartingWith, d as SqlError, dt as optionalKey, et as encodeEffect, f as classifySqliteError, gt as codePointAt, jt as toLowerCase, k as Boolean, kt as takeLeft, lt as makeFilter, n as layerSql, nt as fromJsonString, ot as isMaxLength, r as toSchemaStore, rt as is, st as isPattern, t as KeyValueStore, tt as encodeUnknownOption, u as ConnectionError, ut as optional, v as NonEmptyString, vt as includes, wt as replace, xt as isNonEmpty, yt as indexOf, z as NonEmptyArray, zt as sumAll } from "./KeyValueStore.js";
import { homedir } from "node:os";
enableCompileCache();
setSourceMapsSupport(true, { nodeModules: true });
const { launch } = await import("./run-main-43912fc3.js");
const start = launch;
const ValueMatcherProto = {
	["~effect/Match/Matcher"]: {
		_input: identity,
		_filters: identity,
		_result: identity,
		_return: identity,
		_flavor: identity
	},
	_tag: "ValueMatcher",
	add(_case) {
		if (isSuccess(this.value)) return this;
		if (_case._tag === "When" && _case.guard(this.provided) === true) return makeValueMatcher(this.provided, succeed(_case.evaluate(this.provided)));
		else if (_case._tag === "Not" && _case.guard(this.provided) === false) return makeValueMatcher(this.provided, succeed(_case.evaluate(this.provided)));
		return this;
	},
	pipe() {
		return pipeArguments(this, arguments);
	}
};
function makeValueMatcher(provided, value) {
	const matcher = Object.create(ValueMatcherProto);
	matcher.provided = provided;
	matcher.value = value;
	return matcher;
}
const makeWhen = (guard, evaluate) => ({
	_tag: "When",
	guard,
	evaluate
});
const matches = (_case, input) => _case.guard(input) === (_case._tag === "When");
const makePredicate = (pattern) => {
	if (typeof pattern === "function") return pattern;
	else if (Array.isArray(pattern)) {
		const predicates = pattern.map(makePredicate);
		const len = predicates.length;
		return (u) => {
			if (!Array.isArray(u) || u.length < len) return false;
			for (let i = 0; i < len; i++) if (predicates[i](u[i]) === false) return false;
			return true;
		};
	} else if (pattern !== null && typeof pattern === "object") {
		const keysAndPredicates = ownEnumerableKeys(pattern).map((key) => [key, makePredicate(pattern[key])]);
		const len = keysAndPredicates.length;
		return (u) => {
			if (typeof u !== "object" || u === null) return false;
			for (let i = 0; i < len; i++) {
				const [key, predicate] = keysAndPredicates[i];
				if (!(key in u) || predicate(u[key]) === false) return false;
			}
			return true;
		};
	}
	return (u) => u === pattern;
};
const value$1 = (i) => makeValueMatcher(i, fail(i));
const when$2 = (pattern, f) => (self) => self.add(makeWhen(makePredicate(pattern), f));
const discriminators$1 = (field) => (fields) => {
	const predicate = makeWhen((arg) => arg != null && Object.hasOwn(fields, arg[field]) && fields[arg[field]] !== void 0, (data, ...args) => fields[data[field]](data, ...args));
	return (self) => self.add(predicate);
};
const orElse$1 = (f) => (self) => {
	const toResult = result(self);
	if (isResult(toResult)) return toResult._tag === "Success" ? toResult.success : f(toResult.failure);
	const forwardArgs = self.forwardArgs;
	return (...args) => {
		const a = toResult(...args);
		return isSuccess(a) ? a.success : forwardArgs ? f(a.failure, ...args) : f(a.failure);
	};
};
const result = (self) => {
	if (self._tag === "ValueMatcher") return self.value;
	const forwardArgs = self.forwardArgs;
	const len = self.cases.length;
	if (len === 1) {
		const _case = self.cases[0];
		return (...args) => {
			const input = self.select(...args);
			if (matches(_case, input)) return succeed(forwardArgs ? _case.evaluate(input, ...args) : _case.evaluate(input));
			return fail(input);
		};
	}
	return (...args) => {
		const input = self.select(...args);
		for (let i = 0; i < len; i++) {
			const _case = self.cases[i];
			if (matches(_case, input)) return succeed(forwardArgs ? _case.evaluate(input, ...args) : _case.evaluate(input));
		}
		return fail(input);
	};
};
const value = value$1;
const when$1 = when$2;
const discriminators = discriminators$1;
const orElse = orElse$1;
const String$1 = (name) => String$2(argumentKind, name);
const variadic = dual((args) => isParam(args[0]), (self, options) => variadic$1(self, options));
const baseFields = {
	session_id: String$3,
	transcript_path: String$3,
	cwd: String$3,
	prompt_id: optionalKey(String$3),
	permission_mode: optionalKey(String$3),
	agent_id: optionalKey(String$3),
	agent_type: optionalKey(String$3),
	effort: Struct({ level: String$3 }).pipe(optionalKey),
	model: optionalKey(String$3),
	context_window: Struct({ context_window_size: Finite }).pipe(optionalKey)
};
const McpServerProvenance = Struct({
	name: String$3,
	source: String$3
});
const PERMISSION_DECISION = {
	allow: "allow",
	deny: "deny",
	ask: "ask",
	defer: "defer",
	continue: "continue"
};
const PermissionBehavior = Literals([
	PERMISSION_DECISION.allow,
	PERMISSION_DECISION.deny,
	PERMISSION_DECISION.ask
]);
const PermissionUpdateDestination = Literals([
	"userSettings",
	"projectSettings",
	"localSettings",
	"session",
	"cliArg"
]);
const PermissionMode = Literals([
	"default",
	"acceptEdits",
	"bypassPermissions",
	"plan",
	"dontAsk",
	"auto"
]);
const PermissionRuleValue = Struct({
	toolName: String$3,
	ruleContent: optionalKey(String$3)
});
const rulesFields = {
	rules: ArraySchema(PermissionRuleValue),
	behavior: PermissionBehavior,
	destination: PermissionUpdateDestination
};
const directoriesFields = {
	directories: ArraySchema(String$3),
	destination: PermissionUpdateDestination
};
const PermissionUpdate = Union([
	Struct({
		type: Literal("addRules"),
		...rulesFields
	}),
	Struct({
		type: Literal("replaceRules"),
		...rulesFields
	}),
	Struct({
		type: Literal("removeRules"),
		...rulesFields
	}),
	Struct({
		type: Literal("setMode"),
		mode: PermissionMode,
		destination: PermissionUpdateDestination
	}),
	Struct({
		type: Literal("addDirectories"),
		...directoriesFields
	}),
	Struct({
		type: Literal("removeDirectories"),
		...directoriesFields
	})
]);
const BackgroundTaskSummary = Struct({
	id: String$3,
	type: String$3,
	status: String$3,
	description: String$3,
	command: optionalKey(String$3),
	agent_type: optionalKey(String$3),
	server: optionalKey(String$3),
	tool: optionalKey(String$3),
	name: optionalKey(String$3)
});
const SessionCronSummary = Struct({
	id: String$3,
	schedule: String$3,
	recurring: Boolean,
	prompt: String$3
});
const ElicitationAction = Literals([
	"accept",
	"decline",
	"cancel"
]);
const ElicitationMode = Literals(["form", "url"]);
const JsonObject$1 = Record(String$3, Unknown);
const CompactTrigger = Literals(["manual", "auto"]);
const OptionalString$3 = optionalKey(String$3);
const OptionalFinite$1 = optionalKey(Finite);
const event = (name, fields) => Struct({
	...baseFields,
	hook_event_name: Literal(name),
	...fields
}).annotate({ identifier: `${name}Input` });
const OptionalMcpServer = optionalKey(McpServerProvenance);
const PromptSource = Literals([
	"user",
	"sdk",
	"system",
	"loop_wakeup",
	"schedule_wakeup",
	"poll_event"
]).pipe(optionalKey);
const PromptAttachments = Struct({
	type: Literals(["image", "document"]),
	media_type: OptionalString$3,
	file_path: OptionalString$3
}).pipe(ArraySchema, optionalKey);
const BatchedToolCall = Struct({
	tool_name: String$3,
	tool_input: Unknown,
	tool_use_id: String$3,
	tool_response: optionalKey(Unknown)
});
const SkillCommand = Struct({ command: String$3 });
const toolCall = {
	tool_name: String$3,
	tool_input: Unknown,
	tool_use_id: String$3,
	mcp_server: OptionalMcpServer
};
const modelSwitch = {
	from_model: String$3,
	to_model: String$3,
	requested_model: String$3.pipe(NullOr),
	context_tokens: Finite,
	prompt_cache_warm: Boolean,
	cache_ttl: Literals(["5m", "1h"]),
	estimated_cache_write_usd: Finite,
	pricing: Literals([
		"configured",
		"catalog",
		"default"
	])
};
const stopping = {
	stop_hook_active: Boolean,
	last_assistant_message: OptionalString$3,
	background_tasks: BackgroundTaskSummary.pipe(ArraySchema, optionalKey),
	session_crons: SessionCronSummary.pipe(ArraySchema, optionalKey)
};
const subagent = {
	agent_id: String$3,
	agent_type: String$3
};
const task = {
	task_id: String$3,
	task_subject: String$3,
	task_description: OptionalString$3,
	teammate_name: OptionalString$3,
	team_name: OptionalString$3
};
const subagentStart = Struct({
	...baseFields,
	hook_event_name: Literal("SubagentStart"),
	...subagent
});
const subagentStop = Struct({
	...baseFields,
	hook_event_name: Literal("SubagentStop"),
	...stopping,
	...subagent,
	agent_transcript_path: String$3
});
const HookInputs = {
	PreToolUse: event("PreToolUse", toolCall),
	PostToolUse: event("PostToolUse", {
		...toolCall,
		tool_response: Unknown,
		duration_ms: OptionalFinite$1
	}),
	PostToolUseFailure: event("PostToolUseFailure", {
		...toolCall,
		error: String$3,
		is_interrupt: optionalKey(Boolean),
		duration_ms: OptionalFinite$1
	}),
	PostToolBatch: event("PostToolBatch", { tool_calls: ArraySchema(BatchedToolCall) }),
	Notification: event("Notification", {
		message: String$3,
		title: OptionalString$3,
		notification_type: String$3
	}),
	UserPromptSubmit: event("UserPromptSubmit", {
		prompt: String$3,
		source: PromptSource,
		session_title: OptionalString$3,
		attachments: PromptAttachments
	}),
	UserPromptExpansion: event("UserPromptExpansion", {
		expansion_type: Literals(["slash_command", "mcp_prompt"]),
		command_name: String$3,
		command_args: String$3,
		command_source: OptionalString$3,
		prompt: String$3
	}),
	SessionStart: event("SessionStart", {
		source: Literals([
			"startup",
			"resume",
			"clear",
			"compact",
			"fork"
		]),
		session_title: OptionalString$3,
		seconds_since_last_response: OptionalFinite$1,
		context_tokens: OptionalFinite$1,
		prompt_cache_likely_expired: optionalKey(Boolean),
		estimated_cache_write_usd: OptionalFinite$1
	}),
	SessionEnd: event("SessionEnd", { reason: Literals([
		"clear",
		"resume",
		"logout",
		"prompt_input_exit",
		"other"
	]) }),
	Stop: event("Stop", stopping),
	StopFailure: event("StopFailure", {
		error: Literals([
			"authentication_failed",
			"oauth_org_not_allowed",
			"account_on_hold",
			"verification_required",
			"billing_error",
			"rate_limit",
			"overloaded",
			"invalid_request",
			"model_not_found",
			"server_error",
			"unknown",
			"max_output_tokens",
			"cloud_credential_error"
		]),
		error_details: OptionalString$3,
		last_assistant_message: OptionalString$3
	}),
	Interrupt: event("Interrupt", {
		source: Literals([
			"user",
			"session",
			"system"
		]),
		reason: Literals([
			"stop",
			"permission_denied",
			"rewind",
			"other"
		]),
		via: Literals(["terminal", "client"]).pipe(optionalKey)
	}),
	SubagentStart: subagentStart.annotate({ identifier: "SubagentStartInput" }),
	SubagentStop: subagentStop.annotate({ identifier: "SubagentStopInput" }),
	PreCompact: event("PreCompact", {
		trigger: CompactTrigger,
		custom_instructions: String$3.pipe(NullOr)
	}),
	PostCompact: event("PostCompact", {
		trigger: CompactTrigger,
		compact_summary: String$3
	}),
	PreModelSwitch: event("PreModelSwitch", {
		...modelSwitch,
		source: Literals([
			"command",
			"picker",
			"sdk"
		])
	}),
	PostModelSwitch: event("PostModelSwitch", {
		...modelSwitch,
		source: Literals([
			"command",
			"picker",
			"sdk",
			"auto",
			"resume"
		])
	}),
	PermissionRequest: event("PermissionRequest", {
		tool_name: String$3,
		tool_input: Unknown,
		permission_suggestions: PermissionUpdate.pipe(ArraySchema, optionalKey),
		mcp_server: OptionalMcpServer
	}),
	PermissionDenied: event("PermissionDenied", {
		...toolCall,
		reason: String$3
	}),
	Setup: event("Setup", { trigger: Literals(["init", "maintenance"]) }),
	TeammateIdle: event("TeammateIdle", {
		teammate_name: String$3,
		team_name: String$3
	}),
	TaskCreated: event("TaskCreated", task),
	TaskCompleted: event("TaskCompleted", task),
	Elicitation: event("Elicitation", {
		mcp_server_name: String$3,
		message: String$3,
		mode: ElicitationMode.pipe(optionalKey),
		url: OptionalString$3,
		elicitation_id: OptionalString$3,
		requested_schema: JsonObject$1.pipe(optionalKey)
	}),
	ElicitationResult: event("ElicitationResult", {
		mcp_server_name: String$3,
		elicitation_id: OptionalString$3,
		mode: ElicitationMode.pipe(optionalKey),
		action: ElicitationAction,
		content: JsonObject$1.pipe(optionalKey)
	}),
	ConfigChange: event("ConfigChange", {
		source: Literals([
			"user_settings",
			"project_settings",
			"local_settings",
			"policy_settings",
			"skills"
		]),
		file_path: OptionalString$3
	}),
	WorktreeCreate: event("WorktreeCreate", { name: String$3 }),
	WorktreeRemove: event("WorktreeRemove", { worktree_path: String$3 }),
	InstructionsLoaded: event("InstructionsLoaded", {
		file_path: String$3,
		memory_type: Literals([
			"User",
			"Project",
			"Local",
			"Managed"
		]),
		load_reason: Literals([
			"session_start",
			"nested_traversal",
			"path_glob_match",
			"include",
			"compact"
		]),
		globs: String$3.pipe(ArraySchema, optionalKey),
		trigger_file_path: OptionalString$3,
		parent_file_path: OptionalString$3
	}),
	CwdChanged: event("CwdChanged", {
		old_cwd: String$3,
		new_cwd: String$3
	}),
	FileChanged: event("FileChanged", {
		file_path: String$3,
		event: Literals([
			"change",
			"add",
			"unlink"
		])
	}),
	DirectoryAdded: event("DirectoryAdded", {
		directory: String$3,
		source: Literals(["slash_command", "register_repo_root"])
	}),
	MessageDisplay: event("MessageDisplay", {
		turn_id: String$3,
		message_id: String$3,
		index: Finite,
		final: Boolean,
		delta: String$3
	}),
	PreSkillShellCommand: event("PreSkillShellCommand", {
		tool_name: String$3,
		tool_input: SkillCommand,
		tool_use_id: String$3,
		command_name: String$3,
		command_source: OptionalString$3,
		invoked_by: Literals([
			"user",
			"claude",
			"other"
		])
	})
};
const EVERYTHING = new Set(["", "*"]);
const NAME_LIST = /^[\w ,|-]+$/u;
const NAME_SEPARATOR = /[,|]/u;
const everything = () => true;
const matcherNames = (matcher) => pipe(liftPredicate(matcher, (text) => NAME_LIST.test(text)), map(split(NAME_SEPARATOR)), map(map$1(trim)));
const FLAGS = ["u", ""];
const regexOf = (matcher) => pipe(FLAGS, map$1((flags) => getSuccess(try_(() => new RegExp(matcher, flags)))), firstSomeOf);
const isMatcher = (matcher) => EVERYTHING.has(matcher) || isSome(regexOf(matcher));
const byPattern = (matcher) => match(regexOf(matcher), {
	onNone: () => everything,
	onSome: (regex) => (value) => regex.test(value)
});
const matchesOf = (matcher) => {
	if (EVERYTHING.has(matcher)) return everything;
	return match(matcherNames(matcher), {
		onNone: () => byPattern(matcher),
		onSome: (names) => (value) => contains(names, value)
	});
};
const CommandHandler = Struct({
	type: Literal("command"),
	command: String$3,
	timeout: optionalKey(Finite)
});
const MatchedHandlers = Struct({
	matcher: optionalKey(String$3),
	hooks: ArraySchema(CommandHandler)
});
const Handlers = ArraySchema(CommandHandler).pipe(optionalKey);
const Matched = ArraySchema(MatchedHandlers).pipe(optionalKey);
const AntigravityHookGroupSchema = Struct({
	enabled: optionalKey(Boolean),
	SessionStart: Handlers,
	PreToolUse: Matched,
	PostToolUse: Matched,
	PreInvocation: Handlers,
	PostInvocation: Handlers,
	Stop: Handlers
});
const AntigravityHooksFileSchema = Record(String$3, AntigravityHookGroupSchema);
const FLAT_EVENT = {
	SessionStart: "SessionStart",
	PreInvocation: "PreInvocation",
	PostInvocation: "PostInvocation",
	Stop: "Stop"
};
FLAT_EVENT.SessionStart, FLAT_EVENT.PreInvocation, FLAT_EVENT.PostInvocation, FLAT_EVENT.Stop;
const TOOL_EVENT = {
	PreToolUse: "PreToolUse",
	PostToolUse: "PostToolUse"
};
const TOOL_EVENTS = [TOOL_EVENT.PreToolUse, TOOL_EVENT.PostToolUse];
const MANIFEST_SCHEMA_URL$1 = "https://antigravity.google/schemas/v1/plugin.json";
const OptionalString$2$1 = optionalKey(String$3);
const Author$2 = Struct({
	name: OptionalString$2$1,
	email: OptionalString$2$1,
	url: OptionalString$2$1
});
const AntigravityManifestSchema = Struct({
	$schema: Literal(MANIFEST_SCHEMA_URL$1),
	name: String$3,
	description: OptionalString$2$1,
	version: OptionalString$2$1,
	author: Author$2.pipe(optionalKey),
	homepage: OptionalString$2$1,
	repository: OptionalString$2$1,
	license: OptionalString$2$1,
	keywords: String$3.pipe(ArraySchema, optionalKey)
});
const MCP_PREFIX = "mcp__";
const MCP_SEPARATOR = "__";
const EAGER_MCP_PREFIX = "mcp_";
const LAZY_MCP = "call_mcp_tool";
const ANY_EAGER_MCP = "mcp_.*";
const NAMES = {
	Bash: ["run_command"],
	Read: ["read_file"],
	Write: ["write_file"],
	Edit: ["edit_file"],
	WebSearch: ["search_web"],
	AskUserQuestion: ["ask_question"],
	Skill: ["lookup_skill", "lookup_skills"]
};
const CLAUDE_NAMES = {
	run_command: "Bash",
	read_file: "Read",
	write_file: "Write",
	edit_file: "Edit",
	search_web: "WebSearch",
	ask_question: "AskUserQuestion",
	lookup_skill: "Skill",
	lookup_skills: "Skill"
};
const KNOWN_CLAUDE_TOOLS = keys(NAMES);
const START$2 = 0;
const EAGER_MCP_SEPARATOR = "_";
const splitPrefixed = (prefix, separator, tool) => {
	if (!startsWith(prefix)(tool)) return none();
	const rest = slice(prefix.length)(tool);
	return pipe(indexOf(separator)(rest), flatMap((at) => {
		const server = slice(START$2, at)(rest);
		const name = slice(at + separator.length)(rest);
		return liftPredicate([server, name], () => isNonEmpty(server) && isNonEmpty(name));
	}));
};
const antigravityToolsOf = (tool) => pipe(get$1(NAMES, tool), orElse$2(() => pipe(splitPrefixed(MCP_PREFIX, MCP_SEPARATOR, tool), map(([server, name]) => [LAZY_MCP, `${EAGER_MCP_PREFIX}${server}_${name}`]))), getOrElse(() => []));
const ANY_MCP_TOOL = [LAZY_MCP, ANY_EAGER_MCP];
const stringArg = (args, key) => pipe(get$1(args, key), filter((value) => typeof value === "string"), getOrElse(() => ""));
const eagerMcpName = (tool) => map(splitPrefixed(EAGER_MCP_PREFIX, EAGER_MCP_SEPARATOR, tool), ([server, name]) => `${MCP_PREFIX}${server}${MCP_SEPARATOR}${name}`);
const claudeToolOf = (tool, args) => {
	if (tool === LAZY_MCP) return `${MCP_PREFIX}${stringArg(args, "ServerName")}${MCP_SEPARATOR}${stringArg(args, "ToolName")}`;
	return pipe(get$1(CLAUDE_NAMES, tool), orElse$2(() => eagerMcpName(tool)), getOrElse(() => tool));
};
const defined = (entries) => pipe(entries, filter$2(isNotUndefined));
const objectArg = (args, key) => pipe(get$1(args, key), filter((value) => typeof value === "object" && value !== null && !isArray(value)), getOrElse(() => ({})));
const claudeToolInputOf = (tool, args) => {
	switch (tool) {
		case "run_command": return { command: stringArg(args, "CommandLine") };
		case "read_file": return defined({
			file_path: stringArg(args, "Path"),
			offset: args["StartLine"]
		});
		case "write_file": return {
			file_path: stringArg(args, "Path"),
			content: stringArg(args, "Content")
		};
		case "edit_file": return {
			file_path: stringArg(args, "Path"),
			old_string: stringArg(args, "Target"),
			new_string: stringArg(args, "Replacement")
		};
		case LAZY_MCP: return objectArg(args, "Arguments");
		default: return args;
	}
};
const MANIFEST_SCHEMA_URL = "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json";
const Name = String$3.pipe(check(isMaxLength(64), isPattern(/^[a-z0-9]+(?:[.-][a-z0-9]+)*$/u, { expected: "lowercase letters and digits joined by single hyphens or periods, because clients of Agent Plugins reject a plugin with any other name" })));
const OptionalString$1$1 = optionalKey(String$3);
const Author$1 = Struct({
	name: OptionalString$1$1,
	email: OptionalString$1$1,
	url: OptionalString$1$1
});
const AgentPluginsManifestSchema = Struct({
	$schema: Literal(MANIFEST_SCHEMA_URL),
	name: Name,
	description: OptionalString$1$1,
	version: OptionalString$1$1,
	author: Author$1.pipe(optionalKey),
	homepage: OptionalString$1$1,
	repository: OptionalString$1$1,
	license: OptionalString$1$1,
	keywords: String$3.pipe(ArraySchema, optionalKey)
});
const WIDTH = 100;
const STEP$1 = 2;
const AFTER_CLOSE = 1;
const CLOSING = "]";
const TRAILING_COMMA = ",";
const START$1 = 0;
const indentOf = (line) => length(line) - length(trimStart(line));
const isPrimitiveAt = (indent) => (line) => indentOf(line) === indent && !endsWith("{")(line) && !endsWith("[")(line);
const closeOf = (rest, indent) => findFirstIndex(rest, (line) => indentOf(line) === indent && startsWith(CLOSING)(trimStart(line)));
const withoutTrailingComma = (item) => {
	const trimmed = trim(item);
	if (endsWith(TRAILING_COMMA)(trimmed)) return slice(START$1, trimmed.length - 1)(trimmed);
	return trimmed;
};
const inlineOf = (head, rest, close) => {
	const items = take(rest, close);
	const itemIndent = indentOf(head) + STEP$1;
	const closing = pipe(get(rest, close), map(trim), getOrElse(() => CLOSING));
	const line = `${head}${pipe(items, map$1(withoutTrailingComma), join(", "))}${closing}`;
	return liftPredicate(line, () => isReadonlyArrayNonEmpty(items) && pipe(items, every$1(isPrimitiveAt(itemIndent))) && length(line) <= WIDTH);
};
const collapsed = (lines) => matchLeft(lines, {
	onEmpty: () => [],
	onNonEmpty: (head, rest) => {
		const inline = pipe(liftPredicate(head, endsWith("[")), flatMap(() => closeOf(rest, indentOf(head))), flatMap((close) => pipe(inlineOf(head, rest, close), map((line) => [line, ...collapsed(drop(rest, close + AFTER_CLOSE))]))));
		return getOrElse(inline, () => [head, ...collapsed(rest)]);
	}
});
const formatted$1 = (json) => pipe(split(json, "\n"), collapsed, join("\n"));
const OptionalString$4 = optionalKey(String$3);
const OptionalBoolean$2 = optionalKey(Boolean);
const OptionalFinite = optionalKey(Finite);
const DefaultValue = Union([
	String$3,
	Finite,
	Boolean,
	ArraySchema(String$3)
]);
const UserConfigOptionSchema = Struct({
	type: Literals([
		"string",
		"number",
		"boolean",
		"directory",
		"file"
	]),
	title: String$3,
	description: String$3,
	required: OptionalBoolean$2,
	default: DefaultValue.pipe(optionalKey),
	options: String$3.pipe(ArraySchema, optionalKey),
	multiple: OptionalBoolean$2,
	sensitive: OptionalBoolean$2,
	min: OptionalFinite,
	max: OptionalFinite
});
const Author = Struct({
	name: String$3,
	email: OptionalString$4,
	url: OptionalString$4
});
const Dependency = Union([String$3, Struct({
	name: String$3,
	version: OptionalString$4,
	marketplace: OptionalString$4
})]);
const manifestFields = {
	author: Author.pipe(optionalKey),
	homepage: OptionalString$4,
	repository: OptionalString$4,
	license: OptionalString$4,
	keywords: String$3.pipe(ArraySchema, optionalKey),
	types: OptionalString$4,
	userConfig: Record(String$3, UserConfigOptionSchema).pipe(optionalKey),
	mcpServers: Record(String$3, Unknown).pipe(optionalKey),
	dependencies: Dependency.pipe(ArraySchema, optionalKey)
};
const ManifestFieldsSchema = Struct(manifestFields);
const sharedFields = (manifest, { description, version }) => {
	const { author, homepage, repository, license, keywords } = manifest ?? {};
	return pipe({
		description,
		version,
		author,
		homepage,
		repository,
		license,
		keywords
	}, filter$2(isNotUndefined));
};
const PluginManifestSchema = Struct({
	name: String$3,
	description: OptionalString$4,
	version: OptionalString$4,
	...manifestFields,
	hooks: OptionalString$4
});
const CommandHook = Struct({
	type: Literal("command"),
	command: String$3,
	args: ArraySchema(String$3),
	timeout: OptionalFinite,
	async: optionalKey(Literal(true)),
	onFailure: optionalKey(Literal("block"))
});
const HookGroupSchema = Struct({
	matcher: OptionalString$4,
	hooks: ArraySchema(CommandHook)
});
const HooksFileSchema = Struct({
	modules: String$3.pipe(ArraySchema, optionalKey),
	hooks: Record(String$3, ArraySchema(HookGroupSchema))
});
const MANIFEST_FILE$1 = "plugin.json";
const encodeManifest$2 = encodeEffect(fromJsonString(AgentPluginsManifestSchema, { space: 2 }));
const agentPluginsFiles = fn(function* agentPluginsFiles(plugin, { name, ...described }) {
	const manifest = yield* encodeManifest$2({
		$schema: MANIFEST_SCHEMA_URL,
		name,
		...sharedFields(plugin.manifest, described)
	});
	return [{
		path: MANIFEST_FILE$1,
		text: `${formatted$1(manifest)}\n`
	}];
});
const ALL_TOOLS = new Set(["", "*"]);
const MCP_WORD = "mcp";
const when = (condition) => liftPredicate(true, () => condition);
const patternOf = (name) => match(when(contains(ANY_MCP_TOOL, name)), {
	onNone: () => RegExp.escape(name),
	onSome: () => name
});
const anchored = (names) => pipe(liftPredicate(dedupe(names), isReadonlyArrayNonEmpty), map((list) => `^(${pipe(list, map$1(patternOf), join("|"))})$`));
const EVERY_TOOL = some(none());
const someMatcher = (names) => map(anchored(names), some);
const fromTools = (tools) => someMatcher(pipe(tools, flatMap$1(antigravityToolsOf)));
const fromPattern = (matcher) => {
	const known = pipe(KNOWN_CLAUDE_TOOLS, filter$1(matchesOf(matcher)), flatMap$1(antigravityToolsOf));
	const hasMcp = pipe(matcher, toLowerCase, includes(MCP_WORD));
	const mcp = pipe(when(hasMcp), map(() => ANY_MCP_TOOL), getOrElse(() => []));
	return someMatcher([...known, ...mcp]);
};
const fromMatcher = (matcher) => {
	if (ALL_TOOLS.has(matcher)) return EVERY_TOOL;
	return match(matcherNames(matcher), {
		onNone: () => fromPattern(matcher),
		onSome: fromTools
	});
};
const matcherOf$1 = (trigger) => pipe(fromUndefinedOr(trigger.tools), match({
	onSome: fromTools,
	onNone: () => pipe(fromUndefinedOr(trigger.matcher), match({
		onNone: () => EVERY_TOOL,
		onSome: fromMatcher
	}))
}));
const taggedError$2 = TaggedError;
var HookOutsidePlugin = class extends taggedError$2()("HookOutsidePlugin", {
	hook: String$3,
	root: String$3
}) {};
const HOOKS_DIR = "hooks/";
const PLUGIN_ROOT = `\${CLAUDE_PLUGIN_ROOT}`;
const HOOKS_DIR_LENGTH = length(HOOKS_DIR);
const rootOf = (entry) => new URL(".", entry).href;
const moduleIn = (root, hook) => pipe(liftPredicate(hook.entry, startsWith(root)), map(slice(root.length)), fromOption, mapError(() => HookOutsidePlugin.make({
	hook: hook.entry,
	root
})));
const triggerOf = (on) => (event) => pipe(fromUndefinedOr(on[event]), map((trigger) => [event, trigger]));
const triggersOf = (on) => pipe(keys(HookInputs), map$1(triggerOf(on)), getSomes);
const timeoutOf = (hook, trigger) => firstSomeOf([fromUndefinedOr(trigger.timeout), fromUndefinedOr(hook.timeout)]);
const fromHooksDir = (module) => pipe(liftPredicate(module, startsWith(HOOKS_DIR)), map(slice(HOOKS_DIR_LENGTH)), getOrElse(() => `../${module}`));
const sessionStartTimeout = (least, timeout) => pipe(timeout, getOrElse(() => least), max(least));
const startsTheSession = (event) => event === "SessionStart";
const launchTimeoutOf = ({ sessionStartTimeout: least }, { event, timeout }) => pipe(liftPredicate(event, startsTheSession), match({
	onNone: () => timeout,
	onSome: () => some(sessionStartTimeout(least, timeout))
}));
const PROCESS_MILLIS_PER_SECOND = 900;
const millisOf = (seconds) => String(Math.floor(seconds * PROCESS_MILLIS_PER_SECOND));
const processTimeoutOf = (seconds) => `--process-timeout=${millisOf(seconds)}ms`;
const withinOf = (seconds) => `--within=${millisOf(seconds)}`;
const nodeFlagsOf = (hook, timeout) => [...hook.node ?? [], ...pipe(timeout, map(processTimeoutOf), toArray)];
const stopsOnFailure = (hook, event) => hook.onFailure === "block" && !startsTheSession(event);
const launcherArgsOf = ({ hook, module, event, timeout }) => {
	const limitOf = match(liftPredicate(event, startsTheSession), {
		onNone: () => withinOf,
		onSome: () => processTimeoutOf
	});
	return [
		fromHooksDir(module),
		...pipe(liftPredicate("--must-run", () => stopsOnFailure(hook, event)), toArray),
		...hook.node ?? [],
		...pipe(timeout, map(limitOf), toArray)
	];
};
const bundled = (hook) => isSome(fromUndefinedOr(hook.command));
const launchOf$1 = (module, hook) => match(fromUndefinedOr(hook.command), {
	onNone: () => ({
		file: module,
		args: []
	}),
	onSome: (command) => ({
		file: headNonEmpty(command),
		args: tailNonEmpty(command)
	})
});
const runOptionsOf = (hook, event) => ({
	...match(liftPredicate(hook.async, isTruthy), {
		onNone: () => ({}),
		onSome: () => ({ async: true })
	}),
	...match(liftPredicate(event, (name) => stopsOnFailure(hook, name)), {
		onNone: () => ({}),
		onSome: () => ({ onFailure: "block" })
	})
});
const startsSession = (hooks) => pipe(hooks, filter$1(not(bundled)), some$1((hook) => isSome(fromUndefinedOr(hook.on.SessionStart))));
const launcherOf = (plugin) => fromUndefinedOr(plugin.launcher);
const launcherAlone = (plugin) => pipe(launcherOf(plugin), filter(() => !startsSession(plugin.hooks ?? [])));
const perHook = (plugin, build) => {
	const root = rootOf(plugin.entry);
	const launcher = launcherOf(plugin);
	return forEach(plugin.hooks ?? [], (hook) => build(root, pipe(launcher, filter(() => !bundled(hook))), hook), { concurrency: 1 });
};
const ANTIGRAVITY_MANIFEST_FILE = ".antigravity-plugin/plugin.json";
const ANTIGRAVITY_HOOKS_FILE = "hooks.json";
const INDENT$1 = 2;
const PLAIN_WORD = /^[\w@%+=:,./-]+$/u;
const GROUP_EXTENSIONS = [
	".sh",
	".ts",
	".tsx",
	".mts",
	".mtsx",
	".cts",
	".ctsx",
	".js",
	".jsx",
	".mjs",
	".mjsx",
	".cjs",
	".cjsx"
];
const START = 0;
const SINGLE_QUOTE = "'";
const DOUBLE_QUOTE = "\"";
const EVENTS$2 = {
	SessionStart: FLAT_EVENT.SessionStart,
	PreToolUse: TOOL_EVENT.PreToolUse,
	PostToolUse: TOOL_EVENT.PostToolUse,
	UserPromptSubmit: FLAT_EVENT.PreInvocation,
	Stop: FLAT_EVENT.Stop
};
const TOOL_EVENT_SET = new Set(TOOL_EVENTS);
const quoted$1 = (word) => match(when(PLAIN_WORD.test(word)), {
	onNone: () => `'${replaceAll(SINGLE_QUOTE, String.raw`'\''`)(word)}'`,
	onSome: () => word
});
const commandLine = (words) => pipe(words, map$1(quoted$1), join(" "));
const handlerOf = (command, timeout) => ({
	type: "command",
	command,
	...match(timeout, {
		onNone: () => ({}),
		onSome: (seconds) => ({ timeout: seconds })
	})
});
const FAILURE_REASON = "A hook that guards this failed or did not finish in time, so it was stopped.";
const ANSWERS_ON_FAILURE = {
	PreToolUse: `{'decision':'deny','reason':'${FAILURE_REASON}'}`,
	UserPromptSubmit: `{'injectSteps':[{'errorMessage':{'userMessage':'${FAILURE_REASON}'}}],'terminationBehavior':'terminate'}`
};
const answeringOnFailure = ({ hook, event }) => (command) => pipe(fromUndefinedOr(ANSWERS_ON_FAILURE[event]), filter(() => stopsOnFailure(hook, event)), match({
	onNone: () => command,
	onSome: (answer) => `${command} || node -p "JSON.stringify(${answer})" || echo ${quoted$1(replaceAll(SINGLE_QUOTE, DOUBLE_QUOTE)(answer))}`
}));
const pathOf$1 = ({ script }) => `./${script}`;
const commandOf = (launcher) => (call) => pipe(match(launcher, {
	onNone: () => {
		const { file, args } = launchOf$1(call.module, call.hook);
		const flags = nodeFlagsOf(call.hook, call.timeout);
		return commandLine([
			"node",
			...flags,
			`./${file}`,
			...args
		]);
	},
	onSome: (found) => commandLine([
		"sh",
		pathOf$1(found),
		...launcherArgsOf(call)
	])
}), answeringOnFailure(call));
const entryOf = (event, trigger, handler) => match(when(TOOL_EVENT_SET.has(event)), {
	onNone: () => some({
		event,
		handler,
		matcher: none()
	}),
	onSome: () => map(matcherOf$1(trigger), (matcher) => ({
		event,
		handler,
		matcher
	}))
});
const handlersOf = (entries, event) => pipe(entries, filter$1((entry) => entry.event === event), map$1(({ handler }) => handler));
const matchedOf = (entries, event) => pipe(entries, filter$1((entry) => entry.event === event), map$1(({ handler, matcher }) => ({
	...match(matcher, {
		onNone: () => ({}),
		onSome: (text) => ({ matcher: text })
	}),
	hooks: [handler]
})));
const present = (items, field) => pipe(liftPredicate(items, isReadonlyArrayNonEmpty), match({
	onNone: () => ({}),
	onSome: field
}));
const groupOf$1 = (entries) => ({
	...present(handlersOf(entries, FLAT_EVENT.SessionStart), (list) => ({ SessionStart: list })),
	...present(matchedOf(entries, TOOL_EVENT.PreToolUse), (list) => ({ PreToolUse: list })),
	...present(matchedOf(entries, TOOL_EVENT.PostToolUse), (list) => ({ PostToolUse: list })),
	...present(handlersOf(entries, FLAT_EVENT.PreInvocation), (list) => ({ PreInvocation: list })),
	...present(handlersOf(entries, FLAT_EVENT.Stop), (list) => ({ Stop: list }))
});
const groupNameOf = (module) => pipe(GROUP_EXTENSIONS, findFirst((extension) => endsWith(extension)(module)), match({
	onNone: () => module,
	onSome: (extension) => slice(START, module.length - extension.length)(module)
}));
const DEFAULT_TIMEOUT = 30;
const limitOf = (hook, event, trigger) => pipe(timeoutOf(hook, trigger), orElse$2(() => liftPredicate(DEFAULT_TIMEOUT, () => stopsOnFailure(hook, event))));
const entriesOf = (hook, module, launcher) => pipe(triggersOf(hook.on), flatMap$1(([event, trigger]) => pipe(fromUndefinedOr(EVENTS$2[event]), flatMap((target) => {
	const timeout = limitOf(hook, event, trigger);
	const seconds = match(launcher, {
		onNone: () => timeout,
		onSome: (found) => launchTimeoutOf(found, {
			event,
			timeout
		})
	});
	const command = commandOf(launcher)({
		hook,
		module,
		event,
		timeout
	});
	return entryOf(target, trigger, handlerOf(command, seconds));
}), toArray)));
const namedEntriesOf = fn(function* namedEntriesOf(root, launcher, hook) {
	const module = yield* moduleIn(root, hook);
	const entries = entriesOf(hook, module, launcher);
	return [groupNameOf(launchOf$1(module, hook).file), entries];
});
const launcherEntries = (plugin) => pipe(launcherAlone(plugin), map((launcher) => [groupNameOf(launcher.script), [{
	event: FLAT_EVENT.SessionStart,
	handler: handlerOf(commandLine(["sh", pathOf$1(launcher)]), some(launcher.sessionStartTimeout)),
	matcher: none()
}]]), toArray);
const hooksFileOf$1 = fn(function* hooksFileOf(plugin) {
	const named = yield* perHook(plugin, namedEntriesOf);
	return pipe([...launcherEntries(plugin), ...named], groupBy(([name]) => name), map$3(flatMap$1(([, entries]) => entries)), filter$2(isReadonlyArrayNonEmpty), map$3(groupOf$1));
});
const encodeManifest$1 = encodeEffect(fromJsonString(AntigravityManifestSchema, { space: INDENT$1 }));
const encodeHooks$1 = encodeEffect(fromJsonString(AntigravityHooksFileSchema, { space: INDENT$1 }));
const manifestOf$1 = (plugin, { name, ...described }) => ({
	$schema: MANIFEST_SCHEMA_URL$1,
	name,
	...sharedFields(plugin.manifest, described)
});
const antigravityFiles = fn(function* antigravityFiles(plugin, fields) {
	const manifest = yield* encodeManifest$1(manifestOf$1(plugin, fields)).pipe(orDie);
	const hooks = yield* hooksFileOf$1(plugin);
	const hooksText = yield* pipe(liftPredicate(hooks, (file) => !isEmptyRecord(file)), map((file) => encodeHooks$1(file).pipe(orDie)), transposeOption);
	return [{
		path: ANTIGRAVITY_MANIFEST_FILE,
		text: `${formatted$1(manifest)}\n`
	}, ...match(hooksText, {
		onNone: () => [],
		onSome: (text) => [{
			path: ANTIGRAVITY_HOOKS_FILE,
			text: `${formatted$1(text)}\n`
		}]
	})];
});
const DEFAULT_HOOKS_FILE = "hooks/hooks.json";
const MANIFEST_FILE = ".claude-plugin/plugin.json";
const INDENT = 2;
const EXACT_CHARACTERS = new Set("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-");
const isExact = (tool) => pipe(tool, split(""), every$1((character) => EXACT_CHARACTERS.has(character)));
const escapedMatcher = (tools) => `^(${pipe(tools, map$1((tool) => RegExp.escape(tool)), join("|"))})$`;
const toolsMatcher = (tools) => pipe(liftPredicate(tools, every$1(isExact)), match({
	onNone: () => escapedMatcher(tools),
	onSome: join("|")
}));
const matcherOf = (trigger) => pipe(fromUndefinedOr(trigger.tools), map(toolsMatcher), orElse$2(() => fromUndefinedOr(trigger.matcher)));
const nodeCommand = ({ hook, module, event, timeout }) => {
	const { file, args } = launchOf$1(module, hook);
	return {
		command: "node",
		args: [
			...nodeFlagsOf(hook, timeout),
			`${PLUGIN_ROOT}/${file}`,
			...args
		],
		timeout,
		options: runOptionsOf(hook, event)
	};
};
const pathOf = ({ script }) => `${PLUGIN_ROOT}/${script}`;
const launcherCommand = (launcher, call) => ({
	command: "sh",
	args: [pathOf(launcher), ...launcherArgsOf(call)],
	timeout: pipe(call.timeout, flatMap(() => launchTimeoutOf(launcher, call))),
	options: runOptionsOf(call.hook, call.event)
});
const groupOf = (trigger, { command, args, timeout, options }) => {
	const entry = {
		type: "command",
		command,
		args,
		...match(timeout, {
			onNone: () => ({}),
			onSome: (seconds) => ({ timeout: seconds })
		}),
		...options
	};
	return {
		...match(matcherOf(trigger), {
			onNone: () => ({}),
			onSome: (text) => ({ matcher: text })
		}),
		hooks: [entry]
	};
};
const groupsOf = fn(function* groupsOf(root, launcher, hook) {
	const module = yield* moduleIn(root, hook);
	return pipe(triggersOf(hook.on), map$1(([event, trigger]) => {
		const call = {
			hook,
			module,
			event,
			timeout: timeoutOf(hook, trigger)
		};
		const command = match(launcher, {
			onNone: () => nodeCommand(call),
			onSome: (found) => launcherCommand(found, call)
		});
		return [event, groupOf(trigger, command)];
	}));
});
const launcherOnly = (plugin) => pipe(launcherAlone(plugin), map((launcher) => ["SessionStart", { hooks: [{
	type: "command",
	command: "sh",
	args: [pathOf(launcher)]
}] }]), toArray);
const modulesOf = (plugin) => pipe(fromUndefinedOr(plugin.modules), filter(isReadonlyArrayNonEmpty), match({
	onNone: () => ({}),
	onSome: (modules) => ({ modules })
}));
const hooksFileOf = fn(function* hooksFileOf(plugin) {
	const entries = yield* perHook(plugin, groupsOf);
	return pipe([launcherOnly(plugin), ...entries], flatten, groupBy(([event]) => event), map$3(map$1(([, group]) => group)), (grouped) => ({
		...modulesOf(plugin),
		hooks: grouped
	}));
});
const encodeManifest = encodeEffect(fromJsonString(PluginManifestSchema, { space: INDENT }));
const encodeHooks = encodeEffect(fromJsonString(HooksFileSchema, { space: INDENT }));
const manifestOf = (plugin, { name, description, version }, named) => ({
	name,
	...pipe({
		description,
		version
	}, filter$2(isNotUndefined)),
	...plugin.manifest,
	...match(named, {
		onNone: () => ({}),
		onSome: (path) => ({ hooks: `./${path}` })
	})
});
const hasHooksFile = (plugin) => isReadonlyArrayNonEmpty(plugin.hooks ?? []) || isReadonlyArrayNonEmpty(plugin.modules ?? []) || isSome(launcherOf(plugin));
const claudeFiles = fn(function* claudeFiles(plugin, fields) {
	const writesHooks = hasHooksFile(plugin);
	const hooksPath = plugin.hooksFile ?? "hooks/hooks.json";
	const named = pipe(liftPredicate(hooksPath, () => writesHooks), filter((path) => path !== DEFAULT_HOOKS_FILE));
	const manifest = yield* encodeManifest(manifestOf(plugin, fields, named)).pipe(orDie);
	const hooksText = yield* pipe(liftPredicate(plugin, () => writesHooks), map((data) => hooksFileOf(data).pipe(flatMap$2((file) => encodeHooks(file).pipe(orDie)))), transposeOption);
	return [{
		path: MANIFEST_FILE,
		text: `${formatted$1(manifest)}\n`
	}, ...match(hooksText, {
		onNone: () => [],
		onSome: (text) => [{
			path: hooksPath,
			text: `${formatted$1(text)}\n`
		}]
	})];
});
const Matcher = String$3.pipe(check(makeFilter(isMatcher, { expected: "a list of names or a valid regular expression, because Claude Code never runs a hook whose matcher it cannot read" })));
const TriggerSchema = Struct({
	timeout: optionalKey(Finite),
	tools: String$3.pipe(NonEmptyArray, optionalKey),
	matcher: Matcher.pipe(optionalKey)
});
const optionalTrigger = () => optionalKey(TriggerSchema);
const TriggersSchema = Struct(pipe(HookInputs, map$3(optionalTrigger)));
const HookDataSchema = Struct({
	entry: String$3,
	on: TriggersSchema,
	timeout: optionalKey(Finite),
	node: String$3.pipe(ArraySchema, optionalKey),
	command: String$3.pipe(NonEmptyArray, optionalKey),
	async: optionalKey(Boolean),
	onFailure: optionalKey(Literal("block"))
});
const LauncherScript = String$3.pipe(check(isStartingWith(HOOKS_DIR), isEndingWith(".sh")));
const LauncherSchema = Struct({
	script: LauncherScript,
	sessionStartTimeout: Finite
});
const PluginFileSchema = Struct({
	path: String$3,
	text: String$3
});
const PluginDataSchema = Struct({
	entry: String$3,
	hooks: HookDataSchema.pipe(ArraySchema, optionalKey),
	hooksFile: optionalKey(String$3),
	modules: String$3.pipe(ArraySchema, optionalKey),
	launcher: optionalKey(LauncherSchema),
	files: PluginFileSchema.pipe(ArraySchema, optionalKey),
	manifest: optionalKey(ManifestFieldsSchema)
});
const PluginModuleSchema = Struct({ plugin: PluginDataSchema });
const pluginFiles = fn(function* pluginFiles(plugin, fields) {
	const claude = yield* claudeFiles(plugin, fields);
	const antigravity = yield* antigravityFiles(plugin, fields);
	const portable = yield* agentPluginsFiles(plugin, fields);
	return [
		...claude,
		...antigravity,
		...portable,
		...plugin.files ?? []
	];
});
const decodeModule = decodeUnknownEffect(PluginModuleSchema);
fn(function* moduleFiles(loaded, fields) {
	const plugin = yield* decodeModule(loaded);
	return yield* pluginFiles(plugin.plugin, fields);
});
const deny = (reason) => ({ hookSpecificOutput: {
	hookEventName: "PreToolUse",
	permissionDecision: "deny",
	permissionDecisionReason: reason
} });
const defineHook = (hook) => hook;
const JsonObject = Record(String$3, Unknown);
const PermissionDecision = Literals([
	PERMISSION_DECISION.allow,
	PERMISSION_DECISION.deny,
	PERMISSION_DECISION.ask,
	PERMISSION_DECISION.defer
]);
const specific = (name, fields) => Struct({
	hookEventName: Literal(name),
	...fields
});
const OptionalString$2 = optionalKey(String$3);
const OptionalBoolean$1 = optionalKey(Boolean);
const OptionalUnknown = optionalKey(Unknown);
const OptionalObject = JsonObject.pipe(optionalKey);
const AllowRequest = Struct({
	behavior: Literal("allow"),
	updatedInput: OptionalObject,
	updatedPermissions: PermissionUpdate.pipe(ArraySchema, optionalKey)
});
const DenyRequest = Struct({
	behavior: Literal("deny"),
	message: OptionalString$2,
	interrupt: OptionalBoolean$1
});
const context = { additionalContext: OptionalString$2 };
const watch = { watchPaths: String$3.pipe(ArraySchema, optionalKey) };
const elicitation = {
	action: ElicitationAction.pipe(optionalKey),
	content: OptionalObject
};
const OptionalDecision = PermissionDecision.pipe(optionalKey);
const HookSpecificOutputs = {
	PreToolUse: specific("PreToolUse", {
		permissionDecision: OptionalDecision,
		permissionDecisionReason: OptionalString$2,
		updatedInput: OptionalObject,
		...context
	}),
	PostToolUse: specific("PostToolUse", {
		...context,
		classifierContext: OptionalString$2,
		updatedToolOutput: OptionalUnknown,
		updatedMCPToolOutput: OptionalUnknown
	}),
	PostToolUseFailure: specific("PostToolUseFailure", context),
	PostToolBatch: specific("PostToolBatch", context),
	Notification: specific("Notification", context),
	UserPromptSubmit: specific("UserPromptSubmit", {
		...context,
		sessionTitle: OptionalString$2,
		suppressOriginalPrompt: OptionalBoolean$1
	}),
	UserPromptExpansion: specific("UserPromptExpansion", {
		...context,
		suppressOriginalPrompt: OptionalBoolean$1
	}),
	SessionStart: specific("SessionStart", {
		...context,
		...watch,
		initialUserMessage: OptionalString$2,
		sessionTitle: OptionalString$2,
		reloadSkills: OptionalBoolean$1
	}),
	Setup: specific("Setup", context),
	Stop: specific("Stop", context),
	SubagentStart: specific("SubagentStart", context),
	SubagentStop: specific("SubagentStop", context),
	PreModelSwitch: specific("PreModelSwitch", {
		permissionDecision: PermissionBehavior.pipe(optionalKey),
		permissionDecisionReason: OptionalString$2
	}),
	PostModelSwitch: specific("PostModelSwitch", context),
	PermissionRequest: specific("PermissionRequest", { decision: Union([AllowRequest, DenyRequest]) }),
	PermissionDenied: specific("PermissionDenied", { retry: OptionalBoolean$1 }),
	Elicitation: specific("Elicitation", elicitation),
	ElicitationResult: specific("ElicitationResult", elicitation),
	CwdChanged: specific("CwdChanged", watch),
	FileChanged: specific("FileChanged", watch),
	WorktreeCreate: specific("WorktreeCreate", { worktreePath: String$3 }),
	MessageDisplay: specific("MessageDisplay", { displayContent: OptionalString$2 }),
	PreSkillShellCommand: specific("PreSkillShellCommand", {
		permissionDecision: OptionalDecision,
		permissionDecisionReason: OptionalString$2,
		updatedInput: OptionalObject
	})
};
const commonFields = {
	continue: OptionalBoolean$1,
	suppressOutput: OptionalBoolean$1,
	stopReason: OptionalString$2,
	decision: Literals(["approve", "block"]).pipe(optionalKey),
	systemMessage: OptionalString$2,
	terminalSequence: OptionalString$2,
	reason: OptionalString$2
};
const HookOutputSchema = Struct({
	...commonFields,
	hookSpecificOutput: Union(values(HookSpecificOutputs)).pipe(optionalKey)
});
const OptionalString$1 = optionalKey(String$3);
const OptionalBoolean = optionalKey(Boolean);
const AntigravityToolCall = Struct({
	id: String$3,
	name: String$3,
	args: Record(String$3, Unknown).pipe(optionalKey)
});
const AntigravityInputSchema = Struct({
	hookEventName: String$3,
	conversationId: OptionalString$1,
	workspacePaths: String$3.pipe(ArraySchema, optionalKey),
	transcriptPath: OptionalString$1,
	artifactDirectoryPath: OptionalString$1,
	modelName: OptionalString$1,
	lastUserInput: OptionalString$1,
	cwd: OptionalString$1,
	toolCall: AntigravityToolCall.pipe(optionalKey),
	stepIdx: optionalKey(Finite),
	error: OptionalString$1,
	invocationNum: optionalKey(Finite),
	initialNumSteps: optionalKey(Finite),
	executionNum: optionalKey(Finite),
	terminationReason: OptionalString$1,
	fullyIdle: OptionalBoolean,
	continuationActive: OptionalBoolean
});
const EventCall$1 = Struct({ hookEventName: String$3 });
const isAntigravityInput = is(EventCall$1);
const OptionalString = optionalKey(String$3);
const SystemStep = Struct({ systemMessage: Struct({ systemMessage: String$3 }) });
const ErrorStep = Struct({ errorMessage: Struct({ userMessage: String$3 }) });
const InjectSteps = Union([SystemStep, ErrorStep]).pipe(ArraySchema, optionalKey);
const AntigravityOutputSchema = Struct({
	injectSteps: InjectSteps,
	terminationBehavior: Literals(["terminate", ""]).pipe(optionalKey),
	decision: Literals([
		PERMISSION_DECISION.allow,
		PERMISSION_DECISION.deny,
		PERMISSION_DECISION.ask,
		PERMISSION_DECISION.continue
	]).pipe(optionalKey),
	reason: OptionalString
});
const USER_PROMPT_SUBMIT = "UserPromptSubmit";
const EVENTS$1 = {
	[FLAT_EVENT.SessionStart]: FLAT_EVENT.SessionStart,
	[TOOL_EVENT.PreToolUse]: TOOL_EVENT.PreToolUse,
	[TOOL_EVENT.PostToolUse]: TOOL_EVENT.PostToolUse,
	[FLAT_EVENT.PreInvocation]: USER_PROMPT_SUBMIT,
	[FLAT_EVENT.Stop]: FLAT_EVENT.Stop
};
const SILENT$1 = {};
const ALLOW = { decision: "allow" };
const DECISIONS = {
	allow: "allow",
	deny: "deny",
	ask: "ask",
	defer: "allow"
};
const claudeEventOf = (event) => get$1(EVENTS$1, event);
const nonEmpty = (text) => pipe(text, filter(isNonEmpty));
const fieldOf = (key, value) => match(value, {
	onNone: () => ({}),
	onSome: (found) => ({ [key]: found })
});
const cwdOf = (input) => pipe(nonEmpty(fromUndefinedOr(input.cwd)), orElse$2(() => head(input.workspacePaths ?? [])), getOrElse(() => ""));
const toolCallOf = (input) => {
	const call = input.toolCall ?? {
		id: "",
		name: ""
	};
	const args = call.args ?? {};
	return {
		tool_name: claudeToolOf(call.name, args),
		tool_input: claudeToolInputOf(call.name, args),
		tool_use_id: call.id
	};
};
const responseOf = (input) => ({
	...toolCallOf(input),
	tool_response: fieldOf("error", nonEmpty(fromUndefinedOr(input.error)))
});
const FIELDS = {
	SessionStart: (input) => ({
		source: "startup",
		...fieldOf("model", fromUndefinedOr(input.modelName))
	}),
	UserPromptSubmit: (input) => ({ prompt: input.lastUserInput ?? "" }),
	Stop: (input) => ({ stop_hook_active: input.continuationActive ?? false }),
	PreToolUse: toolCallOf,
	PostToolUse: responseOf
};
const claudeInputOf = (input, event) => ({
	session_id: input.conversationId ?? "",
	transcript_path: input.transcriptPath ?? "",
	cwd: cwdOf(input),
	hook_event_name: event,
	...pipe(fromUndefinedOr(FIELDS[event]), map((fields) => fields(input)), getOrElse(() => ({})))
});
const NEUTRAL = { PreToolUse: ALLOW };
const neutralOutputOf = (event) => NEUTRAL[event] ?? SILENT$1;
const specificField = (output, key) => pipe(fromUndefinedOr(output.hookSpecificOutput), filter(hasProperty(key)), map((specific) => specific[key]), filter(isString));
const contextOf = (output) => nonEmpty(specificField(output, "additionalContext"));
const injected = (text) => ({ injectSteps: [{ systemMessage: { systemMessage: text } }] });
const terminated = (reason) => ({
	injectSteps: [{ errorMessage: { userMessage: reason } }],
	terminationBehavior: "terminate"
});
const reasonOf = (output) => output.reason ?? output.stopReason ?? "";
const permissionOf = (output) => pipe(specificField(output, "permissionDecision"), flatMap((decision) => get$1(DECISIONS, decision)), map((decision) => ({
	decision,
	...fieldOf("reason", firstSomeOf([specificField(output, "permissionDecisionReason"), fromUndefinedOr(output.reason)]))
})));
const legacyDecisionOf = (output) => match(liftPredicate(output, ({ decision }) => decision === "block"), {
	onNone: () => ALLOW,
	onSome: (found) => ({
		decision: "deny",
		reason: reasonOf(found)
	})
});
const stopAnswer = (input, reason) => match(liftPredicate(input, ({ continuationActive }) => continuationActive === true), {
	onNone: () => ({
		decision: "continue",
		reason
	}),
	onSome: () => SILENT$1
});
const contextAnswer = (output) => match(contextOf(output), {
	onNone: () => SILENT$1,
	onSome: injected
});
const blocks = (output) => output.decision === "block" || output.continue === false;
const ANSWERS = {
	PreToolUse: (output) => getOrElse(permissionOf(output), () => legacyDecisionOf(output)),
	UserPromptSubmit: (output, input) => match(liftPredicate(output, blocks), {
		onNone: () => contextAnswer(output, input),
		onSome: (found) => terminated(reasonOf(found))
	}),
	SessionStart: contextAnswer,
	Stop: (output, input) => match(liftPredicate(output, ({ decision }) => decision === "block"), {
		onNone: () => SILENT$1,
		onSome: (found) => stopAnswer(input, reasonOf(found))
	})
};
const antigravityOutputOf = (event, output, input) => pipe(fromUndefinedOr(ANSWERS[event]), map((answer) => answer(output, input)), getOrElse(() => SILENT$1));
const decodeJson = decodeEffect(fromJsonString(Unknown));
const readInput = Stdio.pipe(flatMap$2((stdio) => stdio.stdin.pipe(decodeText, mkString, orDie)), flatMap$2(decodeJson));
const writeAnswer = (text) => Stdio.pipe(flatMap$2((stdio) => make(text).pipe(run(stdio.stdout()), orDie)));
const schemaOf = (on) => (event) => pipe(fromUndefinedOr(on[event]), map(() => HookInputs[event]));
const EVENTS = keys(HookInputs);
const inputSchemaOf = (on) => {
	const pick = schemaOf(on);
	return Union(pipe(EVENTS, map$1(pick), getSomes));
};
const answerOf = (output) => output;
const SILENT = "{}";
const encodeAnswer = encodeEffect(fromJsonString(HookOutputSchema));
const EventCall = Struct({
	hook_event_name: Literals(EVENTS),
	tool_name: optionalKey(String$3),
	source: optionalKey(String$3)
});
const eventCallOf = decodeUnknownOption(EventCall);
const isClaudeInput = is(Struct({ hook_event_name: String$3 }));
const taggedError$1 = TaggedError;
var ToolNotListed = class extends taggedError$1()("ToolNotListed", {
	event: String$3,
	tool: String$3
}) {};
const listed = (tools, tool) => pipe(fromUndefinedOr(tool), exists((name) => contains(tools, name)));
const isFor = (on) => (input) => pipe(eventCallOf(input), exists(({ hook_event_name: event, tool_name: tool }) => pipe(fromUndefinedOr(on[event]), flatMapNullishOr((trigger) => trigger.tools), match({
	onNone: () => true,
	onSome: (tools) => listed(tools, tool)
}))));
const notListed = (input) => ToolNotListed.make({
	event: input.hook_event_name,
	tool: pipe(eventCallOf(input), flatMapNullishOr(({ tool_name: tool }) => tool), getOrElse(() => ""))
});
const matcherAllows = (on, input) => pipe(eventCallOf(input), flatMap(({ hook_event_name: event, tool_name: tool, source }) => all([pipe(fromUndefinedOr(on[event]), flatMapNullishOr((trigger) => trigger.matcher)), fromUndefinedOr(tool ?? source)])), match({
	onNone: () => true,
	onSome: ([matcher, value]) => matchesOf(matcher)(value)
}));
const decodeAntigravity = decodeUnknownEffect(AntigravityInputSchema);
const encodeAntigravity = encodeEffect(fromJsonString(AntigravityOutputSchema));
const prompts = localStore$1({
	owner: "agent-effect-plugins",
	name: "pre-invocation"
});
const PromptSeen = fromJsonString(Struct({
	prompt: String$3,
	invocation: Finite
}));
const UNNUMBERED = -1;
const follows = ({ prompt, invocation }) => (before) => before.prompt === prompt && (invocation === UNNUMBERED || invocation > before.invocation);
const freshPrompt = (entry, input) => {
	const key = `${input.conversationId ?? ""}\0${new URL(entry).pathname}`;
	const now = {
		prompt: input.lastUserInput ?? "",
		invocation: input.invocationNum ?? UNNUMBERED
	};
	return gen(function* compareAndKeep() {
		const sql = yield* SqlClient;
		const store = yield* KeyValueStore;
		return yield* sql.withTransaction(gen(function* compare() {
			const before = yield* store.get(key);
			const text = yield* encodeEffect(PromptSeen)(now);
			yield* store.set(key, text);
			return !pipe(fromUndefinedOr(before), flatMap(decodeUnknownOption(PromptSeen)), exists(follows(now)));
		}));
	}).pipe(provide([prompts]), orElseSucceed(() => true));
};
const handleClaude = (hook, raw) => gen(function* handleEvent() {
	const decoded = yield* decodeUnknownEffect(inputSchemaOf(hook.on))(raw);
	const input = yield* filterOrFail(succeed$1(decoded), isFor(hook.on), notListed);
	const output = yield* hook.run(input);
	const text = yield* encodeAnswer(answerOf(output)).pipe(orDie);
	if (text === SILENT) return;
	yield* writeAnswer(text);
});
const on = (triggers, event) => isSome(fromUndefinedOr(triggers[event]));
const runAntigravity = (hook, input, event) => gen(function* runForAntigravity() {
	const decoded = yield* decodeUnknownEffect(inputSchemaOf(hook.on))(claudeInputOf(input, event));
	if (!isFor(hook.on)(decoded) || !matcherAllows(hook.on, decoded)) return neutralOutputOf(event);
	return yield* hook.run(decoded).pipe(map$2((output) => antigravityOutputOf(event, answerOf(output), input)));
});
const answerAntigravity = (hook, input, event) => gen(function* answerForAntigravity() {
	if (!on(hook.on, event)) return neutralOutputOf(event);
	if (!(yield* match(liftPredicate(event, (name) => name === "UserPromptSubmit"), {
		onNone: () => succeed$1(true),
		onSome: () => freshPrompt(hook.entry, input)
	}))) return neutralOutputOf(event);
	return yield* runAntigravity(hook, input, event);
});
const handleAntigravity = (hook, raw) => gen(function* handleForAntigravity() {
	const input = yield* decodeAntigravity(raw);
	const answer = yield* match(claudeEventOf(input.hookEventName), {
		onNone: () => succeed$1({}),
		onSome: (event) => answerAntigravity(hook, input, event)
	});
	yield* encodeAntigravity(answer).pipe(orDie, flatMap$2(writeAnswer));
});
const handleHook = (hook) => gen(function* handleInput() {
	const raw = yield* readInput;
	if (isAntigravityInput(raw) && !isClaudeInput(raw)) return yield* handleAntigravity(hook, raw);
	return yield* handleClaude(hook, raw);
});
const UNVERSIONED = { version: "0.0.0" };
const launchWords = { words: String$1("word").pipe(variadic()) };
const runHookWithServices = (hook, { serviceName, services }) => {
	start(UNVERSIONED, { command: make$1(serviceName, launchWords, () => handleHook(hook)).pipe(provide$2(services)) });
};
const ServerSchema = Struct({ args: String$3.pipe(ArraySchema, optionalKey) });
const LaunchingManifestSchema = Struct({ mcpServers: Record(String$3, ServerSchema).pipe(optionalKey) });
decodeUnknownOption(HooksFileSchema);
decodeUnknownOption(LaunchingManifestSchema);
const InstalledEntry = Struct({
	installPath: String$3,
	version: Unknown,
	gitCommitSha: Unknown
});
const InstalledPlugins = Struct({ plugins: Record(String$3, ArraySchema(InstalledEntry)) });
const decodeInstalled = decodeUnknownEffect(fromJsonString(InstalledPlugins));
const flattened = (installed) => pipe(toEntries(installed.plugins), flatMap$1(([id, entries]) => pipe(entries, map$1((entry) => ({
	id,
	installPath: entry.installPath,
	version: entry.version,
	sha: entry.gitCommitSha
})))));
const installedPluginsIn = fn(function* installedPluginsIn(home) {
	const fs = yield* FileSystem;
	const file = (yield* Path).join(home, ".claude", "plugins", "installed_plugins.json");
	return yield* fs.readFileString(file).pipe(flatMap$2(decodeInstalled), map$2(flattened), orElseSucceed(() => []));
});
suspend(() => installedPluginsIn(homedir()));
const Modules = String$3.pipe(ArraySchema, optional);
const HooksFile = fromJsonString(Struct({ modules: Modules }));
decodeUnknownOption(HooksFile);
const disconnected = (cause) => SqlError.make({ reason: ConnectionError.make({
	cause,
	operation: "connect"
}) });
const databaseAt = (file, options = {}) => unwrap(gen(function* database() {
	const fs = yield* FileSystem;
	const path = yield* Path;
	yield* fs.makeDirectory(path.dirname(file), { recursive: true }).pipe(mapError(disconnected));
	return layer({
		...options,
		filename: file
	});
}));
const CACHE_DIRECTORY = ".cache";
const UNSAFE_CHARACTERS = /[^\w.@+-]+/gu;
const REPLACEMENT = "-";
const UNUSABLE_NAMES = [
	"",
	".",
	".."
];
const NAME_LENGTH = 180;
const MARK_LENGTH = 12;
const readableOf = (name) => pipe(name, split(UNSAFE_CHARACTERS), filter$1(isNonEmpty), join(REPLACEMENT), takeRight(NAME_LENGTH));
const segmentOf = (name) => gen(function* segment() {
	const readable = readableOf(name);
	if (readable === name && !contains(UNUSABLE_NAMES, name)) return name;
	const { name: stem, ext } = (yield* Path).parse(readable);
	const digest = yield* sha256Of(name);
	return `${stem}${REPLACEMENT}${takeLeft(MARK_LENGTH)(digest)}${ext}`;
});
const cacheRoot = gen(function* cacheRoot() {
	const path = yield* Path;
	return yield* NonEmptyString("XDG_CACHE_HOME").pipe(orElseSucceed(() => path.join(homedir(), CACHE_DIRECTORY)));
});
const placeOf = (place) => gen(function* placed() {
	const path = yield* Path;
	const name = yield* segmentOf(place.name);
	if ("in" in place) return path.join(place.in, name);
	const root = yield* cacheRoot;
	const owner = yield* segmentOf(place.owner);
	return path.join(root, owner, name);
});
spaced("200 millis");
const STORE_EXTENSION = ".db";
const unusable = (file) => ({ reason: { cause, operation } }) => SqlError.make({ reason: classifySqliteError(cause, {
	message: `the store ${file} cannot be used: ${reasonOf$1(cause)}`,
	operation
}) });
const storeAt = (file) => layerSql().pipe(provideMerge(databaseAt(file)), provide$1([layer$1, layer$2]), build, mapError(unusable(file)), effectContext);
const localStore = (place) => unwrap(placeOf({
	...place,
	name: `${place.name}${STORE_EXTENSION}`
}).pipe(map$2(storeAt), provide([layer$2])));
const jsonIn = decodeUnknownOption(fromJsonString(Json));
const partsOf$1 = (value) => {
	if (isString(value)) return pipe(jsonIn(value), filter(not(isString)), toArray);
	if (isArray(value)) return value;
	if (isObject(value)) return values({ ...value });
	return [];
};
const textIn = (value) => {
	if (isString(value)) return value;
	return pipe(partsOf$1(value), map$1(textIn), join("\n"));
};
const Taken = Struct({ request: Struct({
	id: Int,
	attempt: Int
}) });
const Moved = Struct({
	id: Int,
	role: String$3,
	state: String$3
});
const Report = Struct({
	id: Int,
	attempt: Int,
	state: String$3
});
const takenIn = decodeUnknownOption(Taken);
const movedIn = decodeUnknownOption(Moved);
const reportIn = decodeUnknownOption(Report);
const isErrorAnswer = is(Struct({ error: String$3 }));
const isFailure = (response) => isErrorAnswer(response);
const kindOf = (state) => {
	if (state === "working" || state === "waiting") return "held";
	return "finished";
};
const answerIn = (value) => pipe(takenIn(value), map(({ request }) => ({
	kind: "held",
	...request
})), orElse$2(() => pipe(movedIn(value), map(({ id, state }) => ({
	kind: kindOf(state),
	id
})))));
const answersIn = (value) => match(answerIn(value), {
	onSome: (answer) => [answer],
	onNone: () => pipe(partsOf$1(value), flatMap$1(answersIn))
});
const saysLost = (text) => ({ id, attempt }) => pipe(text, includes(`Request ${id} is `)) && pipe(text, includes(`no longer hold it as attempt ${attempt}.`));
const reportedIn = ({ input, failed }) => pipe(reportIn(input), map(({ id, attempt, state }) => {
	if (failed) return {
		kind: "held",
		id,
		attempt
	};
	return {
		kind: kindOf(state),
		id,
		attempt
	};
}), toArray);
const answersOf = (call, held) => {
	const told = textIn(call.response);
	const lost = pipe([...held, ...toArray(reportIn(call.input))], filter$1(saysLost(told)), map$1(({ id, attempt }) => ({
		kind: "lost",
		id,
		attempt
	})));
	if (isReadonlyArrayNonEmpty(lost)) return lost;
	const reported = reportedIn(call);
	if (isReadonlyArrayNonEmpty(reported) || call.failed) return reported;
	return answersIn(call.response);
};
const heldRequests = localStore({
	owner: "holon",
	name: "held-requests"
});
const Held = Struct({
	id: Int,
	attempt: Int,
	confirmedAt: Int,
	isLost: Boolean
});
const Remembered = ArraySchema(Held);
const storeOf = KeyValueStore.pipe(map$2((store) => toSchemaStore(store, Remembered)));
const requestsOf = fn(function* requestsOf(sessionId) {
	const found = yield* (yield* storeOf).get(sessionId);
	return getOrElse(found, () => []);
});
const attemptOf = (held, answer) => pipe(fromUndefinedOr(answer.attempt), orElse$2(() => pipe(held, findFirst(({ id }) => id === answer.id), map(({ attempt }) => attempt))));
const after = (held, answer, confirmedAt) => {
	const others = pipe(held, filter$1(({ id }) => id !== answer.id));
	if (answer.kind === "finished") return others;
	return match(attemptOf(held, answer), {
		onNone: () => others,
		onSome: (attempt) => [...others, {
			id: answer.id,
			attempt,
			confirmedAt,
			isLost: answer.kind === "lost"
		}]
	});
};
const remember = fn(function* remember(sessionId, answer) {
	const store = yield* storeOf;
	const held = yield* requestsOf(sessionId);
	const now = yield* currentTimeMillis;
	yield* store.set(sessionId, after(held, answer, now));
});
const learn = fn(function* learn(sessionId, call) {
	const held = yield* requestsOf(sessionId);
	yield* forEach(answersOf(call, held), (answer) => remember(sessionId, answer), {
		concurrency: 1,
		discard: true
	});
});
const forgetLost = fn(function* forgetLost(sessionId) {
	const held = yield* requestsOf(sessionId);
	const kept = pipe(held, filter$1(({ isLost }) => !isLost));
	if (kept.length < held.length) yield* (yield* storeOf).set(sessionId, kept);
});
function forEachChild(node, callback) {
	switch (node.type) {
		case "Script":
		case "CompoundList":
		case "AndOr":
			for (const command of node.commands) callback(command);
			return;
		case "Statement":
			callback(node.command);
			return;
		case "Command":
			for (const child of node.prefix) callback(child);
			if (node.name) callback(node.name);
			for (const child of node.suffix) callback(child);
			return;
		case "Pipeline":
			for (const prefix of node.prefixes) callback(prefix);
			for (const command of node.commands) callback(command);
			return;
		case "Redirected":
			callback(node.command);
			for (const redirect of node.redirects) callback(redirect);
			return;
		case "If":
			callback(node.clause);
			callback(node.then);
			for (const branch of node.elif) callback(branch);
			if (node.else) callback(node.else);
			return;
		case "Elif":
			callback(node.clause);
			callback(node.then);
			return;
		case "For":
		case "Select":
			callback(node.name);
			if (node.wordlist) for (const word of node.wordlist) callback(word);
			callback(node.body);
			return;
		case "While":
			callback(node.clause);
			callback(node.body);
			return;
		case "Function":
		case "Coproc":
			if (node.name) callback(node.name);
			callback(node.body);
			return;
		case "Subshell":
		case "BraceGroup":
			callback(node.body);
			return;
		case "Case":
			callback(node.word);
			for (const item of node.items) callback(item);
			return;
		case "CaseItem":
			for (const pattern of node.pattern) callback(pattern);
			callback(node.body);
			return;
		case "ArithmeticFor": {
			const initialize = node.initialize;
			if (initialize) callback(initialize);
			const test = node.test;
			if (test) callback(test);
			const update = node.update;
			if (update) callback(update);
			callback(node.body);
			return;
		}
		case "Word":
		case "Glob":
		case "ArithmeticWord":
		case "HereDocBody":
		case "BraceExpansion":
		case "ExtendedGlob": {
			const parts = node.parts;
			if (parts) for (const part of parts) callback(part);
			return;
		}
		case "DoubleQuoted":
		case "LocaleString":
			for (const part of node.parts) callback(part);
			return;
		case "ParameterExpansion":
			if (node.index) callback(node.index);
			if (node.operation) callback(node.operation);
			return;
		case "Default":
		case "Remove":
		case "Transform":
			callback(node.operand);
			return;
		case "CaseModification":
			if (node.operand) callback(node.operand);
			return;
		case "Replace":
			callback(node.pattern);
			callback(node.replacement);
			return;
		case "Slice":
			callback(node.offset);
			if (node.length) callback(node.length);
			return;
		case "Assignment": {
			const index = node.index;
			if (index) callback(index);
			callback(node.value);
			return;
		}
		case "ArrayValue":
			for (const element of node.elements) callback(element);
			return;
		case "Redirect":
		case "HereString":
			if (node.descriptor) callback(node.descriptor);
			if (node.target) callback(node.target);
			return;
		case "HereDoc":
			if (node.descriptor) callback(node.descriptor);
			if (node.delimiter) callback(node.delimiter);
			callback(node.body);
			return;
		case "CommandExpansion":
		case "ProcessSubstitution":
		case "ArithmeticCommandExpansion": {
			const script = node.script;
			if (script) callback(script);
			return;
		}
		case "ArithmeticExpansion":
		case "ArithmeticCommand":
		case "ArithmeticGroup":
		case "TestCommand":
		case "TestGroup": {
			const expression = node.expression;
			if (expression) callback(expression);
			return;
		}
		case "ArithmeticBinary":
		case "TestBinary":
			callback(node.left);
			callback(node.right);
			return;
		case "ArithmeticUnary":
		case "TestUnary":
			callback(node.operand);
			return;
		case "ArithmeticTernary":
			callback(node.test);
			callback(node.consequent);
			callback(node.alternate);
			return;
		case "TestLogical":
			for (const operand of node.operands) callback(operand);
			return;
		case "TestNot":
			for (const negation of node.negations) callback(negation);
			callback(node.operand);
			return;
		case "Literal":
		case "SingleQuoted":
		case "AnsiCQuoted":
		case "SimpleExpansion":
		case "Names":
		case "Unknown":
		case "FileDescriptor":
		case "FileDescriptorVariable":
		case "HereDocDelimiter":
		case "Time":
		case "Negation": return;
		default: throw new TypeError(`Unexpected syntax node: ${node}`);
	}
}
function isOctal(code) {
	return code >= 48 && code <= 55;
}
function isHex(code) {
	return code >= 48 && code <= 57 || code >= 65 && code <= 70 || code >= 97 && code <= 102;
}
function unicodeEscape(point) {
	if (point <= 1114111) return String.fromCodePoint(point);
	if (point > 0x7fffffff) return "";
	return "\uFFFD".repeat(point < 2097152 ? 4 : point < 67108864 ? 5 : 6);
}
const utf8 = new TextDecoder("utf-8", { ignoreBOM: true });
function decodeBytes(bytes) {
	return utf8.decode(new Uint8Array(bytes));
}
function readByteEscape(source, pos, limit) {
	if (source.charCodeAt(pos) !== 92 || pos + 2 > limit) return void 0;
	const escaped = source.charCodeAt(pos + 1);
	const digitsStart = pos + 2;
	let end = digitsStart;
	if (escaped === 120) {
		if (digitsStart < limit && source.charCodeAt(digitsStart) === 123) {
			end++;
			while (end < limit && isHex(source.charCodeAt(end))) end++;
			return {
				value: Number.parseInt(source.slice(Math.max(digitsStart + 1, end - 2), end) || "0", 16),
				end: end < limit && source.charCodeAt(end) === 125 ? end + 1 : end
			};
		}
		while (end < limit && end - digitsStart < 2 && isHex(source.charCodeAt(end))) end++;
		if (end === digitsStart) return void 0;
		return {
			value: Number.parseInt(source.slice(digitsStart, end), 16),
			end
		};
	}
	if (!isOctal(escaped)) return void 0;
	while (end < limit && end - digitsStart < 2 && isOctal(source.charCodeAt(end))) end++;
	return {
		value: Number.parseInt(source.slice(pos + 1, end), 8) & 255,
		end
	};
}
function decodeAnsiCQuoted(source, start, limit) {
	let pos = start;
	let value = "";
	let bytes = [];
	let nul = -1;
	while (pos < limit && source.charCodeAt(pos) !== 39) {
		const escapeStart = pos;
		const byte = readByteEscape(source, pos, limit);
		if (byte && byte.value >= 128) {
			bytes.push(byte.value);
			pos = byte.end;
			continue;
		}
		if (bytes.length > 0) {
			value += decodeBytes(bytes);
			bytes = [];
		}
		if (byte) {
			if (byte.value === 0 && nul === -1) nul = value.length;
			value += String.fromCharCode(byte.value);
			pos = byte.end;
			continue;
		}
		if (source.charCodeAt(pos) !== 92 || pos + 1 >= limit) {
			const runStart = pos;
			while (pos < limit) {
				const code = source.charCodeAt(pos);
				if (code === 39 || code === 92 && pos + 1 < limit) break;
				pos++;
			}
			value += source.slice(runStart, pos);
			continue;
		}
		pos++;
		const escaped = source[pos++];
		switch (escaped) {
			case "a":
				value += "\x07";
				break;
			case "b":
				value += "\b";
				break;
			case "e":
			case "E":
				value += "\x1B";
				break;
			case "f":
				value += "\f";
				break;
			case "n":
				value += "\n";
				break;
			case "r":
				value += "\r";
				break;
			case "t":
				value += "	";
				break;
			case "v":
				value += "\v";
				break;
			case "\\":
				value += "\\";
				break;
			case "'":
				value += "'";
				break;
			case "\"":
				value += "\"";
				break;
			case "?":
				value += "?";
				break;
			case "\n": break;
			case "c": {
				const code = pos < limit ? source.charCodeAt(pos) : 39;
				if (code === 39) {
					value += source.slice(escapeStart, pos);
					break;
				}
				pos++;
				if (code === 92) {
					const pair = pos < limit && source.charCodeAt(pos) === 92;
					if (pair) pos++;
					value += "";
					if (!pair && pos < limit) {
						value += source[pos];
						pos++;
					}
					break;
				}
				const control = code === 63 ? 127 : code & 31;
				if (control === 0 && code < 128 && nul === -1) nul = value.length;
				value += String.fromCharCode(control);
				break;
			}
			case "u":
			case "U": {
				const digitsStart = pos;
				const maxDigits = escaped === "u" ? 4 : 8;
				while (pos < limit && pos - digitsStart < maxDigits && isHex(source.charCodeAt(pos))) pos++;
				if (pos === digitsStart) {
					value += `\\${escaped}`;
					break;
				}
				const point = Number.parseInt(source.slice(digitsStart, pos), 16);
				if (point === 0 && nul === -1) nul = value.length;
				value += unicodeEscape(point);
				break;
			}
			default: value += `\\${escaped}`;
		}
	}
	if (bytes.length > 0) value += decodeBytes(bytes);
	if (nul !== -1) value = value.slice(0, nul);
	const closed = pos < limit;
	if (closed) pos++;
	return {
		value,
		end: pos,
		closed
	};
}
var ScriptExpansionImpl = class ScriptExpansionImpl {
	static _resolveScript;
	type;
	pos;
	end;
	text;
	#window;
	#script = void 0;
	constructor(type, pos, end, text, window) {
		this.type = type;
		this.pos = pos;
		this.end = end;
		this.text = text;
		this.#window = window;
	}
	get script() {
		const window = this.#window;
		if (window !== void 0) {
			const script = ScriptExpansionImpl._resolveScript(window.source, window.start, window.end, window.depth, window.parenBoundary, window.context);
			if (window.context === void 0) script.source = window.source;
			this.script = script;
		}
		return this.#script;
	}
	set script(script) {
		this.#script = script;
		this.#window = void 0;
	}
	toJSON() {
		return {
			type: this.type,
			pos: this.pos,
			end: this.end,
			text: this.text,
			script: this.script
		};
	}
};
var ProcessSubstitutionImpl = class extends ScriptExpansionImpl {
	operator;
	constructor(pos, end, text, operator, window) {
		super("ProcessSubstitution", pos, end, text, window);
		this.operator = operator;
	}
	toJSON() {
		return {
			type: this.type,
			pos: this.pos,
			end: this.end,
			text: this.text,
			operator: this.operator,
			script: this.script
		};
	}
};
var ArithmeticExpansionImpl = class ArithmeticExpansionImpl {
	static _resolveExpression;
	type = "ArithmeticExpansion";
	pos;
	end;
	text;
	#window;
	#expression = void 0;
	constructor(pos, end, text, window) {
		this.pos = pos;
		this.end = end;
		this.text = text;
		this.#window = window;
	}
	get expression() {
		const window = this.#window;
		if (window !== void 0) this.expression = ArithmeticExpansionImpl._resolveExpression(window.body, window.offset, window.source, window.depth, window.context, window.depth + 1);
		return this.#expression;
	}
	set expression(expression) {
		this.#expression = expression;
		this.#window = void 0;
	}
	toJSON() {
		return {
			type: this.type,
			pos: this.pos,
			end: this.end,
			text: this.text,
			expression: this.expression
		};
	}
};
function dequoteValue(parts) {
	let s = "";
	for (const c of parts) s += c.type === "Literal" ? c.value : c.text;
	return s;
}
function unescapeBareValue(text) {
	const first = text.indexOf("\\");
	if (first === -1) return text;
	let s = "";
	let start = 0;
	for (let i = first; i < text.length; i++) {
		if (text.charCodeAt(i) !== 92) continue;
		s += text.slice(start, i);
		i++;
		if (i >= text.length) {
			s += "\\";
			start = i;
			break;
		}
		if (text.charCodeAt(i) !== 10) s += text[i];
		start = i + 1;
	}
	return s + text.slice(start);
}
function continuedExpansionValue(text) {
	let pos = 1;
	while (text[pos] === "\\" && text[pos + 1] === "\n") pos += 2;
	return pos === 1 || text[pos] !== "(" ? text : text[0] + text.slice(pos);
}
function wordPartsValue(parts) {
	let value = "";
	for (const part of parts) switch (part.type) {
		case "Literal":
		case "Glob":
		case "SingleQuoted":
		case "AnsiCQuoted":
			value += part.value;
			break;
		case "DoubleQuoted":
		case "LocaleString":
			value += dequoteValue(part.parts);
			break;
		case "CommandExpansion":
			value += part.text[0] === "$" ? continuedExpansionValue(part.text) : part.text;
			break;
		case "ExtendedGlob":
			value += continuedExpansionValue(part.text);
			break;
		default: value += part.text;
	}
	return value;
}
var WordImpl = class {
	type = "Word";
	text;
	pos;
	end;
	#source;
	#resolver;
	#depth;
	#parts;
	#value = null;
	constructor(text, pos, end, source, resolver, depth = 0) {
		this.text = text;
		this.pos = pos;
		this.end = end;
		this.#source = source;
		this.#resolver = resolver;
		this.#depth = depth;
		this.#parts = resolver === void 0 ? void 0 : null;
	}
	get value() {
		if (this.#value === null) {
			const parts = this.#source === void 0 && this.#parts === null ? void 0 : this.parts;
			this.#value = parts ? wordPartsValue(parts) : unescapeBareValue(this.text);
		}
		return this.#value;
	}
	get parts() {
		if (this.#parts === null) this.#parts = this.#resolver?.(this.#source ?? "", this, this.#depth) ?? void 0;
		return this.#parts;
	}
	set parts(v) {
		this.#parts = v ?? void 0;
	}
	toJSON() {
		return {
			type: this.type,
			text: this.text,
			pos: this.pos,
			end: this.end,
			parts: this.parts,
			value: this.value
		};
	}
};
function createSubstitutionContext(parent) {
	return {
		boundaries: parent === void 0 ? void 0 : substitutionBoundaries(parent),
		failures: parent === void 0 ? void 0 : substitutionFailures(parent),
		wordParts: void 0,
		embeddedParts: void 0,
		arrayParts: void 0
	};
}
function substitutionBoundaries(context) {
	return context.boundaries ?? (context.boundaries = new Map());
}
function substitutionFailures(context) {
	return context.failures ?? (context.failures = new Map());
}
function skipLineContinuations(source, pos, end) {
	while (pos + 1 < end && source.charCodeAt(pos) === 92 && source.charCodeAt(pos + 1) === 10) pos += 2;
	return pos;
}
function hasGlobCharacters(text) {
	return /[*?[]/.test(text);
}
const bracketSyntax = new Uint8Array(128);
bracketSyntax[33] = 1;
bracketSyntax[94] = 1;
bracketSyntax[91] = 1;
bracketSyntax[93] = 1;
bracketSyntax[58] = 1;
bracketSyntax[46] = 1;
bracketSyntax[61] = 1;
bracketSyntax[45] = 1;
bracketSyntax[92] = 1;
function bracketEnds(source, start, end, parts, offset) {
	let close = end - 1;
	while (close > start && source.charCodeAt(close) !== 93) close--;
	if (close === start) return null;
	const positions = [];
	const kinds = [];
	const members = [];
	let partIndex = 0;
	let symbols = false;
	for (let pos = start; pos < end; pos++) {
		while (parts && partIndex < parts.length && parts[partIndex].end <= pos + offset) partIndex++;
		const part = parts?.[partIndex];
		const tokenPos = pos;
		let kind = 0;
		if (part && part.pos <= pos + offset && part.type !== "Literal") pos = part.end - offset - 1;
		else {
			kind = source.charCodeAt(pos);
			if (kind === 92 && pos + 1 < end && source.charCodeAt(pos + 1) === 10) {
				pos++;
				continue;
			}
			if (kind >= 128 || !bracketSyntax[kind]) kind = 0;
		}
		const last = kinds.length - 1;
		if (kind === 0 && last >= 0 && kinds[last] === 0) {
			members[last]++;
			continue;
		}
		if (last >= 0 && kinds[last] === 91 && (kind === 58 || kind === 61 || kind === 46)) symbols = true;
		positions.push(tokenPos);
		kinds.push(kind);
		members.push(1);
	}
	const count = kinds.length;
	let symbolEnd;
	if (symbols) {
		symbolEnd = new Int32Array(count).fill(-1);
		let close = -1;
		let colon = -1;
		let eq = -1;
		let dot = -1;
		for (let i = count - 1; i >= 0; i--) {
			const kind = kinds[i + 2];
			if (kind === 93) close = i + 2;
			else if (kinds[i + 3] === 93) {
				if (kind === 58) colon = i + 2;
				else if (kind === 61) eq = i + 2;
				else if (kind === 46) dot = i + 2;
			}
			if (kinds[i] !== 91) continue;
			const type = kinds[i + 1];
			const found = type === 58 ? colon : type === 61 ? eq : type === 46 ? dot : -1;
			if (found !== -1 && (type === 46 || close === -1 || close > found)) symbolEnd[i] = found + 2;
		}
	}
	const subBracket = (open) => symbolEnd === void 0 ? -1 : symbolEnd[open];
	const endFrom = new Int32Array(count + 2).fill(-1);
	const resume = (next, range) => {
		if (next >= count) return -1;
		if (range && kinds[next] === 45 && next + 1 < count && kinds[next + 1] !== 93) {
			let last = next + 1;
			if (kinds[last] === 92) {
				if (last + 1 >= count) return -1;
				last++;
			}
			let after = last + 1;
			if (kinds[last] === 91 && kinds[last + 1] === 46) {
				const symbol = subBracket(last);
				if (symbol !== -1) after = symbol;
			} else if (kinds[last] === 0 && members[last] > 1) return endFrom[last];
			if (after >= count) return -1;
			return kinds[after] === 93 ? after + 1 : endFrom[after];
		}
		return kinds[next] === 93 ? next + 1 : endFrom[next];
	};
	for (let t = count - 1; t >= 0; t--) {
		const kind = kinds[t];
		let after = t + 1;
		let range = true;
		if (kind === 92) {
			if (t + 1 >= count) continue;
			after = t + 2;
		} else if (kind === 91) {
			const type = kinds[t + 1];
			if (type === 58 || type === 61 || type === 46) {
				const symbol = subBracket(t);
				if (symbol !== -1) {
					after = symbol;
					range = type === 46;
				}
			}
		}
		endFrom[t] = resume(after, range);
	}
	const ends = new Map();
	for (let t = 0; t < count; t++) {
		if (kinds[t] !== 91) continue;
		let first = t + 1;
		if (kinds[first] === 33 || kinds[first] === 94) first++;
		if (first >= count) continue;
		const close = kinds[first] === 93 ? resume(first + 1, true) : endFrom[first];
		if (close !== -1) ends.set(positions[t], positions[close - 1] + 1);
	}
	return ends;
}
function appendRange(source, start, end, parts, index, offset, result) {
	while (start < end) {
		while (parts && index < parts.length && parts[index].end <= start + offset) index++;
		const part = parts?.[index];
		if (part && part.pos === start + offset && part.end <= end + offset) {
			result.push(part);
			start = part.end - offset;
			index++;
			continue;
		}
		const stop = part ? Math.min(end, (part.pos > start + offset ? part.pos : part.end) - offset) : end;
		const text = source.slice(start, stop);
		result.push({
			type: "Literal",
			pos: start + offset,
			end: stop + offset,
			text,
			value: unescapeBareValue(text)
		});
		start = stop;
	}
	return index;
}
function parseGlobParts(source, start, end, parts, offset = 0) {
	let result;
	let brackets;
	let partIndex = 0;
	let emittedIndex = 0;
	let literalStart = start;
	for (let pos = start; pos < end; pos++) {
		while (parts && partIndex < parts.length && parts[partIndex].end <= pos + offset) partIndex++;
		const part = parts?.[partIndex];
		if (part && part.pos <= pos + offset && part.type !== "Literal") {
			pos = part.end - offset - 1;
			continue;
		}
		const character = source.charCodeAt(pos);
		if (character === 92) {
			pos++;
			continue;
		}
		let globEnd;
		if (character === 42 || character === 63) {
			const limit = part ? Math.min(end, part.end - offset) : end;
			const next = skipLineContinuations(source, pos + 1, limit);
			if (next < limit && source.charCodeAt(next) === 40) continue;
			globEnd = pos + 1;
			if (character === 42) while (globEnd < limit && source.charCodeAt(globEnd) === 42) {
				const next = skipLineContinuations(source, globEnd + 1, limit);
				if (next < limit && source.charCodeAt(next) === 40) break;
				globEnd++;
			}
		} else if (character === 91) {
			if (brackets === void 0) brackets = bracketEnds(source, pos, end, parts, offset);
			const close = brackets?.get(pos);
			if (close === void 0) continue;
			globEnd = close;
		} else continue;
		if (!result) result = [];
		emittedIndex = appendRange(source, literalStart, pos, parts, emittedIndex, offset, result);
		const text = source.slice(pos, globEnd);
		let glob;
		if (character === 91) {
			const interior = [];
			emittedIndex = appendRange(source, pos + 1, globEnd - 1, parts, emittedIndex, offset, interior);
			glob = {
				type: "Glob",
				kind: "bracket",
				pos: pos + offset,
				end: globEnd + offset,
				text,
				value: "[" + wordPartsValue(interior) + "]",
				parts: interior
			};
		} else glob = {
			type: "Glob",
			kind: character === 42 ? "star" : "question",
			pos: pos + offset,
			end: globEnd + offset,
			text,
			value: text,
			parts: void 0
		};
		result.push(glob);
		literalStart = globEnd;
		pos = globEnd - 1;
	}
	if (!result) return parts ?? void 0;
	appendRange(source, literalStart, end, parts, emittedIndex, offset, result);
	return result;
}
const Token = {
	Word: 0,
	Assignment: 1,
	Semi: 2,
	Newline: 3,
	Pipe: 4,
	And: 5,
	Or: 6,
	Amp: 7,
	LParen: 8,
	RParen: 9,
	LBrace: 10,
	RBrace: 11,
	Bang: 12,
	If: 13,
	Then: 14,
	Else: 15,
	Elif: 16,
	Fi: 17,
	Do: 18,
	Done: 19,
	For: 20,
	While: 21,
	Until: 22,
	In: 23,
	Case: 24,
	Esac: 25,
	Function: 26,
	DoubleSemi: 27,
	SemiAmp: 28,
	DoubleSemiAmp: 29,
	Select: 30,
	DblLBracket: 31,
	DblRBracket: 32,
	EOF: 33,
	ArithCmd: 34,
	Coproc: 35,
	Redirect: 36
};
var TokenValue = class {
	token = Token.EOF;
	_value = "";
	_owner;
	pos = 0;
	end = 0;
	fileDescriptor = void 0;
	variableName = void 0;
	descriptorEnd = 0;
	delimiterQuoted = false;
	content = void 0;
	targetPos = 0;
	targetEnd = 0;
	assignmentOperatorPos = -1;
	raw = false;
	keywordEligible = false;
	constructor(owner = null) {
		this._owner = owner;
	}
	get value() {
		return this._value ?? (this._value = this._owner === null ? "" : this._owner._tokenValue(this.pos, this.end, this.raw));
	}
	set value(v) {
		this._value = v;
	}
	reset() {
		this.token = Token.EOF;
		this._value = "";
		this.pos = 0;
		this.end = 0;
		this.fileDescriptor = void 0;
		this.variableName = void 0;
		this.descriptorEnd = 0;
		this.delimiterQuoted = false;
		this.content = void 0;
		this.targetPos = 0;
		this.targetEnd = 0;
		this.assignmentOperatorPos = -1;
		this.raw = false;
		this.keywordEligible = false;
	}
	copyFrom(other) {
		this.token = other.token;
		this._value = other._value;
		this.pos = other.pos;
		this.end = other.end;
		this.fileDescriptor = other.fileDescriptor;
		this.variableName = other.variableName;
		this.descriptorEnd = other.descriptorEnd;
		this.delimiterQuoted = other.delimiterQuoted;
		this.content = other.content;
		this.targetPos = other.targetPos;
		this.targetEnd = other.targetEnd;
		this.assignmentOperatorPos = other.assignmentOperatorPos;
		this.raw = other.raw;
		this.keywordEligible = other.keywordEligible;
	}
};
const RESERVED_WORDS = new Map([
	["if", Token.If],
	["then", Token.Then],
	["else", Token.Else],
	["elif", Token.Elif],
	["fi", Token.Fi],
	["do", Token.Do],
	["done", Token.Done],
	["for", Token.For],
	["while", Token.While],
	["until", Token.Until],
	["in", Token.In],
	["case", Token.Case],
	["esac", Token.Esac],
	["function", Token.Function],
	["select", Token.Select],
	["coproc", Token.Coproc],
	["!", Token.Bang],
	["{", Token.LBrace],
	["}", Token.RBrace]
]);
const charType = new Uint8Array(128);
charType[124] = 1;
charType[38] = 1;
charType[59] = 1;
charType[40] = 1;
charType[41] = 1;
charType[60] = 1;
charType[62] = 1;
charType[32] = 1;
charType[9] = 1;
charType[10] = 1;
charType[92] = 2;
charType[39] = 2;
charType[34] = 2;
charType[36] = 2;
charType[96] = 2;
charType[123] = 2;
function skipBlanks(source, pos, end) {
	while (pos < end) {
		const ch = source.charCodeAt(pos);
		if (ch === 32 || ch === 9) pos++;
		else if (ch === 92 && pos + 1 < end && source.charCodeAt(pos + 1) === 10) pos += 2;
		else break;
	}
	return pos;
}
function isMetachar(ch) {
	return ch < 128 && (charType[ch] & 1) !== 0;
}
function opensCaseStatement(src, pos, end) {
	let p = skipLineContinuations(src, pos, end);
	if (p < end && !isMetachar(src.charCodeAt(p))) return false;
	const subject = p = skipBlanks(src, p, end);
	while (p < end && (src.charCodeAt(p) >= 128 || charType[src.charCodeAt(p)] === 0)) p++;
	if (p >= end) return true;
	const next = src.charCodeAt(p);
	if (next === 59 || next === 38 || next === 124 || next === 41) return false;
	if (p === subject) return next !== 10;
	if (next !== 32 && next !== 9 && next !== 10) return true;
	for (p = skipBlanks(src, p, end); p < end && src.charCodeAt(p) === 10;) p = skipBlanks(src, p + 1, end);
	if (p >= end || src.charCodeAt(p) === 35) return true;
	const after = skipLineContinuations(src, p + 2, end);
	return src.startsWith("in", p) && (after >= end || isMetachar(src.charCodeAt(after)));
}
const arithmeticWordDelimiter = new Uint8Array(128);
for (const ch of [
	9,
	10,
	32,
	33,
	37,
	38,
	40,
	41,
	42,
	43,
	44,
	45,
	47,
	58,
	60,
	61,
	62,
	63,
	94,
	124
]) arithmeticWordDelimiter[ch] = 1;
function hasEmbeddedWordStructure(source, start, end) {
	for (let pos = start; pos < end; pos++) {
		const ch = source.charCodeAt(pos);
		if (ch === 92 || ch === 39 || ch === 34 || ch === 36 || ch === 96 || (ch === 60 || ch === 62) && pos + 1 < end && source.charCodeAt(pos + 1) === 40) return true;
	}
	return false;
}
function findUnnested(s, target, pairTernaries = false, findNestedEnd) {
	let depth = 0;
	let ternaryDepth = 0;
	for (let i = 0; i < s.length; i++) {
		const c = s.charCodeAt(i);
		if (c === 92) {
			i++;
			continue;
		}
		if (c === 123) {
			depth++;
			continue;
		}
		if (c === 125) {
			if (depth > 0) depth--;
			continue;
		}
		if (c === 39) {
			i++;
			while (i < s.length && s.charCodeAt(i) !== 39) i++;
			continue;
		}
		if (c === 34) {
			i++;
			while (i < s.length) {
				const quoted = s.charCodeAt(i);
				if (quoted === 34) break;
				if (quoted === 92) {
					i += 2;
					continue;
				}
				const nestedEnd = findNestedEnd?.(i, true) ?? i;
				if (nestedEnd > i) {
					i = nestedEnd;
					continue;
				}
				i++;
			}
			continue;
		}
		const nestedEnd = findNestedEnd?.(i, false) ?? i;
		if (nestedEnd > i) {
			i = nestedEnd - 1;
			continue;
		}
		if (pairTernaries && depth === 0) {
			if (c === 63) {
				ternaryDepth++;
				continue;
			}
			if (c === 58 && ternaryDepth > 0) {
				ternaryDepth--;
				continue;
			}
		}
		if (c === target && depth === 0) return i;
	}
	return -1;
}
const isIdChar = new Uint8Array(128);
for (let i = 97; i <= 122; i++) isIdChar[i] = 3;
for (let i = 65; i <= 90; i++) isIdChar[i] = 3;
for (let i = 48; i <= 57; i++) isIdChar[i] = 2;
isIdChar[95] = 3;
const extglobPrefix = new Uint8Array(128);
extglobPrefix[63] = 1;
extglobPrefix[64] = 1;
extglobPrefix[42] = 1;
extglobPrefix[43] = 1;
extglobPrefix[33] = 1;
extglobPrefix[61] = 1;
function isExtglobOpen(prefix) {
	return prefix < 128 && prefix !== 61 && extglobPrefix[prefix] === 1;
}
const extglobOp = {
	[63]: "?",
	[64]: "@",
	[42]: "*",
	[43]: "+",
	[33]: "!"
};
function isDQChild(p) {
	const t = p.type;
	return t === "Literal" || t === "SimpleExpansion" || t === "ParameterExpansion" || t === "CommandExpansion" || t === "ArithmeticExpansion";
}
function isAllDigitsRange(src, start, end) {
	for (let i = start; i < end; i++) {
		const c = src.charCodeAt(i);
		if (c < 48 || c > 57) return false;
	}
	return end > start;
}
const ASSIGNMENT_INVALID = -1;
const ASSIGNMENT_NAME_START = 0;
const ASSIGNMENT_NAME = 1;
const ASSIGNMENT_AFTER_INDEX = 2;
const ASSIGNMENT_AFTER_PLUS = 3;
const ASSIGNMENT_INDEX_BASE = 4;
function joinWordParts(head, tail) {
	const last = head[head.length - 1];
	const first = tail[0];
	let start = 0;
	if (last?.type === "Literal" && first?.type === "Literal" && last.end === first.pos) {
		head[head.length - 1] = {
			type: "Literal",
			pos: last.pos,
			end: first.end,
			text: last.text + first.text,
			value: last.value + first.value
		};
		start = 1;
	}
	for (let i = start; i < tail.length; i++) head.push(tail[i]);
	return head;
}
function isMatchedAssignment(state) {
	return state < ASSIGNMENT_INVALID;
}
function assignmentOperatorPos(state) {
	return -state - 2;
}
function scanAssignmentPrefix(src, start, end, initialState) {
	let state = initialState;
	for (let i = start; i < end && state >= 0; i++) {
		const c = src.charCodeAt(i);
		if (state >= ASSIGNMENT_INDEX_BASE) {
			if (c === 91) state++;
			else if (c === 93 && --state === ASSIGNMENT_INDEX_BASE) state = ASSIGNMENT_AFTER_INDEX;
		} else if (state === ASSIGNMENT_NAME_START) state = c < 128 && isIdChar[c] & 1 ? ASSIGNMENT_NAME : ASSIGNMENT_INVALID;
		else if (state === ASSIGNMENT_NAME) {
			if (c < 128 && isIdChar[c] & 2) continue;
			if (c === 91) state = 5;
			else if (c === 43) state = ASSIGNMENT_AFTER_PLUS;
			else state = c === 61 ? -i - 2 : ASSIGNMENT_INVALID;
		} else if (state === ASSIGNMENT_AFTER_INDEX) {
			if (c === 43) state = ASSIGNMENT_AFTER_PLUS;
			else state = c === 61 ? -i - 2 : ASSIGNMENT_INVALID;
		} else state = c === 61 ? -i - 2 : ASSIGNMENT_INVALID;
	}
	return state;
}
function setToken(out, token, value, pos = 0, end = 0) {
	out.token = token;
	out._value = value;
	out.pos = pos;
	out.end = end;
	out.fileDescriptor = void 0;
	out.variableName = void 0;
	out.descriptorEnd = 0;
	out.delimiterQuoted = false;
	out.content = void 0;
	out.assignmentOperatorPos = -1;
	out.raw = false;
	out.keywordEligible = false;
}
function setSpanToken(out, token, pos, end, raw) {
	out.token = token;
	out._value = null;
	out.pos = pos;
	out.end = end;
	out.fileDescriptor = void 0;
	out.variableName = void 0;
	out.descriptorEnd = 0;
	out.delimiterQuoted = false;
	out.content = void 0;
	out.assignmentOperatorPos = -1;
	out.raw = raw;
	out.keywordEligible = false;
}
function matchReservedWord(src, start, len) {
	switch (src.charCodeAt(start)) {
		case 33: return len === 1 ? Token.Bang : void 0;
		case 123: return len === 1 ? Token.LBrace : void 0;
		case 125: return len === 1 ? Token.RBrace : void 0;
		case 105: {
			if (len !== 2) return void 0;
			const c = src.charCodeAt(start + 1);
			return c === 102 ? Token.If : c === 110 ? Token.In : void 0;
		}
		case 102:
			if (len === 2) return src.charCodeAt(start + 1) === 105 ? Token.Fi : void 0;
			if (len === 3) return src.startsWith("for", start) ? Token.For : void 0;
			if (len === 8) return src.startsWith("function", start) ? Token.Function : void 0;
			return;
		case 116: return len === 4 && src.startsWith("then", start) ? Token.Then : void 0;
		case 101:
			if (len !== 4) return void 0;
			if (src.startsWith("else", start)) return Token.Else;
			if (src.startsWith("elif", start)) return Token.Elif;
			if (src.startsWith("esac", start)) return Token.Esac;
			return;
		case 100:
			if (len === 2) return src.charCodeAt(start + 1) === 111 ? Token.Do : void 0;
			if (len === 4) return src.startsWith("done", start) ? Token.Done : void 0;
			return;
		case 99:
			if (len === 4) return src.startsWith("case", start) ? Token.Case : void 0;
			if (len === 6) return src.startsWith("coproc", start) ? Token.Coproc : void 0;
			return;
		case 119: return len === 5 && src.startsWith("while", start) ? Token.While : void 0;
		case 117: return len === 5 && src.startsWith("until", start) ? Token.Until : void 0;
		case 115: return len === 6 && src.startsWith("select", start) ? Token.Select : void 0;
		default: return;
	}
}
const LexContext = {
	Normal: 0,
	CommandStart: 1,
	TestMode: 2,
	CommandPrefix: 3,
	Declaration: 4,
	ArrayElement: 5,
	FunctionName: 6,
	CasePattern: 7,
	EvalArgument: 8
};
function isBraceCommandOpener(after) {
	return after === 32 || after === 9 || after === 10 || after === 124;
}
var Lexer = class Lexer {
	static _findSubstitutionEnd;
	src;
	srcEnd;
	parenBoundary;
	pos;
	current;
	nextState;
	hasPeek;
	pendingHereDocs;
	substitutionContext;
	_errors = null;
	_buildParts = false;
	_buildValue = false;
	_nestingDepth = 0;
	constructor(src, start = 0, end = src.length, parenBoundary = false, context = createSubstitutionContext()) {
		this.src = src;
		this.srcEnd = end;
		this.parenBoundary = parenBoundary;
		this.pos = start;
		this.current = new TokenValue(this);
		this.nextState = new TokenValue(this);
		this.hasPeek = false;
		this.pendingHereDocs = null;
		this.substitutionContext = context;
		if (start === 0 && src.charCodeAt(0) === 35 && src.charCodeAt(1) === 33) {
			const nl = src.indexOf("\n");
			this.pos = nl === -1 ? this.srcEnd : nl + 1;
		}
	}
	getSource() {
		return this.src;
	}
	fork(start, end, parenBoundary = false) {
		const lexer = new Lexer(this.src, start, end, parenBoundary, this.substitutionContext);
		lexer._nestingDepth = this._nestingDepth;
		return lexer;
	}
	getSubstitutionContext() {
		return this.substitutionContext;
	}
	get errors() {
		return this._errors ?? (this._errors = []);
	}
	commandExpansion(pos, text, start, inner, parenBoundary = false) {
		const window = this.scriptWindow(this.src, start, start + inner.length, parenBoundary);
		return new ScriptExpansionImpl("CommandExpansion", pos, this.pos, text, window);
	}
	decodedCommandExpansion(pos, text, inner) {
		const window = this.scriptWindow(inner, 0, inner.length, false, true);
		return new ScriptExpansionImpl("CommandExpansion", pos, this.pos, text, window);
	}
	processSubstitution(pos, text, operator, inner) {
		const window = this.scriptWindow(this.src, pos + 2, pos + 2 + inner.length, !this._unbalanced);
		return new ProcessSubstitutionImpl(pos, this.pos, text, operator, window);
	}
	scriptWindow(source, start, end, parenBoundary, decoded = false) {
		if (this._nestingDepth > 256) return void 0;
		const context = decoded ? void 0 : this.substitutionContext;
		return {
			source,
			start,
			end,
			depth: this._nestingDepth + 1,
			parenBoundary,
			context
		};
	}
	getPos() {
		return this.pos;
	}
	findSubstitutionEnd(start, end, depth = this._nestingDepth + 1) {
		if (Lexer._findSubstitutionEnd === void 0) return -1;
		return Lexer._findSubstitutionEnd(this.src, start, end, depth, this.substitutionContext);
	}
	_tokenValue(pos, end, raw) {
		return raw ? this.src.slice(pos, end) : this.wordValueOf(pos, end);
	}
	wordValueOf(start, end) {
		const savedPos = this.pos;
		const savedEnd = this.srcEnd;
		const savedBracketWindow = this._bracketWindow;
		const savedArithmeticBracketWindow = this._arithmeticBracketWindow;
		const savedBuildValue = this._buildValue;
		const savedUnbalanced = this._unbalanced;
		const errorCount = this._errors === null ? 0 : this._errors.length;
		this.pos = start;
		this.srcEnd = end;
		this._buildValue = true;
		this.readWordText();
		if (this.pos < end && this._wordAssignmentState !== void 0 && this._wordAssignmentState >= ASSIGNMENT_INDEX_BASE) {
			this.pos = start;
			this.readWordText(true);
		}
		const value = this._wordText;
		this.pos = savedPos;
		this.srcEnd = savedEnd;
		this._bracketWindow = savedBracketWindow;
		this._arithmeticBracketWindow = savedArithmeticBracketWindow;
		this._buildValue = savedBuildValue;
		this._unbalanced = savedUnbalanced;
		if (this._errors !== null) this._errors.length = errorCount;
		return value;
	}
	findClosingBracket(start, end = this.srcEnd) {
		const limit = Math.min(end, this.srcEnd);
		let window = this._bracketWindow;
		if (!window || window.limit !== limit) {
			window = {
				limit,
				depth: this._nestingDepth,
				last: this.src.lastIndexOf("]", limit - 1)
			};
			this._bracketWindow = window;
		}
		if (start > window.last) return -1;
		if (window.depth !== this._nestingDepth) {
			window = {
				limit,
				depth: this._nestingDepth,
				last: window.last
			};
			this._bracketWindow = window;
		}
		if (window.failed?.has(start)) return -1;
		const unmatched = [];
		const close = this.findClosingShellDelimiter(start, end, 93, false, true, unmatched);
		if (close === -1) {
			const failed = window.failed ?? (window.failed = new Set());
			for (const starts of unmatched) for (const pos of starts) failed.add(pos);
		}
		return close;
	}
	findClosingArithmeticBracket(start, end = this.srcEnd) {
		const limit = Math.min(end, this.srcEnd);
		let window = this._arithmeticBracketWindow;
		if (!window || window.end !== limit || window.depth !== this._nestingDepth) {
			window = {
				end: limit,
				depth: this._nestingDepth,
				failed: new Set()
			};
			this._arithmeticBracketWindow = window;
		}
		if (window.failed.has(start)) return -1;
		return this.findClosingShellDelimiter(start, end, 93, false, false, void 0, window.failed);
	}
	findClosingBrace(start, end = this.srcEnd) {
		return this.findClosingShellDelimiter(start, end, 125);
	}
	findClosingParenthesis(start, end = this.srcEnd) {
		const savedPos = this.pos;
		const savedEnd = this.srcEnd;
		const savedBracketWindow = this._bracketWindow;
		const savedArithmeticBracketWindow = this._arithmeticBracketWindow;
		const savedUnbalanced = this._unbalanced;
		this.pos = start;
		this.srcEnd = Math.min(end, this.srcEnd);
		this.extractBalanced();
		const close = this._unbalanced ? -1 : this.pos - 1;
		this.pos = savedPos;
		this.srcEnd = savedEnd;
		this._bracketWindow = savedBracketWindow;
		this._arithmeticBracketWindow = savedArithmeticBracketWindow;
		this._unbalanced = savedUnbalanced;
		return close;
	}
	findArithmeticExpansionEnd(start, end = this.srcEnd) {
		const scanner = this.fork(start, end);
		scanner.pos = start + 1;
		scanner.scanArithmeticBody();
		return scanner.pos;
	}
	findArithmeticWordEnd(start, end = this.srcEnd) {
		const scanner = this.fork(start, end);
		scanner.pos = start;
		return scanner.scanArithmeticWordEnd();
	}
	scanArithmeticWordEnd() {
		while (this.pos < this.srcEnd) {
			const ch = this.src.charCodeAt(this.pos);
			if (ch === 36) {
				this.readDollar();
				continue;
			}
			if (ch === 96) {
				this.readBacktickExpansion();
				continue;
			}
			if (ch === 39) {
				this.pos++;
				this.skipSQ();
				continue;
			}
			if (ch === 34) {
				this.pos++;
				this.skipDQ();
				continue;
			}
			if (ch === 92) {
				this.pos += 2;
				continue;
			}
			if (ch === 91) {
				const close = this.findClosingBracket(this.pos + 1);
				if (close !== -1) {
					this.pos = close + 1;
					continue;
				}
			}
			if ((ch === 60 || ch === 62) && this.src.charCodeAt(this.pos + 1) === 40) {
				this.pos += 2;
				this.extractBalanced();
				continue;
			}
			if (ch < 128 && arithmeticWordDelimiter[ch]) break;
			this.pos++;
		}
		return this.pos;
	}
	findExtglobEnd(start) {
		const src = this.src;
		const len = this.srcEnd;
		const savedPos = this.pos;
		const savedUnbalanced = this._unbalanced;
		let depth = 1;
		let pos = start;
		while (pos < len) {
			const ch = src.charCodeAt(pos);
			if (ch === 41 && --depth === 0) break;
			if (ch === 40) depth++;
			if (ch === 92) pos += 2;
			else if (ch === 39 || ch === 34) {
				this.pos = pos + 1;
				if (ch === 39) this.skipSQ();
				else this.skipDQ();
				pos = this.pos;
			} else if (ch === 96) {
				pos++;
				while (pos < len && src.charCodeAt(pos) !== 96) pos += src.charCodeAt(pos) === 92 ? 2 : 1;
				pos++;
			} else if (ch === 36 && src.charCodeAt(pos + 1) === 39) pos = decodeAnsiCQuoted(src, pos + 2, len).end;
			else pos += ch === 36 && src.charCodeAt(pos + 1) === 36 ? 2 : 1;
		}
		this.pos = savedPos;
		this._unbalanced = savedUnbalanced;
		return pos < len ? pos : -1;
	}
	findClosingShellDelimiter(start, end, closing, array = false, braces = true, bracketStarts, failedBrackets) {
		const savedPos = this.pos;
		const savedEnd = this.srcEnd;
		const savedBracketWindow = this._bracketWindow;
		const savedArithmeticBracketWindow = this._arithmeticBracketWindow;
		const savedUnbalanced = this._unbalanced;
		this.srcEnd = Math.min(end, this.srcEnd);
		const delimiters = [closing];
		bracketStarts?.push([]);
		const failedStarts = failedBrackets ? [start] : void 0;
		let pos = start;
		let wordStart = true;
		let invalid = -1;
		while (pos < this.srcEnd) {
			const expected = delimiters[delimiters.length - 1];
			if (bracketStarts && expected === 93) bracketStarts[bracketStarts.length - 1].push(pos);
			const ch = this.src.charCodeAt(pos);
			if (ch === 92) {
				if (pos + 1 < this.srcEnd && this.src.charCodeAt(pos + 1) !== 10) wordStart = false;
				pos += 2;
				continue;
			}
			if (ch === 35 && array && delimiters.length === 1 && wordStart) {
				while (pos < this.srcEnd && this.src.charCodeAt(pos) !== 10) pos++;
				continue;
			}
			if (ch === 39) {
				this.pos = pos + 1;
				this.skipSQ();
				pos = this.pos;
				wordStart = false;
				continue;
			}
			if (ch === 34) {
				this.pos = pos + 1;
				this.skipDQ();
				pos = this.pos;
				wordStart = false;
				continue;
			}
			if (ch === 96) {
				pos++;
				while (pos < this.srcEnd && this.src.charCodeAt(pos) !== 96) {
					if (this.src.charCodeAt(pos) === 92) pos++;
					pos++;
				}
				if (pos < this.srcEnd) pos++;
				wordStart = false;
				continue;
			}
			if (ch === 36 && pos + 1 < this.srcEnd && this.src.charCodeAt(pos + 1) === 40 || (ch === 60 || ch === 62) && pos + 1 < this.srcEnd && this.src.charCodeAt(pos + 1) === 40) {
				this.pos = pos + 2;
				this.extractBalanced();
				pos = this.pos;
				wordStart = false;
				continue;
			}
			if (ch === 36 && pos + 1 < this.srcEnd) {
				const after = this.src.charCodeAt(pos + 1);
				if (after === 39) {
					pos = decodeAnsiCQuoted(this.src, pos + 2, this.srcEnd).end;
					wordStart = false;
					continue;
				}
				if (after === 36) {
					pos += 2;
					wordStart = false;
					continue;
				}
				if (after === 123 && braces) {
					delimiters.push(125);
					bracketStarts?.push([]);
					pos += 2;
					wordStart = false;
					continue;
				}
			}
			if (array && delimiters.length === 1) {
				if (ch === 91 && wordStart) {
					delimiters.push(93);
					bracketStarts?.push([]);
				} else if (invalid === -1 && (ch === 59 || ch === 38 || ch === 124 || ch === 60 || ch === 62 || ch === 40 && !isExtglobOpen(this.src.charCodeAt(pos - 1)))) invalid = pos;
			}
			if (expected === 93 && ch === 91) {
				delimiters.push(93);
				bracketStarts?.push([]);
				failedStarts?.push(pos + 1);
			} else if (expected === 41 && ch === 40) {
				delimiters.push(41);
				bracketStarts?.push([]);
			} else if (ch === expected) {
				delimiters.pop();
				failedStarts?.pop();
				bracketStarts?.pop();
				if (delimiters.length === 0) {
					this.pos = savedPos;
					this.srcEnd = savedEnd;
					this._bracketWindow = savedBracketWindow;
					this._arithmeticBracketWindow = savedArithmeticBracketWindow;
					this._unbalanced = savedUnbalanced;
					if (invalid !== -1) this.errors.push({
						message: `unexpected '${this.src[invalid]}' in array assignment`,
						pos: invalid
					});
					return pos;
				}
				wordStart = false;
				pos++;
				continue;
			}
			wordStart = ch < 128 && (charType[ch] & 1) !== 0;
			pos++;
		}
		if (failedStarts) for (const start of failedStarts) failedBrackets.add(start);
		this.pos = savedPos;
		this.srcEnd = savedEnd;
		this._bracketWindow = savedBracketWindow;
		this._arithmeticBracketWindow = savedArithmeticBracketWindow;
		this._unbalanced = savedUnbalanced;
		return -1;
	}
	scanBraceExpansion(start, results) {
		const src = this.src;
		const len = this.srcEnd;
		const cached = results.get(start);
		if (cached !== void 0) return cached;
		const savedPos = this.pos;
		const savedUnbalanced = this._unbalanced;
		const errorCount = this._errors === null ? 0 : this._errors.length;
		const frames = [start, 0];
		let pos = start + 1;
		while (pos < len) {
			const ch = src.charCodeAt(pos);
			const type = ch < 128 ? charType[ch] : 0;
			if (type === 0) {
				pos++;
				if (ch === 125) {
					const hasSep = frames.pop();
					results.set(frames.pop(), hasSep ? pos : -1);
					if (frames.length === 0) break;
				} else if (ch === 44 || ch === 46 && src.charCodeAt(pos) === 46) frames[frames.length - 1] = 1;
				continue;
			}
			const next = pos + 1 < len ? src.charCodeAt(pos + 1) : 0;
			if (type & 1) {
				if (next === 40 && (ch === 60 || ch === 62)) {
					this.pos = pos + 2;
					this.extractBalanced();
					pos = this.pos;
				} else if (ch === 40 && isExtglobOpen(src.charCodeAt(pos - 1))) {
					const close = this.findExtglobEnd(pos + 1);
					if (close === -1) break;
					pos = close + 1;
				} else break;
			} else if (ch === 92) pos += 2;
			else if (ch === 39) {
				this.pos = pos + 1;
				this.skipSQ();
				pos = this.pos;
			} else if (ch === 34) {
				this.pos = pos + 1;
				this.skipDQ();
				pos = this.pos;
			} else if (ch === 96) {
				pos++;
				while (pos < len && src.charCodeAt(pos) !== 96) pos += src.charCodeAt(pos) === 92 ? 2 : 1;
				pos++;
			} else if (ch === 123) {
				frames.push(pos, 0);
				pos++;
			} else if (next === 39) pos = decodeAnsiCQuoted(src, pos + 2, len).end;
			else if (next === 123) {
				const close = this.findClosingBrace(pos + 2, len);
				if (close === -1) break;
				pos = close + 1;
			} else if (next === 40) {
				this.pos = pos + 2;
				this.extractBalanced();
				pos = this.pos;
			} else pos++;
		}
		this.pos = savedPos;
		this._unbalanced = savedUnbalanced;
		if (this._errors !== null) this._errors.length = errorCount;
		for (let index = 0; index < frames.length; index += 2) results.set(frames[index], -1);
		return results.get(start);
	}
	skipSubshellBody() {
		this.extractBalanced(false);
		return this._unbalanced ? -1 : this.pos;
	}
	skipCompoundBody(closeToken) {
		const frames = [{
			close: closeToken,
			phase: closeToken === Token.Esac ? "case-pattern" : "commands"
		}];
		let commandStart = true;
		for (;;) {
			const phase = frames[frames.length - 1].phase;
			let ctx = commandStart ? LexContext.CommandStart : LexContext.Normal;
			if (phase === "function-name") ctx = LexContext.FunctionName;
			else if (phase === "case-pattern" && commandStart) ctx = LexContext.CasePattern;
			const value = this.next(ctx);
			const token = value.token;
			if (token === Token.EOF) return -1;
			const frame = frames[frames.length - 1];
			if (frame.phase === "function-name") {
				if (token === Token.Newline) continue;
				frame.phase = "function-body";
				commandStart = true;
				continue;
			} else if (frame.phase === "function-body") {
				if (token === Token.Newline) continue;
				frame.phase = "commands";
				commandStart = true;
				if (token === Token.LParen && this.peek(LexContext.Normal).token === Token.RParen) {
					this.next(LexContext.Normal);
					frame.phase = "function-body";
					continue;
				}
			} else if (frame.phase === "coproc-command") {
				if (token === Token.Newline) continue;
				if (token === Token.Word) {
					frame.phase = "coproc-body";
					commandStart = true;
					continue;
				}
				frame.phase = "commands";
				commandStart = true;
			} else if (frame.phase === "coproc-body") {
				if (token === Token.Newline) continue;
				frame.phase = token === Token.Word && value.keywordEligible && value.value === "time" ? "time-command" : "commands";
				commandStart = true;
				if (frame.phase === "time-command") continue;
			} else if (frame.phase === "time-command") {
				if (token === Token.Word && value.keywordEligible && value.value === "-p") {
					frame.phase = "time-command-after-p";
					continue;
				}
				if (token === Token.Word && value.keywordEligible && value.value === "--") {
					frame.phase = "commands";
					continue;
				}
				frame.phase = "commands";
				commandStart = true;
			} else if (frame.phase === "time-command-after-p") {
				if (token === Token.Word && value.keywordEligible && value.value === "--") {
					frame.phase = "commands";
					continue;
				}
				frame.phase = "commands";
				commandStart = true;
			} else if (frame.phase === "for-header") {
				if (token === Token.ArithCmd || token === Token.Semi || token === Token.Newline) {
					commandStart = true;
					continue;
				}
				if (token === Token.Do || token === Token.LBrace) {
					frame.close = token === Token.Do ? Token.Done : Token.RBrace;
					frame.phase = "commands";
					commandStart = true;
					continue;
				}
			} else if (frame.phase === "case-word") {
				if (token === Token.Newline) continue;
				frame.phase = "case-in";
				commandStart = false;
				continue;
			} else if (frame.phase === "case-in") {
				if (token === Token.Newline) {
					commandStart = true;
					continue;
				}
				frame.phase = "case-pattern";
				commandStart = true;
				continue;
			} else if (frame.phase === "case-pattern") {
				if (token === Token.Esac && commandStart) {
					frames.pop();
					if (frames.length === 0) return value.end;
					commandStart = false;
					continue;
				}
				if (token === Token.RParen) {
					frame.phase = "commands";
					commandStart = true;
				} else commandStart = token === Token.Newline;
				continue;
			}
			if (token === frame.close) {
				frames.pop();
				if (frames.length === 0) return value.end;
				commandStart = false;
				continue;
			}
			if (commandStart) switch (token) {
				case Token.LParen:
					frames.push({
						close: Token.RParen,
						phase: "commands"
					});
					break;
				case Token.LBrace:
					frames.push({
						close: Token.RBrace,
						phase: "commands"
					});
					break;
				case Token.If:
					frames.push({
						close: Token.Fi,
						phase: "commands"
					});
					break;
				case Token.For:
					frames.push({
						close: Token.Done,
						phase: "for-header"
					});
					break;
				case Token.While:
				case Token.Until:
				case Token.Select:
					frames.push({
						close: Token.Done,
						phase: "commands"
					});
					break;
				case Token.Case:
					frames.push({
						close: Token.Esac,
						phase: "case-word"
					});
					break;
				case Token.DblLBracket:
					if (!this.skipTestCommandBody()) return -1;
					commandStart = false;
					continue;
				case Token.Assignment:
				case Token.Redirect:
				case Token.Bang:
				case Token.Then:
				case Token.Else:
				case Token.Elif:
				case Token.Do:
				case Token.In: break;
				case Token.Semi:
				case Token.Newline:
				case Token.Pipe:
				case Token.And:
				case Token.Or:
				case Token.Amp:
				case Token.DoubleSemi:
				case Token.SemiAmp:
				case Token.DoubleSemiAmp: break;
				case Token.Function:
					frame.phase = "function-name";
					break;
				case Token.Coproc:
					frame.phase = "coproc-command";
					break;
				default:
					if (token === Token.Word && value.keywordEligible && value.value === "time") {
						frame.phase = "time-command";
						commandStart = true;
					} else commandStart = false;
					continue;
			}
			switch (token) {
				case Token.Semi:
				case Token.Newline:
				case Token.Pipe:
				case Token.And:
				case Token.Or:
				case Token.Amp:
					commandStart = true;
					break;
				case Token.DoubleSemi:
				case Token.SemiAmp:
				case Token.DoubleSemiAmp:
					if (frame.close === Token.Esac) frame.phase = "case-pattern";
					commandStart = true;
					break;
				case Token.RParen: commandStart = true;
			}
		}
	}
	skipTestGroup() {
		let depth = 1;
		for (;;) {
			const value = this.next(LexContext.TestMode);
			if (value.token === Token.EOF) return -1;
			if (value.token === Token.DblRBracket) {
				this.unshift(value);
				return -1;
			}
			if (value.token === Token.LParen) depth++;
			else if (value.token === Token.RParen && --depth === 0) return value.end;
		}
	}
	skipTestCommandBody() {
		for (;;) {
			const token = this.next(LexContext.TestMode).token;
			if (token === Token.DblRBracket) return true;
			if (token === Token.EOF) return false;
		}
	}
	buildWordParts(startPos) {
		this._buildParts = true;
		this.pos = startPos;
		this.readWordText();
		if (this.pos < this.srcEnd && this._wordAssignmentState !== void 0 && this._wordAssignmentState >= ASSIGNMENT_INDEX_BASE) {
			this.pos = startPos;
			this.readWordText(true);
		}
		return this._wordParts;
	}
	buildEmbeddedWordParts(startPos, arithmetic = false) {
		this._buildParts = true;
		this.pos = startPos;
		this.readInnerWordText(false, arithmetic);
		return this._wordParts;
	}
	buildArrayElementParts(startPos) {
		const close = this.findClosingBracket(startPos + 1);
		if (close === -1) return this.buildWordParts(startPos);
		const src = this.src;
		this._buildParts = true;
		const head = hasEmbeddedWordStructure(src, startPos, close + 1) ? this.parseSubFieldWord(startPos, close + 1, "embedded") : void 0;
		this.pos = close + 1;
		this.readWordText(false, LexContext.ArrayElement);
		const end = this.pos;
		const operator = skipLineContinuations(src, close + 1, end);
		const after = src.charCodeAt(operator);
		const keyed = after === 61 || after === 43 && src.charCodeAt(operator + 1) === 61;
		let headParts = head?.parts;
		let tailParts = this._wordParts;
		if (keyed) tailParts = parseGlobParts(src, close + 1, end, tailParts) ?? tailParts;
		if (!headParts && !tailParts) return keyed ? null : parseGlobParts(src, startPos, end, void 0) ?? null;
		const headText = src.slice(startPos, close + 1);
		if (!headParts) headParts = [{
			type: "Literal",
			pos: startPos,
			end: close + 1,
			text: headText,
			value: head?.value ?? headText
		}];
		if (!tailParts) tailParts = end > close + 1 ? [{
			type: "Literal",
			pos: close + 1,
			end,
			text: src.slice(close + 1, end),
			value: this._wordText
		}] : [];
		let parts = joinWordParts(headParts, tailParts);
		if (!keyed) parts = parseGlobParts(src, startPos, end, parts) ?? parts;
		return parts.length > 1 || parts[0].type !== "Literal" ? parts : null;
	}
	buildHereDocParts(bodyPos, bodyEnd) {
		this._buildParts = true;
		const src = this.src;
		const parts = [];
		let hasExpansion = false;
		let litBuf = "";
		let litStart = bodyPos;
		let i = bodyPos;
		const flushLit = () => {
			if (i > litStart) {
				parts.push({
					type: "Literal",
					pos: litStart,
					end: i,
					value: litBuf,
					text: src.slice(litStart, i)
				});
				litBuf = "";
			}
		};
		while (i < bodyEnd) {
			const ch = src.charCodeAt(i);
			if (ch === 92) {
				if (i + 1 < bodyEnd) {
					const nc = src.charCodeAt(i + 1);
					if (nc === 10) {
						i += 2;
						continue;
					}
					if (nc === 36 || nc === 96 || nc === 92) {
						litBuf += String.fromCharCode(nc);
						i += 2;
						continue;
					}
				}
				litBuf += "\\";
				i++;
				continue;
			}
			if (ch === 36 && src.charCodeAt(i + 1) !== 39 && src.charCodeAt(i + 1) !== 34) {
				flushLit();
				litStart = i;
				this.pos = i;
				this.readDollar();
				if (this._resultPart) {
					hasExpansion = true;
					parts.push(this._resultPart);
					litStart = this.pos;
				} else litBuf += src.slice(i, this.pos);
				i = this.pos;
				continue;
			}
			if (ch === 96) {
				flushLit();
				litStart = i;
				this.pos = i;
				this.readBacktickExpansion();
				if (this._resultPart) {
					hasExpansion = true;
					parts.push(this._resultPart);
					litStart = this.pos;
				} else litBuf += src.slice(i, this.pos);
				i = this.pos;
				continue;
			}
			litBuf += src[i];
			i++;
		}
		flushLit();
		return hasExpansion ? parts : null;
	}
	registerHereDocTarget(target) {
		if (this.pendingHereDocs === null) return;
		for (const hd of this.pendingHereDocs) if (!hd.target) {
			hd.target = target;
			return;
		}
	}
	readTestRegexWord() {
		this.hasPeek = false;
		this.skipSpacesAndTabs();
		const src = this.src;
		const len = this.srcEnd;
		const start = this.pos;
		let depth = 0;
		while (this.pos < len) {
			const ch = src.charCodeAt(this.pos);
			if (ch === 40) {
				depth++;
				this.pos++;
				continue;
			}
			if (ch === 92) {
				this.pos += this.pos + 1 < len ? 2 : 1;
				continue;
			}
			if (ch === 39) {
				const quotePos = this.pos++;
				const ansiC = quotePos > start && src.charCodeAt(quotePos - 1) === 36;
				while (this.pos < len && src.charCodeAt(this.pos) !== 39) {
					if (ansiC && src.charCodeAt(this.pos) === 92 && this.pos + 1 < len) this.pos++;
					this.pos++;
				}
				if (this.pos < len) this.pos++;
				else this.errors.push({
					message: ansiC ? "unterminated ANSI-C quote" : "unterminated single quote",
					pos: quotePos
				});
				continue;
			}
			if (ch === 34) {
				this.pos++;
				this.readDoubleQuoted();
				continue;
			}
			if (ch === 96) {
				this.readBacktickExpansion();
				continue;
			}
			if (depth > 0) {
				if (ch === 41) depth--;
				this.pos++;
				continue;
			}
			if (ch === 36) {
				this.readDollar();
				continue;
			}
			if ((ch === 60 || ch === 62) && this.pos + 1 < len && src.charCodeAt(this.pos + 1) === 40) {
				const subPos = this.pos;
				this.pos += 2;
				this.extractBalanced();
				if (this._unbalanced) this.errors.push({
					message: "unterminated process substitution",
					pos: subPos
				});
				continue;
			}
			if (ch < 128 && charType[ch] & 1 && ch !== 124) break;
			this.pos++;
		}
		setToken(this.current, Token.Word, src.slice(start, this.pos), start, this.pos);
		return this.current;
	}
	readCStyleForExprs() {
		this.hasPeek = false;
		const src = this.src;
		const len = this.srcEnd;
		while (this.pos < len && (src.charCodeAt(this.pos) === 32 || src.charCodeAt(this.pos) === 9)) this.pos++;
		const openPos = this.pos;
		if (this.pos < len && src.charCodeAt(this.pos) === 40) this.pos++;
		const starts = [
			this.pos,
			0,
			0
		];
		const parts = [
			"",
			"",
			"",
			0,
			0,
			0
		];
		let partIdx = 0;
		let depth = 1;
		let partStart = this.pos;
		let extra = false;
		const setPart = (end) => {
			const raw = src.slice(partStart, end);
			parts[partIdx] = raw.trim();
			parts[3 + partIdx] = starts[partIdx] + raw.length - raw.trimStart().length;
		};
		while (this.pos < len && depth > 0) {
			const c = src.charCodeAt(this.pos);
			if (c === 40) {
				depth++;
				this.pos++;
			} else if (c === 41) {
				depth--;
				if (depth === 0) {
					if (!extra) setPart(this.pos);
					if (partIdx < 2) this.errors.push({
						message: "expected three arithmetic expressions in for header",
						pos: this.pos
					});
					this.pos++;
					while (this.pos < len && (src.charCodeAt(this.pos) === 32 || src.charCodeAt(this.pos) === 9)) this.pos++;
					if (this.pos < len && src.charCodeAt(this.pos) === 41) this.pos++;
					break;
				}
				this.pos++;
			} else if (c === 59 && depth === 1) {
				if (partIdx === 2) {
					if (!extra) {
						setPart(this.pos);
						this.errors.push({
							message: "expected three arithmetic expressions in for header",
							pos: this.pos
						});
					}
					extra = true;
					this.pos++;
					continue;
				}
				setPart(this.pos);
				partIdx++;
				this.pos++;
				partStart = this.pos;
				starts[partIdx] = partStart;
			} else if (c === 36) this.readDollar();
			else if (c === 96) this.readBacktickExpansion();
			else if (c === 92) this.pos += this.pos + 1 < len ? 2 : 1;
			else if (c === 39) {
				this.pos++;
				this.skipSQ();
			} else if (c === 34) {
				this.pos++;
				this.skipDQ();
			} else this.pos++;
		}
		if (depth > 0) {
			if (!extra) setPart(this.pos);
			this.errors.push({
				message: "unterminated arithmetic for header",
				pos: openPos
			});
		}
		return parts;
	}
	peek(ctx = LexContext.Normal) {
		if (!this.hasPeek) {
			this.readNext(this.nextState, ctx);
			this.hasPeek = true;
		}
		return this.nextState;
	}
	peekFollow(closers) {
		if (!this.hasPeek) {
			const ctx = closers[this.current.token] ? LexContext.CommandStart : LexContext.Normal;
			this.readNext(this.nextState, ctx);
			this.hasPeek = true;
		}
		return this.nextState;
	}
	next(ctx = LexContext.Normal) {
		if (this.hasPeek) {
			this.hasPeek = false;
			const temp = this.current;
			this.current = this.nextState;
			this.nextState = temp;
			return this.current;
		}
		this.readNext(this.current, ctx);
		return this.current;
	}
	unshift(tok) {
		this.nextState.copyFrom(tok);
		this.hasPeek = true;
	}
	readNext(out, ctx) {
		const src = this.src;
		const len = this.srcEnd;
		let pos = this.pos;
		let ch = 0;
		while (true) {
			pos = skipBlanks(src, pos, len);
			if (pos >= len) break;
			ch = src.charCodeAt(pos);
			if (ch === 10 && ctx === LexContext.TestMode) {
				this.pos = pos + 1;
				this.consumePendingHereDocs();
				pos = this.pos;
				continue;
			}
			if (ch !== 35) break;
			do
				pos++;
			while (pos < len && src.charCodeAt(pos) !== 10);
		}
		this.pos = pos;
		if (pos >= len) {
			this.consumePendingHereDocs();
			setToken(out, Token.EOF, "", pos, pos);
			return;
		}
		const tokenStart = pos;
		if (ch === 10) {
			this.pos++;
			this.consumePendingHereDocs();
			setToken(out, Token.Newline, "\n", tokenStart, this.pos);
			return;
		}
		if (ctx === LexContext.TestMode && (ch === 60 || ch === 62) && !(this.pos + 1 < this.srcEnd && src.charCodeAt(this.pos + 1) === 40)) {
			this.pos++;
			setToken(out, Token.Word, ch === 60 ? "<" : ">", tokenStart, this.pos);
			out.keywordEligible = true;
			return;
		}
		if (ch < 128 && charType[ch] & 1 && this.tryReadOperator(out, ch, ctx, tokenStart)) return;
		if (ch === 91 && ctx === LexContext.ArrayElement && this.readArrayElement(out, tokenStart)) return;
		this.readWord(out, ctx, tokenStart);
	}
	tryReadOperator(out, ch, ctx, tokenStart) {
		const src = this.src;
		const pos = this.pos;
		switch (ch) {
			case 40:
				if (ctx === LexContext.CommandStart && pos + 1 < this.srcEnd && src.charCodeAt(pos + 1) === 40) {
					const savedErrors = this.errors.length;
					this.readArithmeticCommand(out, tokenStart);
					if (!this._notArithmetic) return true;
					this.errors.length = savedErrors;
					this.pos = tokenStart;
				}
				this.pos++;
				setToken(out, Token.LParen, "(", tokenStart, this.pos);
				return true;
			case 41:
				this.pos++;
				setToken(out, Token.RParen, ")", tokenStart, this.pos);
				return true;
			case 60:
			case 62: return this.readRedirection(out, ch, tokenStart);
		}
		const nextPos = skipLineContinuations(src, pos + 1, this.srcEnd);
		const next = nextPos < this.srcEnd ? src.charCodeAt(nextPos) : 0;
		switch (ch) {
			case 59:
				if (next === 59) {
					const thirdPos = skipLineContinuations(src, nextPos + 1, this.srcEnd);
					if (thirdPos < this.srcEnd && src.charCodeAt(thirdPos) === 38) {
						this.pos = thirdPos + 1;
						setToken(out, Token.DoubleSemiAmp, ";;&", tokenStart, this.pos);
						return true;
					}
					this.pos = nextPos + 1;
					setToken(out, Token.DoubleSemi, ";;", tokenStart, this.pos);
					return true;
				}
				if (next === 38) {
					this.pos = nextPos + 1;
					setToken(out, Token.SemiAmp, ";&", tokenStart, this.pos);
					return true;
				}
				this.pos++;
				setToken(out, Token.Semi, ";", tokenStart, this.pos);
				return true;
			case 124:
				if (next === 124) {
					this.pos = nextPos + 1;
					setToken(out, Token.Or, "||", tokenStart, this.pos);
					return true;
				}
				if (next === 38) {
					this.pos = nextPos + 1;
					setToken(out, Token.Pipe, "|&", tokenStart, this.pos);
					return true;
				}
				this.pos++;
				setToken(out, Token.Pipe, "|", tokenStart, this.pos);
				return true;
			case 38:
				if (next === 38) {
					this.pos = nextPos + 1;
					setToken(out, Token.And, "&&", tokenStart, this.pos);
					return true;
				}
				if (next === 62) {
					this.pos = nextPos + 1;
					const thirdPos = skipLineContinuations(src, this.pos, this.srcEnd);
					const append = thirdPos < this.srcEnd && src.charCodeAt(thirdPos) === 62;
					if (append) this.pos = thirdPos + 1;
					return this.readRedirectTarget(out, append ? "&>>" : "&>", tokenStart);
				}
				this.pos++;
				setToken(out, Token.Amp, "&", tokenStart, this.pos);
				return true;
			default: return false;
		}
	}
	readHereOperator(secondLessThan) {
		this.pos = secondLessThan + 1;
		const thirdPos = skipLineContinuations(this.src, this.pos, this.srcEnd);
		const third = thirdPos < this.srcEnd ? this.src.charCodeAt(thirdPos) : 0;
		if (third !== 60 && third !== 45) return "<<";
		this.pos = thirdPos + 1;
		return third === 60 ? "<<<" : "<<-";
	}
	readRedirection(out, ch, tokenStart) {
		const src = this.src;
		this.pos++;
		const nextPos = skipLineContinuations(src, this.pos, this.srcEnd);
		const next = nextPos < this.srcEnd ? src.charCodeAt(nextPos) : 0;
		if (next === 40 && nextPos === this.pos) {
			this.readProcessSubstitution(out, tokenStart);
			return true;
		}
		let op = "";
		if (ch === 60) {
			if (next === 60) {
				op = this.readHereOperator(nextPos);
				if (op !== "<<<") {
					this.skipSpacesAndTabs();
					const targetPos = this.pos;
					if (this.pos >= this.srcEnd || src.charCodeAt(this.pos) !== 35) this.readHereDocDelimiter();
					const hasTarget = this.pos > targetPos;
					if (hasTarget) (this.pendingHereDocs ?? (this.pendingHereDocs = [])).push({
						delimiter: this._hereDelim,
						strip: op === "<<-",
						quoted: this._hereQuoted
					});
					setToken(out, Token.Redirect, op, tokenStart, this.pos);
					out.content = hasTarget ? this._hereDelim : void 0;
					out.delimiterQuoted = hasTarget && this._hereQuoted;
					out.targetPos = targetPos;
					out.targetEnd = hasTarget ? this.pos : targetPos;
					return true;
				}
			} else if (next === 62) {
				op = "<>";
				this.pos = nextPos + 1;
			} else if (next === 38) {
				op = "<&";
				this.pos = nextPos + 1;
			} else op = "<";
		} else if (next === 62) {
			op = ">>";
			this.pos = nextPos + 1;
		} else if (next === 38) {
			op = ">&";
			this.pos = nextPos + 1;
		} else if (next === 124) {
			op = ">|";
			this.pos = nextPos + 1;
		} else op = ">";
		return this.readRedirectTarget(out, op, tokenStart);
	}
	readRedirectTarget(out, op, tokenStart) {
		const src = this.src;
		this.skipSpacesAndTabs();
		if (this.pos < this.srcEnd) {
			const nc = src.charCodeAt(this.pos);
			const targetPos = this.pos;
			if (nc !== 10 && nc !== 35) this.readRedirectTargetText();
			this.redirectToken(out, op, tokenStart, targetPos);
			return true;
		}
		this.redirectToken(out, op, tokenStart, this.pos);
		return true;
	}
	readRedirectTargetText() {
		const savedBuildValue = this._buildValue;
		this._buildValue = true;
		this.readWordText();
		this._buildValue = savedBuildValue;
	}
	redirectToken(out, operator, tokenStart, targetPos) {
		const hasTarget = this.pos > targetPos && (this._wordText.length > 0 || this._wordQuoted);
		setToken(out, Token.Redirect, operator, tokenStart, this.pos);
		out.content = hasTarget ? this._wordText : void 0;
		out.targetPos = targetPos;
		out.targetEnd = hasTarget ? this.pos : targetPos;
	}
	readProcessSubstitution(out, tokenStart) {
		this.pos = tokenStart;
		this.readWordText(false, LexContext.Normal, true);
		setSpanToken(out, Token.Word, tokenStart, this.pos, this._wordRaw);
	}
	readHereDocDelimiter() {
		const src = this.src;
		const len = this.srcEnd;
		const savedBuildValue = this._buildValue;
		this._buildValue = true;
		let delimiter = "";
		let quoted = false;
		while (this.pos < len) {
			const c = src.charCodeAt(this.pos);
			if (c === 39) {
				quoted = true;
				this.pos++;
				while (this.pos < len && src.charCodeAt(this.pos) !== 39) {
					delimiter += src[this.pos];
					this.pos++;
				}
				if (this.pos < len) this.pos++;
			} else if (c === 34) {
				quoted = true;
				this.pos++;
				while (this.pos < len && src.charCodeAt(this.pos) !== 34) {
					if (src.charCodeAt(this.pos) === 92 && this.pos + 1 < len) {
						const next = src.charCodeAt(this.pos + 1);
						if (next === 10) {
							this.pos += 2;
							continue;
						}
						if (next === 36 || next === 96 || next === 34 || next === 92) this.pos++;
					}
					delimiter += src[this.pos];
					this.pos++;
				}
				if (this.pos < len) this.pos++;
			} else if (c === 92) {
				if (this.pos + 1 < len && src.charCodeAt(this.pos + 1) === 10) {
					this.pos += 2;
					continue;
				}
				quoted = true;
				this.pos++;
				if (this.pos < len) {
					delimiter += src[this.pos];
					this.pos++;
				} else delimiter += "\\";
			} else if (c === 96) {
				const btStart = this.pos;
				this.pos++;
				while (this.pos < len && src.charCodeAt(this.pos) !== 96) {
					if (src.charCodeAt(this.pos) === 92) this.pos++;
					this.pos++;
				}
				if (this.pos < len) this.pos++;
				delimiter += src.slice(btStart, this.pos);
			} else if (c === 36) {
				const next = this.pos + 1 < len ? src.charCodeAt(this.pos + 1) : 0;
				if (next === 39 || next === 34) quoted = true;
				this.readDollar();
				delimiter += this._resultText;
			} else if (c < 128 && charType[c] & 1) break;
			else {
				delimiter += src[this.pos];
				this.pos++;
			}
		}
		this._buildValue = savedBuildValue;
		this._hereDelim = delimiter;
		this._hereQuoted = quoted;
	}
	consumePendingHereDocs() {
		const pending = this.pendingHereDocs;
		if (pending === null || pending.length === 0) return;
		for (const hd of pending) {
			const bodyPos = this.pos;
			const bodyEnd = this.skipHereDocBody(hd.delimiter, hd.strip, this.parenBoundary, hd.quoted);
			if (hd.target) {
				hd.target.body.pos = bodyPos;
				hd.target.body.end = bodyEnd;
				hd.target.body.text = this.src.slice(bodyPos, bodyEnd);
				if (this.hereDocClosingPos !== -1) hd.target.closing = {
					pos: this.hereDocClosingPos,
					end: this.hereDocClosingEnd
				};
			}
		}
		pending.length = 0;
	}
	hereDocClosingPos = -1;
	hereDocClosingEnd = -1;
	matchHereDocDelimiter(delimiter, lineStart, end, join) {
		const src = this.src;
		let pos = lineStart;
		for (let i = 0; i < delimiter.length;) {
			if (join && src.charCodeAt(pos) === 92 && pos + 1 < end && src.charCodeAt(pos + 1) === 10) {
				pos += 2;
				continue;
			}
			if (pos >= end || src.charCodeAt(pos) !== delimiter.charCodeAt(i)) return -1;
			pos++;
			i++;
		}
		return pos;
	}
	logicalLineEnd(from, end, join) {
		const src = this.src;
		let lineEnd = src.indexOf("\n", from);
		while (lineEnd !== -1 && lineEnd < end) {
			if (!join) return lineEnd;
			let backslashes = lineEnd;
			while (backslashes > from && src.charCodeAt(backslashes - 1) === 92) backslashes--;
			if ((lineEnd - backslashes) % 2 === 0) return lineEnd;
			from = lineEnd + 1;
			lineEnd = src.indexOf("\n", from);
		}
		return end;
	}
	skipHereDocBody(delimiter, strip, parenEnds = false, quoted = false) {
		this.hereDocClosingPos = -1;
		this.hereDocClosingEnd = -1;
		const src = this.src;
		const len = this.srcEnd;
		while (this.pos < len) {
			let lineStart = this.pos;
			const lineEnd = this.logicalLineEnd(lineStart, len, !quoted);
			for (;;) {
				const before = lineStart;
				if (strip) while (lineStart < lineEnd && src.charCodeAt(lineStart) === 9) lineStart++;
				if (!quoted) lineStart = skipLineContinuations(src, lineStart, lineEnd);
				if (lineStart === before) break;
			}
			let afterDelim = this.matchHereDocDelimiter(delimiter, lineStart, lineEnd, !quoted);
			if (afterDelim !== -1 && !quoted) afterDelim = skipLineContinuations(src, afterDelim, lineEnd);
			if (afterDelim === lineEnd) {
				const bodyEnd = this.pos;
				if (!parenEnds || !this.parenBoundary || lineEnd !== len) {
					this.hereDocClosingPos = lineStart;
					this.hereDocClosingEnd = lineEnd;
				}
				this.pos = lineEnd < len ? lineEnd + 1 : lineEnd;
				return bodyEnd;
			}
			if (parenEnds && afterDelim !== -1) {
				let paren = afterDelim;
				while (paren < lineEnd && src.charCodeAt(paren) !== 41) paren++;
				if (paren < lineEnd || this.parenBoundary && lineEnd === len) {
					const bodyEnd = this.pos;
					this.pos = afterDelim;
					return bodyEnd;
				}
			}
			this.pos = lineEnd < len ? lineEnd + 1 : lineEnd;
		}
		return this.pos;
	}
	_wordText = "";
	_wordRaw = false;
	_wordQuoted = false;
	_wordHasExpansions = false;
	_wordKeywordEligible = false;
	_wordAssignmentState;
	_bracketWindow;
	_arithmeticBracketWindow;
	_wordParts = null;
	_resultText = "";
	_resultIsRaw = true;
	_resultHasExpansion = false;
	_resultPart;
	_unbalanced = false;
	_notArithmetic = false;
	_arithUnterminated = false;
	_dqText = "";
	_dqHasExpansions = false;
	_dqParts = null;
	_dqEnd = 0;
	_hereDelim = "";
	_hereQuoted = false;
	readWord(out, ctx, tokenStart = 0) {
		const errorStart = this._errors === null ? 0 : this._errors.length;
		this.readWordText(false, ctx, true);
		if (ctx === LexContext.Normal) {
			const next = this.pos < this.srcEnd ? this.src.charCodeAt(this.pos) : 0;
			if (!this._wordRaw || next !== 60 && next !== 62) {
				setSpanToken(out, Token.Word, tokenStart, this.pos, this._wordRaw);
				out.keywordEligible = this._wordKeywordEligible;
				return;
			}
		}
		this.classifyWord(out, ctx, tokenStart, errorStart);
	}
	isRedirectVariable(start, end) {
		const src = this.src;
		for (let i = start; i < end; i++) {
			const c = src.charCodeAt(i);
			if (c === 91 && i > start) return i + 2 < end && src.charCodeAt(end - 1) === 93 && this.findClosingShellDelimiter(i + 1, end, 93) === end - 1;
			if (c >= 128 || !(isIdChar[c] & (i === start ? 1 : 2))) return false;
		}
		return end > start;
	}
	readArrayElement(out, tokenStart) {
		const close = this.findClosingBracket(tokenStart + 1);
		if (close === -1) return false;
		this.pos = close + 1;
		this.readWordText();
		setSpanToken(out, Token.Word, tokenStart, this.pos, true);
		return true;
	}
	classifyWord(out, ctx, tokenStart, errorStart) {
		const src = this.src;
		const raw = this._wordRaw;
		const hasExpansions = this._wordHasExpansions;
		const quoted = this._wordQuoted;
		const keywordEligible = this._wordKeywordEligible;
		let assignmentState = this._wordAssignmentState;
		const wordEnd = this.pos;
		const wordLen = wordEnd - tokenStart;
		if (ctx === LexContext.CasePattern) {
			let token = Token.Word;
			if (keywordEligible) {
				const reserved = raw ? matchReservedWord(src, tokenStart, wordLen) : RESERVED_WORDS.get(this.wordValueOf(tokenStart, wordEnd));
				if (reserved === Token.Esac) token = reserved;
			}
			setSpanToken(out, token, tokenStart, wordEnd, raw);
			out.keywordEligible = keywordEligible;
			return;
		}
		let value = null;
		if (!raw && !hasExpansions && keywordEligible && (ctx === LexContext.CommandStart || ctx === LexContext.TestMode)) {
			const nextCh = wordEnd < this.srcEnd ? src.charCodeAt(wordEnd) : 0;
			if (!quoted || nextCh === 60 || nextCh === 62) value = this.wordValueOf(tokenStart, wordEnd);
		}
		if (ctx === LexContext.CommandStart && keywordEligible) {
			if (raw) {
				if (wordLen <= 8) {
					const reserved = matchReservedWord(src, tokenStart, wordLen);
					if (reserved !== void 0) {
						setSpanToken(out, reserved, tokenStart, wordEnd, true);
						return;
					}
				}
				if (wordLen === 2 && src.charCodeAt(tokenStart) === 91 && src.charCodeAt(tokenStart + 1) === 91) {
					setSpanToken(out, Token.DblLBracket, tokenStart, wordEnd, true);
					return;
				}
			} else if (value !== null && value.length > 0) {
				const fc = value.charCodeAt(0);
				if (fc >= 97 && fc <= 122 && value.length <= 8 || fc === 33 || fc === 123 || fc === 125) {
					const reserved = RESERVED_WORDS.get(value);
					if (reserved !== void 0) {
						setToken(out, reserved, value, tokenStart, wordEnd);
						return;
					}
				}
				if (fc === 91 && value === "[[") {
					setToken(out, Token.DblLBracket, value, tokenStart, wordEnd);
					return;
				}
			}
		}
		if (ctx === LexContext.CommandStart || ctx === LexContext.CommandPrefix || ctx === LexContext.Declaration) {
			if (assignmentState === void 0) {
				let eq = -1;
				let bracket = false;
				for (let i = tokenStart + 1; i < wordEnd; i++) {
					const c = src.charCodeAt(i);
					if (c === 61) {
						eq = i;
						break;
					}
					if (c === 91) bracket = true;
				}
				if (eq !== -1 || ctx !== LexContext.Declaration && bracket) assignmentState = scanAssignmentPrefix(src, tokenStart, wordEnd, ASSIGNMENT_NAME_START);
			}
			if (assignmentState !== void 0) {
				if (ctx !== LexContext.Declaration && assignmentState >= ASSIGNMENT_INDEX_BASE) {
					if (wordEnd < this.srcEnd) {
						if (this._errors !== null) this._errors.length = errorStart;
						this.pos = tokenStart;
						this.readWordText(true, ctx, true);
						if (this.pos > wordEnd) {
							this.classifyWord(out, ctx, tokenStart, errorStart);
							return;
						}
					}
					if (this._errors === null || this._errors.length === errorStart) this.errors.push({
						message: "unterminated array subscript",
						pos: src.indexOf("[", tokenStart)
					});
				}
				if (isMatchedAssignment(assignmentState)) {
					setSpanToken(out, Token.Assignment, tokenStart, wordEnd, raw);
					if (value !== null) out._value = value;
					out.assignmentOperatorPos = assignmentOperatorPos(assignmentState);
					return;
				}
			}
		}
		if ((ctx === LexContext.CommandStart || ctx === LexContext.TestMode) && keywordEligible) {
			if (raw) {
				if (wordLen === 2 && src.charCodeAt(tokenStart) === 93 && src.charCodeAt(tokenStart + 1) === 93) {
					setSpanToken(out, Token.DblRBracket, tokenStart, wordEnd, true);
					return;
				}
			} else if (value === "]]") {
				setToken(out, Token.DblRBracket, value, tokenStart, wordEnd);
				return;
			}
		}
		if (!hasExpansions && this.pos < this.srcEnd) {
			const nc = src.charCodeAt(this.pos);
			if (nc === 60 || nc === 62) {
				if (raw) {
					const fc = src.charCodeAt(tokenStart);
					if (fc >= 48 && fc <= 57 && isAllDigitsRange(src, tokenStart, wordEnd)) {
						const fd = Number.parseInt(src.slice(tokenStart, wordEnd), 10);
						if (this.readRedirection(out, nc, tokenStart)) {
							out.fileDescriptor = fd;
							out.descriptorEnd = wordEnd;
							return;
						}
					}
					if (fc === 123 && src.charCodeAt(wordEnd - 1) === 125 && this.isRedirectVariable(tokenStart + 1, wordEnd - 1)) {
						const varname = src.slice(tokenStart + 1, wordEnd - 1);
						if (this.readRedirection(out, nc, tokenStart)) {
							out.variableName = varname;
							out.descriptorEnd = wordEnd;
							return;
						}
					}
				}
			}
		}
		setSpanToken(out, Token.Word, tokenStart, wordEnd, raw);
		if (value !== null) out._value = value;
		out.keywordEligible = keywordEligible;
	}
	readWordText(subscripts = false, ctx = LexContext.Normal, scanning = false) {
		const src = this.src;
		const len = this.srcEnd;
		let pos = this.pos;
		const fastStart = pos;
		let exitCh = 0;
		while (pos < len) {
			const c = src.charCodeAt(pos);
			if (c < 128 && charType[c]) {
				exitCh = c;
				break;
			}
			pos++;
		}
		if (pos >= len || charType[exitCh] & 1 && !(exitCh === 40 && pos > fastStart && extglobPrefix[src.charCodeAt(pos - 1)]) && !((exitCh === 60 || exitCh === 62) && src.charCodeAt(pos + 1) === 40) && !subscripts) {
			this.pos = pos;
			this._wordText = (this._buildParts || this._buildValue) && pos > fastStart ? src.slice(fastStart, pos) : "";
			this._wordRaw = true;
			this._wordQuoted = false;
			this._wordHasExpansions = false;
			this._wordKeywordEligible = true;
			this._wordAssignmentState = void 0;
			if (this._buildParts) this._wordParts = hasGlobCharacters(this._wordText) && ctx !== LexContext.ArrayElement ? parseGlobParts(src, fastStart, pos, void 0) ?? null : null;
			return;
		}
		const bp = this._buildParts;
		const bt = bp || this._buildValue;
		let text = bt && pos > fastStart ? src.slice(fastStart, pos) : "";
		let quoted = false;
		let hasExpansions = false;
		let keywordEligible = true;
		let valueIsRaw = true;
		let lastValueChar = pos > fastStart ? src.charCodeAt(pos - 1) : 0;
		let assignmentState = scanAssignmentPrefix(src, fastStart, pos, ASSIGNMENT_NAME_START);
		let parts;
		let litBuf = "";
		let litStart = 0;
		let hasGlobs = false;
		let braceResults;
		if (bp) {
			parts = [];
			litBuf = text;
			litStart = fastStart;
			hasGlobs = text.length > 0 && hasGlobCharacters(text);
		}
		while (pos < len) {
			const ch = src.charCodeAt(pos);
			if (ch >= 128 || !charType[ch]) {
				const runStart = pos;
				pos++;
				while (pos < len) {
					const c = src.charCodeAt(pos);
					if (c < 128 && charType[c]) break;
					pos++;
				}
				lastValueChar = src.charCodeAt(pos - 1);
				assignmentState = scanAssignmentPrefix(src, runStart, pos, assignmentState);
				if (bt) {
					const chunk = src.slice(runStart, pos);
					text += chunk;
					if (bp) {
						litBuf += chunk;
						hasGlobs = hasGlobs || hasGlobCharacters(chunk);
					}
				}
				continue;
			}
			if (charType[ch] & 1) {
				if (subscripts && assignmentState >= ASSIGNMENT_INDEX_BASE) {
					const close = this.findClosingBracket(pos);
					if (close !== -1) {
						const spanEnd = close + 1;
						assignmentState = assignmentState === 5 ? ASSIGNMENT_AFTER_INDEX : assignmentState - 1;
						lastValueChar = src.charCodeAt(close);
						if (bt) {
							const chunk = src.slice(pos, spanEnd);
							text += chunk;
							if (bp) {
								litBuf += chunk;
								hasGlobs = hasGlobs || hasGlobCharacters(chunk);
							}
						}
						pos = spanEnd;
						continue;
					}
				}
				if (ch === 40 && lastValueChar < 128 && extglobPrefix[lastValueChar]) {
					if (ctx === LexContext.FunctionName || assignmentState >= ASSIGNMENT_INDEX_BASE && (ctx === LexContext.CommandStart || ctx === LexContext.CommandPrefix)) break;
					if (ctx === LexContext.CommandStart && lastValueChar === 33 && keywordEligible && src.charCodeAt(fastStart) === 33 && skipLineContinuations(src, fastStart + 1, len) === pos) break;
					const prefixChar = lastValueChar;
					if (prefixChar === 61 && scanning && !((ctx === LexContext.CommandStart || ctx === LexContext.CommandPrefix || ctx === LexContext.Declaration || ctx === LexContext.EvalArgument) && isMatchedAssignment(assignmentState) && skipLineContinuations(src, assignmentOperatorPos(assignmentState) + 1, len) === pos)) break;
					const innerStart = pos + 1;
					const close = prefixChar === 61 ? this.findClosingShellDelimiter(innerStart, len, 41, true) : this.findExtglobEnd(innerStart);
					if (close === -1 && !scanning && !subscripts && assignmentState >= ASSIGNMENT_INDEX_BASE) break;
					if (ctx === LexContext.CommandStart && prefixChar !== 61 && close !== -1 && skipBlanks(src, innerStart, close) === close) break;
					keywordEligible = false;
					const patternEnd = close === -1 ? len : close;
					pos = close === -1 ? len : close + 1;
					if (close === -1) this.errors.push({
						message: "unterminated extended glob",
						pos: innerStart - 2
					});
					lastValueChar = src.charCodeAt(pos - 1);
					if (bt) {
						const eg = "(" + src.slice(innerStart, pos);
						text += eg;
						if (bp && prefixChar !== 61) {
							let prefixPos = innerStart - 2;
							while (src.charCodeAt(prefixPos) === 10 && src.charCodeAt(prefixPos - 1) === 92) prefixPos -= 2;
							if (litBuf.length > 0) {
								const trimmed = litBuf.slice(0, -1);
								if (prefixPos > litStart) parts.push({
									type: "Literal",
									pos: litStart,
									end: prefixPos,
									value: trimmed,
									text: src.slice(litStart, prefixPos)
								});
								litBuf = "";
							}
							const op = extglobOp[prefixChar];
							parts.push({
								type: "ExtendedGlob",
								pos: prefixPos,
								end: pos,
								text: src.slice(prefixPos, pos),
								operator: op,
								pattern: src.slice(innerStart, patternEnd),
								parts: this.subFieldParts(innerStart, patternEnd)
							});
							litStart = pos;
						} else if (bp) {
							litBuf += eg;
							hasGlobs = hasGlobs || hasGlobCharacters(eg);
						}
					}
					continue;
				}
				if ((ch === 60 || ch === 62) && pos + 1 < len && src.charCodeAt(pos + 1) === 40) {
					const psStart = pos;
					if (assignmentState >= 0 && assignmentState < ASSIGNMENT_INDEX_BASE) assignmentState = ASSIGNMENT_INVALID;
					keywordEligible = false;
					hasExpansions = true;
					this.pos = pos + 2;
					const inner = this.extractBalanced();
					if (this._unbalanced) this.errors.push({
						message: "unterminated process substitution",
						pos: psStart
					});
					pos = this.pos;
					lastValueChar = src.charCodeAt(pos - 1);
					if (bt) {
						const raw = src.slice(psStart, pos);
						text += raw;
						if (bp) {
							if (psStart > litStart) {
								parts.push({
									type: "Literal",
									pos: litStart,
									end: psStart,
									value: litBuf,
									text: src.slice(litStart, psStart)
								});
								litBuf = "";
							}
							parts.push(this.processSubstitution(psStart, raw, ch === 60 ? "<" : ">", inner));
							litStart = pos;
						}
					}
					continue;
				}
				break;
			}
			if (ch === 92) {
				pos++;
				if (pos < len) {
					if (src.charCodeAt(pos) === 10) {
						pos++;
						valueIsRaw = false;
					} else {
						if (assignmentState >= 0 && assignmentState < ASSIGNMENT_INDEX_BASE) assignmentState = ASSIGNMENT_INVALID;
						quoted = true;
						keywordEligible = false;
						valueIsRaw = false;
						lastValueChar = src.charCodeAt(pos);
						if (bt) {
							text += src[pos];
							if (bp) litBuf += src[pos];
						}
						pos++;
					}
				} else {
					if (assignmentState >= 0 && assignmentState < ASSIGNMENT_INDEX_BASE) assignmentState = ASSIGNMENT_INVALID;
					quoted = true;
					keywordEligible = false;
					lastValueChar = 92;
					if (bt) {
						text += "\\";
						if (bp) litBuf += "\\";
					}
				}
				continue;
			}
			if (ch === 39) {
				const sqStart = pos;
				if (assignmentState >= 0 && assignmentState < ASSIGNMENT_INDEX_BASE) assignmentState = ASSIGNMENT_INVALID;
				quoted = true;
				keywordEligible = false;
				valueIsRaw = false;
				pos++;
				const start = pos;
				while (pos < len && src.charCodeAt(pos) !== 39) pos++;
				if (pos > start) lastValueChar = src.charCodeAt(pos - 1);
				const value = bt ? src.slice(start, pos) : "";
				if (bt) text += value;
				if (pos < len) pos++;
				else this.errors.push({
					message: "unterminated single quote",
					pos: start - 1
				});
				if (bp) {
					if (sqStart > litStart) {
						parts.push({
							type: "Literal",
							pos: litStart,
							end: sqStart,
							value: litBuf,
							text: src.slice(litStart, sqStart)
						});
						litBuf = "";
					}
					parts.push({
						type: "SingleQuoted",
						pos: sqStart,
						end: pos,
						value,
						text: src.slice(sqStart, pos)
					});
					litStart = pos;
				}
				continue;
			}
			if (ch === 34) {
				const dqStart = pos;
				if (assignmentState >= 0 && assignmentState < ASSIGNMENT_INDEX_BASE) assignmentState = ASSIGNMENT_INVALID;
				quoted = true;
				keywordEligible = false;
				valueIsRaw = false;
				pos++;
				this.pos = pos;
				this.readDoubleQuoted();
				pos = this.pos;
				if (this._dqEnd > dqStart + 1) lastValueChar = src.charCodeAt(this._dqEnd - 1);
				if (this._dqHasExpansions) hasExpansions = true;
				if (bt) text += this._dqText;
				if (bp) {
					if (dqStart > litStart) {
						parts.push({
							type: "Literal",
							pos: litStart,
							end: dqStart,
							value: litBuf,
							text: src.slice(litStart, dqStart)
						});
						litBuf = "";
					}
					const dqText = src.slice(dqStart, pos);
					parts.push({
						type: "DoubleQuoted",
						pos: dqStart,
						end: pos,
						text: dqText,
						parts: this._dqParts ?? [{
							type: "Literal",
							pos: dqStart + 1,
							end: this._dqEnd,
							value: this._dqText,
							text: src.slice(dqStart + 1, this._dqEnd)
						}]
					});
					litStart = pos;
				}
				continue;
			}
			if (ch === 36) {
				keywordEligible = false;
				const dollarStart = pos;
				if (assignmentState >= 0 && assignmentState < ASSIGNMENT_INDEX_BASE) assignmentState = ASSIGNMENT_INVALID;
				const next = pos + 1 < len ? src.charCodeAt(pos + 1) : 0;
				if (next === 39 || next === 34) quoted = true;
				this.pos = pos;
				this.readDollar();
				pos = this.pos;
				if (!this._resultIsRaw) valueIsRaw = false;
				if (pos > dollarStart) lastValueChar = src.charCodeAt(pos - 1);
				if (this._resultHasExpansion) hasExpansions = true;
				if (bt) text += this._resultText;
				if (bp) {
					if (this._resultPart) {
						if (dollarStart > litStart) {
							parts.push({
								type: "Literal",
								pos: litStart,
								end: dollarStart,
								value: litBuf,
								text: src.slice(litStart, dollarStart)
							});
							litBuf = "";
						}
						parts.push(this._resultPart);
						litStart = pos;
					} else litBuf += this._resultText;
				}
				continue;
			}
			if (ch === 96) {
				keywordEligible = false;
				const btStart = pos;
				if (assignmentState >= 0 && assignmentState < ASSIGNMENT_INDEX_BASE) assignmentState = ASSIGNMENT_INVALID;
				this.pos = pos;
				this.readBacktickExpansion();
				pos = this.pos;
				valueIsRaw = false;
				lastValueChar = src.charCodeAt(pos - 1);
				hasExpansions = true;
				if (bt) text += this._resultText;
				if (bp) {
					if (btStart > litStart) {
						parts.push({
							type: "Literal",
							pos: litStart,
							end: btStart,
							value: litBuf,
							text: src.slice(litStart, btStart)
						});
						litBuf = "";
					}
					parts.push(this._resultPart);
					litStart = pos;
				}
				continue;
			}
			if (ch === 123) {
				if (assignmentState >= 0 && assignmentState < ASSIGNMENT_INDEX_BASE) assignmentState = ASSIGNMENT_INVALID;
				const first = pos + 1 < len ? src.charCodeAt(pos + 1) : 0;
				const braceEnd = first <= 32 || first === 125 ? -1 : this.scanBraceExpansion(pos, braceResults ?? (braceResults = new Map()));
				if (braceEnd > 0) {
					keywordEligible = false;
					lastValueChar = src.charCodeAt(braceEnd - 1);
					if (bt) {
						const braceText = src.slice(pos, braceEnd);
						text += braceText;
						if (bp) {
							if (pos > litStart) {
								parts.push({
									type: "Literal",
									pos: litStart,
									end: pos,
									value: litBuf,
									text: src.slice(litStart, pos)
								});
								litBuf = "";
							}
							parts.push({
								type: "BraceExpansion",
								pos,
								end: braceEnd,
								text: braceText,
								parts: this.subFieldParts(pos + 1, braceEnd - 1)
							});
							litStart = braceEnd;
						}
					}
					pos = braceEnd;
					continue;
				}
				lastValueChar = 123;
				if (bt) {
					text += "{";
					if (bp) litBuf += "{";
				}
				pos++;
				continue;
			}
			pos++;
		}
		if (bp && pos > litStart) parts.push({
			type: "Literal",
			pos: litStart,
			end: pos,
			value: litBuf,
			text: src.slice(litStart, pos)
		});
		this.pos = pos;
		this._wordText = text;
		this._wordRaw = valueIsRaw;
		this._wordQuoted = quoted;
		this._wordHasExpansions = hasExpansions;
		this._wordKeywordEligible = keywordEligible;
		this._wordAssignmentState = assignmentState;
		if (bp) {
			this._wordParts = parts.length > 1 || parts.length === 1 && parts[0].type !== "Literal" ? parts : null;
			if (hasGlobs && ctx !== LexContext.ArrayElement) this._wordParts = parseGlobParts(src, fastStart, pos, this._wordParts) ?? null;
		}
	}
	readInnerWordText(insideDoubleQuotes = false, arithmetic = false, globs = false) {
		const src = this.src;
		const len = this.srcEnd;
		let pos = this.pos;
		const start = pos;
		let text = "";
		const bp = this._buildParts;
		let parts;
		let litBuf = "";
		let litStart = 0;
		let preserveLiteral = false;
		let hasGlobs = false;
		let singleQuoted = false;
		if (bp) {
			parts = [];
			litStart = pos;
		}
		while (pos < len) {
			const ch = src.charCodeAt(pos);
			if (ch === 92) {
				pos++;
				if (pos < len) {
					if (src.charCodeAt(pos) === 10) pos++;
					else {
						const next = src.charCodeAt(pos);
						if (insideDoubleQuotes && next !== 36 && next !== 96 && next !== 34 && next !== 92 && next !== 125) {
							text += "\\";
							if (bp) litBuf += "\\";
							preserveLiteral = true;
						}
						const escaped = src[pos++];
						text += escaped;
						if (bp) litBuf += escaped;
					}
				}
				continue;
			}
			if (ch === 39 && !insideDoubleQuotes) {
				const sqStart = pos;
				pos++;
				const start = pos;
				while (pos < len && src.charCodeAt(pos) !== 39) pos++;
				const value = src.slice(start, pos);
				text += value;
				if (pos < len) pos++;
				if (bp) {
					if (sqStart > litStart) {
						parts.push({
							type: "Literal",
							pos: litStart,
							end: sqStart,
							value: litBuf,
							text: src.slice(litStart, sqStart)
						});
						litBuf = "";
					}
					parts.push({
						type: "SingleQuoted",
						pos: sqStart,
						end: pos,
						value,
						text: src.slice(sqStart, pos)
					});
					litStart = pos;
				}
				continue;
			}
			if (ch === 34) {
				const dqStart = pos;
				pos++;
				this.pos = pos;
				this.readDoubleQuoted(insideDoubleQuotes);
				pos = this.pos;
				text += this._dqText;
				if (bp) {
					if (dqStart > litStart) {
						parts.push({
							type: "Literal",
							pos: litStart,
							end: dqStart,
							value: litBuf,
							text: src.slice(litStart, dqStart)
						});
						litBuf = "";
					}
					const dqText = src.slice(dqStart, pos);
					parts.push({
						type: "DoubleQuoted",
						pos: dqStart,
						end: pos,
						text: dqText,
						parts: this._dqParts ?? [{
							type: "Literal",
							pos: dqStart + 1,
							end: this._dqEnd,
							value: this._dqText,
							text: src.slice(dqStart + 1, this._dqEnd)
						}]
					});
					litStart = pos;
				}
				continue;
			}
			if (ch === 36 && !(singleQuoted && src.charCodeAt(pos + 1) === 39)) {
				const dollarStart = pos;
				this.pos = pos;
				this.readDollar(insideDoubleQuotes);
				pos = this.pos;
				text += this._resultText;
				if (bp) {
					if (this._resultPart) {
						if (dollarStart > litStart) {
							parts.push({
								type: "Literal",
								pos: litStart,
								end: dollarStart,
								value: litBuf,
								text: src.slice(litStart, dollarStart)
							});
							litBuf = "";
						}
						parts.push(this._resultPart);
						litStart = pos;
					} else litBuf += this._resultText;
				}
				continue;
			}
			if (ch === 96) {
				const btStart = pos;
				this.pos = pos;
				this.readBacktickExpansion(insideDoubleQuotes);
				pos = this.pos;
				text += this._resultText;
				if (bp) {
					if (btStart > litStart) {
						parts.push({
							type: "Literal",
							pos: litStart,
							end: btStart,
							value: litBuf,
							text: src.slice(litStart, btStart)
						});
						litBuf = "";
					}
					parts.push(this._resultPart);
					litStart = pos;
				}
				continue;
			}
			if (!insideDoubleQuotes && !arithmetic && (ch === 60 || ch === 62) && pos + 1 < len && src.charCodeAt(pos + 1) === 40) {
				const psStart = pos;
				this.pos = pos + 2;
				const inner = this.extractBalanced();
				pos = this.pos;
				const raw = src.slice(psStart, pos);
				text += raw;
				if (bp) {
					if (psStart > litStart) {
						parts.push({
							type: "Literal",
							pos: litStart,
							end: psStart,
							value: litBuf,
							text: src.slice(litStart, psStart)
						});
						litBuf = "";
					}
					parts.push(this.processSubstitution(psStart, raw, ch === 60 ? "<" : ">", inner));
					litStart = pos;
				}
				continue;
			}
			if (ch === 39) singleQuoted = !singleQuoted;
			text += src[pos];
			if (bp) {
				litBuf += src[pos];
				if (globs && (ch === 42 || ch === 63 || ch === 91)) hasGlobs = true;
			}
			pos++;
		}
		if (bp && pos > litStart) parts.push({
			type: "Literal",
			pos: litStart,
			end: pos,
			value: litBuf,
			text: src.slice(litStart, pos)
		});
		this.pos = pos;
		this._wordText = text;
		this._wordRaw = false;
		this._wordQuoted = false;
		this._wordHasExpansions = false;
		this._wordKeywordEligible = false;
		if (bp) {
			this._wordParts = parts.length > 1 || parts.length === 1 && (parts[0].type !== "Literal" || preserveLiteral) ? parts : null;
			if (hasGlobs) this._wordParts = parseGlobParts(src, start, pos, this._wordParts) ?? null;
		}
	}
	subFieldParts(start, end) {
		if (this._nestingDepth >= 256) return void 0;
		return hasEmbeddedWordStructure(this.src, start, end) ? this.parseSubFieldWord(start, end).parts : parseGlobParts(this.src, start, end, void 0);
	}
	parseSubFieldWord(start, end, context = "word", arithmetic = false) {
		if (start >= end) return new WordImpl("", start, start);
		if (this._nestingDepth >= 256) return new WordImpl(this.src.slice(start, end), start, end);
		this._nestingDepth++;
		const savedEnd = this.srcEnd;
		const savedBracketWindow = this._bracketWindow;
		const savedArithmeticBracketWindow = this._arithmeticBracketWindow;
		const savedPos = this.pos;
		const savedText = this._wordText;
		const savedParts = this._wordParts;
		const savedQuoted = this._wordQuoted;
		const savedKeywordEligible = this._wordKeywordEligible;
		this.srcEnd = end;
		this.pos = start;
		this.readInnerWordText(context === "quoted", arithmetic, context === "word");
		const word = new WordImpl(this.src.slice(start, end), start, end);
		if (this._buildParts) word.parts = this._wordParts ?? void 0;
		this.srcEnd = savedEnd;
		this._bracketWindow = savedBracketWindow;
		this._arithmeticBracketWindow = savedArithmeticBracketWindow;
		this.pos = savedPos;
		this._wordText = savedText;
		this._wordParts = savedParts;
		this._wordQuoted = savedQuoted;
		this._wordKeywordEligible = savedKeywordEligible;
		this._nestingDepth--;
		return word;
	}
	skipSQ() {
		while (this.pos < this.srcEnd && this.src.charCodeAt(this.pos) !== 39) this.pos++;
		if (this.pos < this.srcEnd) this.pos++;
	}
	skipAnsiCQuoted() {
		const quotePos = this.pos - 1;
		const result = decodeAnsiCQuoted(this.src, this.pos, this.srcEnd);
		this.pos = result.end;
		if (!result.closed) this.errors.push({
			message: "unterminated ANSI-C quote",
			pos: quotePos
		});
	}
	skipDQ() {
		const src = this.src;
		const len = this.srcEnd;
		this._unbalanced = false;
		if (this._nestingDepth < 256) while (this.pos < len) {
			const ch = src.charCodeAt(this.pos);
			if (ch === 34) {
				this.pos++;
				return;
			}
			if (ch === 92) {
				this.pos = Math.min(this.pos + 2, len);
				continue;
			}
			if (ch === 96) break;
			if (ch === 36) {
				const next = src.charCodeAt(this.pos + 1);
				if (next === 40 || next === 123 || next === 36) break;
			}
			this.pos++;
		}
		this.extractBalanced(true, true);
	}
	skipSpacesAndTabs() {
		this.pos = skipBlanks(this.src, this.pos, this.srcEnd);
	}
	readDoubleQuoted(unescapeAll = false) {
		const src = this.src;
		const len = this.srcEnd;
		const contentStart = this.pos;
		let hasExpansions = false;
		const bp = this._buildParts;
		const bt = bp || this._buildValue;
		if (!bp) {
			let p = this.pos;
			while (p < len) {
				const c = src.charCodeAt(p);
				if (c === 34) {
					this._dqText = bt ? src.slice(contentStart, p) : "";
					this._dqEnd = p;
					this.pos = p + 1;
					this._dqHasExpansions = false;
					this._dqParts = null;
					return;
				}
				if (c === 36 || c === 96 || c === 92) break;
				p++;
			}
		}
		let text = "";
		let parts = null;
		let litBuf = "";
		let litStart = bp ? this.pos : 0;
		while (this.pos < len && src.charCodeAt(this.pos) !== 34) {
			const runStart = this.pos;
			while (this.pos < len) {
				const c = src.charCodeAt(this.pos);
				if (c === 34 || c === 92 || c === 36 || c === 96) break;
				this.pos++;
			}
			if (bt && this.pos > runStart) {
				const chunk = src.slice(runStart, this.pos);
				text += chunk;
				if (bp) litBuf += chunk;
			}
			if (this.pos >= len || src.charCodeAt(this.pos) === 34) break;
			const ch = src.charCodeAt(this.pos);
			if (ch === 92) {
				this.pos++;
				if (this.pos < len) {
					const next = src.charCodeAt(this.pos);
					if (next === 10) {
						this.pos++;
						continue;
					}
					if (bt) {
						if (unescapeAll || next === 36 || next === 96 || next === 34 || next === 92) {
							const c = src[this.pos];
							text += c;
							if (bp) litBuf += c;
						} else {
							const pair = "\\" + src[this.pos];
							text += pair;
							if (bp) litBuf += pair;
						}
					}
					this.pos++;
				}
				continue;
			}
			if (ch === 36) {
				const afterDollar = this.pos + 1 < len ? src.charCodeAt(this.pos + 1) : 0;
				if (afterDollar === 34 || afterDollar === 39) {
					if (bt) {
						text += "$";
						if (bp) litBuf += "$";
					}
					this.pos++;
					continue;
				}
				const expStart = this.pos;
				this.readDollar(true);
				if (bt) text += this._resultText;
				if (this._resultHasExpansion) hasExpansions = true;
				if (bp) {
					const rp = this._resultPart;
					if (rp && isDQChild(rp)) {
						if (!parts) parts = [];
						if (expStart > litStart) {
							parts.push({
								type: "Literal",
								pos: litStart,
								end: expStart,
								value: litBuf,
								text: src.slice(litStart, expStart)
							});
							litBuf = "";
						}
						parts.push(rp);
						litStart = this.pos;
					} else litBuf += this._resultText;
				}
				continue;
			}
			if (ch === 96) {
				const btStart = this.pos;
				this.readBacktickExpansion(true);
				if (bt) text += this._resultText;
				hasExpansions = true;
				if (bp && this._resultPart && isDQChild(this._resultPart)) {
					if (!parts) parts = [];
					if (btStart > litStart) {
						parts.push({
							type: "Literal",
							pos: litStart,
							end: btStart,
							value: litBuf,
							text: src.slice(litStart, btStart)
						});
						litBuf = "";
					}
					parts.push(this._resultPart);
					litStart = this.pos;
				}
				continue;
			}
		}
		if (bp && parts && this.pos > litStart) parts.push({
			type: "Literal",
			pos: litStart,
			end: this.pos,
			value: litBuf,
			text: src.slice(litStart, this.pos)
		});
		this._dqEnd = this.pos;
		if (this.pos < len) this.pos++;
		else this.errors.push({
			message: "unterminated double quote",
			pos: contentStart - 1
		});
		this._dqText = text;
		this._dqHasExpansions = hasExpansions;
		this._dqParts = parts;
	}
	readDollar(insideDoubleQuotes = false) {
		const dollarPos = this.pos;
		this.pos++;
		const src = this.src;
		const len = this.srcEnd;
		const bt = this._buildParts || this._buildValue;
		if (this.pos >= len) {
			this._resultText = "$";
			this._resultIsRaw = true;
			this._resultHasExpansion = false;
			this._resultPart = void 0;
			return;
		}
		const logicalPos = skipLineContinuations(src, this.pos, len);
		if (logicalPos > this.pos && src.charCodeAt(logicalPos) === 40 && src.charCodeAt(logicalPos + 1) !== 40) this.pos = logicalPos;
		const ch = src.charCodeAt(this.pos);
		if (ch === 40) {
			if (this.pos + 1 < len && src.charCodeAt(this.pos + 1) === 40) {
				const savedPos = this.pos;
				const savedErrors = this.errors.length;
				this.readArithmeticExpansion(dollarPos);
				if (!this._notArithmetic) return;
				this.errors.length = savedErrors;
				this.pos = savedPos;
			}
			this.readCommandSubstitution(dollarPos);
			return;
		}
		if (ch === 123) {
			const after = this.pos + 1 < len ? src.charCodeAt(this.pos + 1) : 0;
			if (after === 32 || after === 9 || after === 10) {
				this.readBraceCommandSubstitution();
				return;
			}
			if (after === 124) {
				this.readValueSubstitution();
				return;
			}
			this.readParameterExpansion(insideDoubleQuotes);
			return;
		}
		if (ch === 39) {
			this.pos++;
			if (bt) {
				const value = this.readAnsiCQuoted();
				this._resultText = value;
				this._resultPart = this._buildParts ? {
					type: "AnsiCQuoted",
					pos: dollarPos,
					end: this.pos,
					text: src.slice(dollarPos, this.pos),
					value
				} : void 0;
			} else {
				this.skipAnsiCQuoted();
				this._resultText = "";
				this._resultPart = void 0;
			}
			this._resultIsRaw = false;
			this._resultHasExpansion = false;
			return;
		}
		if (ch === 34) {
			this.pos++;
			this.readDoubleQuoted(insideDoubleQuotes);
			this._resultText = this._dqText;
			this._resultIsRaw = false;
			this._resultHasExpansion = this._dqHasExpansions;
			if (this._buildParts) {
				const text = src.slice(dollarPos, this.pos);
				this._resultPart = {
					type: "LocaleString",
					pos: dollarPos,
					end: this.pos,
					text,
					parts: this._dqParts ?? [{
						type: "Literal",
						pos: dollarPos + 2,
						end: this._dqEnd,
						value: this._dqText,
						text: src.slice(dollarPos + 2, this._dqEnd)
					}]
				};
			} else this._resultPart = void 0;
			return;
		}
		if (ch === 64 || ch === 42 || ch === 35 || ch === 63 || ch === 45 || ch === 36 || ch === 33 || ch >= 48 && ch <= 57) {
			this.pos++;
			const text = bt ? src.slice(this.pos - 2, this.pos) : "";
			this._resultText = text;
			this._resultIsRaw = true;
			this._resultHasExpansion = false;
			this._resultPart = this._buildParts ? {
				type: "SimpleExpansion",
				pos: dollarPos,
				end: this.pos,
				text
			} : void 0;
			return;
		}
		if (ch < 128 && isIdChar[ch] & 1) {
			const namePos = this.pos - 1;
			while (this.pos < len) {
				const c = src.charCodeAt(this.pos);
				if (c < 128 && isIdChar[c] & 2) this.pos++;
				else break;
			}
			const text = bt ? src.slice(namePos, this.pos) : "";
			this._resultText = text;
			this._resultIsRaw = true;
			this._resultHasExpansion = false;
			this._resultPart = this._buildParts ? {
				type: "SimpleExpansion",
				pos: dollarPos,
				end: this.pos,
				text
			} : void 0;
			return;
		}
		if (ch === 91) {
			const errorCount = this._errors === null ? 0 : this._errors.length;
			const close = this.findClosingArithmeticBracket(this.pos + 1);
			if (close !== -1) {
				const bodyStart = this.pos + 1;
				const body = src.slice(bodyStart, close);
				this.pos = close + 1;
				const text = bt ? src.slice(dollarPos, this.pos) : "";
				this._resultText = text;
				this._resultIsRaw = true;
				this._resultHasExpansion = false;
				this._resultPart = this._buildParts ? this.arithmeticExpansion(bodyStart - 2, text, body, bodyStart) : void 0;
				return;
			}
			if (this._errors !== null) this._errors.length = errorCount;
		}
		this._resultText = "$";
		this._resultIsRaw = true;
		this._resultHasExpansion = false;
		this._resultPart = void 0;
	}
	scanArithmeticBody() {
		this._notArithmetic = false;
		this._arithUnterminated = false;
		this.pos += 2;
		let depth = 1;
		let parenDepth = 0;
		let parentParenDepth = 0;
		let parenDepths;
		let reported = false;
		const src = this.src;
		const len = this.srcEnd;
		const start = this.pos;
		while (this.pos < len && depth > 0) {
			const c = src.charCodeAt(this.pos);
			if (c === 92) this.pos += this.pos + 1 < len ? 2 : 1;
			else if (c === 39) {
				this.pos++;
				this.skipSQ();
			} else if (c === 34) {
				this.pos++;
				this.skipDQ();
			} else if (c === 96) {
				this.pos++;
				while (this.pos < len && src.charCodeAt(this.pos) !== 96) {
					if (src.charCodeAt(this.pos) === 92) this.pos++;
					this.pos++;
				}
				if (this.pos < len) this.pos++;
			} else if (c === 36 && this.pos + 2 < len && src.charCodeAt(this.pos + 1) === 40 && src.charCodeAt(this.pos + 2) !== 40) {
				const dollarPos = this.pos;
				this.pos += 2;
				this.extractBalanced();
				if (this._unbalanced) this.errors.push({
					message: "unterminated command substitution",
					pos: dollarPos
				});
			} else if (c === 36 && this.pos + 1 < len && src.charCodeAt(this.pos + 1) === 123) {
				const close = this.findClosingBrace(this.pos + 2, len);
				this.pos = close === -1 ? len : close + 1;
			} else if ((c === 60 || c === 62) && this.pos + 1 < len && src.charCodeAt(this.pos + 1) === 40) {
				this.pos += 2;
				this.extractBalanced();
			} else if (c === 40) {
				if (src.charCodeAt(this.pos - 1) === 36 && src.charCodeAt(this.pos + 1) === 40) {
					if (depth === 1) parentParenDepth = parenDepth;
					else (parenDepths ?? (parenDepths = [])).push(parenDepth);
					depth++;
					parenDepth = 0;
					if (depth + this._nestingDepth > 256 && !reported) {
						this.errors.push({
							message: "maximum arithmetic expansion nesting depth exceeded",
							pos: this.pos - 1
						});
						reported = true;
					}
					this.pos += 2;
				} else {
					if (++parenDepth + depth - 1 + this._nestingDepth > 256 && !reported) {
						this.errors.push({
							message: "maximum arithmetic expression nesting depth exceeded",
							pos: this.pos
						});
						reported = true;
					}
					this.pos++;
				}
			} else if (c === 41 && parenDepth > 0) {
				parenDepth--;
				this.pos++;
			} else if (c === 41 && this.pos + 1 < len && src.charCodeAt(this.pos + 1) === 41) {
				if (--depth === 0) {
					this.pos += 2;
					break;
				}
				parenDepth = depth === 1 ? parentParenDepth : parenDepths.pop();
				this.pos += 2;
			} else if (c === 41 && depth === 1) {
				this._notArithmetic = true;
				return "";
			} else this.pos++;
		}
		const bt = this._buildParts || this._buildValue;
		if (depth > 0) {
			this._arithUnterminated = true;
			return bt ? src.slice(start, this.pos) : "";
		}
		return bt ? src.slice(start, this.pos - 2) : "";
	}
	readArithmeticExpansion(dollarPos) {
		const bodyStart = this.pos + 2;
		const body = this.scanArithmeticBody();
		if (this._notArithmetic) return;
		if (this._arithUnterminated) this.errors.push({
			message: "unterminated arithmetic expansion",
			pos: dollarPos
		});
		const text = this._buildParts || this._buildValue ? this.src.slice(dollarPos, this.pos) : "";
		this._resultText = text;
		this._resultIsRaw = true;
		this._resultHasExpansion = false;
		this._resultPart = this._buildParts ? this.arithmeticExpansion(dollarPos, text, body, bodyStart) : void 0;
	}
	arithmeticExpansion(pos, text, body, bodyStart) {
		return new ArithmeticExpansionImpl(pos, this.pos, text, {
			source: this.src,
			body,
			offset: bodyStart,
			depth: this._nestingDepth,
			context: this.substitutionContext
		});
	}
	readArithmeticCommand(out, tokenStart) {
		const savedBuildValue = this._buildValue;
		this._buildValue = true;
		const body = this.scanArithmeticBody();
		this._buildValue = savedBuildValue;
		if (this._arithUnterminated) this.errors.push({
			message: "unterminated arithmetic command",
			pos: tokenStart
		});
		setToken(out, Token.ArithCmd, body, tokenStart, this.pos);
	}
	readCommandSubstitution(dollarPos) {
		const openPos = this.pos;
		this.pos++;
		const inner = this.extractBalanced();
		if (this._unbalanced) this.errors.push({
			message: "unterminated command substitution",
			pos: dollarPos
		});
		const bt = this._buildParts || this._buildValue;
		const rawText = bt ? this.src.slice(dollarPos, this.pos) : "";
		const text = !bt || openPos === dollarPos + 1 ? rawText : "$" + this.src.slice(openPos, this.pos);
		this._resultText = text;
		this._resultIsRaw = openPos === dollarPos + 1;
		this._resultHasExpansion = true;
		if (this._buildParts) this._resultPart = this.commandExpansion(dollarPos, rawText, openPos + 1, inner, !this._unbalanced);
		else this._resultPart = void 0;
	}
	readBraceCommandSubstitution() {
		this.readBraceSubstitution(1);
	}
	readValueSubstitution() {
		this.readBraceSubstitution(2);
	}
	readBraceSubstitution(skip) {
		const dollarPos = this.pos - 1;
		this.pos += skip;
		const src = this.src;
		const len = this.srcEnd;
		let depth = 1;
		const start = this.pos;
		while (this.pos < len) {
			const c = src.charCodeAt(this.pos);
			if (c === 123) depth++;
			else if (c === 125) {
				if (--depth === 0) {
					this.pos++;
					break;
				}
			} else if (c === 39) {
				this.pos++;
				this.skipSQ();
				continue;
			} else if (c === 34) {
				this.pos++;
				this.skipDQ();
				continue;
			} else if (c === 92) this.pos++;
			this.pos++;
		}
		this._resultIsRaw = true;
		this._resultHasExpansion = true;
		if (this._buildParts || this._buildValue) {
			const rawInner = src.slice(start, this.pos - 1);
			const inner = rawInner.trim();
			const text = src.slice(dollarPos, this.pos);
			this._resultText = text;
			if (this._buildParts) {
				const innerStart = start + (rawInner.length - rawInner.trimStart().length);
				this._resultPart = this.commandExpansion(dollarPos, text, innerStart, inner);
			} else this._resultPart = void 0;
		} else {
			this._resultText = "";
			this._resultPart = void 0;
		}
	}
	readBacktickExpansion(insideDoubleQuotes = false) {
		this.pos++;
		const src = this.src;
		const len = this.srcEnd;
		const start = this.pos;
		if (!this._buildParts && !this._buildValue) {
			while (this.pos < len && src.charCodeAt(this.pos) !== 96) {
				if (src.charCodeAt(this.pos) === 92 && this.pos + 1 < len) this.pos++;
				this.pos++;
			}
			if (this.pos < len) this.pos++;
			else this.errors.push({
				message: "unterminated backtick",
				pos: start - 1
			});
			this._resultText = "";
			this._resultIsRaw = false;
			this._resultHasExpansion = true;
			this._resultPart = void 0;
			return;
		}
		let inner = "";
		let hasEscapes = false;
		while (this.pos < len && src.charCodeAt(this.pos) !== 96) {
			if (src.charCodeAt(this.pos) === 92) {
				hasEscapes = true;
				break;
			}
			this.pos++;
		}
		if (!hasEscapes) inner = src.slice(start, this.pos);
		else {
			inner = src.slice(start, this.pos);
			while (this.pos < len && src.charCodeAt(this.pos) !== 96) if (src.charCodeAt(this.pos) === 92) {
				this.pos++;
				if (this.pos < len) {
					const c = src.charCodeAt(this.pos);
					if (c === 36 || c === 96 || c === 92 || insideDoubleQuotes && c === 34) inner += src[this.pos];
					else inner += "\\" + src[this.pos];
					this.pos++;
				}
			} else {
				const runStart = this.pos;
				while (this.pos < len) {
					const c = src.charCodeAt(this.pos);
					if (c === 96 || c === 92) break;
					this.pos++;
				}
				inner += src.slice(runStart, this.pos);
			}
		}
		if (this.pos < len) this.pos++;
		else this.errors.push({
			message: "unterminated backtick",
			pos: start - 1
		});
		const text = src.slice(start - 1, this.pos);
		this._resultText = inner;
		this._resultHasExpansion = true;
		if (this._buildParts) this._resultPart = hasEscapes ? this.decodedCommandExpansion(start - 1, text, inner) : this.commandExpansion(start - 1, text, start, inner);
		else this._resultPart = void 0;
	}
	readParameterExpansion(insideDoubleQuotes) {
		const src = this.src;
		const len = this.srcEnd;
		const start = this.pos;
		this.pos++;
		let depth = 1;
		let reported = false;
		while (this.pos < len && depth > 0) {
			const ch = src.charCodeAt(this.pos);
			if (ch === 36) {
				const next = this.pos + 1 < len ? src.charCodeAt(this.pos + 1) : 0;
				if (next === 123) {
					depth++;
					if (this._nestingDepth + depth > 256 && !reported) {
						this.errors.push({
							message: "maximum parameter expansion nesting depth exceeded",
							pos: this.pos
						});
						reported = true;
					}
					this.pos += 2;
					continue;
				}
				if (next === 36) {
					this.pos += 2;
					continue;
				}
				if (next === 40) {
					const dollarPos = this.pos;
					this.pos += 2;
					this.extractBalanced();
					if (this._unbalanced) this.errors.push({
						message: "unterminated command substitution",
						pos: dollarPos
					});
					continue;
				}
			} else if (ch === 96) {
				this.pos++;
				while (this.pos < len && src.charCodeAt(this.pos) !== 96) {
					if (src.charCodeAt(this.pos) === 92) this.pos++;
					this.pos++;
				}
				if (this.pos < len) this.pos++;
				continue;
			} else if (ch === 125) {
				if (--depth === 0) {
					this.pos++;
					break;
				}
			} else if (ch === 92) {
				if (this.pos + 1 < len) this.pos++;
			} else if (ch === 39) {
				this.pos++;
				if (this.pos > start + 1 && src.charCodeAt(this.pos - 2) === 36) this.skipAnsiCQuoted();
				else this.skipSQ();
				continue;
			} else if (ch === 34) {
				this.pos++;
				this.skipDQ();
				continue;
			}
			this.pos++;
		}
		const closed = depth === 0;
		if (!closed) this.errors.push({
			message: "unterminated parameter expansion",
			pos: start - 1
		});
		const text = this._buildParts || this._buildValue ? src.slice(start - 1, this.pos) : "";
		this._resultText = text;
		this._resultIsRaw = true;
		this._resultHasExpansion = false;
		if (this._buildParts) {
			const inner = src.slice(start + 1, closed ? this.pos - 1 : this.pos);
			this._resultPart = this.parseParamInner(text, inner, start + 1, insideDoubleQuotes);
		} else this._resultPart = void 0;
	}
	parseParamInner(text, inner, innerStart, insideDoubleQuotes) {
		const result = {
			type: "ParameterExpansion",
			pos: innerStart - 2,
			end: this.pos,
			text,
			parameter: "",
			parameterPos: innerStart,
			parameterEnd: innerStart,
			prefix: void 0,
			index: void 0,
			operation: void 0
		};
		const ilen = inner.length;
		if (ilen === 0) return result;
		const sub = (a, b, context = "word") => this.parseSubFieldWord(innerStart + a, innerStart + b, context);
		const closeBracket = (start) => {
			const close = this.findClosingBracket(innerStart + start, innerStart + ilen);
			return close === -1 ? -1 : close - innerStart;
		};
		let i = 0;
		if (ilen > 1 && inner.charCodeAt(0) === 33) {
			result.prefix = "!";
			i = 1;
		}
		if (ilen > 1 && inner.charCodeAt(0) === 35) {
			const nameEnd = this.scanParamName(inner, 1);
			let parameterEnd = nameEnd;
			let indexEnd = -1;
			if (parameterEnd < ilen && inner.charCodeAt(parameterEnd) === 91) {
				indexEnd = closeBracket(parameterEnd + 1);
				if (indexEnd !== -1) parameterEnd = indexEnd + 1;
			}
			if (nameEnd > 1 && parameterEnd === ilen) {
				result.prefix = "#";
				result.parameter = inner.slice(1, nameEnd);
				result.parameterPos = innerStart + 1;
				result.parameterEnd = innerStart + nameEnd;
				if (indexEnd !== -1) result.index = sub(nameEnd + 1, indexEnd, "embedded");
				return result;
			}
		}
		const nameStart = i;
		i = this.scanParamName(inner, i);
		result.parameter = inner.slice(nameStart, i);
		result.parameterPos = innerStart + nameStart;
		result.parameterEnd = innerStart + i;
		if (i < ilen && inner.charCodeAt(i) === 91) {
			const closeB = closeBracket(i + 1);
			if (closeB !== -1) {
				result.index = sub(i + 1, closeB, "embedded");
				i = closeB + 1;
			}
		}
		if (i >= ilen) return result;
		const pos = innerStart + i;
		const end = innerStart + ilen;
		const opChar = inner.charCodeAt(i);
		const nextChar = inner.charCodeAt(i + 1);
		const defaultChar = inner[opChar === 58 ? i + 1 : i];
		if (defaultChar === "-" || defaultChar === "=" || defaultChar === "+" || defaultChar === "?") {
			const operandStart = i + (opChar === 58 ? 2 : 1);
			result.operation = {
				type: "Default",
				pos,
				end,
				operatorEnd: innerStart + operandStart,
				operator: opChar === 58 ? `:${defaultChar}` : defaultChar,
				operand: sub(operandStart, ilen, insideDoubleQuotes ? "quoted" : "word")
			};
			return result;
		}
		if (opChar === 58) {
			i++;
			const sliceStart = innerStart + i;
			const colonIdx = findUnnested(inner.slice(i), 58, true, (index, quoted) => {
				return this.findNestedShellEnd(sliceStart + index, end, quoted) - sliceStart;
			});
			result.operation = {
				type: "Slice",
				pos,
				end,
				operatorEnd: sliceStart,
				operator: ":",
				offset: sub(i, colonIdx === -1 ? ilen : i + colonIdx, "embedded"),
				length: colonIdx === -1 ? void 0 : sub(i + colonIdx + 1, ilen, "embedded")
			};
			return result;
		}
		if (opChar === 35 || opChar === 37) {
			const doubled = nextChar === opChar;
			const operator = opChar === 35 ? doubled ? "##" : "#" : doubled ? "%%" : "%";
			const operandStart = i + (doubled ? 2 : 1);
			result.operation = {
				type: "Remove",
				pos,
				end,
				operatorEnd: innerStart + operandStart,
				operator,
				operand: sub(operandStart, ilen)
			};
			return result;
		}
		if (opChar === 47) {
			i++;
			let operator = "/";
			if (nextChar === 47 || nextChar === 35 || nextChar === 37) {
				operator = nextChar === 47 ? "//" : nextChar === 35 ? "/#" : "/%";
				i++;
			}
			let separatorStart = i;
			if (nextChar === 47) {
				separatorStart = skipLineContinuations(inner, i, ilen);
				if (inner.charCodeAt(separatorStart) === 47) separatorStart++;
			}
			const sepIdx = findUnnested(inner.slice(separatorStart), 47);
			const patternEnd = sepIdx === -1 ? ilen : separatorStart + sepIdx;
			result.operation = {
				type: "Replace",
				pos,
				end,
				operatorEnd: innerStart + i,
				operator,
				pattern: sub(i, patternEnd),
				replacement: sub(sepIdx === -1 ? ilen : patternEnd + 1, ilen)
			};
			return result;
		}
		if (opChar === 94 || opChar === 44) {
			const doubled = nextChar === opChar;
			const operator = opChar === 94 ? doubled ? "^^" : "^" : doubled ? ",," : ",";
			const operandStart = i + (doubled ? 2 : 1);
			result.operation = {
				type: "CaseModification",
				pos,
				end,
				operatorEnd: innerStart + operandStart,
				operator,
				operand: operandStart === ilen ? void 0 : sub(operandStart, ilen)
			};
			return result;
		}
		if (result.prefix === "!" && result.index === void 0 && i + 1 === ilen && (opChar === 64 || opChar === 42)) {
			result.operation = {
				type: "Names",
				pos,
				end,
				operatorEnd: end,
				operator: opChar === 64 ? "@" : "*"
			};
			return result;
		}
		if (opChar === 64) {
			result.operation = {
				type: "Transform",
				pos,
				end,
				operatorEnd: pos + 1,
				operator: "@",
				operand: sub(i + 1, ilen)
			};
			return result;
		}
		result.operation = {
			type: "Unknown",
			pos,
			end,
			operatorEnd: end,
			operator: inner.slice(i)
		};
		return result;
	}
	findNestedShellEnd(start, end, quoted) {
		const ch = this.src.charCodeAt(start);
		if (ch === 96) {
			let pos = start + 1;
			while (pos < end) {
				const current = this.src.charCodeAt(pos);
				if (current === 92) {
					pos += 2;
					continue;
				}
				pos++;
				if (current === 96) return pos;
			}
			return end;
		}
		let close;
		if (ch === 36) {
			const next = start + 1;
			if (next < end && this.src.charCodeAt(next) === 123) close = this.findClosingBrace(next + 1, end);
			else {
				const open = skipLineContinuations(this.src, next, end);
				if (open >= end || this.src.charCodeAt(open) !== 40) return start;
				close = this.findClosingParenthesis(open + 1, end);
			}
		} else {
			const open = start + 1;
			if (quoted || ch !== 60 && ch !== 62 || open >= end || this.src.charCodeAt(open) !== 40) return start;
			close = this.findClosingParenthesis(open + 1, end);
		}
		return close === -1 ? end : close + 1;
	}
	scanParamName(s, start) {
		let i = start;
		if (i >= s.length) return i;
		const c = s.charCodeAt(i);
		if (c === 64 || c === 42 || c === 35 || c === 63 || c === 45 || c === 36 || c === 33) return i + 1;
		if (c >= 48 && c <= 57) {
			while (i < s.length && s.charCodeAt(i) >= 48 && s.charCodeAt(i) <= 57) i++;
			return i;
		}
		if (c >= 97 && c <= 122 || c >= 65 && c <= 90 || c === 95) {
			i++;
			while (i < s.length) {
				const ch = s.charCodeAt(i);
				if (ch >= 97 && ch <= 122 || ch >= 65 && ch <= 90 || ch >= 48 && ch <= 57 || ch === 95) i++;
				else break;
			}
		}
		return i;
	}
	readAnsiCQuoted() {
		const quotePos = this.pos - 1;
		const result = decodeAnsiCQuoted(this.src, this.pos, this.srcEnd);
		this.pos = result.end;
		if (!result.closed) this.errors.push({
			message: "unterminated ANSI-C quote",
			pos: quotePos
		});
		return result.value;
	}
	extractBalanced(useGrammar = true, quoteOnly = false) {
		const src = this.src;
		const len = this.srcEnd;
		const bt = this._buildParts || this._buildValue;
		let depth = quoteOnly ? 0 : 1;
		const start = this.pos;
		this._unbalanced = false;
		const knownEnd = useGrammar && !quoteOnly ? this.substitutionContext.boundaries?.get(start) : void 0;
		if (knownEnd !== void 0 && knownEnd <= len && this._nestingDepth < 256) {
			this.pos = knownEnd;
			return bt ? src.slice(start, knownEnd - 1) : "";
		}
		let wordStart = true;
		while (!quoteOnly && this.pos < len) {
			const c = src.charCodeAt(this.pos);
			if (c === 41) {
				const result = bt ? src.slice(start, this.pos) : "";
				this.pos++;
				return result;
			} else if (c === 40 || c === 92 || c === 39 || c === 34 || c === 96 || c === 36 && (src.charCodeAt(this.pos + 1) === 39 || src.charCodeAt(this.pos + 1) === 36 || src.charCodeAt(this.pos + 1) === 123)) break;
			else if (c === 35 && wordStart) break;
			else if (c === 99 && wordStart && this.pos + 3 < len && src.charCodeAt(this.pos + 1) === 97 && src.charCodeAt(this.pos + 2) === 115 && src.charCodeAt(this.pos + 3) === 101 && (this.pos + 4 >= len || src.charCodeAt(this.pos + 4) < 128 && charType[src.charCodeAt(this.pos + 4)] & 1)) break;
			else {
				if (c === 60 && this.pos + 1 < len) {
					const next = src.charCodeAt(this.pos + 1);
					if (next === 60 || next === 92) break;
				}
				wordStart = c < 128 && (charType[c] & 1) !== 0;
				this.pos++;
			}
		}
		const errorCount = this._errors?.length ?? 0;
		let caseDepth = 0;
		let caseParens = 0;
		let argumentCases = 0;
		const wordStartAfterParen = [];
		let pendingDelims = null;
		let scripts;
		let arithBase = -1;
		let arithExtent = start >= 2 && src.charCodeAt(start) === 40 && src.charCodeAt(start - 1) === 40 && src.charCodeAt(start - 2) === 36;
		let substitutions = 0;
		let reported = false;
		const quotes = quoteOnly ? [{
			close: 34,
			depth: 0
		}] : [];
		let quotedDepth = quoteOnly ? 1 : 0;
		let parameterDepth = 0;
		let arithmeticOpens;
		let continuedDollarPos = -1;
		let continuedParenPos = -1;
		let escapedEnd = -1;
		let lastParenEnd = -1;
		let checkedGrammar = false;
		while (this.pos < len && (depth > 0 || quotes.length > 0)) {
			let ch = src.charCodeAt(this.pos);
			const quote = quotes.length === 0 ? void 0 : quotes[quotes.length - 1];
			if (quote !== void 0 && quote.depth === depth) {
				let commandOpen = false;
				if (ch === 92) {
					this.pos = Math.min(this.pos + 2, len);
					continue;
				}
				if (ch === quote.close) {
					quotes.pop();
					if (ch === 34) quotedDepth--;
					else parameterDepth--;
					this.pos++;
					if (quoteOnly && depth === 0 && quotes.length === 0) return "";
					continue;
				}
				if (ch === 34) {
					quotes.push({
						close: 34,
						depth
					});
					quotedDepth++;
				} else if (ch === 39 && quote.close === 125) {
					this.pos++;
					this.skipSQ();
					continue;
				} else if (ch === 96) {
					this.pos++;
					while (this.pos < len && src.charCodeAt(this.pos) !== 96) {
						if (src.charCodeAt(this.pos) === 92) this.pos++;
						if (this.pos < len) this.pos++;
					}
					if (this.pos < len) this.pos++;
					continue;
				} else if (ch === 36) {
					const next = src.charCodeAt(this.pos + 1);
					if (next === 39 && quote.close === 125) {
						this.pos += 2;
						this.skipAnsiCQuoted();
						continue;
					}
					if (next === 123) {
						quotes.push({
							close: 125,
							depth
						});
						parameterDepth++;
						this.pos++;
					} else if (next === 40) {
						this.pos++;
						ch = 40;
						commandOpen = true;
					} else if (next === 36) {
						this.pos += src.charCodeAt(this.pos + 2) === 40 ? 1 : 2;
						continue;
					}
				}
				if (!reported && this._nestingDepth + Math.max(quotedDepth, parameterDepth) > 256) {
					this.errors.push({
						message: "maximum word nesting depth exceeded",
						pos: this.pos
					});
					reported = true;
				}
				if (!commandOpen) {
					this.pos++;
					while (this.pos < len) {
						const c = src.charCodeAt(this.pos);
						if (c === 92 || c === 34 || c === 36 || c === 96 || c === 125 || c === 39) break;
						this.pos++;
					}
					continue;
				}
			}
			if (ch === 35 && lastParenEnd !== -1 && !arithExtent && arithBase < 0 && useGrammar && !checkedGrammar && this._nestingDepth + (scripts?.length ?? 0) < 256 && skipBlanks(src, lastParenEnd, len) === this.pos) {
				checkedGrammar = true;
				const scope = scripts?.[scripts.length - 1];
				const end = this.findSubstitutionEnd(scope?.start ?? start, len, this._nestingDepth + (scripts?.length ?? 0) + 1);
				if (end !== -1) {
					if (scope === void 0) {
						this.pos = end;
						return bt ? src.slice(start, end - 1) : "";
					}
					this.pos = end - 1;
					depth = scope.depth + 1;
					caseDepth = 0;
					caseParens = 0;
					argumentCases = 0;
					wordStartAfterParen.length = scope.parens + 1;
					ch = 41;
				}
			}
			if (ch === 40) {
				const prev = this.pos > start && this.pos !== escapedEnd ? src.charCodeAt(this.pos - 1) : 0;
				const commandDollarPos = prev === 36 ? this.pos - 1 : this.pos === continuedParenPos ? continuedDollarPos : -1;
				const wordParen = commandDollarPos !== -1 || prev === 60 || prev === 62 || prev === 61 || prev === 64 || prev === 63 || prev === 42 || prev === 43 || prev === 33 || prev === 40 && wordStartAfterParen[wordStartAfterParen.length - 1] === false || arithExtent && this.pos === start;
				const script = commandDollarPos !== -1 && src.charCodeAt(this.pos + 1) !== 40 || (prev === 60 || prev === 62) && arithBase < 0 && !arithExtent;
				if (script) {
					(scripts ?? (scripts = [])).push({
						start: this.pos + 1,
						dollar: commandDollarPos,
						depth,
						parens: wordStartAfterParen.length,
						caseDepth,
						caseParens,
						argumentCases,
						arithBase,
						arithExtent,
						substitutions,
						checkedGrammar,
						pendingDelims
					});
					caseDepth = 0;
					caseParens = 0;
					argumentCases = 0;
					arithBase = -1;
					arithExtent = false;
					checkedGrammar = false;
					pendingDelims = null;
				}
				wordStartAfterParen.push(!wordParen);
				wordStart = true;
				if (!script && arithBase < 0 && this.pos + 1 < len && src.charCodeAt(this.pos + 1) === 40) arithBase = depth;
				if (commandDollarPos !== -1) {
					if (script) substitutions++;
					else (arithmeticOpens ?? (arithmeticOpens = [])).push(depth);
					if (substitutions + (arithmeticOpens?.length ?? 0) + this._nestingDepth + (quoteOnly ? 0 : 1) > 256 && !reported) {
						this.errors.push({
							message: "maximum command substitution nesting depth exceeded",
							pos: commandDollarPos
						});
						reported = true;
					}
				}
				continuedDollarPos = -1;
				continuedParenPos = -1;
				depth++;
				if (caseDepth > 0) caseParens++;
				this.pos++;
			} else if (ch === 41) {
				if (caseDepth > 0 && caseParens === 0) {
					this.pos++;
					wordStart = true;
				} else {
					if (caseDepth > 0) caseParens--;
					depth--;
					if (depth === 0 && !quoteOnly) {
						const result = bt ? src.slice(start, this.pos) : "";
						this.pos++;
						return result;
					}
					if (depth <= arithBase) arithBase = -1;
					if (arithmeticOpens !== void 0) while (arithmeticOpens.length > 0 && arithmeticOpens[arithmeticOpens.length - 1] >= depth) arithmeticOpens.pop();
					wordStart = wordStartAfterParen.pop() ?? true;
					this.pos++;
					const scope = scripts?.[scripts.length - 1];
					if (scope !== void 0 && scope.depth === depth) {
						scripts.pop();
						caseDepth = scope.caseDepth;
						caseParens = scope.caseParens;
						argumentCases = scope.argumentCases;
						arithBase = scope.arithBase;
						arithExtent = scope.arithExtent;
						substitutions = scope.substitutions;
						checkedGrammar = scope.checkedGrammar;
						pendingDelims = scope.pendingDelims;
					}
				}
				lastParenEnd = this.pos;
			} else if (ch === 92) {
				if (this.pos > start && src.charCodeAt(this.pos - 1) === 36) {
					const logicalPos = skipLineContinuations(src, this.pos, len);
					if (logicalPos > this.pos && src.charCodeAt(logicalPos) === 40 && src.charCodeAt(logicalPos + 1) !== 40) {
						continuedDollarPos = this.pos - 1;
						continuedParenPos = logicalPos;
					}
				}
				this.pos++;
				if (this.pos < len) {
					if (src.charCodeAt(this.pos) !== 10) wordStart = false;
					this.pos++;
				}
				escapedEnd = this.pos;
			} else if (ch === 36) {
				const next = src.charCodeAt(++this.pos);
				if (next === 39) {
					this.pos++;
					this.skipAnsiCQuoted();
				} else if (next === 36) this.pos++;
				else if (next === 123 && !isBraceCommandOpener(src.charCodeAt(this.pos + 1))) {
					quotes.push({
						close: 125,
						depth
					});
					parameterDepth++;
					this.pos++;
				}
				wordStart = false;
			} else if (ch === 39) {
				this.pos++;
				this.skipSQ();
				wordStart = false;
			} else if (ch === 34) {
				quotes.push({
					close: 34,
					depth
				});
				quotedDepth++;
				this.pos++;
				wordStart = false;
			} else if (ch === 96) {
				this.pos++;
				while (this.pos < len && src.charCodeAt(this.pos) !== 96) {
					if (src.charCodeAt(this.pos) === 92) this.pos++;
					if (this.pos < len) this.pos++;
				}
				if (this.pos < len) this.pos++;
				wordStart = false;
			} else if (ch === 60 && arithBase < 0) {
				const second = skipLineContinuations(src, this.pos + 1, len);
				if (second >= len || src.charCodeAt(second) !== 60) {
					this.pos++;
					wordStart = true;
					continue;
				}
				const op = this.readHereOperator(second);
				if (op !== "<<<") {
					this.skipSpacesAndTabs();
					this.readHereDocDelimiter();
					if (this._hereDelim || this._hereQuoted) (pendingDelims ?? (pendingDelims = [])).push({
						delimiter: this._hereDelim,
						strip: op === "<<-",
						quoted: this._hereQuoted
					});
				}
				wordStart = false;
			} else if (ch === 10 && pendingDelims) {
				this.pos++;
				for (const hd of pendingDelims) this.skipHereDocBody(hd.delimiter, hd.strip, true, hd.quoted);
				pendingDelims = null;
				wordStart = true;
			} else if (ch === 35 && arithBase < 0 && !arithExtent && wordStart) while (this.pos < len && src.charCodeAt(this.pos) !== 10) this.pos++;
			else {
				const wStart = this.pos;
				while (this.pos < len) {
					const wc = src.charCodeAt(this.pos);
					if (wc < 128 && charType[wc]) break;
					this.pos++;
				}
				if (this.pos > wStart) {
					if (this.pos - wStart === 4 && wordStart && arithBase < 0 && !arithExtent) {
						const c0 = src.charCodeAt(wStart);
						if (c0 === 99 && src.charCodeAt(wStart + 1) === 97 && src.charCodeAt(wStart + 2) === 115 && src.charCodeAt(wStart + 3) === 101) {
							if (opensCaseStatement(src, this.pos, len)) caseDepth++;
							else argumentCases++;
						} else if (c0 === 101 && src.charCodeAt(wStart + 1) === 115 && src.charCodeAt(wStart + 2) === 97 && src.charCodeAt(wStart + 3) === 99) {
							if (argumentCases > 0) argumentCases--;
							else if (caseDepth > 0 && --caseDepth === 0) caseParens = 0;
						}
					}
					wordStart = false;
				} else {
					const wc = src.charCodeAt(this.pos);
					wordStart = wc < 128 && (charType[wc] & 1) !== 0;
					this.pos++;
				}
			}
		}
		if (useGrammar && !quoteOnly && this._nestingDepth < 256) {
			const end = this.findSubstitutionEnd(start, len);
			if (end !== -1) {
				const errors = this._errors;
				if (errors !== null && errors.length > errorCount) {
					const kept = errors.slice(errorCount).filter((error) => error.pos < end);
					errors.length = errorCount;
					errors.push(...kept);
				}
				this.pos = end;
				return bt ? src.slice(start, end - 1) : "";
			}
		}
		this._unbalanced = true;
		if (quoteOnly && scripts !== void 0 && scripts.length > 0) this.errors.push({
			message: "unterminated command substitution",
			pos: scripts[0].dollar
		});
		return bt ? src.slice(start, this.pos) : "";
	}
};
function opPrec(op) {
	switch (op) {
		case ",": return 1;
		case "=":
		case "+=":
		case "-=":
		case "*=":
		case "/=":
		case "%=":
		case "<<=":
		case ">>=":
		case "&=":
		case "|=":
		case "^=": return 2;
		case "||": return 4;
		case "&&": return 5;
		case "|": return 6;
		case "^": return 7;
		case "&": return 8;
		case "==":
		case "!=": return 9;
		case "<":
		case "<=":
		case ">":
		case ">=": return 10;
		case "<<":
		case ">>": return 11;
		case "+":
		case "-": return 12;
		case "*":
		case "/":
		case "%": return 13;
		case "**": return 14;
		case "?": return 3;
		default: return -1;
	}
}
function trimEnd(src, start, end) {
	while (end > start) {
		const c = src.charCodeAt(end - 1);
		if (c !== 32 && c !== 9 && c !== 10) break;
		end--;
	}
	return end;
}
function opRightAssoc(op) {
	switch (op) {
		case "=":
		case "+=":
		case "-=":
		case "*=":
		case "/=":
		case "%=":
		case "<<=":
		case ">>=":
		case "&=":
		case "|=":
		case "^=":
		case "**": return true;
		default: return false;
	}
}
function parseArithmeticExpression(src, offset = 0, collector, nestingDepth = 0) {
	let pos = 0;
	const len = src.length;
	const initialWordCount = collector?.embeddedWords.length ?? 0;
	function makeWord(start, end, embedded = false) {
		const node = {
			type: "ArithmeticWord",
			pos: start + offset,
			end: end + offset,
			value: src.slice(start, end),
			parts: void 0
		};
		if (embedded) collector?.embeddedWords.push(node);
		return node;
	}
	function skipWS() {
		while (pos < len) {
			const c = src.charCodeAt(pos);
			if (c === 32 || c === 9 || c === 10) pos++;
			else break;
		}
	}
	function tryReadBinOp() {
		if (pos >= len) return null;
		const c = src.charCodeAt(pos);
		const nc = pos + 1 < len ? src.charCodeAt(pos + 1) : 0;
		const nnc = pos + 2 < len ? src.charCodeAt(pos + 2) : 0;
		switch (c) {
			case 44:
				pos++;
				return ",";
			case 61:
				if (nc === 61) {
					pos += 2;
					return "==";
				}
				pos++;
				return "=";
			case 33:
				if (nc === 61) {
					pos += 2;
					return "!=";
				}
				return null;
			case 60:
				if (nc === 60) {
					if (nnc === 61) {
						pos += 3;
						return "<<=";
					}
					pos += 2;
					return "<<";
				}
				if (nc === 61) {
					pos += 2;
					return "<=";
				}
				pos++;
				return "<";
			case 62:
				if (nc === 62) {
					if (nnc === 61) {
						pos += 3;
						return ">>=";
					}
					pos += 2;
					return ">>";
				}
				if (nc === 61) {
					pos += 2;
					return ">=";
				}
				pos++;
				return ">";
			case 43:
				if (nc === 61) {
					pos += 2;
					return "+=";
				}
				if (nc === 43) return null;
				pos++;
				return "+";
			case 45:
				if (nc === 61) {
					pos += 2;
					return "-=";
				}
				if (nc === 45) return null;
				pos++;
				return "-";
			case 42:
				if (nc === 42) {
					pos += 2;
					return "**";
				}
				if (nc === 61) {
					pos += 2;
					return "*=";
				}
				pos++;
				return "*";
			case 47:
				if (nc === 61) {
					pos += 2;
					return "/=";
				}
				pos++;
				return "/";
			case 37:
				if (nc === 61) {
					pos += 2;
					return "%=";
				}
				pos++;
				return "%";
			case 124:
				if (nc === 124) {
					pos += 2;
					return "||";
				}
				if (nc === 61) {
					pos += 2;
					return "|=";
				}
				pos++;
				return "|";
			case 38:
				if (nc === 38) {
					pos += 2;
					return "&&";
				}
				if (nc === 61) {
					pos += 2;
					return "&=";
				}
				pos++;
				return "&";
			case 94:
				if (nc === 61) {
					pos += 2;
					return "^=";
				}
				pos++;
				return "^";
			case 63:
				pos++;
				return "?";
			default: return null;
		}
	}
	function skipTruncatedUnary() {
		skipWS();
		while (pos < len) {
			const c = src.charCodeAt(pos);
			if (c !== 33 && c !== 126 && c !== 43 && c !== 45) break;
			if (src.charCodeAt(pos + 1) === 61) break;
			pos++;
			skipWS();
		}
		if (src.charCodeAt(pos) === 40) {
			let groups = 1;
			pos++;
			while (pos < len && groups > 0) {
				const wordEnd = collector?.findArithmeticWordEnd?.(pos + offset, offset + len) ?? pos + offset;
				if (wordEnd > pos + offset) {
					pos = wordEnd - offset;
					continue;
				}
				const c = src.charCodeAt(pos++);
				if (c === 40) groups++;
				else if (c === 41) groups--;
			}
		} else if (pos < len && src.charCodeAt(pos) !== 41 && src.charCodeAt(pos) !== 58) parseAtom(0);
		skipWS();
		const c = src.charCodeAt(pos);
		if ((c === 43 || c === 45) && src.charCodeAt(pos + 1) === c) pos += 2;
	}
	function recoverExpression(minPrec) {
		skipWS();
		const start = pos;
		if (start === len) return makeWord(start, start);
		const wordCount = collector?.embeddedWords.length ?? 0;
		let ternaries = 0;
		for (;;) {
			skipTruncatedUnary();
			skipWS();
			if (src.charCodeAt(pos) === 58 && ternaries > 0) {
				ternaries--;
				pos++;
				continue;
			}
			const saved = pos;
			const op = tryReadBinOp();
			if (op === null || ternaries === 0 && opPrec(op) < minPrec) {
				pos = saved;
				break;
			}
			if (op === "?") ternaries++;
		}
		if (collector) collector.embeddedWords.length = wordCount;
		return makeWord(start, trimEnd(src, start, pos));
	}
	function parseBinExpr(minPrec, depth) {
		if (depth > 256) return recoverExpression(minPrec);
		let left = parseUnaryExpr(depth);
		while (true) {
			skipWS();
			if (pos >= len) break;
			const saved = pos;
			const op = tryReadBinOp();
			if (!op) break;
			if (op === "?") {
				if (opPrec(op) < minPrec) {
					pos = saved;
					break;
				}
				const consequent = parseBinExpr(1, depth + 1);
				skipWS();
				if (pos < len && src.charCodeAt(pos) === 58) pos++;
				const alternate = parseBinExpr(3, depth + 1);
				left = {
					type: "ArithmeticTernary",
					pos: left.pos,
					end: alternate.end,
					test: left,
					consequent,
					alternate
				};
				continue;
			}
			const prec = opPrec(op);
			if (prec < minPrec) {
				pos = saved;
				break;
			}
			const right = parseBinExpr(opRightAssoc(op) ? prec : prec + 1, depth + 1);
			left = {
				type: "ArithmeticBinary",
				pos: left.pos,
				end: right.end,
				operator: op,
				left,
				right
			};
		}
		return left;
	}
	function parseUnaryExpr(depth) {
		skipWS();
		if (depth > 256) return recoverExpression(15);
		if (pos >= len) return makeWord(pos, pos);
		const start = pos;
		const c = src.charCodeAt(pos);
		const nc = pos + 1 < len ? src.charCodeAt(pos + 1) : 0;
		if (c === 43 && nc === 43) {
			pos += 2;
			const operand = parseUnaryExpr(depth + 1);
			return {
				type: "ArithmeticUnary",
				pos: start + offset,
				end: operand.end,
				operator: "++",
				operand,
				prefix: true
			};
		}
		if (c === 45 && nc === 45) {
			pos += 2;
			const operand = parseUnaryExpr(depth + 1);
			return {
				type: "ArithmeticUnary",
				pos: start + offset,
				end: operand.end,
				operator: "--",
				operand,
				prefix: true
			};
		}
		if (c === 33) {
			pos++;
			const operand = parseUnaryExpr(depth + 1);
			return {
				type: "ArithmeticUnary",
				pos: start + offset,
				end: operand.end,
				operator: "!",
				operand,
				prefix: true
			};
		}
		if (c === 126) {
			pos++;
			const operand = parseUnaryExpr(depth + 1);
			return {
				type: "ArithmeticUnary",
				pos: start + offset,
				end: operand.end,
				operator: "~",
				operand,
				prefix: true
			};
		}
		if (c === 43 && nc !== 43 && nc !== 61) {
			pos++;
			const operand = parseUnaryExpr(depth + 1);
			return {
				type: "ArithmeticUnary",
				pos: start + offset,
				end: operand.end,
				operator: "+",
				operand,
				prefix: true
			};
		}
		if (c === 45 && nc !== 45 && nc !== 61) {
			pos++;
			const operand = parseUnaryExpr(depth + 1);
			return {
				type: "ArithmeticUnary",
				pos: start + offset,
				end: operand.end,
				operator: "-",
				operand,
				prefix: true
			};
		}
		return parsePostfixExpr(depth);
	}
	function parsePostfixExpr(depth) {
		const operand = parseAtom(depth);
		skipWS();
		if (pos + 1 < len) {
			const c = src.charCodeAt(pos);
			const nc = src.charCodeAt(pos + 1);
			if (c === 43 && nc === 43) {
				pos += 2;
				return {
					type: "ArithmeticUnary",
					pos: operand.pos,
					end: pos + offset,
					operator: "++",
					operand,
					prefix: false
				};
			}
			if (c === 45 && nc === 45) {
				pos += 2;
				return {
					type: "ArithmeticUnary",
					pos: operand.pos,
					end: pos + offset,
					operator: "--",
					operand,
					prefix: false
				};
			}
		}
		return operand;
	}
	function parseAtom(depth) {
		skipWS();
		if (pos >= len) return makeWord(pos, pos);
		const c = src.charCodeAt(pos);
		if (c === 40) {
			const start = pos;
			pos++;
			const expr = parseBinExpr(0, depth + 1);
			skipWS();
			if (pos < len && src.charCodeAt(pos) === 41) pos++;
			return {
				type: "ArithmeticGroup",
				pos: start + offset,
				end: pos + offset,
				expression: expr
			};
		}
		if (c === 36) {
			const start = pos;
			const wordCount = collector?.embeddedWords.length ?? 0;
			const atom = readDollarAtom();
			const wordEnd = collector?.findArithmeticWordEnd?.(start + offset, offset + len) ?? pos + offset;
			if (wordEnd > pos + offset) {
				if (collector) collector.embeddedWords.length = wordCount;
				pos = wordEnd - offset;
				return makeWord(start, pos, true);
			}
			return atom;
		}
		if (c === 96 || c === 34 || c === 39) {
			const start = pos;
			pos = (collector?.findArithmeticWordEnd?.(start + offset, offset + len) ?? start + offset + 1) - offset;
			return makeWord(start, pos, true);
		}
		const start = pos;
		const wordCount = collector?.embeddedWords.length ?? 0;
		const atom = readWordAtom();
		const wordEnd = collector?.findArithmeticWordEnd?.(start + offset, offset + len) ?? pos + offset;
		if (wordEnd > pos + offset) {
			if (collector) collector.embeddedWords.length = wordCount;
			pos = wordEnd - offset;
			return makeWord(start, pos, true);
		}
		return atom;
	}
	function readDollarAtom() {
		const start = pos;
		pos++;
		if (pos >= len) return makeWord(start, pos);
		const c = src.charCodeAt(pos);
		if (c === 40) {
			if (pos + 1 < len && src.charCodeAt(pos + 1) === 40) {
				const expansionEnd = collector?.findArithmeticExpansionEnd(start + offset, offset + len) ?? -1;
				if (expansionEnd !== -1) pos = expansionEnd - offset;
				else {
					pos += 2;
					let depth = 1;
					while (pos < len && depth > 0) if (src.charCodeAt(pos) === 40 && src.charCodeAt(pos + 1) === 40) {
						depth++;
						pos += 2;
					} else if (src.charCodeAt(pos) === 41 && src.charCodeAt(pos + 1) === 41) {
						depth--;
						pos += 2;
					} else pos++;
				}
			} else {
				pos++;
				const close = collector?.findClosingParenthesis(pos + offset, offset + len) ?? -1;
				if (close !== -1) pos = close - offset + 1;
				else {
					let depth = 1;
					while (pos < len && depth > 0) {
						const ch = src.charCodeAt(pos++);
						if (ch === 40) depth++;
						else if (ch === 41) depth--;
					}
				}
				const text = src.slice(start, pos);
				return collector ? collector.commandExpansion(start + offset, pos + offset, text) : new ScriptExpansionImpl("ArithmeticCommandExpansion", start + offset, pos + offset, text);
			}
		} else if (c === 123) {
			const close = collector?.findClosingBrace(pos + offset + 1, offset + len) ?? -1;
			if (close !== -1) pos = close - offset + 1;
			else {
				pos++;
				let depth = 1;
				while (pos < len && depth > 0) {
					const ch = src.charCodeAt(pos++);
					if (ch === 123) depth++;
					else if (ch === 125) depth--;
				}
			}
		} else while (pos < len) {
			const ch = src.charCodeAt(pos);
			if (ch >= 97 && ch <= 122 || ch >= 65 && ch <= 90 || ch >= 48 && ch <= 57 || ch === 95) pos++;
			else break;
		}
		return makeWord(start, pos, c === 40 || c === 123);
	}
	function readWordAtom() {
		const start = pos;
		while (pos < len) {
			const c = src.charCodeAt(pos);
			if (c >= 48 && c <= 57 || c >= 65 && c <= 90 || c >= 97 && c <= 122 || c === 95 || c === 35) pos++;
			else break;
		}
		if (pos > start && pos < len && src.charCodeAt(pos) === 91) {
			const close = collector?.findClosingBracket?.(pos + offset + 1, offset + len) ?? -1;
			if (close !== -1) pos = close - offset + 1;
			else {
				pos++;
				let depth = 1;
				while (pos < len && depth > 0) {
					const c = src.charCodeAt(pos);
					if (c === 91) depth++;
					else if (c === 93) depth--;
					pos++;
				}
			}
			return makeWord(start, pos, true);
		}
		if (pos === start) {
			pos++;
			return makeWord(start, pos);
		}
		return makeWord(start, pos);
	}
	skipWS();
	if (pos >= len) return null;
	const start = pos;
	const result = parseBinExpr(0, nestingDepth);
	skipWS();
	if (pos < len) {
		if (collector) collector.embeddedWords.length = initialWordCount;
		return makeWord(start, trimEnd(src, start, len), collector !== void 0);
	}
	return result;
}
const computeBareWordParts = (_source, word) => hasGlobCharacters(word.text) ? parseGlobParts(word.text, 0, word.text.length, void 0, word.pos) : void 0;
function wordPartsResolver(context) {
	return context.wordParts ?? (context.wordParts = (source, word, depth) => computeWordParts(source, word, depth, context));
}
function embeddedPartsResolver(context) {
	return context.embeddedParts ?? (context.embeddedParts = (source, word, depth) => computeEmbeddedWordParts(source, word, depth, context));
}
function arrayPartsResolver(context) {
	return context.arrayParts ?? (context.arrayParts = (source, word, depth) => computeArrayElementParts(source, word, depth, context));
}
function computeWordParts(source, word, depth = 0, context = createSubstitutionContext()) {
	const lexer = new Lexer(source, word.pos, word.end, false, context);
	lexer._nestingDepth = depth;
	return lexer.buildWordParts(word.pos) ?? void 0;
}
function computeEmbeddedWordParts(source, word, depth = 0, context, arithmetic = false) {
	if (!hasEmbeddedWordStructure(source, word.pos, word.end)) return void 0;
	const lexer = new Lexer(source, word.pos, word.end, false, context);
	lexer._nestingDepth = depth;
	return lexer.buildEmbeddedWordParts(word.pos, arithmetic) ?? void 0;
}
function computeArrayElementParts(source, word, depth = 0, context) {
	const lexer = new Lexer(source, word.pos, word.end, false, context);
	lexer._nestingDepth = depth;
	return lexer.buildArrayElementParts(word.pos) ?? void 0;
}
function computeHereDocBodyParts(source, word, depth = 0, context) {
	const lexer = new Lexer(source, word.pos, word.end, false, context);
	lexer._nestingDepth = depth;
	return lexer.buildHereDocParts(word.pos, word.end) ?? void 0;
}
function parseArithmeticWithParts(body, offset, source, depth, context, embeddedDepth = depth) {
	if (!hasEmbeddedWordStructure(source, offset, offset + body.length)) return parseArithmeticExpression(body, offset, void 0, depth) ?? void 0;
	const embeddedWords = [];
	const lexer = new Lexer(source, 0, source.length, false, context);
	lexer._nestingDepth = depth;
	const expression = parseArithmeticExpression(body, offset, {
		embeddedWords,
		commandExpansion: (pos, end, text) => new ScriptExpansionImpl("ArithmeticCommandExpansion", pos, end, text, {
			source,
			start: pos + 2,
			end: end - 1,
			depth: depth + 1,
			parenBoundary: true,
			context
		}),
		findClosingBracket: (start, end) => lexer.findClosingBracket(start, end),
		findClosingBrace: (start, end) => lexer.findClosingBrace(start, end),
		findClosingParenthesis: (start, end) => lexer.findClosingParenthesis(start, end),
		findArithmeticExpansionEnd: (start, end) => lexer.findArithmeticExpansionEnd(start, end),
		findArithmeticWordEnd: (start, end) => lexer.findArithmeticWordEnd(start, end)
	}, depth) ?? void 0;
	if (embeddedDepth <= 256) for (const node of embeddedWords) node.parts = computeEmbeddedWordParts(source, node, embeddedDepth, context, true);
	return expression;
}
var ArrayValueImpl = class {
	type = "ArrayValue";
	pos;
	end;
	#source;
	#depth;
	#context;
	#elements;
	constructor(source, pos, end, depth, context) {
		this.pos = pos;
		this.end = end;
		this.#source = source;
		this.#depth = depth;
		this.#context = context;
	}
	get elements() {
		if (this.#elements) return this.#elements;
		const lexer = new Lexer(this.#source, this.pos + 1, this.end - 1, false, this.#context);
		lexer._nestingDepth = this.#depth;
		const elements = [];
		while (lexer.peek(LexContext.ArrayElement).token !== Token.EOF) {
			const token = lexer.next(LexContext.ArrayElement);
			if (token.token !== Token.Word && token.token !== Token.Assignment) continue;
			const text = token.raw ? token.value : this.#source.slice(token.pos, token.end);
			const indexed = text.charCodeAt(0) === 91;
			const context = lexer.getSubstitutionContext();
			const source = !indexed && token.raw && token.keywordEligible ? void 0 : this.#source;
			const resolver = source === void 0 ? computeBareWordParts : indexed ? arrayPartsResolver(context) : wordPartsResolver(context);
			elements.push(new WordImpl(text, token.pos, token.end, source, resolver, this.#depth));
		}
		this.#elements = elements;
		return elements;
	}
	toJSON() {
		return {
			type: this.type,
			pos: this.pos,
			end: this.end,
			elements: this.elements
		};
	}
};
var AssignmentImpl = class {
	type = "Assignment";
	pos;
	end;
	text;
	#source;
	#depth;
	#context;
	#operatorPos;
	#name = null;
	#append;
	#index;
	#value = null;
	constructor(text, pos, end, source, operatorPos, depth, context) {
		this.pos = pos;
		this.end = end;
		this.text = text;
		this.#source = source;
		this.#operatorPos = operatorPos;
		this.#depth = depth;
		this.#context = context;
	}
	get name() {
		return this.#name ?? this.resolveTarget();
	}
	get append() {
		if (this.#name === null) this.resolveTarget();
		return this.#append;
	}
	get index() {
		if (this.#name === null) this.resolveTarget();
		return this.#index;
	}
	get value() {
		if (this.#value !== null) return this.#value;
		const start = this.#operatorPos + 1;
		const arrayStart = skipLineContinuations(this.#source, start, this.end);
		this.#value = this.#source.charCodeAt(arrayStart) === 40 && this.#source.charCodeAt(this.end - 1) === 41 ? new ArrayValueImpl(this.#source, arrayStart, this.end, this.#depth, this.#context) : new WordImpl(this.#source.slice(start, this.end), start, this.end, this.#source, wordPartsResolver(this.#context), this.#depth);
		return this.#value;
	}
	resolveTarget() {
		const equal = this.#operatorPos - this.pos;
		let nameEnd = equal;
		let appendPos = equal;
		while (appendPos >= 2 && this.text.charCodeAt(appendPos - 2) === 92 && this.text.charCodeAt(appendPos - 1) === 10) appendPos -= 2;
		if (this.text.charCodeAt(appendPos - 1) === 43) {
			this.#append = true;
			nameEnd = appendPos - 1;
		}
		const bracket = this.text.indexOf("[");
		if (bracket > 0 && bracket < nameEnd) {
			const close = this.text.lastIndexOf("]", equal);
			if (close > bracket) {
				const start = this.pos + bracket + 1;
				const end = this.pos + close;
				this.#index = new WordImpl(this.#source.slice(start, end), start, end, this.#source, embeddedPartsResolver(this.#context), this.#depth);
				nameEnd = bracket;
			}
		}
		const name = this.text.slice(0, nameEnd);
		return this.#name = name.includes("\\\n") ? name.split("\\\n").join("") : name;
	}
	toJSON() {
		return {
			type: this.type,
			pos: this.pos,
			end: this.end,
			text: this.text,
			name: this.name,
			append: this.append,
			index: this.index,
			value: this.value
		};
	}
};
const isArgument = (item) => item.type === "Word" || item.type === "Assignment";
var CommandImpl = class {
	type = "Command";
	pos;
	end;
	name;
	prefix;
	suffix;
	#args;
	#redirects;
	constructor(pos, end, name, prefix, suffix) {
		this.pos = pos;
		this.end = end;
		this.name = name;
		this.prefix = prefix;
		this.suffix = suffix;
	}
	get args() {
		if (this.#args === void 0) {
			const suffix = this.suffix;
			this.#args = suffix.every(isArgument) ? suffix : suffix.filter(isArgument);
		}
		return this.#args;
	}
	get redirects() {
		if (this.#redirects === void 0) {
			const redirects = [];
			for (const item of this.prefix) if (item.type !== "Assignment") redirects.push(item);
			for (const item of this.suffix) if (!isArgument(item)) redirects.push(item);
			this.#redirects = redirects;
		}
		return this.#redirects;
	}
	toJSON() {
		return {
			type: this.type,
			pos: this.pos,
			end: this.end,
			name: this.name,
			prefix: this.prefix,
			suffix: this.suffix
		};
	}
};
var HereDocBodyImpl = class {
	type = "HereDocBody";
	pos;
	end;
	text = "";
	#source;
	#depth;
	#context;
	#parts;
	constructor(source, pos, quoted, depth, context) {
		this.pos = pos;
		this.end = pos;
		this.#source = source;
		this.#depth = depth;
		this.#context = context;
		this.#parts = quoted ? void 0 : null;
	}
	get parts() {
		if (this.#parts === null) this.#parts = computeHereDocBodyParts(this.#source, this, this.#depth, this.#context);
		return this.#parts;
	}
	toJSON() {
		return {
			type: this.type,
			pos: this.pos,
			end: this.end,
			text: this.text,
			parts: this.parts
		};
	}
};
Lexer._findSubstitutionEnd = findSubstitutionEnd;
ScriptExpansionImpl._resolveScript = parseRegion;
ArithmeticExpansionImpl._resolveExpression = parseArithmeticWithParts;
function isDeclarationCommand(name) {
	switch (name.length) {
		case 5: return name === "local" || name === "alias";
		case 6: return name === "export";
		case 7: return name === "declare" || name === "typeset";
		case 8: return name === "readonly";
		default: return false;
	}
}
var ArithmeticCommandImpl = class {
	type = "ArithmeticCommand";
	pos;
	end;
	body;
	#source;
	#depth;
	#context;
	#expression = null;
	constructor(pos, end, body, source, depth, context) {
		this.pos = pos;
		this.end = end;
		this.body = body;
		this.#source = source;
		this.#depth = depth;
		this.#context = context;
	}
	get expression() {
		if (this.#expression === null) this.#expression = parseArithmeticWithParts(this.body, this.pos + 2, this.#source, this.#depth, this.#context);
		return this.#expression;
	}
	set expression(v) {
		this.#expression = v ?? void 0;
	}
	toJSON() {
		return {
			type: this.type,
			pos: this.pos,
			end: this.end,
			expression: this.expression,
			body: this.body
		};
	}
};
var ArithmeticForImpl = class {
	type = "ArithmeticFor";
	pos;
	end;
	body;
	#initStr;
	#testStr;
	#updateStr;
	#initPos;
	#testPos;
	#updatePos;
	#source;
	#depth;
	#context;
	#initialize = null;
	#test = null;
	#update = null;
	constructor(pos, end, body, initStr, testStr, updateStr, initPos, testPos, updatePos, source, depth, context) {
		this.pos = pos;
		this.end = end;
		this.body = body;
		this.#initStr = initStr;
		this.#testStr = testStr;
		this.#updateStr = updateStr;
		this.#initPos = initPos;
		this.#testPos = testPos;
		this.#updatePos = updatePos;
		this.#source = source;
		this.#depth = depth;
		this.#context = context;
	}
	get initialize() {
		if (this.#initialize === null) {
			if (this.#initStr) this.#initialize = parseArithmeticWithParts(this.#initStr, this.#initPos, this.#source, this.#depth, this.#context);
			else this.#initialize = void 0;
		}
		return this.#initialize;
	}
	set initialize(v) {
		this.#initialize = v ?? void 0;
	}
	get test() {
		if (this.#test === null) {
			if (this.#testStr) this.#test = parseArithmeticWithParts(this.#testStr, this.#testPos, this.#source, this.#depth, this.#context);
			else this.#test = void 0;
		}
		return this.#test;
	}
	set test(v) {
		this.#test = v ?? void 0;
	}
	get update() {
		if (this.#update === null) {
			if (this.#updateStr) this.#update = parseArithmeticWithParts(this.#updateStr, this.#updatePos, this.#source, this.#depth, this.#context);
			else this.#update = void 0;
		}
		return this.#update;
	}
	set update(v) {
		this.#update = v ?? void 0;
	}
	toJSON() {
		return {
			type: this.type,
			pos: this.pos,
			end: this.end,
			initialize: this.initialize,
			test: this.test,
			update: this.update,
			body: this.body
		};
	}
};
const CASE_TERMINATORS = {
	[Token.DoubleSemi]: ";;",
	[Token.SemiAmp]: ";&",
	[Token.DoubleSemiAmp]: ";;&"
};
const REDIRECT_OPS = {
	">": ">",
	">>": ">>",
	"<": "<",
	"<>": "<>",
	"<&": "<&",
	">&": ">&",
	">|": ">|",
	"&>": "&>",
	"&>>": "&>>"
};
const listTerminators = new Uint8Array(37);
listTerminators[Token.EOF] = 1;
listTerminators[Token.RParen] = 1;
listTerminators[Token.RBrace] = 1;
listTerminators[Token.Then] = 1;
listTerminators[Token.Else] = 1;
listTerminators[Token.Elif] = 1;
listTerminators[Token.Fi] = 1;
listTerminators[Token.Do] = 1;
listTerminators[Token.Done] = 1;
listTerminators[Token.Esac] = 1;
listTerminators[Token.DoubleSemi] = 1;
listTerminators[Token.SemiAmp] = 1;
listTerminators[Token.DoubleSemiAmp] = 1;
const compoundClosers = new Uint8Array(37);
compoundClosers[Token.RParen] = 1;
compoundClosers[Token.RBrace] = 1;
compoundClosers[Token.DblRBracket] = 1;
compoundClosers[Token.Fi] = 1;
compoundClosers[Token.Done] = 1;
compoundClosers[Token.Esac] = 1;
compoundClosers[Token.ArithCmd] = 1;
function isTestNegation(t) {
	return t.token === Token.Word && t.keywordEligible && t.value === "!";
}
const commandStarts = new Uint8Array(37);
commandStarts[Token.Word] = 1;
commandStarts[Token.Assignment] = 1;
commandStarts[Token.Bang] = 1;
commandStarts[Token.LParen] = 1;
commandStarts[Token.LBrace] = 1;
commandStarts[Token.DblLBracket] = 1;
commandStarts[Token.If] = 1;
commandStarts[Token.For] = 1;
commandStarts[Token.While] = 1;
commandStarts[Token.Until] = 1;
commandStarts[Token.Case] = 1;
commandStarts[Token.Function] = 1;
commandStarts[Token.Select] = 1;
commandStarts[Token.ArithCmd] = 1;
commandStarts[Token.Coproc] = 1;
commandStarts[Token.Redirect] = 1;
const UNARY_TEST_OPS = {
	"-a": 1,
	"-b": 1,
	"-c": 1,
	"-d": 1,
	"-e": 1,
	"-f": 1,
	"-g": 1,
	"-h": 1,
	"-k": 1,
	"-p": 1,
	"-r": 1,
	"-s": 1,
	"-t": 1,
	"-u": 1,
	"-v": 1,
	"-w": 1,
	"-x": 1,
	"-z": 1,
	"-n": 1,
	"-o": 1,
	"-N": 1,
	"-S": 1,
	"-L": 1,
	"-G": 1,
	"-O": 1,
	"-R": 1
};
const BINARY_TEST_OPS = {
	"==": 1,
	"!=": 1,
	"=~": 1,
	"=": 1,
	"-eq": 1,
	"-ne": 1,
	"-lt": 1,
	"-le": 1,
	"-gt": 1,
	"-ge": 1,
	"-nt": 1,
	"-ot": 1,
	"-ef": 1,
	"<": 1,
	">": 1
};
const EMPTY_REDIRECTS = [];
const EMPTY_PREFIXES = [];
const EMPTY_ELIFS = [];
function parse(source) {
	return new Parser(source, 0, source.length).run();
}
function parseRegion(source, start, end, depth = 0, parenBoundary = false, context) {
	return new Parser(source, start, end, depth, parenBoundary, void 0, context).run();
}
var SubstitutionLexer = class SubstitutionLexer extends Lexer {
	boundaries;
	pending;
	context;
	constructor(source, boundary, boundaries, pending, context, parenBoundary = true) {
		super(source, boundary.start, boundary.end, parenBoundary, context);
		this._nestingDepth = boundary.depth;
		this.boundaries = boundaries;
		this.pending = pending;
		this.context = context;
	}
	fork(start, end, parenBoundary = false) {
		return new SubstitutionLexer(this.getSource(), {
			start,
			end,
			depth: this._nestingDepth
		}, this.boundaries, this.pending, this.context, parenBoundary);
	}
	findSubstitutionEnd(start, end, depth = this._nestingDepth + 1) {
		const known = this.context.boundaries?.get(start);
		if (known !== void 0) return known <= end ? known : -1;
		const boundary = this.boundaries.get(start);
		if (boundary !== void 0) return boundary <= end ? boundary : -1;
		if (!this.boundaries.has(start)) {
			this.boundaries.set(start, void 0);
			this.pending.push({
				start,
				end,
				depth
			});
		}
		return -1;
	}
};
function findSubstitutionEnd(source, start, end, depth, context) {
	if (end <= (context.failures?.get(start) ?? -1)) return -1;
	const boundaries = new Map([[start, void 0]]);
	const pending = [{
		start,
		end,
		depth
	}];
	while (pending.length > 0) {
		const count = pending.length;
		const boundary = pending[count - 1];
		const lexer = new SubstitutionLexer(source, boundary, boundaries, pending, context);
		const found = new Parser(source, boundary.start, boundary.end, boundary.depth, true, lexer).findSubstitutionEnd();
		if (pending.length === count) {
			boundaries.set(boundary.start, found);
			if (found !== -1) substitutionBoundaries(context).set(boundary.start, found);
			else {
				const failures = substitutionFailures(context);
				failures.set(boundary.start, Math.max(failures.get(boundary.start) ?? -1, boundary.end));
			}
			pending.pop();
		}
	}
	return boundaries.get(start) ?? -1;
}
var Parser = class {
	tok;
	source;
	start;
	end;
	depth;
	errors = null;
	syntaxDepth = 0;
	constructor(source, start, end, depth = 0, parenBoundary = false, lexer, context) {
		this.tok = lexer ?? new Lexer(source, start, end, parenBoundary, createSubstitutionContext(context));
		this.tok._nestingDepth = depth;
		this.source = source;
		this.start = start;
		this.end = end;
		this.depth = depth;
	}
	run() {
		const start = this.start;
		if (this.depth > 256) this.error("maximum substitution nesting depth exceeded", start);
		let shebang;
		if (start === 0 && this.source.charCodeAt(0) === 35 && this.source.charCodeAt(1) === 33) {
			const nl = this.source.indexOf("\n");
			shebang = nl === -1 ? this.source : this.source.slice(0, nl);
		}
		const commands = this.list();
		for (;;) {
			const unexpected = this.tok.peek(LexContext.CommandStart);
			if (unexpected.token === Token.EOF) break;
			this.unexpectedToken(unexpected);
			if (!listTerminators[unexpected.token] && unexpected.token !== Token.In) break;
			this.tok.next(LexContext.CommandStart);
			let separator = this.tok.peek(LexContext.CommandStart).token;
			if (separator !== Token.Semi && separator !== Token.Newline && separator !== Token.Amp) break;
			while (separator === Token.Semi || separator === Token.Newline || separator === Token.Amp) {
				this.tok.next(LexContext.CommandStart);
				separator = this.tok.peek(LexContext.CommandStart).token;
			}
			const recovered = this.list();
			for (let i = 0; i < recovered.length; i++) commands.push(recovered[i]);
		}
		const lexerErrors = this.tok._errors;
		if (lexerErrors !== null && lexerErrors.length > 0) {
			const errors = this.errors ?? (this.errors = []);
			for (let i = 0; i < lexerErrors.length; i++) errors.push(lexerErrors[i]);
		}
		if (this.errors !== null && this.errors.length > 1) this.errors.sort((a, b) => a.pos - b.pos);
		return {
			type: "Script",
			pos: start,
			end: this.end,
			shebang,
			commands,
			errors: this.errors ?? void 0
		};
	}
	error(message, pos) {
		(this.errors ?? (this.errors = [])).push({
			message,
			pos
		});
	}
	unexpectedToken(t) {
		this.error(`unexpected token '${t.token === Token.Newline ? "newline" : t.value}'`, t.pos);
	}
	findSubstitutionEnd() {
		this.list();
		return this.acceptEnd(Token.RParen);
	}
	skipSemi() {
		if (this.tok.peek(LexContext.Normal).token === Token.Semi) this.tok.next(LexContext.Normal);
	}
	accept(token, ctx = LexContext.Normal) {
		if (this.tok.peek(ctx).token === token) return this.tok.next(ctx);
		return null;
	}
	acceptEnd(token, ctx = LexContext.Normal) {
		if (this.tok.peek(ctx).token === token) return this.tok.next(ctx).end;
		return -1;
	}
	skipNewlines(ctx = LexContext.Normal) {
		while (this.tok.peek(ctx).token === Token.Newline) this.tok.next(ctx);
	}
	doBody(hasDo) {
		const body = this.list();
		const emptyPos = hasDo ? this.emptyListPos(body) : -1;
		if (emptyPos >= 0) this.error("expected command after 'do'", emptyPos);
		return body;
	}
	emptyListPos(commands) {
		return commands.length === 0 ? this.tok.peek(LexContext.CommandStart).pos : -1;
	}
	makeStatement(command) {
		return {
			type: "Statement",
			pos: command.pos,
			end: command.end,
			command,
			background: void 0
		};
	}
	list() {
		const commands = [];
		this.skipNewlines(LexContext.CommandStart);
		let t = this.tok.peek(LexContext.CommandStart).token;
		if (listTerminators[t] || !commandStarts[t]) return commands;
		const first = this.andOr();
		if (first) commands.push(this.makeStatement(first));
		for (;;) {
			t = this.tok.peekFollow(compoundClosers).token;
			if (t !== Token.Semi && t !== Token.Newline && t !== Token.Amp) break;
			const isBackground = t === Token.Amp;
			const sepEnd = this.tok.next(LexContext.Normal).end;
			if (isBackground) {
				const stmt = commands[commands.length - 1];
				stmt.background = true;
				stmt.end = sepEnd;
			}
			this.skipNewlines(LexContext.CommandStart);
			t = this.tok.peek(LexContext.CommandStart).token;
			if (listTerminators[t] || !commandStarts[t]) break;
			const node = this.andOr();
			if (node) commands.push(this.makeStatement(node));
		}
		return commands;
	}
	andOr() {
		const first = this.pipeline();
		if (!first) return null;
		let t = this.tok.peek(LexContext.Normal).token;
		if (t !== Token.And && t !== Token.Or) return first;
		const commands = [first];
		const operators = [];
		do {
			const operatorToken = this.tok.next(LexContext.Normal);
			const operator = operatorToken.token === Token.And ? "&&" : "||";
			this.skipNewlines(LexContext.CommandStart);
			const next = this.pipeline();
			if (!next) {
				this.error(`expected command after '${operator}'`, operatorToken.end);
				break;
			}
			operators.push(operator);
			commands.push(next);
			t = this.tok.peek(LexContext.Normal).token;
		} while (t === Token.And || t === Token.Or);
		return {
			type: "AndOr",
			pos: first.pos,
			end: commands[commands.length - 1].end,
			commands,
			operators
		};
	}
	withRedirects(command) {
		const redirects = this.collectTrailingRedirects();
		if (redirects.length === 0) return command;
		return {
			type: "Redirected",
			pos: command.pos,
			end: redirects[redirects.length - 1].end,
			command,
			redirects
		};
	}
	pipeline() {
		let prefixes;
		for (;;) {
			const token = this.tok.peek(LexContext.CommandStart);
			const isTime = token.token === Token.Word && token.keywordEligible && token.value === "time";
			if (token.token !== Token.Bang && !isTime) break;
			const prefix = this.tok.next(LexContext.CommandStart);
			const pos = prefix.pos;
			const keywordEnd = prefix.end;
			let posix;
			let endOfOptions;
			if (isTime) {
				let flag = this.tok.peek(LexContext.CommandStart);
				if (flag.token === Token.Word && flag.keywordEligible && flag.value === "-p") {
					this.tok.next(LexContext.CommandStart);
					posix = {
						pos: flag.pos,
						end: flag.end
					};
					flag = this.tok.peek(LexContext.CommandStart);
				}
				if (flag.token === Token.Word && flag.keywordEligible && flag.value === "--") {
					this.tok.next(LexContext.CommandStart);
					endOfOptions = {
						pos: flag.pos,
						end: flag.end
					};
				}
			}
			if (prefixes === void 0) prefixes = [];
			prefixes.push(isTime ? {
				type: "Time",
				pos,
				end: endOfOptions?.end ?? posix?.end ?? keywordEnd,
				keywordEnd,
				posix,
				endOfOptions
			} : {
				type: "Negation",
				pos,
				end: keywordEnd
			});
		}
		const command = this.pipelineCommands();
		if (!prefixes) return command;
		const pos = prefixes[0].pos;
		if (command?.type === "Pipeline") {
			command.prefixes = prefixes;
			command.pos = pos;
			return command;
		}
		return {
			type: "Pipeline",
			pos,
			end: command ? command.end : prefixes[prefixes.length - 1].end,
			prefixes,
			commands: command ? [command] : [],
			operators: []
		};
	}
	pipelineCommands() {
		const first = this.command();
		if (!first) return null;
		if (this.tok.peek(LexContext.Normal).token !== Token.Pipe) return first;
		const commands = [first];
		const operators = [];
		while (this.tok.peek(LexContext.Normal).token === Token.Pipe) {
			const pipeToken = this.tok.next(LexContext.Normal);
			const operator = pipeToken.value === "|&" ? "|&" : "|";
			this.skipNewlines(LexContext.CommandStart);
			const cmd = this.command();
			if (!cmd) {
				this.error(`expected command after '${operator}'`, pipeToken.end);
				break;
			}
			operators.push(operator);
			commands.push(cmd);
		}
		if (commands.length === 1) return commands[0];
		return {
			type: "Pipeline",
			pos: first.pos,
			end: commands[commands.length - 1].end,
			prefixes: EMPTY_PREFIXES,
			commands,
			operators
		};
	}
	command() {
		let compound;
		switch (this.tok.peek(LexContext.CommandStart).token) {
			case Token.LParen:
				compound = this.subshell();
				break;
			case Token.LBrace:
				compound = this.braceGroup();
				break;
			case Token.If:
				compound = this.ifClause();
				break;
			case Token.For:
				compound = this.forClause();
				break;
			case Token.While:
				compound = this.whileClause();
				break;
			case Token.Until:
				compound = this.untilClause();
				break;
			case Token.Case:
				compound = this.caseClause();
				break;
			case Token.Function: return this.functionDef();
			case Token.Select:
				compound = this.selectClause();
				break;
			case Token.DblLBracket:
				compound = this.testCommand();
				break;
			case Token.ArithCmd:
				compound = this.arithCommand();
				break;
			case Token.Coproc: return this.coprocCommand();
			case Token.Word:
			case Token.Assignment:
			case Token.Redirect: return this.simpleCommandOrFunction(false);
			default: return null;
		}
		return this.withRedirects(compound);
	}
	collectTrailingRedirects() {
		let redirects = EMPTY_REDIRECTS;
		while (this.tok.peekFollow(compoundClosers).token === Token.Redirect) {
			if (redirects === EMPTY_REDIRECTS) redirects = [];
			redirects.push(this.readRedirect(LexContext.Normal));
		}
		return redirects;
	}
	arithCommand() {
		const tok = this.tok.next(LexContext.CommandStart);
		return new ArithmeticCommandImpl(tok.pos, tok.end, tok.value, this.source, this.depth, this.tok.getSubstitutionContext());
	}
	coprocCommand() {
		const start = this.tok.next(LexContext.CommandStart);
		const pos = start.pos;
		const first = this.tok.peek(LexContext.CommandStart);
		let name;
		if (first.token === Token.Word) {
			const lookahead = this.tok.fork(first.end, this.end);
			switch (lookahead.peek(LexContext.CommandStart).token) {
				case Token.LParen:
					lookahead.next(LexContext.CommandStart);
					if (lookahead.peek(LexContext.Normal).token !== Token.RParen) name = this.readWord(LexContext.CommandStart);
					break;
				case Token.LBrace:
				case Token.If:
				case Token.For:
				case Token.While:
				case Token.Until:
				case Token.Case:
				case Token.Select:
				case Token.DblLBracket:
				case Token.ArithCmd: name = this.readWord(LexContext.CommandStart);
			}
		}
		const cmd = first.token === Token.Word && name === void 0 ? this.simpleCommandOrFunction(true) : this.command();
		if (cmd && cmd.type !== "Function" && cmd.type !== "Coproc") return {
			type: "Coproc",
			pos,
			end: cmd.end,
			name,
			body: cmd
		};
		this.error("expected command after 'coproc'", cmd?.pos ?? start.end);
		const body = cmd ? this.makeCompoundList([this.makeStatement(cmd)]) : {
			type: "CompoundList",
			pos: start.end,
			end: start.end,
			commands: []
		};
		return {
			type: "Coproc",
			pos,
			end: body.end,
			name,
			body
		};
	}
	subshell() {
		return this.subshellBody(this.tok.next(LexContext.CommandStart).pos);
	}
	subshellBody(pos) {
		if (this.syntaxDepth >= 256) {
			this.error("maximum subshell nesting depth exceeded", pos);
			const closeEnd = this.tok.skipSubshellBody();
			if (closeEnd < 0) this.error("expected ')' to close subshell", this.tok.getPos());
			return {
				type: "Subshell",
				pos,
				end: closeEnd >= 0 ? closeEnd : pos,
				body: this.makeCompoundList([])
			};
		}
		this.syntaxDepth++;
		const commands = this.list();
		this.syntaxDepth--;
		if (commands.length === 0) this.error("expected command in subshell", pos);
		const closeEnd = this.acceptEnd(Token.RParen, LexContext.Normal);
		if (closeEnd < 0) this.error("expected ')' to close subshell", this.tok.getPos());
		return {
			type: "Subshell",
			pos,
			end: closeEnd >= 0 ? closeEnd : pos,
			body: this.makeCompoundList(commands)
		};
	}
	braceGroup() {
		const pos = this.tok.next(LexContext.CommandStart).pos;
		if (this.syntaxDepth >= 256) {
			this.error("maximum brace group nesting depth exceeded", pos);
			const closeEnd = this.tok.skipCompoundBody(Token.RBrace);
			if (closeEnd < 0) this.error("expected '}' to close brace group", this.tok.getPos());
			return {
				type: "BraceGroup",
				pos,
				end: closeEnd >= 0 ? closeEnd : pos,
				body: this.makeCompoundList([])
			};
		}
		this.syntaxDepth++;
		const commands = this.list();
		this.syntaxDepth--;
		if (commands.length === 0) this.error("expected command in brace group", pos);
		const closeEnd = this.acceptEnd(Token.RBrace, LexContext.Normal);
		if (closeEnd < 0) this.error("expected '}' to close brace group", this.tok.getPos());
		return {
			type: "BraceGroup",
			pos,
			end: closeEnd >= 0 ? closeEnd : pos,
			body: this.makeCompoundList(commands)
		};
	}
	ifClause() {
		const pos = this.tok.next(LexContext.CommandStart).pos;
		if (this.syntaxDepth >= 256) {
			this.error("maximum if nesting depth exceeded", pos);
			const closeEnd = this.tok.skipCompoundBody(Token.Fi);
			if (closeEnd < 0) this.error("expected 'fi' to close 'if'", this.tok.getPos());
			return {
				type: "If",
				pos,
				end: closeEnd >= 0 ? closeEnd : pos,
				clause: this.makeCompoundList([]),
				then: this.makeCompoundList([]),
				elif: EMPTY_ELIFS,
				else: void 0
			};
		}
		this.syntaxDepth++;
		let command;
		let branchPos = pos;
		for (;;) {
			const clauseCommands = this.list();
			const emptyClausePos = this.emptyListPos(clauseCommands);
			const clause = this.makeCompoundList(clauseCommands);
			this.skipSemi();
			const thenToken = this.accept(Token.Then, LexContext.CommandStart);
			if (!thenToken) this.error("expected 'then'", this.tok.getPos());
			else if (emptyClausePos >= 0) this.error(`expected command after '${branchPos === pos ? "if" : "elif"}'`, emptyClausePos);
			const thenCommands = this.list();
			const then_ = this.makeCompoundList(thenCommands);
			if (thenToken && thenCommands.length === 0) {
				this.error("expected command after 'then'", this.tok.peek(LexContext.CommandStart).pos);
				then_.pos = thenToken.end;
				then_.end = thenToken.end;
			}
			if (command) {
				if (command.elif === EMPTY_ELIFS) command.elif = [];
				command.elif.push({
					type: "Elif",
					pos: branchPos,
					end: then_.end,
					clause,
					then: then_
				});
			} else command = {
				type: "If",
				pos,
				end: pos,
				clause,
				then: then_,
				elif: EMPTY_ELIFS,
				else: void 0
			};
			this.skipSemi();
			const elif = this.accept(Token.Elif, LexContext.CommandStart);
			if (!elif) break;
			branchPos = elif.pos;
		}
		if (this.accept(Token.Else, LexContext.CommandStart)) {
			const elseCommands = this.list();
			const emptyElsePos = this.emptyListPos(elseCommands);
			if (emptyElsePos >= 0) this.error("expected command after 'else'", emptyElsePos);
			command.else = this.makeCompoundList(elseCommands);
			this.skipSemi();
		}
		const closeEnd = this.acceptEnd(Token.Fi, LexContext.CommandStart);
		if (closeEnd < 0) this.error("expected 'fi' to close 'if'", this.tok.getPos());
		command.end = closeEnd >= 0 ? closeEnd : branchPos;
		this.syntaxDepth--;
		return command;
	}
	forClause() {
		const pos = this.tok.next(LexContext.CommandStart).pos;
		if (this.tok.peek(LexContext.Normal).token === Token.LParen) return this.cStyleFor(pos);
		const name = this.readRequiredWord("for");
		let wordlist;
		this.skipNewlines(LexContext.CommandStart);
		if (this.tok.peek(LexContext.CommandStart).token === Token.In) {
			this.tok.next(LexContext.CommandStart);
			wordlist = [];
			while (this.tok.peek(LexContext.Normal).token === Token.Word) wordlist.push(this.readWord(LexContext.Normal));
		}
		this.skipSemi();
		this.skipNewlines(LexContext.CommandStart);
		if (this.tok.peek(LexContext.CommandStart).token === Token.LBrace) {
			const bg = this.braceGroup();
			return {
				type: "For",
				pos,
				end: bg.end,
				name,
				wordlist,
				body: bg.body
			};
		}
		const hasDo = this.accept(Token.Do, LexContext.CommandStart) !== null;
		if (!hasDo) this.error("expected 'do'", this.tok.getPos());
		if (this.syntaxDepth >= 256) {
			this.error("maximum for nesting depth exceeded", pos);
			const closeEnd = this.tok.skipCompoundBody(Token.Done);
			if (closeEnd < 0) this.error("expected 'done' to close 'for'", this.tok.getPos());
			return {
				type: "For",
				pos,
				end: closeEnd >= 0 ? closeEnd : pos,
				name,
				wordlist,
				body: this.makeCompoundList([])
			};
		}
		this.syntaxDepth++;
		const body = this.doBody(hasDo);
		this.syntaxDepth--;
		this.skipSemi();
		const closeEnd = this.acceptEnd(Token.Done, LexContext.CommandStart);
		if (closeEnd < 0) this.error("expected 'done' to close 'for'", this.tok.getPos());
		return {
			type: "For",
			pos,
			end: closeEnd >= 0 ? closeEnd : pos,
			name,
			wordlist,
			body: this.makeCompoundList(body)
		};
	}
	cStyleFor(pos) {
		const [initStr, testStr, updateStr, initPos, testPos, updatePos] = this.tok.readCStyleForExprs();
		if (this.tok.peek(LexContext.CommandStart).token === Token.Semi) this.tok.next(LexContext.CommandStart);
		this.skipNewlines(LexContext.CommandStart);
		if (this.tok.peek(LexContext.CommandStart).token === Token.LBrace) {
			const bg = this.braceGroup();
			return new ArithmeticForImpl(pos, bg.end, bg.body, initStr, testStr, updateStr, initPos, testPos, updatePos, this.source, this.depth, this.tok.getSubstitutionContext());
		}
		const hasDo = this.accept(Token.Do, LexContext.CommandStart) !== null;
		if (!hasDo) this.error("expected 'do'", this.tok.getPos());
		if (this.syntaxDepth >= 256) {
			this.error("maximum for nesting depth exceeded", pos);
			const closeEnd = this.tok.skipCompoundBody(Token.Done);
			if (closeEnd < 0) this.error("expected 'done' to close 'for'", this.tok.getPos());
			return new ArithmeticForImpl(pos, closeEnd >= 0 ? closeEnd : pos, this.makeCompoundList([]), initStr, testStr, updateStr, initPos, testPos, updatePos, this.source, this.depth, this.tok.getSubstitutionContext());
		}
		this.syntaxDepth++;
		const body = this.doBody(hasDo);
		this.syntaxDepth--;
		const closeEnd = this.acceptEnd(Token.Done, LexContext.CommandStart);
		if (closeEnd < 0) this.error("expected 'done' to close 'for'", this.tok.getPos());
		return new ArithmeticForImpl(pos, closeEnd >= 0 ? closeEnd : pos, this.makeCompoundList(body), initStr, testStr, updateStr, initPos, testPos, updatePos, this.source, this.depth, this.tok.getSubstitutionContext());
	}
	whileClause() {
		return this.whileOrUntil("while");
	}
	untilClause() {
		return this.whileOrUntil("until");
	}
	whileOrUntil(kind) {
		const pos = this.tok.next(LexContext.CommandStart).pos;
		if (this.syntaxDepth >= 256) {
			this.error(`maximum ${kind} nesting depth exceeded`, pos);
			const closeEnd = this.tok.skipCompoundBody(Token.Done);
			if (closeEnd < 0) this.error(`expected 'done' to close '${kind}'`, this.tok.getPos());
			return {
				type: "While",
				pos,
				end: closeEnd >= 0 ? closeEnd : pos,
				kind,
				clause: this.makeCompoundList([]),
				body: this.makeCompoundList([])
			};
		}
		this.syntaxDepth++;
		const clauseCommands = this.list();
		const emptyClausePos = this.emptyListPos(clauseCommands);
		const clause = this.makeCompoundList(clauseCommands);
		this.skipSemi();
		const hasDo = this.accept(Token.Do, LexContext.CommandStart) !== null;
		if (!hasDo) this.error("expected 'do'", this.tok.getPos());
		else if (emptyClausePos >= 0) this.error(`expected command after '${kind}'`, emptyClausePos);
		const body = this.doBody(hasDo);
		this.skipSemi();
		const closeEnd = this.acceptEnd(Token.Done, LexContext.CommandStart);
		if (closeEnd < 0) this.error(`expected 'done' to close '${kind}'`, this.tok.getPos());
		const end = closeEnd >= 0 ? closeEnd : pos;
		this.syntaxDepth--;
		return {
			type: "While",
			pos,
			end,
			kind,
			clause,
			body: this.makeCompoundList(body)
		};
	}
	caseClause() {
		const pos = this.tok.next(LexContext.CommandStart).pos;
		const word = this.readRequiredWord("case");
		this.skipNewlines(LexContext.CommandStart);
		if (!this.accept(Token.In, LexContext.CommandStart)) this.error("expected 'in' after 'case' word", this.tok.getPos());
		this.skipNewlines(LexContext.CasePattern);
		if (this.syntaxDepth >= 256) {
			this.error("maximum case nesting depth exceeded", pos);
			const closeEnd = this.tok.skipCompoundBody(Token.Esac);
			if (closeEnd < 0) this.error("expected 'esac' to close 'case'", this.tok.getPos());
			return {
				type: "Case",
				pos,
				end: closeEnd >= 0 ? closeEnd : pos,
				word,
				items: []
			};
		}
		this.syntaxDepth++;
		const items = [];
		let invalid = false;
		let t = this.tok.peek(LexContext.CasePattern).token;
		while (t !== Token.Esac && t !== Token.EOF) {
			const itemPos = this.tok.peek(LexContext.Normal).pos;
			this.accept(Token.LParen, LexContext.Normal);
			const pattern = [];
			let expectWord = true;
			let next = this.tok.peek(LexContext.Normal);
			while (next.token !== Token.RParen && next.token !== Token.EOF) {
				if (next.token === (expectWord ? Token.Word : Token.Pipe)) expectWord = !expectWord;
				else if (!invalid) {
					this.unexpectedToken(next);
					invalid = true;
				}
				const tok = this.tok.next(LexContext.Normal);
				if (tok.token === Token.Word) pattern.push(this.toWord(tok));
				next = this.tok.peek(LexContext.Normal);
			}
			if (expectWord && next.token === Token.RParen && !invalid) {
				this.unexpectedToken(next);
				invalid = true;
			}
			const rparenEnd = this.acceptEnd(Token.RParen, LexContext.Normal);
			const cmds = this.list();
			const bodyPos = rparenEnd >= 0 ? rparenEnd : pattern.length > 0 ? pattern[pattern.length - 1].end : itemPos;
			const item = {
				type: "CaseItem",
				pos: itemPos,
				end: cmds.length > 0 ? cmds[cmds.length - 1].end : bodyPos,
				pattern,
				body: cmds.length > 0 ? this.makeCompoundList(cmds) : {
					type: "CompoundList",
					pos: bodyPos,
					end: bodyPos,
					commands: []
				},
				terminator: void 0
			};
			const after = this.tok.peek(LexContext.CommandStart);
			t = after.token;
			if (t === Token.DoubleSemi || t === Token.SemiAmp || t === Token.DoubleSemiAmp) {
				const termTok = this.tok.next(LexContext.CommandStart);
				item.terminator = CASE_TERMINATORS[termTok.token];
				item.end = termTok.end;
			} else if (t !== Token.Esac && t !== Token.EOF && !invalid) {
				this.unexpectedToken(after);
				invalid = true;
			}
			items.push(item);
			this.skipNewlines(LexContext.CasePattern);
			t = this.tok.peek(LexContext.CasePattern).token;
		}
		const closeEnd = this.acceptEnd(Token.Esac, LexContext.CommandStart);
		if (closeEnd < 0) this.error("expected 'esac' to close 'case'", this.tok.getPos());
		const end = closeEnd >= 0 ? closeEnd : pos;
		this.syntaxDepth--;
		return {
			type: "Case",
			pos,
			end,
			word,
			items
		};
	}
	selectClause() {
		const pos = this.tok.next(LexContext.CommandStart).pos;
		const name = this.readRequiredWord("select");
		let wordlist;
		this.skipNewlines(LexContext.CommandStart);
		if (this.tok.peek(LexContext.CommandStart).token === Token.In) {
			this.tok.next(LexContext.CommandStart);
			wordlist = [];
			while (this.tok.peek(LexContext.Normal).token === Token.Word) wordlist.push(this.readWord(LexContext.Normal));
		}
		this.skipSemi();
		this.skipNewlines(LexContext.CommandStart);
		if (this.tok.peek(LexContext.CommandStart).token === Token.LBrace) {
			const bg = this.braceGroup();
			return {
				type: "Select",
				pos,
				end: bg.end,
				name,
				wordlist,
				body: bg.body
			};
		}
		const hasDo = this.accept(Token.Do, LexContext.CommandStart) !== null;
		if (!hasDo) this.error("expected 'do'", this.tok.getPos());
		if (this.syntaxDepth >= 256) {
			this.error("maximum select nesting depth exceeded", pos);
			const closeEnd = this.tok.skipCompoundBody(Token.Done);
			if (closeEnd < 0) this.error("expected 'done' to close 'select'", this.tok.getPos());
			return {
				type: "Select",
				pos,
				end: closeEnd >= 0 ? closeEnd : pos,
				name,
				wordlist,
				body: this.makeCompoundList([])
			};
		}
		this.syntaxDepth++;
		const body = this.doBody(hasDo);
		this.syntaxDepth--;
		this.skipSemi();
		const closeEnd = this.acceptEnd(Token.Done, LexContext.CommandStart);
		if (closeEnd < 0) this.error("expected 'done' to close 'select'", this.tok.getPos());
		return {
			type: "Select",
			pos,
			end: closeEnd >= 0 ? closeEnd : pos,
			name,
			wordlist,
			body: this.makeCompoundList(body)
		};
	}
	testCommand() {
		const pos = this.tok.next(LexContext.CommandStart).pos;
		const expr = this.parseTestOr();
		const closeEnd = this.acceptEnd(Token.DblRBracket, LexContext.TestMode);
		if (closeEnd < 0) this.error("expected ']]' to close '[['", this.tok.getPos());
		return {
			type: "TestCommand",
			pos,
			end: closeEnd >= 0 ? closeEnd : pos,
			expression: expr
		};
	}
	parseTestOr() {
		const first = this.parseTestAnd();
		if (this.tok.peek(LexContext.TestMode).token !== Token.Or) return first;
		const operands = [first];
		do {
			this.tok.next(LexContext.TestMode);
			operands.push(this.parseTestAnd());
		} while (this.tok.peek(LexContext.TestMode).token === Token.Or);
		return {
			type: "TestLogical",
			pos: first.pos,
			end: operands[operands.length - 1].end,
			operator: "||",
			operands
		};
	}
	parseTestAnd() {
		const first = this.parseTestNot();
		if (this.tok.peek(LexContext.TestMode).token !== Token.And) return first;
		const operands = [first];
		do {
			this.tok.next(LexContext.TestMode);
			operands.push(this.parseTestNot());
		} while (this.tok.peek(LexContext.TestMode).token === Token.And);
		return {
			type: "TestLogical",
			pos: first.pos,
			end: operands[operands.length - 1].end,
			operator: "&&",
			operands
		};
	}
	parseTestNot() {
		let t = this.tok.peek(LexContext.TestMode);
		if (!isTestNegation(t)) return this.parseTestPrimary();
		const negations = [];
		while (isTestNegation(t)) {
			const bang = this.tok.next(LexContext.TestMode);
			negations.push({
				type: "Negation",
				pos: bang.pos,
				end: bang.end
			});
			t = this.tok.peek(LexContext.TestMode);
		}
		const operand = this.parseTestPrimary();
		return {
			type: "TestNot",
			pos: negations[0].pos,
			end: operand.end,
			negations,
			operand
		};
	}
	parseTestPrimary() {
		if (this.tok.peek(LexContext.TestMode).token === Token.LParen) {
			const openPos = this.tok.next(LexContext.TestMode).pos;
			if (this.syntaxDepth >= 256) {
				this.error("maximum test group nesting depth exceeded", openPos);
				const closeEnd = this.tok.skipTestGroup();
				if (closeEnd < 0) this.error("expected ')' to close test group", this.tok.getPos());
				return {
					type: "TestGroup",
					pos: openPos,
					end: closeEnd >= 0 ? closeEnd : openPos,
					expression: {
						type: "TestUnary",
						pos: openPos,
						end: openPos,
						operator: "-n",
						operand: new WordImpl("", openPos, openPos)
					}
				};
			}
			this.syntaxDepth++;
			const expr = this.parseTestOr();
			this.syntaxDepth--;
			const closeEnd = this.acceptEnd(Token.RParen, LexContext.TestMode);
			if (closeEnd < 0) this.error("expected ')' to close test group", this.tok.getPos());
			return {
				type: "TestGroup",
				pos: openPos,
				end: closeEnd >= 0 ? closeEnd : openPos,
				expression: expr
			};
		}
		const first = this.tok.next(LexContext.TestMode);
		if (first.token === Token.And || first.token === Token.Or) this.unexpectedToken(first);
		const val = first.value;
		const firstPos = first.pos;
		const firstEnd = first.end;
		if (first.keywordEligible && UNARY_TEST_OPS[val] === 1) {
			if (this.tok.peek(LexContext.TestMode).token === Token.Word) {
				const operand = this.readTestOperand();
				return {
					type: "TestUnary",
					pos: firstPos,
					end: operand.end,
					operator: val,
					operand
				};
			}
			this.error("expected operand after unary test operator", firstEnd);
			return {
				type: "TestUnary",
				pos: firstPos,
				end: firstEnd,
				operator: val,
				operand: new WordImpl("", firstEnd, firstEnd)
			};
		}
		const nt = this.tok.peek(LexContext.TestMode);
		if (nt.token === Token.Word && nt.keywordEligible && BINARY_TEST_OPS[nt.value] === 1) {
			const op = this.tok.next(LexContext.TestMode).value;
			let right;
			if (op === "=~") {
				const token = this.tok.readTestRegexWord();
				right = new WordImpl(this.source.slice(token.pos, token.end), token.pos, token.end, this.source, embeddedPartsResolver(this.tok.getSubstitutionContext()), this.depth);
			} else right = this.readTestOperand();
			const left = this.toWordFromPosEnd(first, firstPos, firstEnd);
			return {
				type: "TestBinary",
				pos: firstPos,
				end: right.end,
				operator: op,
				left,
				right
			};
		}
		const w = this.toWordFromPosEnd(first, firstPos, firstEnd);
		return {
			type: "TestUnary",
			pos: firstPos,
			end: w.end,
			operator: "-n",
			operand: w
		};
	}
	readTestOperand() {
		const t = this.tok.next(LexContext.TestMode);
		if (t.keywordEligible && (t.value === "<" || t.value === ">")) this.error(`unexpected argument '${t.value}' to conditional operator`, t.pos);
		return this.toWord(t);
	}
	functionDef() {
		const pos = this.tok.next(LexContext.CommandStart).pos;
		const name = this.readWord(LexContext.FunctionName);
		let body;
		if (this.tok.peek(LexContext.CommandStart).token === Token.LParen) {
			const openPos = this.tok.next(LexContext.CommandStart).pos;
			if (this.tok.peek(LexContext.CommandStart).token === Token.RParen) {
				this.tok.next(LexContext.CommandStart);
				this.skipNewlines(LexContext.CommandStart);
				body = this.commandAsBody();
			} else body = this.withRedirects(this.subshellBody(openPos));
		} else {
			this.skipNewlines(LexContext.CommandStart);
			body = this.commandAsBody();
		}
		return {
			type: "Function",
			pos,
			end: body.end,
			name,
			body
		};
	}
	simpleCommandOrFunction(coproc) {
		const prefix = [];
		const cmdPos = this.tok.peek(LexContext.CommandStart).pos;
		let lastEnd = cmdPos;
		let ctx = LexContext.CommandStart;
		for (;;) {
			const t = this.tok.peek(ctx).token;
			if (t === Token.Assignment) {
				const assignment = this.tok.next(ctx);
				lastEnd = assignment.end;
				prefix.push(this.parseAssignment(assignment));
			} else if (t === Token.Redirect) {
				const redirect = this.readRedirect(ctx);
				prefix.push(redirect);
				lastEnd = redirect.end;
			} else break;
			ctx = LexContext.CommandPrefix;
		}
		if (this.tok.peek(LexContext.Normal).token !== Token.Word) return new CommandImpl(cmdPos, lastEnd, void 0, prefix, []);
		const nameToken = this.tok.next(LexContext.Normal);
		const keyword = nameToken.keywordEligible ? nameToken.value : "";
		const name = this.toWord(nameToken);
		ctx = isDeclarationCommand(keyword) ? LexContext.Declaration : keyword === "eval" || keyword === "let" ? LexContext.EvalArgument : LexContext.Normal;
		lastEnd = name.end;
		const suffix = [];
		if (coproc) while (this.tok.peek(LexContext.CommandPrefix).token === Token.Assignment) {
			const token = this.tok.next(LexContext.CommandPrefix);
			const word = ctx === LexContext.Declaration ? this.parseAssignment(token) : this.toWord(token);
			suffix.push(word);
			lastEnd = word.end;
		}
		if (this.tok.peek(ctx).token === Token.LParen && suffix.length === 0) {
			this.tok.next(LexContext.Normal);
			if (this.tok.peek(LexContext.Normal).token === Token.RParen) {
				this.tok.next(LexContext.Normal);
				this.skipNewlines(LexContext.CommandStart);
				const body = this.commandAsBody();
				return {
					type: "Function",
					pos: name.pos,
					end: body.end,
					name,
					body
				};
			}
		}
		for (;;) {
			const st = this.tok.peek(ctx).token;
			if (st === Token.Word || st === Token.Assignment) {
				const token = this.tok.next(ctx);
				const w = st === Token.Assignment ? this.parseAssignment(token) : this.toWord(token);
				suffix.push(w);
				lastEnd = w.end;
			} else if (st === Token.Redirect) {
				const redirect = this.readRedirect(ctx);
				suffix.push(redirect);
				lastEnd = redirect.end;
			} else break;
		}
		return new CommandImpl(cmdPos, lastEnd, name, prefix, suffix);
	}
	readRedirect(ctx) {
		const t = this.tok.next(ctx);
		const tPos = t.pos;
		const tEnd = t.end;
		const descriptor = t.fileDescriptor !== void 0 ? {
			type: "FileDescriptor",
			pos: tPos,
			end: t.descriptorEnd,
			value: t.fileDescriptor
		} : t.variableName !== void 0 ? {
			type: "FileDescriptorVariable",
			pos: tPos,
			end: t.descriptorEnd,
			name: t.variableName
		} : void 0;
		const hasTarget = t.targetEnd > t.targetPos;
		if (!hasTarget) this.error("expected redirect target", t.targetPos);
		if (t.value === "<<" || t.value === "<<-") {
			const r = {
				type: "HereDoc",
				pos: tPos,
				end: tEnd,
				operator: t.value,
				descriptor,
				delimiter: hasTarget ? {
					type: "HereDocDelimiter",
					pos: t.targetPos,
					end: t.targetEnd,
					text: this.source.slice(t.targetPos, t.targetEnd),
					value: t.content ?? "",
					quoted: t.delimiterQuoted
				} : void 0,
				body: new HereDocBodyImpl(this.source, tEnd, t.delimiterQuoted, this.depth, this.tok.getSubstitutionContext()),
				closing: void 0
			};
			if (hasTarget) this.tok.registerHereDocTarget(r);
			return r;
		}
		const target = hasTarget ? new WordImpl(this.source.slice(t.targetPos, t.targetEnd), t.targetPos, t.targetEnd, this.source, wordPartsResolver(this.tok.getSubstitutionContext()), this.depth) : void 0;
		return t.value === "<<<" ? {
			type: "HereString",
			pos: tPos,
			end: tEnd,
			operator: "<<<",
			descriptor,
			target
		} : {
			type: "Redirect",
			pos: tPos,
			end: tEnd,
			operator: REDIRECT_OPS[t.value] ?? ">",
			descriptor,
			target
		};
	}
	commandAsBody() {
		const cmd = this.command();
		if (cmd && cmd.type !== "Command" && cmd.type !== "Function" && cmd.type !== "Coproc") return cmd;
		this.error("expected compound command as function body", cmd?.pos ?? this.tok.getPos());
		return this.makeCompoundList(cmd ? [this.makeStatement(cmd)] : []);
	}
	readWord(ctx) {
		return this.toWord(this.tok.next(ctx));
	}
	readRequiredWord(keyword) {
		const t = this.tok.peek(LexContext.Normal);
		if (t.token === Token.Word) return this.toWord(this.tok.next(LexContext.Normal));
		if (t.token !== Token.EOF) this.error(`expected word after '${keyword}'`, t.pos);
		return new WordImpl("", t.pos, t.pos);
	}
	toWord(tok) {
		const text = tok.raw ? tok.value : this.source.slice(tok.pos, tok.end);
		const source = tok.raw && tok.keywordEligible ? void 0 : this.source;
		return new WordImpl(text, tok.pos, tok.end, source, source === void 0 ? computeBareWordParts : wordPartsResolver(this.tok.getSubstitutionContext()), this.depth);
	}
	toWordFromPosEnd(tok, pos, end) {
		if (tok.pos === pos && tok.end === end) return this.toWord(tok);
		return new WordImpl(this.source.slice(pos, end), pos, end, this.source, wordPartsResolver(this.tok.getSubstitutionContext()), this.depth);
	}
	parseAssignment(token) {
		return new AssignmentImpl(token.raw ? token.value : this.source.slice(token.pos, token.end), token.pos, token.end, this.source, token.assignmentOperatorPos, this.depth, this.tok.getSubstitutionContext());
	}
	makeCompoundList(commands) {
		const p = this.tok.getPos();
		return {
			type: "CompoundList",
			pos: commands.length > 0 ? commands[0].pos : p,
			end: commands.length > 0 ? commands[commands.length - 1].end : p,
			commands
		};
	}
};
const TEST_FILE_MARKER = ".test";
const SCRIPT_EXTENSIONS = [
	".ts",
	".tsx",
	".mts",
	".cts",
	".js",
	".jsx",
	".mjs",
	".cjs"
];
const DEPENDENCY_SECTION = {
	dependencies: "dependencies",
	devDependencies: "devDependencies",
	optionalDependencies: "optionalDependencies",
	peerDependencies: "peerDependencies"
};
DEPENDENCY_SECTION.dependencies, DEPENDENCY_SECTION.devDependencies, DEPENDENCY_SECTION.optionalDependencies, DEPENDENCY_SECTION.peerDependencies;
DEPENDENCY_SECTION.dependencies, DEPENDENCY_SECTION.peerDependencies, DEPENDENCY_SECTION.optionalDependencies;
TaggedError()("GunzipFailed", { message: String$3 });
encodeUnknownOption(fromJsonString(Unknown));
const BACKSLASH = "\\";
pipe(SCRIPT_EXTENSIONS, map$1((extension) => `${TEST_FILE_MARKER}${extension}`));
replaceAll(BACKSLASH, "/");
const segments = (path) => split(path, "/");
const baseName = (path) => pipe(segments(path), filter$1(isNonEmpty), last, getOrElse(() => ""));
dual(2, (left, right) => sumAll(zipWith(left, right, multiply)));
const FIRST_CHARACTER = 0;
const INDEX_START = "[";
const APPEND_SIGN = "+";
const INDEX_END = "]";
const isNameStart = (char) => char >= "a" && char <= "z" || char >= "A" && char <= "Z" || char === "_";
const isNameCharacter = (char) => isNameStart(char) || char >= "0" && char <= "9";
const isName = (text) => pipe(fromIterable(text), matchLeft({
	onEmpty: () => false,
	onNonEmpty: (first, rest) => isNameStart(first) && pipe(rest, every$1(isNameCharacter))
}));
const beforeEquals = (word) => pipe(indexOf("=")(word), map((equals) => slice(FIRST_CHARACTER, equals)(word)));
const withoutSuffix = (suffix) => (text) => {
	if (endsWith(suffix)(text)) return slice(FIRST_CHARACTER, text.length - suffix.length)(text);
	return text;
};
const withoutIndex = (text) => pipe(indexOf(INDEX_START)(text), filter(() => endsWith(INDEX_END)(text)), match({
	onNone: () => text,
	onSome: (start) => slice(FIRST_CHARACTER, start)(text)
}));
const isShellAssignment = (word) => pipe(beforeEquals(word), map(withoutSuffix(APPEND_SIGN)), map(withoutIndex), exists(isName));
const isEnvironmentAssignment = (word) => pipe(beforeEquals(word), exists(isNonEmpty));
const END_OF_OPTIONS$1 = "--";
const DASH = "-";
const NEXT$6 = 1;
const AFTER_VALUE$1 = 2;
const valued = (letters = "", names = []) => ({
	letters: new Set(letters),
	names: new Set(names)
});
const isLong = startsWith(END_OF_OPTIONS$1);
const isOption = (word) => startsWith(DASH)(word) && word !== DASH;
const takesNextWord = (word, { letters, names }) => {
	if (isLong(word)) return names.has(slice(2)(word));
	const cluster = slice(1)(word);
	return pipe(fromIterable(cluster), findFirstIndex((letter) => letters.has(letter)), exists((at) => at === cluster.length - NEXT$6));
};
const afterOptions = (words, at, taking) => pipe(get(words, at), match({
	onNone: () => at,
	onSome: (word) => value(word).pipe(when$1(END_OF_OPTIONS$1, () => at + NEXT$6), when$1(isEmpty, () => at), when$1((given) => !isOption(given), () => at), when$1((given) => takesNextWord(given, taking), () => afterOptions(words, at + AFTER_VALUE$1, taking)), orElse(() => afterOptions(words, at + NEXT$6, taking)))
}));
const hasLetter = (letter) => (word) => isOption(word) && !isLong(word) && includes(letter)(word);
const nextWord = (words, at) => pipe(get(words, at + NEXT$6), map((value) => ({
	value,
	after: at + AFTER_VALUE$1
})));
const longValue = (words, at, { name }) => {
	const word = words.at(at) ?? "";
	if (word === `${END_OF_OPTIONS$1}${name}`) return nextWord(words, at);
	const inline = `${END_OF_OPTIONS$1}${name}=`;
	return pipe(liftPredicate(word, startsWith(inline)), map((given) => ({
		value: slice(inline.length)(given),
		after: at + NEXT$6
	})));
};
const clusterValue = (words, at, { letter }) => {
	const word = words.at(at) ?? "";
	return pipe(liftPredicate(word, hasLetter(letter)), flatMap(indexOf(letter)), flatMap((found) => {
		const inline = slice(found + letter.length)(word);
		if (isEmpty(inline)) return nextWord(words, at);
		return some({
			value: inline,
			after: at + NEXT$6
		});
	}));
};
const optionValue = (words, { from, until }, wanted) => pipe(range(from, until), filter$1((at) => at < until), map$1((at) => pipe(longValue(words, at, wanted), orElse$2(() => clusterValue(words, at, wanted)))), getSomes, head);
const NEXT$5 = 1;
const TOP_LEVEL$1 = 0;
const ARGUMENT_FEEDER = "xargs";
const ASKER = "command";
const EMPTIES_ENVIRONMENT = "-";
const wrapper = (taking = valued(), operands = TOP_LEVEL$1) => ({
	taking,
	operands,
	setsVariables: false
});
const environment = (taking) => ({
	...wrapper(taking),
	setsVariables: true
});
const WRAPPERS = new Map([
	["env", environment(valued("uCSa", [
		"unset",
		"chdir",
		"split-string",
		"argv0"
	]))],
	[ASKER, wrapper()],
	["builtin", wrapper()],
	["busybox", wrapper()],
	["chroot", wrapper(valued("", ["groups", "userspec"]), NEXT$5)],
	["chrt", wrapper(valued("TPD", [
		"sched-runtime",
		"sched-period",
		"sched-deadline"
	]), NEXT$5)],
	["exec", wrapper(valued("a"))],
	["flock", wrapper(valued("wE", [
		"timeout",
		"wait",
		"conflict-exit-code"
	]), NEXT$5)],
	["ionice", wrapper(valued("cn", ["class", "classdata"]))],
	["nice", wrapper(valued("n", ["adjustment"]))],
	["nohup", wrapper()],
	["prlimit", wrapper()],
	["setpriv", wrapper(valued("", [
		"ambient-caps",
		"apparmor-profile",
		"bounding-set",
		"egid",
		"euid",
		"groups",
		"inh-caps",
		"landlock-access",
		"landlock-rule",
		"pdeathsig",
		"regid",
		"reuid",
		"rgid",
		"ruid",
		"securebits",
		"selinux-label"
	]))],
	["setsid", wrapper()],
	["stdbuf", wrapper(valued("ioe", [
		"input",
		"output",
		"error"
	]))],
	["strace", wrapper(valued("abeEIoOpPsSuUX"))],
	["sudo", environment(valued("CDghpRrTtUu", [
		"chdir",
		"chroot",
		"close-from",
		"command-timeout",
		"group",
		"host",
		"other-user",
		"prompt",
		"role",
		"type",
		"user"
	]))],
	["doas", environment(valued("uC"))],
	["taskset", wrapper(valued(), NEXT$5)],
	["time", wrapper(valued("fo", ["format", "output"]))],
	["timeout", wrapper(valued("ks", ["kill-after", "signal"]), NEXT$5)],
	["unshare", wrapper(valued("wRSGl", [
		"boottime",
		"load-interp",
		"map-group",
		"map-groups",
		"map-user",
		"map-users",
		"monotonic",
		"propagation",
		"root",
		"setgid",
		"setgroups",
		"setuid",
		"wd"
	]))],
	[ARGUMENT_FEEDER, wrapper(valued("adEILnPs", [
		"arg-file",
		"delimiter",
		"max-args",
		"max-chars",
		"max-procs",
		"process-slot-var"
	]))]
]);
const isAsked = (name, options) => name === ASKER && pipe(options, some$1((word) => hasLetter("v")(word) || hasLetter("V")(word)));
const SCRIPT_OPTIONS = new Map([["env", {
	letter: "S",
	name: "split-string"
}], ["flock", {
	letter: "c",
	name: "command"
}]]);
const quoted = (word) => `'${replaceAll("'", `'\\''`)(word)}'`;
const scriptGiven = (words, name, { from, after, operands }) => pipe(fromNullishOr(SCRIPT_OPTIONS.get(name)), flatMap((wanted) => pipe(optionValue(words, {
	from,
	until: after
}, wanted), orElse$2(() => {
	const start = after + operands;
	return optionValue(words, {
		from: start,
		until: start + operands
	}, wanted);
}))), map((given) => pipe([given.value, ...pipe(words, drop(given.after), map$1(quoted))], join(" "))));
const afterWrapper = (words, at, { taking, setsVariables }) => {
	const after = afterOptions(words, at, taking);
	if (setsVariables && words.at(after) === EMPTIES_ENVIRONMENT) return after + NEXT$5;
	return after;
};
const launchAfter = (words, { from, fed, isAssignment }) => pipe(findFirstIndex(drop(words, from), (word) => !isAssignment(word)), map((offset) => from + offset), flatMap((at) => {
	const name = baseName(words.at(at) ?? "");
	return match(fromNullishOr(WRAPPERS.get(name)), {
		onNone: () => some({
			at,
			fed,
			script: none()
		}),
		onSome: (wrapping) => {
			const { operands, setsVariables } = wrapping;
			const after = afterWrapper(words, at + NEXT$5, wrapping);
			if (isAsked(name, pipe(words, take(after), drop(at + NEXT$5)))) return none();
			const script = scriptGiven(words, name, {
				from: at + NEXT$5,
				after,
				operands
			});
			if (isSome(script)) return some({
				at: words.length,
				fed,
				script
			});
			return launchAfter(words, {
				from: after + operands,
				fed: fed || name === ARGUMENT_FEEDER,
				isAssignment: pipe(liftPredicate(isEnvironmentAssignment, () => setsVariables), getOrElse(() => isShellAssignment))
			});
		}
	});
}));
const launchFrom = (words) => launchAfter(words, {
	from: TOP_LEVEL$1,
	fed: false,
	isAssignment: isShellAssignment
});
const programAt = (words, index) => pipe(get(words, index), map((first) => ({
	name: baseName(first),
	args: drop(words, index + NEXT$5)
})));
const programOf = (words) => pipe(launchFrom(words), flatMap(({ at }) => programAt(words, at)));
const FINDER = "find";
const FIND_DELETE = "-delete";
const FIND_RUNNERS = new Set([
	"-exec",
	"-execdir",
	"-ok",
	"-okdir"
]);
const FIND_PATH_TESTS = new Set([
	"-path",
	"-wholename",
	"-ipath"
]);
const FIND_ENDS = new Set([";", "+"]);
const FOLLOW_OPTIONS = new Set([
	"-H",
	"-L",
	"-P"
]);
const DEBUG_OPTION = "-D";
const OPTIMISE_OPTION = "-O";
const AFTER_VALUE = 2;
const FOUND = "{}";
const REMOVER = "rm";
const CURRENT_DIRECTORY = ".";
const NEXT$4 = 1;
const isFindExpression = (arg) => startsWith("-")(arg) || arg === "(" || arg === "!";
const testedPaths = (args) => pipe(args, flatMap$1((arg, at) => {
	if (FIND_PATH_TESTS.has(arg)) return toArray(get(args, at + NEXT$4));
	return [];
}));
const afterLeadingOptions = (args) => pipe(head(args), match({
	onNone: () => args,
	onSome: (arg) => {
		if (arg === DEBUG_OPTION) return afterLeadingOptions(drop(args, AFTER_VALUE));
		if (FOLLOW_OPTIONS.has(arg) || startsWith(OPTIMISE_OPTION)(arg)) return afterLeadingOptions(drop(args, NEXT$4));
		return args;
	}
}));
const replacedFound = (starts) => (word) => {
	if (includes(FOUND)(word)) return pipe(starts, map$1((start) => replaceAll(FOUND, start)(word)));
	return [word];
};
const deletedBy = (args, starts) => {
	if (contains(args, FIND_DELETE)) return [[REMOVER, ...starts]];
	return [];
};
const startsOf = (args) => {
	const starts = pipe(afterLeadingOptions(args), takeWhile((arg) => !isFindExpression(arg)));
	if (isReadonlyArrayNonEmpty(starts)) return [...starts, ...testedPaths(args)];
	return [CURRENT_DIRECTORY, ...testedPaths(args)];
};
const runnersOf = (args, starts) => pipe(findFirstIndex(args, (arg) => FIND_RUNNERS.has(arg)), match({
	onNone: () => [],
	onSome: (at) => {
		const rest = drop(args, at + NEXT$4);
		const run = takeWhile(rest, (arg) => !FIND_ENDS.has(arg));
		return [pipe(run, flatMap$1(replacedFound(starts))), ...runnersOf(drop(rest, run.length + NEXT$4), starts)];
	}
}));
const foundCommands = (simple) => pipe(programOf(simple.words), filter((program) => program.name === FINDER), match({
	onNone: () => [],
	onSome: ({ args }) => {
		const starts = startsOf(args);
		return pipe([...deletedBy(args, starts), ...runnersOf(args, starts)], map$1((words) => ({
			words,
			redirectTargets: [],
			variables: simple.variables,
			stdin: simple.stdin,
			repeats: simple.repeats
		})));
	}
}));
const SIGIL = 1;
const ALL_ELEMENTS = "@";
const JOINED_ELEMENTS = "*";
const PROCESS_SUBSTITUTION = "<(";
const joined = replaceAll("\0", " ");
const elementKey = (name, index) => `${name}[${index}]`;
const held = (variables, key) => fromNullishOr(variables.get(key));
const outputOfFile = (variables, file) => pipe(liftPredicate(file, startsWith(PROCESS_SUBSTITUTION)), flatMap((text) => held(variables, text)));
const valueIn = (variables, { parameter, index }) => {
	if (isUndefined(index)) return held(variables, parameter);
	if (index.value === JOINED_ELEMENTS) return pipe(held(variables, elementKey(parameter, ALL_ELEMENTS)), map(joined));
	return held(variables, elementKey(parameter, index.value));
};
const defaulted = (value, { operator, operand }, textOf) => {
	const isPresent = (text) => !startsWith(":")(operator) || isNonEmpty(text);
	const present = pipe(value, filter(isPresent));
	const other = () => some(textOf(operand));
	if (endsWith("+")(operator)) return pipe(present, flatMap(other));
	if (endsWith("?")(operator)) return present;
	return pipe(present, orElse$2(other));
};
const parameterValue = ({ variables, textOf }, part) => {
	const { operation, prefix } = part;
	if (isNotUndefined(prefix)) return none();
	const value = valueIn(variables, part);
	if (isUndefined(operation)) return value;
	if (operation.type === "Default") return defaulted(value, operation, textOf);
	return none();
};
const valueOf = (reading) => (part) => {
	if (part.type === "ParameterExpansion") return parameterValue(reading, part);
	if (part.type === "SimpleExpansion") return held(reading.variables, slice(SIGIL)(part.text));
	return held(reading.variables, part.text);
};
const NUMBERS = /^(?<first>-?\d+)\.\.(?<last>-?\d+)(?:\.\.(?<step>-?\d+))?$/u;
const LETTERS = /^(?<first>[a-z])\.\.(?<last>[a-z])(?:\.\.(?<step>-?\d+))?$/iu;
const PADDED = /^-?0\d/u;
const SMALLEST_STEP = 1;
const FIRST$3 = 0;
const endsIn = (pattern) => (text) => pipe(fromNullishOr(pattern.exec(text)), flatMap(({ groups }) => fromNullishOr(groups)), map(({ first = "", last = "", step = "" }) => ({
	first,
	last,
	step: Math.max(Math.abs(Number(step)), SMALLEST_STEP)
})));
const between = ({ first, last, step }, most) => {
	const steps = Math.floor(Math.abs(last - first) / step);
	if (!isLessThan(most)(steps)) return none();
	const direction = Math.sign(last - first) * step;
	return some(pipe(range(FIRST$3, steps), map$1((at) => first + at * direction)));
};
const padded = (width) => (value) => {
	const digits = String(Math.abs(value));
	if (value < FIRST$3) return `-${padStart(width - SMALLEST_STEP, "0")(digits)}`;
	return padStart(width, "0")(digits);
};
const widthOf = ({ first, last }) => {
	if (PADDED.test(first) || PADDED.test(last)) return Math.max(first.length, last.length);
	return FIRST$3;
};
const numbersOf = (text, most) => pipe(endsIn(NUMBERS)(text), flatMap((ends) => {
	const shown = padded(widthOf(ends));
	return pipe(between({
		first: Number(ends.first),
		last: Number(ends.last),
		step: ends.step
	}, most), map(map$1(shown)));
}));
const codeOf = (letter) => pipe(codePointAt(FIRST$3)(letter), getOrElse(() => FIRST$3));
const lettersOf = (text, most) => pipe(endsIn(LETTERS)(text), flatMap(({ first, last, step }) => between({
	first: codeOf(first),
	last: codeOf(last),
	step
}, most)), map(map$1((code) => String.fromCodePoint(code))));
const rangeOf = (text, most) => pipe(numbersOf(text, most), orElse$2(() => lettersOf(text, most)));
const OPEN = "{";
const CLOSE = "}";
const COMMA = ",";
const ESCAPE = "\\";
const OUTSIDE = 0;
const STEP = 1;
const MOST_WORDS = 1e3;
const literal = (value) => ({
	type: "Literal",
	pos: OUTSIDE,
	end: OUTSIDE,
	value,
	text: value
});
const plainToken = (part) => ({
	part,
	mark: ""
});
const markToken = (char) => ({
	part: literal(char),
	mark: char
});
const readCharacter = (isEscaped, char) => {
	if (isEscaped) return [false, [plainToken(literal(char))]];
	if (char === ESCAPE) return [true, []];
	return [false, [markToken(char)]];
};
const characterTokens = (text) => {
	const [, tokens] = mapAccum(fromIterable(text), false, readCharacter);
	return flatten(tokens);
};
const innerTokens = (part) => {
	if (part.type === "Literal") return characterTokens(part.text);
	return [plainToken(part)];
};
const braceTokens = ({ parts, text }) => {
	if (isUndefined(parts)) return characterTokens(text);
	return [
		markToken(OPEN),
		...pipe(parts, flatMap$1(innerTokens)),
		markToken(CLOSE)
	];
};
const tokensOf = (part) => {
	if (part.type === "BraceExpansion") return braceTokens(part);
	return [plainToken(part)];
};
const changeOf = ({ mark }) => value(mark).pipe(when$1(OPEN, () => STEP), when$1(CLOSE, () => -1), orElse(() => OUTSIDE));
const depthsAfter = (tokens) => {
	const [, depths] = mapAccum(tokens, OUTSIDE, (depth, token) => {
		const after = depth + changeOf(token);
		return [after, after];
	});
	return depths;
};
const splitAtCommas = (content) => {
	const depths = depthsAfter(content);
	const commas = pipe(content, flatMap$1(({ mark }, at) => {
		if (mark === COMMA && depths.at(at) === OUTSIDE) return [at];
		return [];
	}));
	return pipe(zip([-1, ...commas], [...commas, content.length]), map$1(([from, until]) => content.slice(from + STEP, until)));
};
const itemsIn = (content) => {
	const items = splitAtCommas(content);
	if (items.length > STEP) return some(items);
	const marks = pipe(content, map$1(({ mark }) => mark), join(""));
	return pipe(rangeOf(marks, MOST_WORDS), map(map$1((value) => [plainToken(literal(value))])));
};
const groupFrom = (tokens) => (open) => {
	const rest = tokens.slice(open);
	return pipe(findFirstIndex(depthsAfter(rest), (depth) => depth === OUTSIDE), flatMap((length) => pipe(itemsIn(rest.slice(STEP, length)), map((items) => ({
		before: tokens.slice(OUTSIDE, open),
		items,
		after: rest.slice(length + STEP)
	})))));
};
const firstGroup = (tokens) => pipe(tokens, flatMap$1(({ mark }, at) => {
	if (mark === OPEN) return [at];
	return [];
}), map$1(groupFrom(tokens)), firstSomeOf);
const expanded = (tokens) => match(firstGroup(tokens), {
	onNone: () => [tokens],
	onSome: ({ before, items, after }) => {
		const middles = pipe(items, flatMap$1(expanded));
		const ends = expanded(after);
		if (isGreaterThan(MOST_WORDS)(middles.length * ends.length)) return [tokens];
		return pipe(middles, flatMap$1((middle) => pipe(ends, map$1((end) => [
			...before,
			...middle,
			...end
		]))));
	}
});
const partsOf = (tokens) => pipe(tokens, map$1(({ part }) => part));
const bracedWords = (parts) => {
	if (!pipe(parts, some$1(({ type }) => type === "BraceExpansion"))) return [parts];
	return pipe(parts, flatMap$1(tokensOf), expanded, map$1(partsOf));
};
const BLANKS = /[ \t\n]+/gu;
const isVerbatim = (part) => part.type === "Literal" || part.type === "SingleQuoted" || part.type === "AnsiCQuoted";
const isDoubleQuoted = (part) => part.type === "DoubleQuoted" || part.type === "LocaleString";
const isQuoted = (part) => isDoubleQuoted(part) || part.type === "SingleQuoted" || part.type === "AnsiCQuoted";
const isExpansion = (part) => part.type === "SimpleExpansion" || part.type === "ParameterExpansion" || part.type === "CommandExpansion";
const wordValue = ({ parts, value }, read) => {
	if (isUndefined(parts)) return value;
	return pipe(parts, map$1(read), join(""));
};
const partText = (variables) => (part) => {
	if (isVerbatim(part)) return part.value;
	if (isDoubleQuoted(part)) return pipe(part.parts, map$1(partText(variables)), join(""));
	if (isExpansion(part)) {
		const textOf = (word) => wordValue(word, partText(variables));
		return pipe(valueOf({
			variables,
			textOf
		})(part), getOrElse(() => part.text));
	}
	return part.text;
};
const wordText = (variables) => (word) => joined(wordValue(word, partText(variables)));
const countOf = (text, part) => split(part)(text).length;
const isInsideSubstitution = (text) => countOf(text, "$(") > countOf(text, ")");
const separatorAfter = (broken) => {
	if (isInsideSubstitution(lastNonEmpty(split("\0")(broken)))) return " ";
	return "\0";
};
const withBrokenBlanks = (value) => {
	const [first, ...pieces] = split(BLANKS)(value);
	return reduce(pieces, first, (broken, piece) => `${broken}${separatorAfter(broken)}${piece}`);
};
const brokenText = (variables) => (part) => {
	const textOf = wordText(variables);
	return pipe(liftPredicate(part, isExpansion), flatMap(valueOf({
		variables,
		textOf
	})), match({
		onNone: () => partText(variables)(part),
		onSome: withBrokenBlanks
	}));
};
const fieldsOf = (variables) => (parts) => {
	const keepsEmpty = pipe(parts, some$1(isQuoted));
	return pipe(parts, map$1(brokenText(variables)), join(""), split("\0"), filter$1((field) => keepsEmpty || isNonEmpty(field)));
};
const wordFields = (variables) => (word) => {
	if (isUndefined(word.parts)) return [word.value];
	return pipe(bracedWords(word.parts), flatMap$1(fieldsOf(variables)));
};
const documentText = (variables) => ({ body, delimiter }) => {
	if (isNotUndefined(delimiter) && delimiter.quoted || isUndefined(body.parts)) return body.text;
	return pipe(body.parts, map$1(partText(variables)), join(""), joined);
};
const DIRECTORY = "cd ";
const HOME = "~";
const ROOTED = /^[/~]/u;
const POSITIONAL = /^(?:\d+|[@*])$/u;
const SCRIPT_NAME = 0;
const FIRST_PARAMETER = 1;
const ALL = "@";
const ALL_JOINED = "*";
const changed = (variables, isKept, entries) => new Map([...pipe([...variables], filter$1(([key]) => isKept(key))), ...entries]);
const isOutside = (name) => (key) => key !== name && !startsWith(`${name}[`)(key);
const fromDirectory = (variables) => (file) => pipe(fromNullishOr(variables.get(DIRECTORY)), filter(() => !ROOTED.test(file)), match({
	onNone: () => file,
	onSome: (directory) => `${directory}/${file}`
}));
const entered = (variables, operand) => {
	const directory = pipe(operand, map(fromDirectory(variables)), getOrElse(() => HOME));
	return changed(variables, (key) => key !== DIRECTORY, [[DIRECTORY, directory]]);
};
const forgotten = (variables, names) => reduce(names, variables, (known, name) => changed(known, isOutside(name), []));
const joinedAs = (key, values, separator) => {
	if (isReadonlyArrayEmpty(values)) return [];
	return [[key, join(values, separator)]];
};
const withArray = (variables, name, elements) => changed(variables, isOutside(name), [
	...pipe(elements, take(FIRST_PARAMETER), map$1((element) => [name, element])),
	...pipe(elements, map$1((element, at) => [elementKey(name, String(at)), element])),
	...joinedAs(elementKey(name, ALL), elements, "\0")
]);
const elementsOf = (variables, elements) => pipe(elements, flatMap$1(wordFields(variables)));
const heldElements = (variables, { name, append }) => {
	const key = elementKey(name, ALL);
	return pipe(fromNullishOr(variables.get(key)), filter(() => append === true), match({
		onNone: () => [],
		onSome: split("\0")
	}));
};
const withText = (variables, { name, append }, text) => {
	if (append === true) {
		const before = variables.get(name) ?? `\${${name}}`;
		return changed(variables, () => true, [[name, `${before}${text}`]]);
	}
	return changed(variables, () => true, [[name, text]]);
};
const withAssignment = (variables, assignment) => {
	const { name, value, index } = assignment;
	if (value.type !== "Word") {
		const elements = elementsOf(variables, value.elements);
		return withArray(variables, name, [...heldElements(variables, assignment), ...elements]);
	}
	if (isNotUndefined(index)) return changed(variables, (key) => key !== elementKey(name, ALL), [[elementKey(name, index.value), wordText(variables)(value)]]);
	return withText(variables, assignment, wordText(variables)(value));
};
const assigned = (variables, assignments) => reduce(assignments, variables, withAssignment);
const withoutParameters = (variables) => changed(variables, (key) => !POSITIONAL.test(key), []);
const withParameters = (variables, words) => {
	const parameters = drop(words, FIRST_PARAMETER);
	return changed(variables, (key) => !POSITIONAL.test(key), [
		...pipe(words, map$1((word, at) => [String(at + SCRIPT_NAME), word])),
		...joinedAs(ALL, parameters, "\0"),
		...joinedAs(ALL_JOINED, parameters, " ")
	]);
};
const SHELLS = [
	"sh",
	"bash",
	"zsh",
	"dash",
	"ksh",
	"ash"
];
const SCRIPT_TAKERS = ["su", "script"];
const USER_SWITCHER = "runuser";
const FILE_TAKERS = ["source", "."];
const EVALUATOR = "eval";
const TRAPPER = "trap";
const SCRIPT_LETTER = "c";
const STDIN_LETTER = "s";
const STDIN_OPERAND = "-";
const STDIN_FILES = new Set([
	"/dev/stdin",
	"/dev/fd/0",
	"/proc/self/fd/0"
]);
const GIVEN_COMMAND = {
	letter: SCRIPT_LETTER,
	name: "command"
};
const GIVEN_USER = {
	letter: "u",
	name: "user"
};
const FIRST$2 = 0;
const NEXT$3 = 1;
const TRAP_WORDS = 2;
const SHELL_OPTIONS = valued("oO", ["rcfile", "init-file"]);
const USER_SWITCHER_OPTIONS = valued("Ggu", [
	"group",
	"supp-group",
	"user"
]);
const NO_VALUES$1 = valued();
const operandsOf = (args) => drop(args, afterOptions(args, FIRST$2, NO_VALUES$1));
const inPlace = (text) => ({
	text,
	parameters: none()
});
const givenScript = (args) => pipe(findFirstIndex(args, hasLetter(SCRIPT_LETTER)), map((at) => drop(args, afterOptions(args, at + NEXT$3, SHELL_OPTIONS))), flatMap(matchLeft({
	onEmpty: () => none(),
	onNonEmpty: (text, parameters) => some({
		text,
		parameters: some(parameters)
	})
})));
const shellOperands = (args) => drop(args, afterOptions(args, FIRST$2, SHELL_OPTIONS));
const namesStdin = (operands) => pipe(head(operands), exists((file) => STDIN_FILES.has(file)));
const readsStdin = (args) => {
	const operands = pipe(shellOperands(args), dropWhile((arg) => arg === STDIN_OPERAND));
	return isReadonlyArrayEmpty(operands) || namesStdin(operands);
};
const readScript = (name, stdin) => (args) => pipe(stdin, filter(() => pipe(args, some$1(hasLetter(STDIN_LETTER))) || readsStdin(args)), map((text) => ({
	text,
	parameters: some([name, ...shellOperands(args)])
})));
const namedScript = (variables) => (operands) => pipe(head(operands), flatMap((file) => outputOfFile(variables, file)), map((text) => ({
	text,
	parameters: some(operands)
})));
const trappedScript = (args) => pipe(some(operandsOf(args)), filter((operands) => operands.length >= TRAP_WORDS), filter(() => !pipe(head(args), exists((arg) => isOption(arg) && arg !== "--"))), flatMap(head), map(inPlace));
const shellScript = ({ name, args }, { stdin, variables }) => {
	const operands = shellOperands(args);
	return pipe(givenScript(args), orElse$2(() => namedScript(variables)(operands)), orElse$2(() => readScript(name, stdin)(args)));
};
const evaluated = ({ args }) => pipe(operandsOf(args), join(" "), inPlace, some);
const sourced = ({ args }, { variables, stdin }) => {
	const operands = operandsOf(args);
	return pipe(namedScript(variables)(operands), orElse$2(() => pipe(stdin, filter(() => namesStdin(operands)), map((text) => ({
		text,
		parameters: some(operands)
	})))));
};
const taken$1 = ({ args }) => pipe(givenScript(args), orElse$2(() => pipe(optionValue(args, {
	from: FIRST$2,
	until: args.length
}, GIVEN_COMMAND), map(({ value }) => inPlace(value)))));
const runAsUser = (program, simple) => {
	const { args } = program;
	const after = afterOptions(args, FIRST$2, USER_SWITCHER_OPTIONS);
	return pipe(optionValue(args, {
		from: FIRST$2,
		until: after
	}, GIVEN_USER), map(() => pipe(drop(args, after), map$1(quoted), join(" "), inPlace)), orElse$2(() => taken$1(program, simple)));
};
const READERS = new Map([
	...pipe(SHELLS, map$1((name) => [name, shellScript])),
	...pipe(SCRIPT_TAKERS, map$1((name) => [name, taken$1])),
	...pipe(FILE_TAKERS, map$1((name) => [name, sourced])),
	[USER_SWITCHER, runAsUser],
	[EVALUATOR, evaluated],
	[TRAPPER, ({ args }) => trappedScript(args)]
]);
const scriptOf = (program, simple) => pipe(fromNullishOr(READERS.get(program.name)), flatMap((read) => read(program, simple)));
const nestedScripts = (simple) => pipe(programOf(simple.words), flatMap((program) => scriptOf(program, simple)), orElse$2(() => pipe(launchFrom(simple.words), flatMap(({ script }) => script), map(inPlace))), filter(({ text }) => isNonEmpty(text)), map(({ text, parameters }) => ({
	text,
	variables: match(parameters, {
		onNone: () => simple.variables,
		onSome: (words) => withParameters(simple.variables, words)
	})
})), toArray);
const HOLE = "%s";
const AFTER_LAST_HOLE = 1;
const ONE_HOLE = 1;
const ECHO_LETTERS = new Set("Een");
const AFTER_DASH = 1;
const ESCAPE_LETTER = "e";
const ESCAPED_NEWLINE = String.raw`\n`;
const unescaped = replaceAll(ESCAPED_NEWLINE, "\n");
const isEchoOption = (arg) => isOption(arg) && pipe(slice(AFTER_DASH)(arg), fromIterable, every$1((letter) => ECHO_LETTERS.has(letter)));
const isPlain = (arg) => !isOption(arg);
const echoed = (args) => {
	const text = pipe(args, dropWhile(isEchoOption), join(" "));
	if (pipe(args, takeWhile(isEchoOption), some$1(hasLetter(ESCAPE_LETTER)))) return unescaped(text);
	return text;
};
const filled = (pieces, values) => pipe(pieces, flatMap$1((piece, at) => [piece, values.at(at) ?? ""]), join(""));
const formatted = (args) => pipe(args, dropWhile((arg) => arg === "--"), matchLeft({
	onEmpty: () => none(),
	onNonEmpty: (format, values) => {
		const pieces = split(HOLE)(unescaped(format));
		const holes = pieces.length - AFTER_LAST_HOLE;
		if (holes < ONE_HOLE || isReadonlyArrayEmpty(values)) return some(pipe(pieces, join("")));
		return pipe(chunksOf(values, holes), map$1((chunk) => filled(pieces, chunk)), join(""), some);
	}
}));
const passedOn$1 = (args, stdin) => pipe(stdin, filter(() => !pipe(args, some$1(isPlain))));
const nothing = () => some("");
const PRINTERS = new Map([
	["echo", (args) => some(echoed(args))],
	["printf", formatted],
	["cat", passedOn$1],
	["tee", (...[, stdin]) => stdin],
	[":", nothing],
	["cd", nothing],
	["export", nothing],
	["set", nothing],
	["true", nothing]
]);
const printedBy = ({ words, stdin }) => pipe(programOf(words), match({
	onNone: nothing,
	onSome: ({ name, args }) => pipe(fromNullishOr(PRINTERS.get(name)), flatMap((print) => print(args, stdin)))
}));
const printedTogether = (first, second) => pipe(all([first, second]), map((texts) => pipe(texts, filter$1(isNonEmpty), join("\n"))));
const WRITE_REDIRECTS = new Set([
	">",
	">>",
	">|",
	"&>",
	"&>>"
]);
const DUPLICATING_REDIRECT = ">&";
const READING_REDIRECT = "<";
const DESCRIPTOR = /^(?:\d+-?|-)$/u;
const isWriting = (variables) => ({ operator, target }) => WRITE_REDIRECTS.has(operator) || operator === DUPLICATING_REDIRECT && isNotUndefined(target) && !DESCRIPTOR.test(wordText(variables)(target));
const writeTargets = (variables) => (redirects) => pipe(redirects, flatMap$1((redirect) => {
	if (redirect.type === "Redirect" && isWriting(variables)(redirect)) return pipe(fromNullishOr(redirect.target), map(wordText(variables)), toArray);
	return [];
}));
const textOf = (variables) => (redirect) => {
	if (redirect.type === "HereDoc") return some(documentText(variables)(redirect));
	const target = fromNullishOr(redirect.target);
	if (redirect.type === "HereString") return pipe(target, map(wordText(variables)));
	return pipe(target, filter(() => redirect.operator === READING_REDIRECT), flatMap(({ text }) => outputOfFile(variables, text)));
};
const givenText = (variables) => (redirects) => pipe(redirects, map$1(textOf(variables)), getSomes, last);
const NEXT$2 = 1;
const ISOLATED_NODES = new Set([
	"Subshell",
	"Function",
	"Coproc",
	"CommandExpansion",
	"ArithmeticCommandExpansion",
	"ProcessSubstitution"
]);
const PRINTING_NODES = new Set([
	"Script",
	"CompoundList",
	"Statement",
	"AndOr",
	"BraceGroup",
	"Subshell",
	"If",
	"Elif",
	"Case",
	"CaseItem",
	"While",
	"ArithmeticFor"
]);
const LAST_LINE_BREAKS = /\n+$/u;
const FORGETTERS = new Set(["read", "unset"]);
const ENTERERS = new Set(["cd", "pushd"]);
const FIRST$1 = 0;
const NO_VALUES = valued();
const PRINTS_NOTHING = some("");
const NO_OUTPUTS = new Map();
const childrenOf = (node) => {
	const found = [];
	forEachChild(node, (child) => {
		found.push(child);
	});
	return found;
};
const isWord = (node) => node.type === "Word";
const isAssignment = (node) => node.type === "Assignment";
const APPEND = "+=";
const ASSIGN = "=";
const operatorOf = (assignment) => {
	if (assignment.append === true) return APPEND;
	return ASSIGN;
};
const assignmentText = (variables) => (assignment) => {
	if (assignment.value.type === "Word" && isUndefined(assignment.index)) return `${assignment.name}${operatorOf(assignment)}${wordText(variables)(assignment.value)}`;
	return assignment.text;
};
const argumentFields = (variables) => (argument) => {
	if (isWord(argument)) return wordFields(variables)(argument);
	return [assignmentText(variables)(argument)];
};
const nothingWalked = (variables) => ({
	variables,
	simples: [],
	outputs: NO_OUTPUTS,
	printed: PRINTS_NOTHING
});
const walkedInTurn = (context, items, walk) => reduce(fromIterable(items), nothingWalked(context.variables), (before, item) => {
	const after = walk({
		...context,
		variables: before.variables
	}, item);
	return {
		variables: after.variables,
		simples: [...before.simples, ...after.simples],
		outputs: new Map([...before.outputs, ...after.outputs]),
		printed: printedTogether(before.printed, after.printed)
	};
});
const withOutputs = (variables, outputs) => {
	if (outputs.size === NO_OUTPUTS.size) return variables;
	const others = pipe([...variables], filter$1(([key]) => !outputs.has(key)));
	const printed = pipe([...outputs], flatMap$1(([key, output]) => pipe(output, map((text) => [key, replace(LAST_LINE_BREAKS, "")(text)]), toArray)));
	return new Map([...others, ...printed]);
};
const wordsOf = (variables, command) => [
	...pipe(command.prefix, filter$1(isAssignment), map$1(assignmentText(variables))),
	...pipe(fromNullishOr(command.name), toArray, flatMap$1(wordFields(variables))),
	...pipe(command.args, flatMap$1(argumentFields(variables)))
];
const keptAfter = (variables, words, command) => pipe(programOf(words), flatMap(({ name, args }) => {
	if (FORGETTERS.has(name)) return some(forgotten(variables, args));
	if (ENTERERS.has(name)) {
		const at = afterOptions(args, FIRST$1, NO_VALUES);
		return some(entered(variables, get(args, at)));
	}
	return none();
}), getOrElse(() => assigned(variables, pipe(command.args, filter$1(isAssignment)))));
const walkedCommand = (walk, context, command) => {
	const below = walkedInTurn(context, childrenOf(command), walk);
	const variables = withOutputs(context.variables, below.outputs);
	const words = wordsOf(variables, command);
	const kept = keptAfter(variables, words, command);
	const inside = assigned(kept, pipe(command.prefix, filter$1(isAssignment)));
	const own = {
		...context,
		words,
		redirectTargets: writeTargets(variables)(command.redirects),
		variables: inside,
		stdin: pipe(givenText(variables)(command.redirects), orElse$2(() => context.stdin))
	};
	return {
		variables: value(command.name).pipe(when$1(isUndefined, () => inside), orElse(() => kept)),
		simples: [own, ...below.simples],
		outputs: NO_OUTPUTS,
		printed: printedBy(own)
	};
};
const walkedRedirected = (walk, context, node) => {
	const redirects = walkedInTurn(context, node.redirects, walk);
	const variables = withOutputs(context.variables, redirects.outputs);
	const stdin = pipe(givenText(variables)(node.redirects), orElse$2(() => context.stdin));
	const below = walk({
		...context,
		stdin
	}, node.command);
	const redirectTargets = writeTargets(variables)(node.redirects);
	const own = pipe(liftPredicate(redirectTargets, isReadonlyArrayNonEmpty), map((targets) => ({
		...context,
		words: [],
		redirectTargets: targets
	})), toArray);
	return {
		...below,
		simples: [
			...own,
			...redirects.simples,
			...below.simples
		]
	};
};
const passedOn = (simple) => [...simple.words, ...simple.redirectTargets];
const passedBy = (stage, simples) => {
	if (stage.type === "Command") return pipe(simples, take(NEXT$2), flatMap$1(passedOn));
	return pipe(simples, flatMap$1(passedOn));
};
const stagedIn = (walk, context) => (arriving, stage) => {
	const staged = walk({
		...context,
		...arriving
	}, stage);
	return [{
		input: [...arriving.input, ...passedBy(stage, staged.simples)],
		stdin: staged.printed
	}, staged];
};
const walkedPipeline = (walk, context, { commands }) => {
	if (commands.length === NEXT$2) return walkedInTurn(context, commands, walk);
	const { input, stdin } = context;
	const [last, staged] = pipe(commands, mapAccum({
		input,
		stdin
	}, stagedIn(walk, context)));
	return {
		variables: context.variables,
		simples: pipe(staged, flatMap$1(({ simples }) => simples)),
		outputs: NO_OUTPUTS,
		printed: last.stdin
	};
};
const walkedFor = (walk, context, { name, wordlist, body }) => {
	const listed = walkedInTurn(context, wordlist ?? [], walk);
	const variables = withOutputs(context.variables, listed.outputs);
	const values = pipe(wordlist ?? [], flatMap$1(wordFields(variables)));
	const repeats = Math.floor(context.repeats / Math.max(values.length, NEXT$2));
	if (repeats < NEXT$2 || isReadonlyArrayEmpty(values)) {
		const once = walk({
			...context,
			variables: forgotten(context.variables, [name.value])
		}, body);
		return {
			...once,
			simples: [...listed.simples, ...once.simples],
			printed: none()
		};
	}
	const repeated = walkedInTurn({
		...context,
		repeats
	}, values, (each, value) => walk({
		...each,
		variables: new Map([...each.variables, [name.value, value]])
	}, body));
	return {
		...repeated,
		simples: [...listed.simples, ...repeated.simples]
	};
};
const isIsolated = (node) => ISOLATED_NODES.has(node.type) || node.type === "Statement" && node.background === true;
const contextIn = (context, node) => {
	if (node.type === "Function") return {
		...context,
		variables: withoutParameters(context.variables),
		stdin: none(),
		input: []
	};
	return context;
};
const outputsOf = (node, below) => {
	if (node.type === "CommandExpansion" || node.type === "ProcessSubstitution") return new Map([[node.text, below.printed]]);
	return below.outputs;
};
const printedIn = (node, { printed }) => {
	if (PRINTING_NODES.has(node.type)) return printed;
	return PRINTS_NOTHING;
};
const walkedOther = (walk, context, node) => {
	const below = walkedInTurn(contextIn(context, node), childrenOf(node), walk);
	const seen = {
		...below,
		outputs: outputsOf(node, below),
		printed: printedIn(node, below)
	};
	if (isIsolated(node)) return {
		...seen,
		variables: context.variables
	};
	return seen;
};
const walked = (context, node) => value(node).pipe(discriminators("type")({
	Pipeline: (pipeline) => walkedPipeline(walked, context, pipeline),
	Command: (command) => walkedCommand(walked, context, command),
	Redirected: (redirected) => walkedRedirected(walked, context, redirected),
	For: (loop) => walkedFor(walked, context, loop)
}), orElse((other) => walkedOther(walked, context, other)));
const simpleCommandsOf = (script, context) => walked(context, script).simples;
const FIRST = 0;
const NEXT$1 = 1;
const END_OF_OPTIONS = "--";
const IN_PLACE_LETTER = "i";
const IN_PLACE_NAME = "--in-place";
const OUTPUT_FILE = "of=";
const TARGET_DIRECTORY = {
	letter: "t",
	name: "target-directory"
};
const operandsAmong = (args, taking) => {
	const start = afterOptions(args, FIRST, taking);
	const rest = drop(args, start);
	if (args.at(start - NEXT$1) === END_OF_OPTIONS) return rest;
	return matchLeft(rest, {
		onEmpty: () => [],
		onNonEmpty: (operand, others) => [operand, ...operandsAmong(others, taking)]
	});
};
const valueGiven = (args, wanted) => pipe(optionValue(args, {
	from: FIRST,
	until: args.length
}, wanted), map(({ value }) => value));
const every = (taking) => (args) => operandsAmong(args, taking);
const inside = (sources, directory) => [directory, ...pipe(sources, map$1((source) => `${directory}/${baseName(source)}`))];
const placed = (taking) => (args, isFed) => {
	const operands = operandsAmong(args, taking);
	if (isFed) return operands;
	return pipe(valueGiven(args, TARGET_DIRECTORY), match({
		onSome: (directory) => inside(operands, directory),
		onNone: () => matchRight(operands, {
			onEmpty: () => [],
			onNonEmpty: (sources, target) => inside(sources, target)
		})
	}));
};
const linked = (taking) => (args, isFed) => {
	const operands = operandsAmong(args, taking);
	if (operands.length === NEXT$1) return pipe(operands, map$1(baseName));
	return placed(taking)(args, isFed);
};
const moved = (taking) => (args, isFed) => [...operandsAmong(args, taking), ...placed(taking)(args, isFed)];
const givenBy = (wanted) => (args) => toArray(valueGiven(args, wanted));
const editsInPlace = ({ letters }) => (word) => {
	if (isLong(word)) return startsWith(IN_PLACE_NAME)(word);
	return isOption(word) && pipe(slice(1)(word), fromIterable, takeWhile((letter) => !letters.has(letter)), contains(IN_PLACE_LETTER));
};
const edited = (taking, scripts) => (args) => {
	if (!pipe(args, some$1(editsInPlace(taking)))) return [];
	const operands = pipe(operandsAmong(args, taking), filter$1(isNonEmpty));
	if (pipe(scripts, some$1((wanted) => isSome(valueGiven(args, wanted))))) return operands;
	return drop(operands, NEXT$1);
};
const copiedBlocks = (args) => pipe(args, filter$1(startsWith(OUTPUT_FILE)), map$1(slice(3)));
const WRITERS = new Map([
	["rm", every(valued())],
	["rmdir", every(valued())],
	["unlink", every(valued())],
	["shred", every(valued("ns", ["iterations", "size"]))],
	["truncate", every(valued("rs", ["reference", "size"]))],
	["tee", every(valued())],
	["sponge", every(valued())],
	["chmod", every(valued("", ["reference"]))],
	["chown", every(valued("", ["from", "reference"]))],
	["chgrp", every(valued("", ["from", "reference"]))],
	["mv", moved(valued("St", ["suffix", "target-directory"]))],
	["cp", placed(valued("St", ["suffix", "target-directory"]))],
	["ln", linked(valued("St", ["suffix", "target-directory"]))],
	["install", placed(valued("Sgmot", [
		"group",
		"mode",
		"owner",
		"suffix",
		"target-directory"
	]))],
	["rsync", placed(valued("Bef", [
		"exclude",
		"filter",
		"include",
		"rsh"
	]))],
	["dd", copiedBlocks],
	["sed", edited(valued("efl", [
		"expression",
		"file",
		"line-length"
	]), [{
		letter: "e",
		name: "expression"
	}, {
		letter: "f",
		name: "file"
	}])],
	["perl", edited(valued("Ee"), [{
		letter: "e",
		name: ""
	}, {
		letter: "E",
		name: ""
	}])],
	["curl", givenBy({
		letter: "o",
		name: "output"
	})],
	["wget", givenBy({
		letter: "O",
		name: "output-document"
	})],
	["sort", givenBy({
		letter: "o",
		name: "output"
	})]
]);
const writtenBy = ({ words, redirectTargets, variables }) => {
	const isFed = exists(launchFrom(words), ({ fed }) => fed);
	const byProgram = pipe(programOf(words), flatMap(({ name, args }) => pipe(fromNullishOr(WRITERS.get(name)), map((write) => write(args, isFed)))), getOrElse(() => []));
	return pipe([...redirectTargets, ...byProgram], map$1(fromDirectory(variables)), dedupe);
};
const MAX_NESTING = 4;
const MOST_REPEATS = 256;
const NEXT = 1;
const TOP_LEVEL = 0;
const fedWords = ({ input, ...simple }) => {
	if (exists(launchFrom(simple.words), ({ fed }) => fed)) return {
		...simple,
		words: [...simple.words, ...input]
	};
	return simple;
};
const commandsAt = (command, depth, context) => {
	const own = pipe(simpleCommandsOf(parse(command), context), map$1(fedWords));
	const direct = [...own, ...pipe(own, flatMap$1(foundCommands))];
	if (depth >= MAX_NESTING) return direct;
	const nested = pipe(direct, flatMap$1((simple) => pipe(nestedScripts(simple), flatMap$1(({ text, variables }) => commandsAt(text, depth + NEXT, {
		variables,
		repeats: simple.repeats,
		stdin: none(),
		input: []
	})))));
	return [...direct, ...nested];
};
const NO_PROGRAM = {
	name: "",
	args: []
};
const launchOf = (simple) => {
	const { words, redirectTargets } = simple;
	const { name, args } = getOrElse(programOf(words), () => NO_PROGRAM);
	return {
		program: name,
		args,
		words,
		redirects: redirectTargets,
		written: writtenBy(simple)
	};
};
const AT_START = {
	variables: new Map(),
	stdin: none(),
	input: [],
	repeats: MOST_REPEATS
};
const launchesIn = (text) => pipe(commandsAt(text, TOP_LEVEL, AT_START), map$1(launchOf));
const OPTIONS_WITH_VALUE = new Set([
	"-C",
	"-c",
	"--git-dir",
	"--work-tree",
	"--namespace",
	"--super-prefix",
	"--config-env"
]);
const ONE_BACK = 1;
const isSubcommand = (arg, index, args) => !pipe(arg, startsWith("-")) && !pipe(args, get(index - ONE_BACK), exists((before) => OPTIONS_WITH_VALUE.has(before)));
const pushes = (command) => pipe(launchesIn(command), some$1(({ program, args }) => program === "git" && pipe(args, findFirst((arg, index) => isSubcommand(arg, index, args)), contains$1("push"))));
const TRUSTED_FOR = fromInputUnsafe("10 minutes");
const HOLON_TOOLS = { matcher: "mcp__.*(?:take_request|report_request|codemode_execute)$" };
const taken = ({ id, attempt }) => `request ${id} (attempt ${attempt})`;
const lostReason = (request) => `holon: you no longer hold ${taken(request)}, and another member may be working on it. Do not push. Tell the person what you left unpushed.`;
const unsureReason = (request) => `holon: another member may have taken over ${taken(request)} since you last reported it. Call report_request for it with state "working" and what you are about to push, then push again. If the report is refused, stop. If you cannot reach the tool, tell the person.`;
const isTrustedAt = (now) => ({ confirmedAt }) => now - confirmedAt <= toMillis(TRUSTED_FOR);
const objection = (held, now) => {
	const mine = pipe(held, filter$1(({ isLost }) => !isLost));
	if (isReadonlyArrayEmpty(mine)) return pipe(head(held), map(lostReason));
	const isStale = not(isTrustedAt(now));
	return pipe(mine, findFirst(isStale), map(unsureReason));
};
const judged = fn(function* judged(sessionId, command) {
	if (!pushes(command)) return {};
	const held = yield* requestsOf(sessionId);
	const now = yield* currentTimeMillis;
	return match(objection(held, now), {
		onNone: () => ({}),
		onSome: deny
	});
});
const callOf = (input) => {
	if (input.hook_event_name === "PostToolUseFailure") return {
		input: input.tool_input,
		response: input.error,
		failed: true
	};
	const { tool_input: given, tool_response: response } = input;
	return {
		input: given,
		response,
		failed: isFailure(response)
	};
};
const answered = fn(function* answered(input) {
	const { session_id: session } = input;
	if (input.hook_event_name === "PreToolUse") return yield* judged(session, input.tool_input.command);
	if (input.hook_event_name === "UserPromptSubmit") {
		yield* forgetLost(session);
		return {};
	}
	yield* learn(session, callOf(input));
	return {};
});
const pushGuard = defineHook({
	entry: import.meta.url,
	command: ["hooks/generated/push-guard.js"],
	on: {
		UserPromptSubmit: {},
		PreToolUse: { tools: ["Bash"] },
		PostToolUse: HOLON_TOOLS,
		PostToolUseFailure: HOLON_TOOLS
	},
	run: (input) => answered(input).pipe(tapError((failure) => logError(`holon: ${String(failure)}`)), orElseSucceed(() => ({})))
});
if (import.meta.main) runHookWithServices(pushGuard, {
	serviceName: "holon",
	services: heldRequests
});
export { pushGuard };
