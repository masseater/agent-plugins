import { D as tap, S as run$1, h as make, i as decodeText$1, r as FileSystem, y as mkString } from "./NodeFileSystem.js";
import { $i as findFirst, Aa as takeWhile, Ao as String$2, As as isUndefined, Ba as isResult, Bs as equals, Bt as sync, Co as match$1, Cs as isNumber$1, Da as tailNonEmpty, Do as toArray, Ds as isReadonlyObject, Ea as sortBy, Eo as some, Et as retry, Ga as succeed, Gi as dedupe, Hi as append, Ia as fail, Io as mapInput, Ji as drop, K as gen, Ka as try_, Ki as dedupeWith, L as fn, Lo as max, Lt as succeed$1, M as filterOrFail, Ma as zip, Ms as not, N as findFirst$1, Nt as scoped, Oa as take, Oo as zipWith, Os as isString, P as flatMap$1, Q as logDebug, Qi as filter$1, R as fnUntraced, Ra as getSuccess, Rs as pipeArguments, Rt as succeedNone, Sa as reduce, So as map, To as orElse$2, Ui as chunksOf, Ut as tapError, Va as isSuccess, W as fromOption, Wi as contains, Wt as timeout, Yi as dropRight, Zi as ensure, _a as map$1, _o as getOrUndefined, _t as orElseSucceed, aa as getSomes, ac as pipe, b as catchTag, bo as liftPredicate, bs as isNotUndefined, c as andThen, co as contains$1, cs as formatJson, d as asSome, do as firstSomeOf, ec as dual, en as void_, et as logWarning, fa as isReadonlyArrayEmpty, fo as flatMap$2, go as getOrElse, gt as orDie, ha as last, ho as fromUndefinedOr, hs as isBoolean, ht as option, ia as fromIterable, ja as unfold, ji as fromInputUnsafe, jo as flip, k as fail$2, ka as takeRight, ko as Number$1, ks as isTagged$1, la as isArray, ln as exponential, lo as exists, ma as join, ms as hasProperty, na as flatMap, nc as identity, nt as map$2, oa as groupBy, oo as all, pa as isReadonlyArrayNonEmpty, pn as jittered, po as flatMapNullishOr, q as ignore, qi as difference, ra as flatten, s as all$1, sa as head, so as as$1, tc as flow, tn as when, u as as, uo as filter, ur as fail$1, v as catchIf, vo as isNone, wa as some$1, wo as none, ws as isObject, xt as provideService, yo as isSome, yt as provide, z as forEach } from "./PlatformError.js";
import { $ as decodeUnknownOption, A as Boolean, B as NullOr, Bt as map$3, Ct as startsWith, Dt as trim, E as withDefault, Et as toUpperCase, F as Finite, Ft as get, G as TaggedError, H as String$3, Ht as size, I as Int, It as has$1, K as TaggedStruct, L as Literal, Lt as isEmptyReadonlyRecord, Nt as filter$2, Ot as trimEnd, Pt as fromEntries, Q as decodeUnknownEffect, R as Literals, Rt as keys, St as split, Ut as toEntries, V as Record, Vt as remove, W as Struct, Wt as values, X as Unknown, Y as Union, Z as decodeEffect, _t as padStart, bt as replaceAll, dt as endsWith, et as encodeEffect, ft as includes, gt as lastIndexOf, ht as isNonEmpty, i as SqlClient, k as ArraySchema, kt as trimStart, lt as get$1, mt as isEmpty, nt as fromJsonString, ot as optionalKey, pt as indexOf$1, rt as is, t as KeyValueStore, vt as repeat, xt as slice, y as String$4, yt as replace, z as NonEmptyString } from "./KeyValueStore.js";
import { F as now, I as subtract, M as formatIso, N as make$3, P as makeUnsafe, R as increment, T as LogToStderr, _ as variadic$1, f as make$1, g as isParam, h as argumentKind, m as String$5, r as make$2, s as ChildProcessSpawner, x as Stdio } from "./ChildProcess.js";
import { c as markdownTable, d as textOf$1, f as toJson, l as sha256Of, n as localStore, o as attributeOf, s as isElement, u as stringsIn } from "./local-state-dda0a95d.js";
import { i as Path } from "./NodePath.js";
import { enableCompileCache, setSourceMapsSupport } from "node:module";
import { constants } from "node:os";
import { env } from "node:process";
import { stripVTControlCharacters } from "node:util";
enableCompileCache();
const { launch } = await import("./run-main-c723e8d2.js");
setSourceMapsSupport(true, { nodeModules: true });
const start = launch;
const match = dual(2, (value, options) => value ? options.onTrue() : options.onFalse());
const TypeId = "~effect/Match/Matcher";
const TypeMatcherProto = {
	[TypeId]: {
		_input: identity,
		_filters: identity,
		_remaining: identity,
		_result: identity,
		_return: identity,
		_args: identity
	},
	_tag: "TypeMatcher",
	add(_case) {
		return makeTypeMatcher(this.select, [...this.cases, _case], this.forwardArgs);
	},
	pipe() {
		return pipeArguments(this, arguments);
	}
};
function makeTypeMatcher(select, cases, forwardArgs) {
	const matcher = Object.create(TypeMatcherProto);
	matcher.select = select;
	matcher.cases = cases;
	matcher.forwardArgs = forwardArgs;
	return matcher;
}
const ValueMatcherProto = {
	[TypeId]: {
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
const type$1 = () => makeTypeMatcher(identity, [], false);
const value$1 = (i) => makeValueMatcher(i, fail(i));
const typeTags$1 = () => (fields) => {
	const match = tagsExhaustive$1(fields)(type$1());
	return (input) => match(input);
};
const discriminator = (field) => (...pattern) => {
	const f = pattern[pattern.length - 1];
	const values = pattern.slice(0, -1);
	const pred = values.length === 1 ? (_) => _ != null && _[field] === values[0] : (_) => _ != null && values.includes(_[field]);
	return (self) => self.add(makeWhen(pred, f));
};
const discriminators = (field) => (fields) => {
	const predicate = makeWhen((arg) => arg != null && Object.hasOwn(fields, arg[field]) && fields[arg[field]] !== void 0, (data, ...args) => fields[data[field]](data, ...args));
	return (self) => self.add(predicate);
};
const discriminatorsExhaustive$1 = (field) => (fields) => {
	const addCases = discriminators(field)(fields);
	return (matcher) => exhaustive(addCases(matcher));
};
const tag$1 = discriminator("_tag");
const tagsExhaustive$1 = discriminatorsExhaustive$1("_tag");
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
const getExhaustiveAbsurdErrorMessage = "effect/match/Match/exhaustive: absurd";
const exhaustive = (self) => {
	const toResult = result(self);
	if (isResult(toResult)) {
		if (isSuccess(toResult)) return toResult.success;
		throw new Error(getExhaustiveAbsurdErrorMessage);
	}
	return (...args) => {
		const result = toResult(...args);
		if (isSuccess(result)) return result.success;
		throw new Error(getExhaustiveAbsurdErrorMessage);
	};
};
const type = type$1;
const value = value$1;
const typeTags = typeTags$1;
const discriminatorsExhaustive = discriminatorsExhaustive$1;
const tag = tag$1;
const tagsExhaustive = tagsExhaustive$1;
const orElse = orElse$1;
const String$1 = (name) => String$5(argumentKind, name);
const variadic = dual((args) => isParam(args[0]), (self, options) => variadic$1(self, options));
const baseFields = (() => ({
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
}))();
const McpServerProvenance = (() => Struct({
	name: String$3,
	source: String$3
}))();
const PERMISSION_DECISION = {
	allow: "allow",
	deny: "deny",
	ask: "ask",
	defer: "defer",
	continue: "continue"
};
const PermissionBehavior = (() => Literals([
	PERMISSION_DECISION.allow,
	PERMISSION_DECISION.deny,
	PERMISSION_DECISION.ask
]))();
const PermissionUpdateDestination = (() => Literals([
	"userSettings",
	"projectSettings",
	"localSettings",
	"session",
	"cliArg"
]))();
const PermissionMode = (() => Literals([
	"default",
	"acceptEdits",
	"bypassPermissions",
	"plan",
	"dontAsk",
	"auto"
]))();
const PermissionRuleValue = (() => Struct({
	toolName: String$3,
	ruleContent: optionalKey(String$3)
}))();
const rulesFields = (() => ({
	rules: ArraySchema(PermissionRuleValue),
	behavior: PermissionBehavior,
	destination: PermissionUpdateDestination
}))();
const directoriesFields = (() => ({
	directories: ArraySchema(String$3),
	destination: PermissionUpdateDestination
}))();
const PermissionUpdate = (() => Union([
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
]))();
const BackgroundTaskSummary = (() => Struct({
	id: String$3,
	type: String$3,
	status: String$3,
	description: String$3,
	command: optionalKey(String$3),
	agent_type: optionalKey(String$3),
	server: optionalKey(String$3),
	tool: optionalKey(String$3),
	name: optionalKey(String$3)
}))();
const SessionCronSummary = (() => Struct({
	id: String$3,
	schedule: String$3,
	recurring: Boolean,
	prompt: String$3
}))();
const ElicitationAction = (() => Literals([
	"accept",
	"decline",
	"cancel"
]))();
const ElicitationMode = (() => Literals(["form", "url"]))();
const JsonObject$1 = (() => Record(String$3, Unknown))();
const CompactTrigger = (() => Literals(["manual", "auto"]))();
const OptionalString$3 = (() => optionalKey(String$3))();
const OptionalFinite$1 = (() => optionalKey(Finite))();
const event = (name, fields) => Struct({
	...baseFields,
	hook_event_name: Literal(name),
	...fields
}).annotate({ identifier: `${name}Input` });
const OptionalMcpServer = (() => optionalKey(McpServerProvenance))();
const PromptSource = (() => Literals([
	"user",
	"sdk",
	"system",
	"loop_wakeup",
	"schedule_wakeup",
	"poll_event"
]).pipe(optionalKey))();
const PromptAttachment = (() => Struct({
	type: Literals(["image", "document"]),
	media_type: OptionalString$3,
	file_path: OptionalString$3
}))();
const PromptAttachments = (() => PromptAttachment.pipe(ArraySchema, optionalKey))();
const BatchedToolCall = (() => Struct({
	tool_name: String$3,
	tool_input: Unknown,
	tool_use_id: String$3,
	tool_response: optionalKey(Unknown)
}))();
const SkillCommand = (() => Struct({ command: String$3 }))();
const toolCall = (() => ({
	tool_name: String$3,
	tool_input: Unknown,
	tool_use_id: String$3,
	mcp_server: OptionalMcpServer
}))();
const modelSwitch = (() => ({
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
}))();
const stopping = (() => ({
	stop_hook_active: Boolean,
	last_assistant_message: OptionalString$3,
	background_tasks: BackgroundTaskSummary.pipe(ArraySchema, optionalKey),
	session_crons: SessionCronSummary.pipe(ArraySchema, optionalKey)
}))();
const subagent = (() => ({
	agent_id: String$3,
	agent_type: String$3
}))();
const task = (() => ({
	task_id: String$3,
	task_subject: String$3,
	task_description: OptionalString$3,
	teammate_name: OptionalString$3,
	team_name: OptionalString$3
}))();
const subagentStart = (() => Struct({
	...baseFields,
	hook_event_name: Literal("SubagentStart"),
	...subagent
}))();
const subagentStop = (() => Struct({
	...baseFields,
	hook_event_name: Literal("SubagentStop"),
	...stopping,
	...subagent,
	agent_transcript_path: String$3
}))();
const HookInputs = (() => ({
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
}))();
const EVERYTHING = (() => new Set(["", "*"]))();
const NAME_LIST = /^[\w ,|-]+$/u;
const NAME_SEPARATOR = /[,|]/u;
const everything = () => true;
const matcherNames = (matcher) => pipe(liftPredicate(matcher, (text) => NAME_LIST.test(text)), map(split(NAME_SEPARATOR)), map(map$1(trim)));
const FLAGS = ["u", ""];
const regexOf = (matcher) => pipe(FLAGS, map$1((flags) => getSuccess(try_(() => new RegExp(matcher, flags)))), firstSomeOf);
const byPattern = (matcher) => match$1(regexOf(matcher), {
	onNone: () => everything,
	onSome: (regex) => (value) => regex.test(value)
});
const matchesOf = (matcher) => {
	if (EVERYTHING.has(matcher)) return everything;
	return match$1(matcherNames(matcher), {
		onNone: () => byPattern(matcher),
		onSome: (names) => (value) => contains(names, value)
	});
};
const FLAT_EVENT = {
	SessionStart: "SessionStart",
	PreInvocation: "PreInvocation",
	PostInvocation: "PostInvocation",
	Stop: "Stop"
};
const TOOL_EVENT = {
	PreToolUse: "PreToolUse",
	PostToolUse: "PostToolUse"
};
const TOOL_EVENTS = (() => [TOOL_EVENT.PreToolUse, TOOL_EVENT.PostToolUse])();
const MCP_PREFIX$1 = "mcp__";
const MCP_SEPARATOR = "__";
const EAGER_MCP_PREFIX = "mcp_";
const LAZY_MCP = "call_mcp_tool";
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
const FIRST_LINE = 1;
const INCLUSIVE = 1;
const EAGER_MCP_SEPARATOR = "_";
const stringArg = (args, key) => pipe(get(args, key), filter((value) => typeof value === "string"), getOrElse(() => ""));
const numberArg = (args, key) => pipe(get(args, key), filter(isNumber$1));
const claudeMcpName = (server, name) => `${MCP_PREFIX$1}${server}${MCP_SEPARATOR}${name}`;
const eagerMcpNames = (tool) => {
	if (!startsWith(EAGER_MCP_PREFIX)(tool) || startsWith(MCP_PREFIX$1)(tool)) return [];
	const words = pipe(tool, slice(4), split(EAGER_MCP_SEPARATOR));
	return pipe(words, map$1((_word, at) => {
		const server = pipe(words, take(at), join(EAGER_MCP_SEPARATOR));
		const name = pipe(words, drop(at), join(EAGER_MCP_SEPARATOR));
		return liftPredicate(claudeMcpName(server, name), () => isNonEmpty(server) && isNonEmpty(name));
	}), getSomes);
};
const eagerMcpName = (tool, accepts) => {
	const names = eagerMcpNames(tool);
	return pipe(findFirst(names, accepts), orElse$2(() => head(names)));
};
const claudeToolOf = (tool, args, accepts) => {
	if (tool === LAZY_MCP) return claudeMcpName(stringArg(args, "ServerName"), stringArg(args, "ToolName"));
	return pipe(get(CLAUDE_NAMES, tool), orElse$2(() => eagerMcpName(tool, accepts)), getOrElse(() => tool));
};
const defined = (entries) => pipe(entries, filter$2(isNotUndefined));
const objectArg = (args, key) => pipe(get(args, key), filter((value) => typeof value === "object" && value !== null && !isArray(value)), getOrElse(() => ({})));
const linesOf = (args) => {
	const start = numberArg(args, "StartLine");
	const first = getOrElse(start, () => FIRST_LINE);
	const limit = pipe(numberArg(args, "EndLine"), filter((last) => last >= first), map((last) => last - first + INCLUSIVE));
	return {
		offset: getOrUndefined(start),
		limit: getOrUndefined(limit)
	};
};
const claudeToolInputOf = (tool, args) => {
	switch (tool) {
		case "run_command": return { command: stringArg(args, "CommandLine") };
		case "read_file": return defined({
			file_path: stringArg(args, "Path"),
			...linesOf(args)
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
const PORTABLE_EVENTS = (() => [
	FLAT_EVENT.SessionStart,
	"UserPromptSubmit",
	...TOOL_EVENTS,
	FLAT_EVENT.Stop
])();
const NODE_MODULES_DIRECTORY = "node_modules";
const addContext = (event, text) => ({ hookSpecificOutput: {
	hookEventName: event,
	additionalContext: text
} });
const defineHook = (hook) => hook;
const JsonObject = (() => Record(String$3, Unknown))();
const PermissionDecision = (() => Literals([
	PERMISSION_DECISION.allow,
	PERMISSION_DECISION.deny,
	PERMISSION_DECISION.ask,
	PERMISSION_DECISION.defer
]))();
const specific = (name, fields) => Struct({
	hookEventName: Literal(name),
	...fields
});
const OptionalString$2 = (() => optionalKey(String$3))();
const OptionalBoolean$1 = (() => optionalKey(Boolean))();
const OptionalUnknown$1 = (() => optionalKey(Unknown))();
const OptionalObject = (() => JsonObject.pipe(optionalKey))();
const AllowRequest = (() => Struct({
	behavior: Literal("allow"),
	updatedInput: OptionalObject,
	updatedPermissions: PermissionUpdate.pipe(ArraySchema, optionalKey)
}))();
const DenyRequest = (() => Struct({
	behavior: Literal("deny"),
	message: OptionalString$2,
	interrupt: OptionalBoolean$1
}))();
const context = { additionalContext: OptionalString$2 };
const watch = (() => ({ watchPaths: String$3.pipe(ArraySchema, optionalKey) }))();
const elicitation = (() => ({
	action: ElicitationAction.pipe(optionalKey),
	content: OptionalObject
}))();
const OptionalDecision = (() => PermissionDecision.pipe(optionalKey))();
const HookSpecificOutputs = (() => ({
	PreToolUse: specific("PreToolUse", {
		permissionDecision: OptionalDecision,
		permissionDecisionReason: OptionalString$2,
		updatedInput: OptionalObject,
		...context
	}),
	PostToolUse: specific("PostToolUse", {
		...context,
		classifierContext: OptionalString$2,
		updatedToolOutput: OptionalUnknown$1,
		updatedMCPToolOutput: OptionalUnknown$1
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
}))();
const commonFields = (() => ({
	continue: OptionalBoolean$1,
	suppressOutput: OptionalBoolean$1,
	stopReason: OptionalString$2,
	decision: Literals(["approve", "block"]).pipe(optionalKey),
	systemMessage: OptionalString$2,
	terminalSequence: OptionalString$2,
	reason: OptionalString$2
}))();
const HookOutputSchema = (() => Struct({
	...commonFields,
	hookSpecificOutput: Union(values(HookSpecificOutputs)).pipe(optionalKey)
}))();
const OptionalString$1 = (() => optionalKey(String$3))();
const OptionalBoolean = (() => optionalKey(Boolean))();
const AntigravityToolCall = (() => Struct({
	id: String$3,
	name: String$3,
	args: Record(String$3, Unknown).pipe(optionalKey)
}))();
const AntigravityInputSchema = (() => Struct({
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
}))();
const EventCall$1 = (() => Struct({ hookEventName: String$3 }))();
const isAntigravityInput = (() => is(EventCall$1))();
const OptionalString = (() => optionalKey(String$3))();
const SystemStep = (() => Struct({ systemMessage: Struct({ systemMessage: String$3 }) }))();
const ErrorStep = (() => Struct({ errorMessage: Struct({ userMessage: String$3 }) }))();
const InjectSteps = (() => Union([SystemStep, ErrorStep]).pipe(ArraySchema, optionalKey))();
const AntigravityOutputSchema = (() => Struct({
	injectSteps: InjectSteps,
	terminationBehavior: Literals(["terminate", ""]).pipe(optionalKey),
	decision: Literals([
		PERMISSION_DECISION.allow,
		PERMISSION_DECISION.deny,
		PERMISSION_DECISION.ask,
		PERMISSION_DECISION.continue
	]).pipe(optionalKey),
	reason: OptionalString
}))();
const OptionalUnknown = (() => optionalKey(Unknown))();
const PortableInputSchema = (() => Struct({
	hook_event_name: Literals(PORTABLE_EVENTS),
	session_id: String$3,
	cwd: String$3,
	prompt: optionalKey(String$3),
	tool_use_id: optionalKey(String$3),
	tool_name: optionalKey(String$3),
	tool_input: OptionalUnknown,
	tool_result: OptionalUnknown,
	tool_profile: OptionalUnknown,
	continuation_active: optionalKey(Boolean)
}))();
const profile = (name, fields) => Struct({
	name: Literal(name),
	input: Struct(fields),
	result: OptionalUnknown
});
const FileOperationSchema = (() => Union([Struct({
	kind: Literals([
		"edit",
		"write",
		"delete"
	]),
	path: String$3
}), Struct({
	kind: Literal("move"),
	from: String$3,
	to: String$3
})]))();
const ToolProfileSchema = (() => Union([
	profile("mcp", {
		name: String$3,
		arguments: Record(String$3, Unknown)
	}),
	profile("shell", { command: String$3 }),
	profile("file.read", { path: String$3 }),
	profile("file.modify", { operations: ArraySchema(FileOperationSchema) }),
	profile("web.fetch", { url: String$3 }),
	profile("web.search", { queries: ArraySchema(String$3) })
]))();
const decodeProfile = (() => decodeUnknownOption(ToolProfileSchema))();
const profileOf = (input) => decodeProfile(input.tool_profile);
const isPortableInput = (raw) => hasProperty(raw, "hook_event_name") && !hasProperty(raw, "transcript_path");
const Context = (() => Struct({ additional_context: NonEmptyString }))();
const Allow = (() => Struct({ decision: Literal("allow") }))();
const Objection = (() => Struct({
	decision: Literals(["deny", "continue"]),
	reason: NonEmptyString
}))();
const PortableOutputSchema = (() => Union([
	Objection,
	Allow,
	Context
]))();
const MCP_PREFIX = "mcp__";
const ANTIGRAVITY_ARGUMENTS = {
	run_command: "CommandLine",
	read_file: "Path",
	write_file: "Path",
	edit_file: "Path",
	call_mcp_tool: "ServerName"
};
const isFields = (value) => isObject(value) && !isArray(value);
const hasAntigravityArguments = (tool, args) => pipe(get(ANTIGRAVITY_ARGUMENTS, tool), match$1({
	onNone: () => true,
	onSome: (key) => hasProperty(args, key)
}));
const nativeCallOf = ({ tool_name: tool = "", tool_input: given }, accepts) => pipe(liftPredicate(given, isFields), filter((args) => hasAntigravityArguments(tool, args)), match$1({
	onNone: () => ({
		tool_name: tool,
		tool_input: given
	}),
	onSome: (args) => ({
		tool_name: claudeToolOf(tool, args, accepts),
		tool_input: claudeToolInputOf(tool, args)
	})
}));
const fieldsOf = ({ tool_input: given }) => getOrElse(liftPredicate(given, isFields), () => ({}));
const mcpToolOf = ({ tool_name: tool }, name) => pipe(liftPredicate(tool, startsWith(MCP_PREFIX)), getOrElse(() => `${MCP_PREFIX}${tool}__${name}`));
const edited$1 = (fields, path) => ({
	tool_name: "Edit",
	tool_input: {
		old_string: "",
		new_string: "",
		...fields,
		file_path: path
	}
});
const written = (fields, path) => ({
	tool_name: "Write",
	tool_input: {
		content: "",
		...fields,
		file_path: path
	}
});
const modifiedBy = (fields) => type().pipe(discriminatorsExhaustive("kind")({
	edit: ({ path }) => [edited$1(fields, path)],
	write: ({ path }) => [written(fields, path)],
	delete: ({ path }) => [edited$1(fields, path)],
	move: ({ from, to }) => [edited$1(fields, from), written(fields, to)]
}));
const profiledCallsOf = (native, profile) => {
	const fields = fieldsOf(native);
	return value(profile).pipe(discriminatorsExhaustive("name")({
		mcp: ({ input: { name, arguments: given } }) => [{
			tool_name: mcpToolOf(native, name),
			tool_input: given
		}],
		shell: ({ input }) => [{
			tool_name: "Bash",
			tool_input: {
				...fields,
				command: input.command
			}
		}],
		"file.read": ({ input }) => [{
			tool_name: "Read",
			tool_input: {
				...fields,
				file_path: input.path
			}
		}],
		"file.modify": ({ input }) => pipe(input.operations, flatMap(modifiedBy(fields))),
		"web.fetch": ({ input }) => [{
			tool_name: "WebFetch",
			tool_input: {
				prompt: "",
				...fields,
				url: input.url
			}
		}],
		"web.search": ({ input }) => pipe(input.queries, map$1((query) => ({
			tool_name: "WebSearch",
			tool_input: {
				...fields,
				query
			}
		})))
	}));
};
const claudeCallsOf = (input, accepts) => {
	const native = nativeCallOf(input, accepts);
	return match$1(profileOf(input), {
		onNone: () => [native],
		onSome: (profile) => profiledCallsOf(native, profile)
	});
};
const decodeJson = (() => decodeEffect(fromJsonString(Unknown)))();
const readInput = (() => Stdio.pipe(flatMap$1((stdio) => stdio.stdin.pipe(decodeText$1, mkString, orDie)), flatMap$1(decodeJson)))();
const writeAnswer = (text) => Stdio.pipe(flatMap$1((stdio) => make(text).pipe(run$1(stdio.stdout()), orDie)));
const schemaOf = (on) => (event) => pipe(fromUndefinedOr(on[event]), map(() => HookInputs[event]));
const EVENTS$1 = (() => keys(HookInputs))();
const inputSchemaOf = (on) => {
	const pick = schemaOf(on);
	return Union(pipe(EVENTS$1, map$1(pick), getSomes));
};
const answerOf = (output) => output;
const EventCall = (() => Struct({
	hook_event_name: Literals(EVENTS$1),
	tool_name: optionalKey(String$3),
	source: optionalKey(String$3)
}))();
const eventCallOf = (() => decodeUnknownOption(EventCall))();
const listed = (tools, tool) => pipe(fromUndefinedOr(tool), exists((name) => contains(tools, name)));
const isFor = (on) => (input) => pipe(eventCallOf(input), exists(({ hook_event_name: event, tool_name: tool }) => pipe(fromUndefinedOr(on[event]), flatMapNullishOr((trigger) => trigger.tools), match$1({
	onNone: () => true,
	onSome: (tools) => listed(tools, tool)
}))));
const matcherAllows = (on, input) => pipe(eventCallOf(input), flatMap$2(({ hook_event_name: event, tool_name: tool, source }) => all([pipe(fromUndefinedOr(on[event]), flatMapNullishOr((trigger) => trigger.matcher)), fromUndefinedOr(tool ?? source)])), match$1({
	onNone: () => true,
	onSome: ([matcher, value]) => matchesOf(matcher)(value)
}));
const acceptsTool = (on, event) => (tool) => {
	const { tools = [tool], matcher = "" } = on[event] ?? {};
	return contains(tools, tool) && matchesOf(matcher)(tool);
};
const takes = (triggers, event) => isSome(fromUndefinedOr(triggers[event]));
const nonEmpty = (text) => pipe(text, filter(isNonEmpty));
const specificField = (output, key) => pipe(fromUndefinedOr(output.hookSpecificOutput), filter(hasProperty(key)), map((specific) => specific[key]), filter(isString));
const contextOf = (output) => nonEmpty(specificField(output, "additionalContext"));
const reasonOf = (output) => output.reason ?? output.stopReason ?? "";
const isBlocking = (output) => output.decision === "block" || output.continue === false;
const UNEXPLAINED = "A hook of a plugin stopped this without giving a reason.";
const CONTEXT_SEPARATOR = "\n\n";
const responseOf$1 = (input) => pipe(profileOf(input), flatMapNullishOr(({ result }) => result), getOrElse(() => input.tool_result));
const toolCallsOf = (input, accepts) => pipe(claudeCallsOf(input, accepts), map$1((call) => ({
	...call,
	tool_use_id: input.tool_use_id ?? ""
})));
const FIELDS$1 = {
	SessionStart: () => [{ source: "startup" }],
	UserPromptSubmit: (input) => [{ prompt: input.prompt ?? "" }],
	Stop: (input) => [{ stop_hook_active: input.continuation_active ?? false }],
	PreToolUse: toolCallsOf,
	PostToolUse: (input, accepts) => pipe(toolCallsOf(input, accepts), map$1((call) => ({
		...call,
		tool_response: responseOf$1(input)
	})))
};
const claudeInputsOf = (input, accepts) => pipe(FIELDS$1[input.hook_event_name](input, accepts), map$1((fields) => ({
	session_id: input.session_id,
	transcript_path: "",
	cwd: input.cwd,
	hook_event_name: input.hook_event_name,
	...fields
})));
const explained = (reason) => pipe(nonEmpty(reason), getOrElse(() => UNEXPLAINED));
const explainedBy = (output) => explained(some(reasonOf(output)));
const added = (text) => ({ additional_context: text });
const joined$1 = (texts) => pipe(liftPredicate(texts, isReadonlyArrayNonEmpty), map(join(CONTEXT_SEPARATOR)), map(added));
const contextAnswer$1 = (output) => map(contextOf(output), added);
const permissionAnswer = (output) => {
	const decision = getOrElse(specificField(output, "permissionDecision"), () => "");
	if (decision === "deny" || output.decision === "block") {
		const reason = firstSomeOf([nonEmpty(specificField(output, "permissionDecisionReason")), some(reasonOf(output))]);
		return some({
			decision: "deny",
			reason: explained(reason)
		});
	}
	return pipe(liftPredicate(output, () => decision === "allow"), filter(({ hookSpecificOutput: specific }) => !hasProperty(specific, "updatedInput")), map(() => ({ decision: "allow" })));
};
const promptAnswer = (output, input) => {
	if (isBlocking(output)) return some({
		decision: "deny",
		reason: explainedBy(output)
	});
	return contextAnswer$1(output, input);
};
const blockReasonOf = (output) => pipe(liftPredicate(output, ({ decision }) => decision === "block"), map(explainedBy));
const resultAnswer = (output) => joined$1(getSomes([contextOf(output), blockReasonOf(output)]));
const stopAnswer$1 = (output, input) => pipe(blockReasonOf(output), filter(() => input.continuation_active !== true), map((reason) => ({
	decision: "continue",
	reason
})));
const ANSWERS$1 = {
	SessionStart: contextAnswer$1,
	UserPromptSubmit: promptAnswer,
	PreToolUse: permissionAnswer,
	PostToolUse: resultAnswer,
	Stop: stopAnswer$1
};
const portableOutputOf = (input, output) => ANSWERS$1[input.hook_event_name](output, input);
const contextIn = (output) => {
	if ("additional_context" in output) return some(output.additional_context);
	return none();
};
const combinedAnswer = (answers) => {
	const given = getSomes(answers);
	const contexts = pipe(given, map$1(contextIn), getSomes);
	return firstSomeOf([
		findFirst(given, (output) => "reason" in output),
		joined$1(contexts),
		pipe(liftPredicate(given, ({ length }) => length === answers.length), flatMap$2(head))
	]);
};
const decodePortable = (() => decodeUnknownEffect(PortableInputSchema))();
const encodePortable = (() => encodeEffect(fromJsonString(PortableOutputSchema)))();
const runPortable = (hook, input) => forEach(claudeInputsOf(input, acceptsTool(hook.on, input.hook_event_name)), (fields) => gen(function* runForAgentPlugins() {
	const decoded = yield* decodeUnknownEffect(inputSchemaOf(hook.on))(fields);
	if (!isFor(hook.on)(decoded) || !matcherAllows(hook.on, decoded)) return none();
	const output = yield* hook.run(decoded);
	return portableOutputOf(input, answerOf(output));
}), { concurrency: 1 }).pipe(map$2(combinedAnswer));
const handlePortable = (hook, raw) => gen(function* handleForAgentPlugins() {
	const input = yield* decodePortable(raw);
	if (!takes(hook.on, input.hook_event_name)) return;
	const answer = yield* runPortable(hook, input);
	if (isSome(answer)) {
		const text = yield* encodePortable(answer.value).pipe(orDie);
		yield* writeAnswer(text);
	}
});
const USER_PROMPT_SUBMIT = "UserPromptSubmit";
const EVENTS = (() => ({
	[FLAT_EVENT.SessionStart]: FLAT_EVENT.SessionStart,
	[TOOL_EVENT.PreToolUse]: TOOL_EVENT.PreToolUse,
	[TOOL_EVENT.PostToolUse]: TOOL_EVENT.PostToolUse,
	[FLAT_EVENT.PreInvocation]: USER_PROMPT_SUBMIT,
	[FLAT_EVENT.Stop]: FLAT_EVENT.Stop
}))();
const SILENT$1 = {};
const ALLOW = { decision: "allow" };
const DECISIONS = {
	allow: "allow",
	deny: "deny",
	ask: "ask",
	defer: "allow"
};
const claudeEventOf = (event) => get(EVENTS, event);
const fieldOf = (key, value) => match$1(value, {
	onNone: () => ({}),
	onSome: (found) => ({ [key]: found })
});
const cwdOf = (input) => pipe(nonEmpty(fromUndefinedOr(input.cwd)), orElse$2(() => head(input.workspacePaths ?? [])), getOrElse(() => ""));
const toolCallOf = (input, accepts) => {
	const call = input.toolCall ?? {
		id: "",
		name: ""
	};
	const args = call.args ?? {};
	return {
		tool_name: claudeToolOf(call.name, args, accepts),
		tool_input: claudeToolInputOf(call.name, args),
		tool_use_id: call.id
	};
};
const responseOf = (input, accepts) => ({
	...toolCallOf(input, accepts),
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
const claudeInputOf = (input, event, accepts) => ({
	session_id: input.conversationId ?? "",
	transcript_path: input.transcriptPath ?? "",
	cwd: cwdOf(input),
	hook_event_name: event,
	...pipe(fromUndefinedOr(FIELDS[event]), map((fields) => fields(input, accepts)), getOrElse(() => ({})))
});
const NEUTRAL = { PreToolUse: ALLOW };
const neutralOutputOf = (event) => NEUTRAL[event] ?? SILENT$1;
const injected = (text) => ({ injectSteps: [{ systemMessage: { systemMessage: text } }] });
const terminated = (reason) => ({
	injectSteps: [{ errorMessage: { userMessage: reason } }],
	terminationBehavior: "terminate"
});
const permissionOf = (output) => pipe(specificField(output, "permissionDecision"), flatMap$2((decision) => get(DECISIONS, decision)), map((decision) => ({
	decision,
	...fieldOf("reason", firstSomeOf([specificField(output, "permissionDecisionReason"), fromUndefinedOr(output.reason)]))
})));
const legacyDecisionOf = (output) => match$1(liftPredicate(output, ({ decision }) => decision === "block"), {
	onNone: () => ALLOW,
	onSome: (found) => ({
		decision: "deny",
		reason: reasonOf(found)
	})
});
const stopAnswer = (input, reason) => match$1(liftPredicate(input, ({ continuationActive }) => continuationActive === true), {
	onNone: () => ({
		decision: "continue",
		reason
	}),
	onSome: () => SILENT$1
});
const contextAnswer = (output) => match$1(contextOf(output), {
	onNone: () => SILENT$1,
	onSome: injected
});
const ANSWERS = {
	PreToolUse: (output) => getOrElse(permissionOf(output), () => legacyDecisionOf(output)),
	UserPromptSubmit: (output, input) => match$1(liftPredicate(output, isBlocking), {
		onNone: () => contextAnswer(output, input),
		onSome: (found) => terminated(reasonOf(found))
	}),
	SessionStart: contextAnswer,
	Stop: (output, input) => match$1(liftPredicate(output, ({ decision }) => decision === "block"), {
		onNone: () => SILENT$1,
		onSome: (found) => stopAnswer(input, reasonOf(found))
	})
};
const antigravityOutputOf = (event, output, input) => pipe(fromUndefinedOr(ANSWERS[event]), map((answer) => answer(output, input)), getOrElse(() => SILENT$1));
const decodeAntigravity = (() => decodeUnknownEffect(AntigravityInputSchema))();
const encodeAntigravity = (() => encodeEffect(fromJsonString(AntigravityOutputSchema)))();
const prompts = (() => localStore({
	owner: "agent-effect-plugins",
	name: "pre-invocation"
}))();
const PromptSeen = (() => fromJsonString(Struct({
	prompt: String$3,
	invocation: Finite
})))();
const UNNUMBERED = -1;
const follows = ({ prompt, invocation }) => (before) => before.prompt === prompt && (invocation === UNNUMBERED || invocation > before.invocation);
const runAgain = (failure) => logWarning("The last prompt of Antigravity cannot be kept, so this hook runs on every invocation of a turn.", fail$1(failure)).pipe(provideService(LogToStderr, true), as(true));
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
			return !pipe(fromUndefinedOr(before), flatMap$2(decodeUnknownOption(PromptSeen)), exists(follows(now)));
		}));
	}).pipe(provide([prompts]), catchTag(["SqlError", "KeyValueStoreError"], runAgain));
};
const runAntigravity = (hook, input, event) => gen(function* runForAntigravity() {
	const decoded = yield* decodeUnknownEffect(inputSchemaOf(hook.on))(claudeInputOf(input, event, acceptsTool(hook.on, event)));
	if (!isFor(hook.on)(decoded) || !matcherAllows(hook.on, decoded)) return neutralOutputOf(event);
	return yield* hook.run(decoded).pipe(map$2((output) => antigravityOutputOf(event, answerOf(output), input)));
});
const answerAntigravity = (hook, input, event) => gen(function* answerForAntigravity() {
	if (!takes(hook.on, event)) return neutralOutputOf(event);
	if (!(yield* match$1(liftPredicate(event, (name) => name === "UserPromptSubmit"), {
		onNone: () => succeed$1(true),
		onSome: () => freshPrompt(hook.entry, input)
	}))) return neutralOutputOf(event);
	return yield* runAntigravity(hook, input, event);
});
const handleAntigravity = (hook, raw) => gen(function* handleForAntigravity() {
	const input = yield* decodeAntigravity(raw);
	const answer = yield* match$1(claudeEventOf(input.hookEventName), {
		onNone: () => succeed$1({}),
		onSome: (event) => answerAntigravity(hook, input, event)
	});
	yield* encodeAntigravity(answer).pipe(orDie, flatMap$1(writeAnswer));
});
const SILENT = "{}";
const encodeAnswer = (() => encodeEffect(fromJsonString(HookOutputSchema)))();
const isClaudeInput = (() => is(Struct({ hook_event_name: String$3 })))();
const taggedError$4 = (() => TaggedError)();
var ToolNotListed = class extends (() => taggedError$4()("ToolNotListed", {
	event: String$3,
	tool: String$3
}))() {};
const notListed = (input) => ToolNotListed.make({
	event: input.hook_event_name,
	tool: pipe(eventCallOf(input), flatMapNullishOr(({ tool_name: tool }) => tool), getOrElse(() => ""))
});
const handleClaude = (hook, raw) => gen(function* handleEvent() {
	const decoded = yield* decodeUnknownEffect(inputSchemaOf(hook.on))(raw);
	const input = yield* filterOrFail(succeed$1(decoded), isFor(hook.on), notListed);
	const output = yield* hook.run(input);
	const text = yield* encodeAnswer(answerOf(output)).pipe(orDie);
	if (text === SILENT) return;
	yield* writeAnswer(text);
});
const handleHook = (hook) => gen(function* handleInput() {
	const raw = yield* readInput;
	if (isAntigravityInput(raw) && !isClaudeInput(raw)) return yield* handleAntigravity(hook, raw);
	if (isPortableInput(raw)) return yield* handlePortable(hook, raw);
	return yield* handleClaude(hook, raw);
});
const UNVERSIONED = { version: "0.0.0" };
const launchWords = (() => ({ words: String$1("word").pipe(variadic()) }))();
const runHook = (hook, serviceName) => {
	start(UNVERSIONED, { command: make$1(serviceName, launchWords, () => handleHook(hook)) });
};
const PROJECT_FILES = "/mnt/project-files";
const OWN_FOLDER = ".cpe-claude-project-expander";
const FILES = "files";
const WAITING_FILE = "waiting-memory.json";
const UNSURE_FILE = "unsure";
const FAILURES_FILE = "failures.json";
const STORAGE_FILE = "storage";
const INCOMING_FOLDER = "incoming";
const OTHERS_FOLDER = "others";
const REPLACED_FOLDER = "replaced";
const projectFiles = String$4("CLAUDE_PROJECT_EXPANDER_FILES").pipe(withDefault(PROJECT_FILES));
const inHome = fn(function* inHome(...parts) {
	const path = yield* Path;
	const root = yield* projectFiles;
	return path.join(root, OWN_FOLDER, ...parts);
});
const writeText = fn(function* writeText(file, text) {
	const fs = yield* FileSystem;
	const path = yield* Path;
	yield* fs.makeDirectory(path.dirname(file), { recursive: true });
	yield* fs.writeFileString(file, text);
});
const INDENT = 2;
const pretty = (value) => `${formatJson(value, { space: INDENT })}\n`;
const readText = (file) => FileSystem.use((fs) => fs.readFileString(file)).pipe(tapError(logDebug), option);
const namesIn$1 = fn(function* namesIn(directory) {
	return yield* (yield* FileSystem).readDirectory(directory).pipe(map$2(sortBy(String$2)), tapError(logDebug), orElseSucceed(() => []));
});
const nowIso = now.pipe(map$2(formatIso));
const readStorage = fn(function* readStorage() {
	const file = yield* inHome(STORAGE_FILE);
	const text = yield* readText(file);
	return pipe(text, map(trim), filter(isNonEmpty));
});
const HomeSchema = Struct({
	project: String$3,
	self: String$3
});
const HomeJson = fromJsonString(HomeSchema);
const decodeHome = decodeUnknownOption(HomeJson);
const encodeHome = encodeEffect(HomeJson);
const readHome = fn(function* readHome() {
	const file = yield* inHome("home.json");
	const text = yield* readText(file);
	const repository = yield* readStorage();
	return pipe(text, flatMap$2((found) => decodeHome(found)), zipWith(repository, (home, name) => ({
		...home,
		repository: name
	})));
});
const writeHome = fn(function* writeHome(home) {
	const file = yield* inHome("home.json");
	const text = yield* encodeHome(home);
	yield* writeText(file, `${text}\n`);
});
const SessionSchema = Struct({
	self: String$3,
	thread: String$3,
	until: String$3,
	told: Boolean
});
const SessionJson = fromJsonString(SessionSchema);
const decodeSession = decodeUnknownOption(SessionJson);
const encodeSession = encodeEffect(SessionJson);
const readSession = fn(function* readSession(id) {
	const file = yield* inHome("sessions", `${id}.json`);
	const text = yield* readText(file);
	return pipe(text, flatMap$2((found) => decodeSession(found)));
});
const writeSession = fn(function* writeSession(id, session) {
	const file = yield* inHome("sessions", `${id}.json`);
	const text = yield* encodeSession(session);
	yield* writeText(file, `${text}\n`);
});
const Prompt = TaggedStruct("Prompt", {
	at: String$3,
	text: String$3
});
const Text = TaggedStruct("Text", {
	at: String$3,
	text: String$3
});
const Tool = TaggedStruct("Tool", {
	at: String$3,
	name: String$3,
	input: Record(String$3, Unknown),
	result: Unknown,
	failed: Boolean,
	agent: optionalKey(String$3)
});
const Stopped = TaggedStruct("Stopped", {
	at: String$3,
	error: String$3,
	message: String$3
});
const EventSchema = Union([
	Prompt,
	Text,
	Tool,
	Stopped
]);
const decodeEvent = decodeUnknownOption(fromJsonString(EventSchema));
const isTool = (event) => isTagged$1(event, "Tool");
const jsonLines = (values) => pipe(values, map$1((value) => `${toJson(value)}\n`), join(""));
const fromLines = (text) => pipe(split("\n")(text), map$1((line) => decodeEvent(line)), getSomes);
const isImage = (value) => "type" in value && value.type === "image" && "source" in value;
const withoutImages = (value) => {
	if (isArray(value)) return pipe(value, map$1((inner) => withoutImages(inner)));
	if (!isReadonlyObject(value)) return value;
	return match(isImage(value), {
		onTrue: () => ({
			type: "image",
			omitted: toJson(value).length
		}),
		onFalse: () => pipe(value, map$3((inner) => withoutImages(inner)))
	});
};
const decodeText = decodeUnknownOption(Struct({ text: String$3 }));
const resultText = (result) => {
	if (isString(result)) return result;
	return pipe(ensure(result), map$1((block) => decodeText(block)), getSomes, map$1(({ text }) => text), join("\n"));
};
const jsonLinesIn = (text) => pipe(split("\n")(text), map$1(trim), filter$1(startsWith("{")));
const jsonLineIn = (event) => jsonLinesIn(resultText(event.result));
const inputText = (event, key) => liftPredicate(event.input[key], isString);
const PROJECT_INPUT = "project_id";
const isAbout = (project) => (event) => pipe(inputText(event, PROJECT_INPUT), getOrElse(() => project), (named) => named === project);
const SECRET_WORDS = [
	"TOKEN",
	"KEY",
	"SECRET",
	"PASSWORD"
];
const SHORTEST = 8;
const QUOTE = 1;
const longestFirst = mapInput(flip(Number$1), ([, value]) => value.length);
const isSecret = ([name, value]) => value.length >= SHORTEST && !startsWith("/")(value) && pipe(SECRET_WORDS, some$1((word) => includes(word)(toUpperCase(name))));
const secretsIn = (environment) => pipe(toEntries(environment), map$1(([name, value = ""]) => [name, value]), filter$1(isSecret), sortBy(longestFirst));
const withoutEnvironment = (environment) => (text) => {
	let hidden = text;
	for (const [name, value] of secretsIn(environment)) {
		const quoted = slice(QUOTE, -1)(toJson(value));
		hidden = replaceAll(quoted, `\uFF08\u4F0F\u305B\u305F: ${name}\uFF09`)(hidden);
	}
	return hidden;
};
const EXTENSION$2 = ".jsonl";
const PUNCTUATION = [
	"-",
	":",
	"."
];
const START$5 = 0;
const compact = (at) => pipe(fromIterable(at), difference(PUNCTUATION), join(""));
const safeLines = fn(function* safeLines(events) {
	const environment = yield* sync(() => ({ ...env }));
	const text = jsonLines(events);
	return withoutEnvironment(environment)(text);
});
const putTurn = fn(function* putTurn(thread, events) {
	const first = head(events);
	if (isNone(first)) return;
	const text = yield* safeLines(events);
	const file = yield* inHome("outbox", thread, `${compact(first.value.at)}${EXTENSION$2}`);
	yield* writeText(file, text);
});
const waitingIn = fn(function* waitingIn(outbox, thread, name) {
	const file = (yield* Path).join(outbox, thread, name);
	const text = yield* readText(file);
	return {
		file,
		thread,
		turn: slice(START$5, -6)(name),
		text: getOrElse(text, () => "")
	};
});
const turnsOf = fn(function* turnsOf(outbox, thread) {
	const path = yield* Path;
	const names = yield* namesIn$1(path.join(outbox, thread));
	const turns = pipe(names, filter$1(endsWith(EXTENSION$2)));
	return yield* forEach(turns, (name) => waitingIn(outbox, thread, name), { concurrency: 8 });
});
const byTurn = mapInput(String$2, ({ turn }) => turn);
const waitingTurns = fn(function* waitingTurns() {
	const outbox = yield* inHome("outbox");
	const threads = yield* namesIn$1(outbox);
	const turns = yield* forEach(threads, (thread) => turnsOf(outbox, thread), { concurrency: 4 });
	return pipe(flatten(turns), sortBy(byTurn));
});
const keepPending = fn(function* keepPending(session, key, event) {
	const text = yield* safeLines([event]);
	const file = yield* inHome("pending", session, `${compact(event.at)}-${key}${EXTENSION$2}`);
	yield* writeText(file, text);
});
const gatherPending = fn(function* gatherPending(session) {
	const path = yield* Path;
	const folder = yield* inHome("pending", session);
	const names = yield* namesIn$1(folder);
	const files = pipe(names, map$1((name) => path.join(folder, name)));
	const texts = yield* forEach(files, readText, { concurrency: 8 });
	return {
		files,
		events: fromLines(join(getSomes(texts), ""))
	};
});
const discard = fn(function* discard(files) {
	const fs = yield* FileSystem;
	yield* forEach(files, (file) => fs.remove(file, { force: true }), {
		concurrency: 8,
		discard: true
	});
});
const ContentSchema = Union([String$3, ArraySchema(Unknown)]);
const SPEAKER = {
	user: "user",
	assistant: "assistant"
};
const LineSchema = Struct({
	type: Literals([SPEAKER.user, SPEAKER.assistant]),
	isMeta: optionalKey(Boolean),
	isSidechain: optionalKey(Boolean),
	isCompactSummary: optionalKey(Boolean),
	timestamp: String$3,
	cwd: optionalKey(String$3),
	message: Struct({ content: ContentSchema }),
	toolUseResult: optionalKey(Unknown)
});
const UseBlock = Struct({
	type: Literal("tool_use"),
	id: String$3,
	name: String$3,
	input: Record(String$3, Unknown)
});
const ResultBlock = Struct({
	type: Literal("tool_result"),
	tool_use_id: String$3,
	content: optionalKey(Unknown),
	is_error: optionalKey(Boolean)
});
const decodeLine = decodeUnknownOption(fromJsonString(LineSchema));
const decodeUse = decodeUnknownOption(UseBlock);
const decodeResult = decodeUnknownOption(ResultBlock);
const blocksOf = ({ message: { content } }) => {
	if (isString(content)) return [{
		type: "text",
		text: content
	}];
	return content;
};
const saidIn$1 = (line) => {
	const text = resultText(line.message.content);
	if (line.isMeta === true || line.isCompactSummary === true || isEmpty(trim(text))) return [];
	const said = {
		at: line.timestamp,
		text
	};
	return match(line.type === SPEAKER.user, {
		onTrue: () => [{
			_tag: "Prompt",
			...said
		}],
		onFalse: () => [{
			_tag: "Text",
			...said
		}]
	});
};
const SHORTENED = "<persisted-output>";
const SAVED_TO = "Full output saved to: ";
const wholeResult = ({ toolUseResult }, { content }) => {
	const shortened = pipe(resultText(content), trimStart, startsWith(SHORTENED));
	return match(shortened && isNotUndefined(toolUseResult), {
		onTrue: () => toolUseResult,
		onFalse: () => content
	});
};
const usesIn = (lines) => {
	const uses = pipe(lines, flatMap(blocksOf), map$1((block) => decodeUse(block)), getSomes);
	return new Map(pipe(uses, map$1((use) => [use.id, use])));
};
const calledBy = (uses, line, caller) => (result) => map(fromUndefinedOr(uses.get(result.tool_use_id)), ({ name, input }) => ({
	_tag: "Tool",
	at: line.timestamp,
	name,
	input,
	result: withoutImages(wholeResult(line, result)),
	failed: result.is_error === true,
	...caller
}));
const calledIn = (uses, caller = {}) => (line) => pipe(blocksOf(line), map$1((block) => decodeResult(block)), getSomes, map$1(calledBy(uses, line, caller)), getSomes);
const isShortened = ({ result }) => pipe(resultText(result), trimStart, startsWith(SHORTENED));
const resultFile = (event) => pipe(split("\n")(resultText(event.result)), findFirst((line) => isShortened(event) && includes(SAVED_TO)(line)), flatMap$2((line) => last(split(SAVED_TO)(line))), map(trim));
const byTime$2 = mapInput(String$2, ({ at }) => at);
const linesIn = (transcript) => pipe(split("\n")(transcript), map$1((line) => decodeLine(line)), getSomes);
const heardIn = (transcript, until) => {
	const lines = pipe(linesIn(transcript), filter$1(({ isSidechain }) => isSidechain !== true));
	const uses = usesIn(lines);
	return {
		events: pipe(lines, filter$1(({ timestamp }) => timestamp > until), flatMap((line) => [...saidIn$1(line), ...calledIn(uses)(line)]), sortBy(byTime$2)),
		prompts: pipe(lines, filter$1(({ type }) => type === SPEAKER.user), map$1(({ message }) => resultText(message.content))),
		directories: pipe(lines, map$1(({ cwd }) => fromUndefinedOr(cwd)), getSomes, dedupe)
	};
};
const calledByAgent = ({ agent, transcript }, { after, through }) => {
	const lines = linesIn(transcript);
	const uses = usesIn(lines);
	return pipe(lines, filter$1(({ timestamp }) => timestamp > after && timestamp <= through), flatMap(calledIn(uses, { agent })));
};
const EXTENSION$1 = ".jsonl";
const FOLDER$1 = "subagents";
const eventsIn = fn(function* eventsIn(file, span) {
	const path = yield* Path;
	const text = yield* readText(file);
	const agent = path.basename(file, EXTENSION$1);
	const transcript = getOrElse(text, () => "");
	return calledByAgent({
		agent,
		transcript
	}, span);
});
const agentEvents = fn(function* agentEvents(transcript, span) {
	const path = yield* Path;
	const session = path.join(path.dirname(transcript), path.basename(transcript, EXTENSION$1));
	const names = yield* namesIn$1(path.join(session, FOLDER$1));
	const files = pipe(names, filter$1(endsWith(EXTENSION$1)), map$1((name) => path.join(session, FOLDER$1, name)));
	const events = yield* forEach(files, (file) => eventsIn(file, span), { concurrency: 4 });
	return flatten(events);
});
const withWholeResult = fn(function* withWholeResult(event) {
	if (!isTool(event)) return event;
	const whole = yield* match$1(resultFile(event), {
		onNone: () => succeedNone,
		onSome: (file) => readText(file)
	});
	return {
		...event,
		result: getOrElse(whole, () => event.result)
	};
});
const UNDEFINED_CODE_POINTS = new Set([
	65534,
	65535,
	131070,
	131071,
	196606,
	196607,
	262142,
	262143,
	327678,
	327679,
	393214,
	393215,
	458750,
	458751,
	524286,
	524287,
	589822,
	589823,
	655358,
	655359,
	720894,
	720895,
	786430,
	786431,
	851966,
	851967,
	917502,
	917503,
	983038,
	983039,
	0xffffe,
	0xfffff,
	1114110,
	1114111
]);
var CODE_POINTS;
(function(CODE_POINTS) {
	CODE_POINTS[CODE_POINTS["EOF"] = -1] = "EOF";
	CODE_POINTS[CODE_POINTS["NULL"] = 0] = "NULL";
	CODE_POINTS[CODE_POINTS["TABULATION"] = 9] = "TABULATION";
	CODE_POINTS[CODE_POINTS["CARRIAGE_RETURN"] = 13] = "CARRIAGE_RETURN";
	CODE_POINTS[CODE_POINTS["LINE_FEED"] = 10] = "LINE_FEED";
	CODE_POINTS[CODE_POINTS["FORM_FEED"] = 12] = "FORM_FEED";
	CODE_POINTS[CODE_POINTS["SPACE"] = 32] = "SPACE";
	CODE_POINTS[CODE_POINTS["EXCLAMATION_MARK"] = 33] = "EXCLAMATION_MARK";
	CODE_POINTS[CODE_POINTS["QUOTATION_MARK"] = 34] = "QUOTATION_MARK";
	CODE_POINTS[CODE_POINTS["AMPERSAND"] = 38] = "AMPERSAND";
	CODE_POINTS[CODE_POINTS["APOSTROPHE"] = 39] = "APOSTROPHE";
	CODE_POINTS[CODE_POINTS["HYPHEN_MINUS"] = 45] = "HYPHEN_MINUS";
	CODE_POINTS[CODE_POINTS["SOLIDUS"] = 47] = "SOLIDUS";
	CODE_POINTS[CODE_POINTS["DIGIT_0"] = 48] = "DIGIT_0";
	CODE_POINTS[CODE_POINTS["DIGIT_9"] = 57] = "DIGIT_9";
	CODE_POINTS[CODE_POINTS["SEMICOLON"] = 59] = "SEMICOLON";
	CODE_POINTS[CODE_POINTS["LESS_THAN_SIGN"] = 60] = "LESS_THAN_SIGN";
	CODE_POINTS[CODE_POINTS["EQUALS_SIGN"] = 61] = "EQUALS_SIGN";
	CODE_POINTS[CODE_POINTS["GREATER_THAN_SIGN"] = 62] = "GREATER_THAN_SIGN";
	CODE_POINTS[CODE_POINTS["QUESTION_MARK"] = 63] = "QUESTION_MARK";
	CODE_POINTS[CODE_POINTS["LATIN_CAPITAL_A"] = 65] = "LATIN_CAPITAL_A";
	CODE_POINTS[CODE_POINTS["LATIN_CAPITAL_Z"] = 90] = "LATIN_CAPITAL_Z";
	CODE_POINTS[CODE_POINTS["RIGHT_SQUARE_BRACKET"] = 93] = "RIGHT_SQUARE_BRACKET";
	CODE_POINTS[CODE_POINTS["GRAVE_ACCENT"] = 96] = "GRAVE_ACCENT";
	CODE_POINTS[CODE_POINTS["LATIN_SMALL_A"] = 97] = "LATIN_SMALL_A";
	CODE_POINTS[CODE_POINTS["LATIN_SMALL_Z"] = 122] = "LATIN_SMALL_Z";
})(CODE_POINTS || (CODE_POINTS = {}));
const SEQUENCES = {
	DASH_DASH: "--",
	CDATA_START: "[CDATA[",
	DOCTYPE: "doctype",
	SCRIPT: "script",
	PUBLIC: "public",
	SYSTEM: "system"
};
function isSurrogate(cp) {
	return cp >= 55296 && cp <= 57343;
}
function isSurrogatePair(cp) {
	return cp >= 56320 && cp <= 57343;
}
function getSurrogatePairCodePoint(cp1, cp2) {
	return (cp1 - 55296) * 1024 + 9216 + cp2;
}
function isControlCodePoint(cp) {
	return cp !== 32 && cp !== 10 && cp !== 13 && cp !== 9 && cp !== 12 && cp >= 1 && cp <= 31 || cp >= 127 && cp <= 159;
}
function isUndefinedCodePoint(cp) {
	return cp >= 64976 && cp <= 65007 || UNDEFINED_CODE_POINTS.has(cp);
}
var ERR;
(function(ERR) {
	ERR["controlCharacterInInputStream"] = "control-character-in-input-stream";
	ERR["noncharacterInInputStream"] = "noncharacter-in-input-stream";
	ERR["surrogateInInputStream"] = "surrogate-in-input-stream";
	ERR["nonVoidHtmlElementStartTagWithTrailingSolidus"] = "non-void-html-element-start-tag-with-trailing-solidus";
	ERR["endTagWithAttributes"] = "end-tag-with-attributes";
	ERR["endTagWithTrailingSolidus"] = "end-tag-with-trailing-solidus";
	ERR["unexpectedSolidusInTag"] = "unexpected-solidus-in-tag";
	ERR["unexpectedNullCharacter"] = "unexpected-null-character";
	ERR["unexpectedQuestionMarkInsteadOfTagName"] = "unexpected-question-mark-instead-of-tag-name";
	ERR["invalidFirstCharacterOfTagName"] = "invalid-first-character-of-tag-name";
	ERR["unexpectedEqualsSignBeforeAttributeName"] = "unexpected-equals-sign-before-attribute-name";
	ERR["missingEndTagName"] = "missing-end-tag-name";
	ERR["unexpectedCharacterInAttributeName"] = "unexpected-character-in-attribute-name";
	ERR["unknownNamedCharacterReference"] = "unknown-named-character-reference";
	ERR["missingSemicolonAfterCharacterReference"] = "missing-semicolon-after-character-reference";
	ERR["unexpectedCharacterAfterDoctypeSystemIdentifier"] = "unexpected-character-after-doctype-system-identifier";
	ERR["unexpectedCharacterInUnquotedAttributeValue"] = "unexpected-character-in-unquoted-attribute-value";
	ERR["eofBeforeTagName"] = "eof-before-tag-name";
	ERR["eofInTag"] = "eof-in-tag";
	ERR["missingAttributeValue"] = "missing-attribute-value";
	ERR["missingWhitespaceBetweenAttributes"] = "missing-whitespace-between-attributes";
	ERR["missingWhitespaceAfterDoctypePublicKeyword"] = "missing-whitespace-after-doctype-public-keyword";
	ERR["missingWhitespaceBetweenDoctypePublicAndSystemIdentifiers"] = "missing-whitespace-between-doctype-public-and-system-identifiers";
	ERR["missingWhitespaceAfterDoctypeSystemKeyword"] = "missing-whitespace-after-doctype-system-keyword";
	ERR["missingQuoteBeforeDoctypePublicIdentifier"] = "missing-quote-before-doctype-public-identifier";
	ERR["missingQuoteBeforeDoctypeSystemIdentifier"] = "missing-quote-before-doctype-system-identifier";
	ERR["missingDoctypePublicIdentifier"] = "missing-doctype-public-identifier";
	ERR["missingDoctypeSystemIdentifier"] = "missing-doctype-system-identifier";
	ERR["abruptDoctypePublicIdentifier"] = "abrupt-doctype-public-identifier";
	ERR["abruptDoctypeSystemIdentifier"] = "abrupt-doctype-system-identifier";
	ERR["cdataInHtmlContent"] = "cdata-in-html-content";
	ERR["incorrectlyOpenedComment"] = "incorrectly-opened-comment";
	ERR["eofInScriptHtmlCommentLikeText"] = "eof-in-script-html-comment-like-text";
	ERR["eofInDoctype"] = "eof-in-doctype";
	ERR["nestedComment"] = "nested-comment";
	ERR["abruptClosingOfEmptyComment"] = "abrupt-closing-of-empty-comment";
	ERR["eofInComment"] = "eof-in-comment";
	ERR["incorrectlyClosedComment"] = "incorrectly-closed-comment";
	ERR["eofInCdata"] = "eof-in-cdata";
	ERR["absenceOfDigitsInNumericCharacterReference"] = "absence-of-digits-in-numeric-character-reference";
	ERR["nullCharacterReference"] = "null-character-reference";
	ERR["surrogateCharacterReference"] = "surrogate-character-reference";
	ERR["characterReferenceOutsideUnicodeRange"] = "character-reference-outside-unicode-range";
	ERR["controlCharacterReference"] = "control-character-reference";
	ERR["noncharacterCharacterReference"] = "noncharacter-character-reference";
	ERR["missingWhitespaceBeforeDoctypeName"] = "missing-whitespace-before-doctype-name";
	ERR["missingDoctypeName"] = "missing-doctype-name";
	ERR["invalidCharacterSequenceAfterDoctypeName"] = "invalid-character-sequence-after-doctype-name";
	ERR["duplicateAttribute"] = "duplicate-attribute";
	ERR["nonConformingDoctype"] = "non-conforming-doctype";
	ERR["missingDoctype"] = "missing-doctype";
	ERR["misplacedDoctype"] = "misplaced-doctype";
	ERR["endTagWithoutMatchingOpenElement"] = "end-tag-without-matching-open-element";
	ERR["closingOfElementWithOpenChildElements"] = "closing-of-element-with-open-child-elements";
	ERR["disallowedContentInNoscriptInHead"] = "disallowed-content-in-noscript-in-head";
	ERR["openElementsLeftAfterEof"] = "open-elements-left-after-eof";
	ERR["abandonedHeadElementChild"] = "abandoned-head-element-child";
	ERR["misplacedStartTagForHeadElement"] = "misplaced-start-tag-for-head-element";
	ERR["nestedNoscriptInHead"] = "nested-noscript-in-head";
	ERR["eofInElementThatCanContainOnlyText"] = "eof-in-element-that-can-contain-only-text";
})(ERR || (ERR = {}));
const DEFAULT_BUFFER_WATERLINE = 65536;
var Preprocessor = class {
	constructor(handler) {
		this.handler = handler;
		this.html = "";
		this.pos = -1;
		this.lastGapPos = -2;
		this.gapStack = [];
		this.skipNextNewLine = false;
		this.lastChunkWritten = false;
		this.endOfChunkHit = false;
		this.bufferWaterline = DEFAULT_BUFFER_WATERLINE;
		this.isEol = false;
		this.lineStartPos = 0;
		this.droppedBufferSize = 0;
		this.line = 1;
		this.lastErrOffset = -1;
	}
	get col() {
		return this.pos - this.lineStartPos + Number(this.lastGapPos !== this.pos);
	}
	get codePointStart() {
		return this.pos - Number(this.lastGapPos === this.pos);
	}
	get offset() {
		return this.droppedBufferSize + this.codePointStart;
	}
	getError(code, cpOffset) {
		const { line, col, offset } = this;
		const startCol = col + cpOffset;
		const startOffset = offset + cpOffset;
		return {
			code,
			startLine: line,
			endLine: line,
			startCol,
			endCol: startCol,
			startOffset,
			endOffset: startOffset
		};
	}
	_err(code) {
		if (this.handler.onParseError && this.lastErrOffset !== this.offset) {
			this.lastErrOffset = this.offset;
			this.handler.onParseError(this.getError(code, 0));
		}
	}
	_addGap() {
		this.gapStack.push(this.lastGapPos);
		this.lastGapPos = this.pos;
	}
	_processSurrogate(cp) {
		if (this.pos !== this.html.length - 1) {
			const nextCp = this.html.charCodeAt(this.pos + 1);
			if (!isSurrogatePair(cp) && isSurrogatePair(nextCp)) {
				this.pos++;
				this._addGap();
				return getSurrogatePairCodePoint(cp, nextCp);
			}
		} else if (!this.lastChunkWritten) {
			this.endOfChunkHit = true;
			return CODE_POINTS.EOF;
		}
		this._err(ERR.surrogateInInputStream);
		return cp;
	}
	willDropParsedChunk() {
		return this.pos > this.bufferWaterline;
	}
	dropParsedChunk(keep = 0) {
		if (this.willDropParsedChunk()) {
			const droppedSize = this.offset - this.droppedBufferSize - keep;
			this.html = this.html.substring(droppedSize);
			this.lineStartPos -= droppedSize;
			this.droppedBufferSize += droppedSize;
			this.pos -= droppedSize;
			this.lastGapPos = -2;
			this.gapStack.length = 0;
			if (this.pos > keep) this._addGap();
		}
	}
	write(chunk, isLastChunk) {
		if (this.html.length > 0) this.html += chunk;
		else this.html = chunk;
		this.endOfChunkHit = false;
		this.lastChunkWritten = isLastChunk;
	}
	insertHtmlAtCurrentPos(chunk) {
		this.html = this.html.substring(0, this.pos + 1) + chunk + this.html.substring(this.pos + 1);
		this.endOfChunkHit = false;
	}
	startsWith(pattern, caseSensitive) {
		if (this.pos + pattern.length > this.html.length) {
			this.endOfChunkHit = !this.lastChunkWritten;
			return false;
		}
		if (caseSensitive) return this.html.startsWith(pattern, this.pos);
		for (let i = 0; i < pattern.length; i++) if ((this.html.charCodeAt(this.pos + i) | 32) !== pattern.charCodeAt(i)) return false;
		return true;
	}
	peek(offset) {
		const pos = this.pos + offset;
		if (pos >= this.html.length) {
			this.endOfChunkHit = !this.lastChunkWritten;
			return CODE_POINTS.EOF;
		}
		const code = this.html.charCodeAt(pos);
		return code === CODE_POINTS.CARRIAGE_RETURN ? CODE_POINTS.LINE_FEED : code;
	}
	advance() {
		this.pos++;
		if (this.isEol) {
			this.isEol = false;
			this.line++;
			this.lineStartPos = this.pos;
		}
		if (this.pos >= this.html.length) {
			this.endOfChunkHit = !this.lastChunkWritten;
			return CODE_POINTS.EOF;
		}
		let cp = this.html.charCodeAt(this.pos);
		if (cp === CODE_POINTS.CARRIAGE_RETURN) {
			this.isEol = true;
			this.skipNextNewLine = true;
			return CODE_POINTS.LINE_FEED;
		}
		if (cp === CODE_POINTS.LINE_FEED) {
			this.isEol = true;
			if (this.skipNextNewLine) {
				this.line--;
				this.skipNextNewLine = false;
				this._addGap();
				return this.advance();
			}
		}
		this.skipNextNewLine = false;
		if (isSurrogate(cp)) cp = this._processSurrogate(cp);
		if (!(this.handler.onParseError === null || cp > 31 && cp < 127 || cp === CODE_POINTS.LINE_FEED || cp === CODE_POINTS.CARRIAGE_RETURN || cp > 159 && cp < 64976)) this._checkForProblematicCharacters(cp);
		return cp;
	}
	_checkForProblematicCharacters(cp) {
		if (isControlCodePoint(cp)) this._err(ERR.controlCharacterInInputStream);
		else if (isUndefinedCodePoint(cp)) this._err(ERR.noncharacterInInputStream);
	}
	retreat(count) {
		this.pos -= count;
		while (this.pos < this.lastGapPos) {
			this.lastGapPos = this.gapStack.pop();
			this.pos--;
		}
		this.isEol = false;
	}
};
var TokenType;
(function(TokenType) {
	TokenType[TokenType["CHARACTER"] = 0] = "CHARACTER";
	TokenType[TokenType["NULL_CHARACTER"] = 1] = "NULL_CHARACTER";
	TokenType[TokenType["WHITESPACE_CHARACTER"] = 2] = "WHITESPACE_CHARACTER";
	TokenType[TokenType["START_TAG"] = 3] = "START_TAG";
	TokenType[TokenType["END_TAG"] = 4] = "END_TAG";
	TokenType[TokenType["COMMENT"] = 5] = "COMMENT";
	TokenType[TokenType["DOCTYPE"] = 6] = "DOCTYPE";
	TokenType[TokenType["EOF"] = 7] = "EOF";
	TokenType[TokenType["HIBERNATION"] = 8] = "HIBERNATION";
})(TokenType || (TokenType = {}));
function getTokenAttr(token, attrName) {
	for (let i = token.attrs.length - 1; i >= 0; i--) if (token.attrs[i].name === attrName) return token.attrs[i].value;
	return null;
}
const c1 = [
	8364,
	0,
	8218,
	402,
	8222,
	8230,
	8224,
	8225,
	710,
	8240,
	352,
	8249,
	338,
	0,
	381,
	0,
	0,
	8216,
	8217,
	8220,
	8221,
	8226,
	8211,
	8212,
	732,
	8482,
	353,
	8250,
	339,
	0,
	382,
	376
];
function isInvalidCodePoint(codePoint) {
	return codePoint === 0 || codePoint >= 55296 && codePoint <= 57343 || codePoint > 1114111;
}
function replaceCodePoint(codePoint) {
	if (isInvalidCodePoint(codePoint)) return 65533;
	if (codePoint >= 128 && codePoint <= 159) return c1[codePoint - 128] || codePoint;
	return codePoint;
}
const htmlDecodeData = ["Q=\u00A8`p0AEligMPacutebrevecircyfrgravelphamacrndogonpfpplyFunctionringscrsigntildeumlBackslashrvwedcyecausernoullistafropfrevescrumpeqCHcyOPYacutepitalDifferentialDyleyscaronedilirconintdotedillanterDotfrhiircleDotMinusPlusTimeslockwiseContourIntegralseCurlyDoubleQuoteQuoteolonengruentinttourIntegralpfroductunterClockwiseContourIntegralrossscrupCapDDotrahdJcyScyZcyaggerrrshvcaronyeltafriacriticalAcuteDotubleAcuteGraveTildemondfferentialDopftDotEqualubleContourIntegralDotwnArrowLeftArrowRightArrowTeeongLeftArrowRightArrowRightArrowRightArrowTeeUpArrowDownArrowVerticalBarwnArrowBarUpArrowBreveLeftRightVectorTeeVectorVectorBarRightTeeVectorVectorBarTeeArrowarrowscrtrokENGTHacutecaronircydotfrgravelementmacrptySmallSquareVerySmallSquareogonpfpsilonqualTildeilibriumscrimtaumlxistsponentialEFcyfrilledSmallSquareVerySmallSquareopfrAlluriertrfscrGJcyTammadbrevecedilircydotfrgopfreaterEqualLessFullEqualGreaterLessSlantEqualTildescrtHARDcyacektcircfrilbertSpaceopfrizontalLinescrtrokumpDownHumpEqualIEcyJligOcyacutecircydotfrgravemacrginaryIpliesntegralrsectionvisibleCommaTimesogonpftascrtildeukcymlJcircyfropfscrercyukcyKHcyJcyappacedilyfropfscrLJcyTacutembdangplacetrfrrcaronedilyeftAngleBracketrrowBarRightArrowCeilingDoubleBracketwnTeeVectorVectorBarFloorRightArrowVectorTeeArrowVectorriangleBarEqualUpDownVectorTeeVectorVectorBarVectorBararrowrightarrowssEqualGreaterFullEqualGreaterLessSlantEqualTildefrleftarrowmidotongLeftArrowRightArrowRightArrowleftarrowrightarrowrightarrowpfwerLeftArrowRightArrowscrhtroktMapcyediumSpacellintrffrinusPlusopfscruNJcyacutecaronedilyegativeMediumSpaceThickSpacenSpaceVeryThinSpacestedGreaterGreaterLessLesswLinefroBreaknBreakingSpacepftCongruentupCapDoubleVerticalBarElementqualTildexistsGreaterEqualFullEqualGreaterLessSlantEqualTildeHumpDownHumpEqualLeftTriangleBarEqualssEqualGreaterLessSlantEqualTildeNestedGreaterGreaterLessLessPrecedesEqualSlantEqualReverseElementightTriangleBarEqualSquareSubsetEqualpersetEqualubsetEqualcceedsEqualSlantEqualTildepersetEqualTildeEqualFullEqualTildeVerticalBarscrtildeuOEligacutecircydblacfrgravemacregaicronopfpenCurlyDoubleQuoteQuoterscrlashtildemesumlverBarraceketParenthesisPartialDcyfrhiilusMinusoincareplanepfrecedesEqualSlantEqualTildeimeoductportionalscriQUOTfropfscrRBarrEGacutengrrtlcaronedilyeverseElementquilibriumUpEquilibriumfrhoightAngleBracketrrowBarLeftArrowCeilingDoubleBracketwnTeeVectorVectorBarFloorTeeArrowVectorriangleBarEqualUpDownVectorTeeVectorVectorBarVectorBararrowopfundImpliesrightarrowscrhuleDelayedSHCHcycyOFTcyacutecaronedilircyfrhortDownArrowLeftArrowRightArrowUpArrowigmamallCircleopfqrtuareIntersectionSubsetEqualpersetEqualUnionscrtarubsetEqualcceedsEqualSlantEqualTildehThatmpersetEqualsetTHORNRADESHcycyabucaronedilyfrhereforetaickSpacenSpaceildeEqualFullEqualTildeopfripleDotscrtrokUacuterrocirbrcyevecircydblacfrgravemacrnderBarraceketParenthesisionPlusogonpfpArrowBarDownArrowDownArrowEquilibriumTeeArrowarrowdownarrowperLeftArrowRightArrowsilonringscrtildeumlVDashbarcydashleerbarticalBarLineSeparatorTildeyThinSpacefropfscrvdashWcircedgefropfscrXfriopfscrYAcyIcyUcyacutecircyfropfscrumlZHcyacutecaronydoteroWidthSpacetafropfscraacutebrevecEdircuteyeligfrgravelefsymphphamacrlgpndanddslopevgelemsdaabcdefghrtvbdsphtzarrogonpfpEacireidosproxeqringscrtympeqtildeumlwconintintbNotackcongepsilonprimesimeqrveewedgebrktbrkcongydquoecausemptyvpsirnoutahweenfrigcapircupodotplustimessqcuptartriangledownupuplusveewedgekarowlacklozengesquaretriangledownleftrightnkk12434ocknequivotopfttomwtiexDLRlrHDUduULRlrVHLRhlrboxdLRlrhDUduminusplustimesuLRlrvHLRhlrprimerevevbarscremiimeolbhsubulletmpEeqcacutepandbrcupcapupdotsretoncapsronedilircupssmdotedilmptyvnterdotfrhcyeckmarkiirEceqlearrowleftrightdRSastcircdashefnintmidscirlubsuitoloneqmmatpfnlementxesngdotintpfrodysrrarrossscrubepetdotudarrlreprsclarrppbrcapcapupdotorsrarrmlyeqprecsuccveewedgerenvearrowleftrightveewedwconintintylctydArrHaraggerlethrrshvbkarowlaccaronydaggerrrotseqegltamptyvfishtrharlriamondsuitsegammasinvideontimesonxjcylcornropollarpfteqdotminusplussquareublebarwedgewnarrowdownarrowsharpoonleftrightrbkarowcornropscryoltroktdotrifuarrharwanglezcyigrarreDDototacutestercaronircolonydotefDotrgravesdotlinterslsdotmacrptysetvsp134ngspogonpfparsllussilonvqcircolonsimlantgtrlessualsestivDDvparslrDotarrscrdotimtahumlroxclistpectationonentialefallingdotseqcyemalefiligligligriligjliglatligtnsnofopfrallkvpartintrac123456823534584556878slownscrgElacutemmadpbrevecircydotelqqslantsccdotollesfrggimeljcylEajnEapproxeqqsimopfravescrimeltccirdotlParquestrapproxrrdoteqlessqlesslesssimvertneqqnEhArrairsplfmiltrdcyrcirwbarcirceartsuitlliprconfrksearowwarowoarrmthtokleftarrowrightarrowpfrbarscrlashtrokybullpheniacutecircyecyxclffrgraveiiintntnfinotajligmacrgelinepartthofpedncarefintieodottcalegersrcallarhkprodocygonpftaprodquestscrinEdotsvvtildeukcymljcircyfrmathopfscrercyukcykappavcedilyfrgreenhcyjcyopfscrlAarrrrtailBarrEgHaracuteemptyvgranmbdangdlepquorrbfsfshklpplsimtltailesbarrbrkracekkeslducaronedililubydcaquorrdharusharsheftarrowtailharpoondownupleftarrowsrightarrowsharpoonssquigarrowthreetimesgqqslantsccdotorgessapproxdoteqgtrqgtrgtrsimfishtloorrgEhardulblkjcylarrcornerhardtrimidotoustachenEapproxeqqsimoangrrbrkngleftarrowrightarrowmapstorightarrowoparrowleftrightparflustimeswastbarzengefparltrarrcornerhardmtrisaquocrhimegqbuortroktccirdothreeimeslarrquestrPariefurdsharuharvertneqqnEmDDotacrletesepstodownleftuprkercommaydasheasuredanglefrhoicrodastcirdotnusbdulcpdrnplusodelspfpscrtposultimapmapnGgtvLeftarrowrightarrowltvRightarrowVDashdashablacutengpEidosproxturalsbspumpecapronedilongdotupydasheArrarhkrowdotquivsearimxistsfrgEeqqslantssimtrhArrarrparisdvjcylArrEarrdreftarrowrightarrowqqslantsssimtriemidopftinEdotvabcnivabcparallelsltolintrcueeceqrArrarrcwightarrowtriesccueerhortmidparallelimeqmidparqsubepeubEeseteqqcceqpEeseteqqtglildelgrianglelefteqrightequmerospvDashHarrapdashgetinfinlArretrierArrtriesimwArrarhkrownearoSacutestcircydashblacivotsoldeligfcirrgonravethbarmintlarrcirrossinetmacregaicrondnusopfparerplusrarrderoffmigoforslopevscrlasholtildemesasumlvbarparallelsimltcyercntiodmilptenkfrhivmmatoneitchforkvlanckhkvusacirbcirdouemnsimtwomointintpfundrEapcueecapproxcurlyeqeqnapproxeqqsimsimimesnEapsimodfalarlinesurfptosimurelscriuncspqfrintopfprimescruaternionsintesteqotrAarrrrtailBarrHaraceutedicemptyvngdelequorrapbfscfshklpplsimtlwtailionalsbarrbrkracekkeslducaronedililubydcaldharquorshealinepartsctgfishtloorrhardulovightarrowtailharpoondownupleftarrowsharpoonsrightarrowssquigarrowthreetimesngsingdotseqlarrharmmoustachenmidoangrrbrkparflustimespargtpolintrarrsaquocrhqbuorthreeimesriefltriuluharxsacutebquocEaproncueedilircnEapsimpolintsimydotbeeArrarhkrowctmiswartminusnxtfrownharpchcyyortmidparallelyigmafvmdoteqgElEneplusrarrlarrmallsetminusshpeparslidletesoftcylbarpfpadesuitrqcapsupssubeseteqpesetequareffrarrscretmnmiletarftarfraightepsilonphinsubEdotedotmultnEeplusrarrseteqqneqqimubpccapproxcurlyeqeqnapproxeqqsimsimmngp123EdotsubedothsolublarrmultnEeplusseteqqneqqimubpwArrarhkrownwarzligtargetubrkcaronedilydotelrecfrhere4foretasymvickapproxsimnspkapsimornildemesbardntoeapbotcirforksaprimeradeiangledownlefteqqrighteqdoteminusplussbtimepeziumscryhcytrokwixtoheadleftarrowrightarrowuArrHaracuterrbrcyevecircydarrblacharfishtrgraveharlrblklcornerroptrimacrlogonpfparrowdownarrowharpoonleftrightlussihlonuparrowsrcornerropingtriscrtdotilderifuarrmlwanglevArrBarvDashangrtrepsilonkappanothingphiiroptorhosigmaubsetneqqpsetneqqthetariangleleftrightcydasheebareqlliprbartfrltrinsubpopfproprtriscrubnEepnEezigzagwcircedbargeqierpfropfpreathscrxcapircupdtrifrhArrarrilArrarrmapnisodotpflustimerArrarrscrqcupuplustriveewedgeyacuteycircyenfricyopfscrucymlzacutecaronydoteetrftafrhcyigrarropfscrwjnjC(D%D($(D'%$$ED($'$'$%$'%E$/D'$F%'D(D&#,%%&&$%$)%+%%$E$F$'$&$(#'D&$(%$&4%($(E'%&%($&$)%*$%$%$+)()')($:&5-($'($%*&&&/%%&)%@$'$F$%&&#%%)$&$&$&$(%%%&$(%$$%&%$E$2.&0,.(.(&'%.$F%$&&&(%6)&+*),---&*/1---)-.&)*+,).%*,&,*'('2+,+)1&'1,)2&'&*('($F%'#&D%D($(E&%$$&$ED($)$'%1(2$'%E$)$'((&+$&%%$%D&$(%-#&$E$3)2$F%'%+$&#'D$$'($$($(%&%$$&$E$$$F$./'*,***'*-*($F$$#)$'%$$'$%$.$&%/$&%'$.'(#'$'$&D(D'%$$&$%D($$%&&*%($%&('+%/,($'%E%%$&$($'E%#(%$$E$F$F%'$'#'$&$'$(%$$E$F$F#'D$$(%'%%%+%%$(%'%$$2(',&,-'*'0).+)1&'('-,)'&*(*)(*/&/('/),))/&')-&'('-%1','*'''-'($E$$%+$($/+-'-',+-'-%E%/(-$&%$%'$$#&$%$-%*$E$+$F$&$$#'$($(%'%$$5+-.)+0%5)+%($E$)%1%%%$&,'(&4&*''+H'(&*-(-L-J-'-M-(&O*H&/2F2((%*(***G*M*(&W,K&+.H.-&1'/3F3(&O2(.I4('H,(().H.-.H(I.(&(+(+,+(&.$FD($$#(D(D'%$$($ED($'%&%($F$6,($$$FE'D(&&D&$)('+&'.#+$%$E$%$$$+$/%%$$%)+(+-+(%&%(&*-%$F%$C'$E$&$F#(D%$(%%%%'%$(%'%$$$%/+-*0$%$%$3)'-&-,(*(0*.,)2&(((&+(+))*0&0((/*,*)0&().&(($&%-$-$&%$$-#)%%$($($$%'%'%&%$$E$0(,(-(*$'$-$F$&%')/))/(+)1()($F$&$%&&)(%)+(+-+(&(%$%$&(+(&&C($'$'%%$%%$$(%'%$$E$+&%%K&)$'(((,(($F$+$F%'C)%%''$'&&D'%$$($ED($'$*)',&(.%&('$'%E$)*&*,%,%.%&((%(%,%/(-%%'&$'$F$(D&#($&$%$'($$%%'&$'*+'+,+(&-$E$F$F$(#($'$E$F$F#F$$$F$F#'$&$&D($'%$$E$F$F$&#'$($(%$$&$0%%$%$&$FC)$($$%D%$E&E&%$D'$$%DD($)&%%&$'&%E$$%&&&$&(&$%$&$&%&&)%*$*$*$*$*$*$*$&%(%*$&&'$&'$'%E$$%$%'%$%%%%%')%D'$F%$%&(%D(D&$*%&#'$*'*'('&*%%'&&)%$&''$'%$$'$()$%(%&%'%%&$&'$E$('&'%&''''(&('&&/.%&(&&&($($.()(+0'0'0(&%%&'$&%%&$E&G%%$F%$&&%'%&'$'$'$&$'$'$'$'$&%'$'$'$&$'$'$'$'$'$'$&&&%'$'$'$&$'$'$'$'$&(&'&(&%'$'$'$&$'$'$'$'$'$'$$($'E'$F%&%%'$%%'$''$&'%%%'$'$($#)%$&&&(&&'%&&&D%&&%$'&&E'%&%&(%$&D'%(E%'($E$&%&('%$$%&$&$'%'..()%*$*&*'*'&$&(&&&'$'(&$'($)$%&($&$'%'))&%%'&&&%E&&F$'%$'%&$F%%'$&$'$$'$))$%&&%%')$%$&(&&'%&&&%&D%')$&+*'(&((F&&.-(%&%&$*%&$(#'$&$(%'%%%%'$$)%&$(%$$$%(&%%(D%%&%($(%D$''$$&'&*''$%$%(%&%$F&)*&&$&$(&&$(%E%$&%(&&(&'&)%/%*'-'..($*%'&&$F&$%%%'$'%%'$$'%&$)$&%)#(%%D(%'$(%%G$%'%$$&$$$'%D$$E'%$&&$$%)%$%$&&$'%&(&($%%'%($$%%%$'%E$&'%%&%%'&'$$(&'%&&**'%'&&&%(%%)$'%&$&%&%%$%E$D&%%$&%&%,&,#0$%$($(%&&&%D$'$G$&%&%&$&$F%'&$'$$*D(($H$($($($'%($G%($($'%'%($'%&%%&$F#%%$$(%&($%$$($'%$$&$$%$%$&$&(%$&%&&)$*$&D'%$E$$%$$'$&$$%$%$%$$%%%''%$&$'$%&$F$'$&%%'$'$D$%%&%%&%'%(%*'%&&&)((&'&&$K%E#'$(%%%'%'&$'&'$$&$'$()&%'%'$E$*&($'%'%.'-%E%'$F%'%'$(%'C)$$E&%$$&E&$%%DD($$%'&%%'%&$'$'&%''''&%%%%&$$%'%&(&%'%$&&&(''&(&'$&%&%E%%$'D($F%%'$'&'$($'$$$%'$'E%#(%$$E$'$F$F%'$'#(($$(%$$E$($&$&$F$F#(%%%'$'$$%$$&$(%)%'%'%%'$'%%$E&%%'$(%'%'%'%'%'&'%%$&&&$'D$'%&%'($&%'&)$$(%'&%%%%$$&%&($%(&(%%$$%*,''..%'-'-1$,+,-'-%$%$&$&(%$&%&&)$*$&D'%&*'&'()''&'&$(%'%D$$%$$''$($%&$&$$%&%)%'%&$(%')'$%%%''%$&$'$%&$'&%%&%.+-')'-%.,(%&&D&&%(%'&&%$&'&$$&'%$'%)%&($%$%&$(%E%$%%'$'$%%&%($%'D$%%&%%&%'%'%'%(%'&$'$'$$*&'$K%E#(D&%%&$'&%$&&)')')%%'$(%$$'$/$E$%D'%$&&&&F&%&($($)$$&%%$($(%E$$$F%'$$%)%&#F%D&D$,(-%D%D&D$-$(%'$'%'%E%$&D&E&%&'%&(%*$D&%F(D$&&&%'%&(F%%%$$'$$%&%''$(%%F%'%'&E%')$$E$E%$&$'D'H&D%&%$&$$'%&%&$$%$&$%$$&$'%D%&%%%$&*(-&$'D'H&D'$%&%$&%($$&$FE$&%(D(F(%)$)$&%(%)$)$$&'('E'D%(%$&&&D'$(E$'%&(D(D%,%&($$%&&&D&D%*)+%%'$($%&%&%((%%%'D'$'F*%,D&%(E&$'D'$'F*%,D$&E'%%%.0%,(1%$$%$&&&%$(%'%E%'%E&D%(%'&D&D'F%'&G%F$'%''$(%%'#%D(%%$&G$%$$'%'%%%%%'$'$'%D$&E'%$$'%$$&$'%&&'%&%$$'%&%(&$&&$F$&%&%&$$%&%$&%(%F$F$%'%%%(%$$&E'%%D(&&)%D&$'#&F$''&&'$&$$%$(&&&&&$&'$E$%&$%'%&$$%*%$$()$'%%%'''$'&'%($'$G%'&'&$$$*%EE&$$%$%%%&%$&$')'*'%'*(&(&'&%&($%%&%&&%%&(''''&$'%%&%'$F%$$(#F$&$F$($F$-'&%&(%E%#(%%%'$'$&$F&&%&%)%%'$'$'%E&%%'%'$(%'$'%'%'%'%'&'%'$%'&%('$'%&%'($&%'&)$$(%'&%%%%$$&%(%&($%%$&'&'''$%%E$$(%'%D$''$($%$&$$,-'(./%(-,+(.(-(-%%%-$'%&%$$()'$'$'&%%&%&&D&&%($&'%%)$'$(%E%$%%&%($$(%'%%'$'$''$)$$#)$'$$%$%%&&%&%$&&%&%%&%&&%)%&%$$&'$'$$'%''$(%E%%%%'%)'$%%$E&&$'%'&$%)(+E$$'($($%$&&&$'$&$'$&$'$&%&'&'$'$/&&%)%%&%%$&$'D$(%$&$'%%E$()&&$$'(D&%(D%&($(&+%'$($(&+%%$&&($&$$'$F%'%'%'$&'$%0+&&%$%&$&&&$'&&'&%'$&'&'&&)%+$)&,$'%'%($%%')'*'%'*(&(&'&%$%%%$F$F$F$&$&&'&&$'&&'(%&'&'&%'$&'&&)%+$)&,$'%'%($$'%''$(%%'D'#)%$$&$(%'%$$&$($E$(('&%(&($%,(&&&%&&&E&$'E&($)%($%%$&%$&&&&&D'&%%$($'%)+'+'/%+$+(0%&&&$&(&'&%&'%)$F&$%&%'$'%1*-#'$&D(%%$'&&D'%$$'%'%&$(%DD($''$%&$()%&&%&$'E$$'%E$)%,%.,(%&%%'$'&%+$()%&&%&%&$F$'%'%%'$$'E%$)#'$&'$$'$(%+&(&*&&'$'(&$'%&('K/D(J/D&('..($%$'$%&&&%%'%'&$$E$'$G'D$F$'$'$F%G(D&F(D$)#($(&%($%'$E$F$$$$%'$F#'%&%%$'$E$'%&$$$'%&$&$&$'%E&&%'$'%&$F%'$(%&$&$(C)&$$'%$D%$E$&$F$F$&E%#)$(%$$&$(%%$E$&$)$F$F$%%%0@0000H8H40H000047P00P@001000@0B0HP@:H9T8P000LB8d@800@I0<110000QQ8400P10030005940@410020000Q02000@0200000@P0101@8000440400000000808000000000@00000000P`0000000040400@0004<000000000008000030000000000P020T400020@0@00000000000000000000000000P0000000400400000400220080000100000000000000000P000000000000P000000@00402000000000@00000000000000000000040000000000000", "\u00C6&\u00C1\u0102\u00C2\u0410\u{1D504}\u00C0\u0391\u0100\u2A53\u0104\u{1D538}\u2061\u00C5\u{1D49C}\u2254\u00C3\u00C4\u2216\u2AE7\u2306\u0411\u2235\u212C\u0392\u{1D505}\u{1D539}\u02D8\u212C\u224E\u0427\u00A9\u0106\u22D2\u2145\u212D\u010C\u00C7\u0108\u2230\u010A\u00B8\u00B7\u212D\u03A7\u2299\u2296\u2295\u2297\u2232\u201D\u2019\u2237\u2A74\u2261\u222F\u222E\u2102\u2210\u2233\u2A2F\u{1D49E}\u22D3\u224D\u2145\u2911\u0402\u0405\u040F\u2021\u21A1\u2AE4\u010E\u0414\u2207\u0394\u{1D507}\u00B4\u02D9\u02DD`\u02DC\u22C4\u2146\u{1D53B}\u00A8\u20DC\u2250\u222F\u00A8\u21D3\u21D0\u21D4\u2AE4\u27F8\u27FA\u27F9\u21D2\u22A8\u21D1\u21D5\u2225\u2193\u2913\u21F5\u0311\u2950\u295E\u21BD\u2956\u295F\u21C1\u2957\u22A4\u21A7\u21D3\u{1D49F}\u0110\u014A\u00D0\u00C9\u011A\u00CA\u042D\u0116\u{1D508}\u00C8\u2208\u0112\u25FB\u25AB\u0118\u{1D53C}\u0395\u2A75\u2242\u21CC\u2130\u2A73\u0397\u00CB\u2203\u2147\u0424\u{1D509}\u25FC\u25AA\u{1D53D}\u2200\u2131\u2131\u0403>\u0393\u03DC\u011E\u0122\u011C\u0413\u0120\u{1D50A}\u22D9\u{1D53E}\u2265\u22DB\u2267\u2AA2\u2277\u2A7E\u2273\u{1D4A2}\u226B\u042A\u02C7^\u0124\u210C\u210B\u210D\u2500\u210B\u0126\u224E\u224F\u0415\u0132\u0401\u00CD\u00CE\u0418\u0130\u2111\u00CC\u2111\u012A\u2148\u21D2\u222C\u222B\u22C2\u2063\u2062\u012E\u{1D540}\u0399\u2110\u0128\u0406\u00CF\u0134\u0419\u{1D50D}\u{1D541}\u{1D4A5}\u0408\u0404\u0425\u040C\u039A\u0136\u041A\u{1D50E}\u{1D542}\u{1D4A6}\u0409<\u0139\u039B\u27EA\u2112\u219E\u013D\u013B\u041B\u27E8\u2190\u21E4\u21C6\u2308\u27E6\u2961\u21C3\u2959\u230A\u2194\u294E\u22A3\u21A4\u295A\u22B2\u29CF\u22B4\u2951\u2960\u21BF\u2958\u21BC\u2952\u21D0\u21D4\u22DA\u2266\u2276\u2AA1\u2A7D\u2272\u{1D50F}\u22D8\u21DA\u013F\u27F5\u27F7\u27F6\u27F8\u27FA\u27F9\u{1D543}\u2199\u2198\u2112\u21B0\u0141\u226A\u2905\u041C\u205F\u2133\u{1D510}\u2213\u{1D544}\u2133\u039C\u040A\u0143\u0147\u0145\u041D\u200B\u200B\u200B\u200B\u226B\u226A\n\u{1D511}\u2060\u00A0\u2115\u2AEC\u2262\u226D\u2226\u2209\u2260\u2242\u0338\u2204\u226F\u2271\u2267\u0338\u226B\u0338\u2279\u2A7E\u0338\u2275\u224E\u0338\u224F\u0338\u22EA\u29CF\u0338\u22EC\u226E\u2270\u2278\u226A\u0338\u2A7D\u0338\u2274\u2AA2\u0338\u2AA1\u0338\u2280\u2AAF\u0338\u22E0\u220C\u22EB\u29D0\u0338\u22ED\u228F\u0338\u22E2\u2290\u0338\u22E3\u2282\u20D2\u2288\u2281\u2AB0\u0338\u22E1\u227F\u0338\u2283\u20D2\u2289\u2241\u2244\u2247\u2249\u2224\u{1D4A9}\u00D1\u039D\u0152\u00D3\u00D4\u041E\u0150\u{1D512}\u00D2\u014C\u03A9\u039F\u{1D546}\u201C\u2018\u2A54\u{1D4AA}\u00D8\u00D5\u2A37\u00D6\u203E\u23DE\u23B4\u23DC\u2202\u041F\u{1D513}\u03A6\u03A0\u00B1\u210C\u2119\u2ABB\u227A\u2AAF\u227C\u227E\u2033\u220F\u2237\u221D\u{1D4AB}\u03A8\"\u{1D514}\u211A\u{1D4AC}\u2910\u00AE\u0154\u27EB\u21A0\u2916\u0158\u0156\u0420\u211C\u220B\u21CB\u296F\u211C\u03A1\u27E9\u2192\u21E5\u21C4\u2309\u27E7\u295D\u21C2\u2955\u230B\u22A2\u21A6\u295B\u22B3\u29D0\u22B5\u294F\u295C\u21BE\u2954\u21C0\u2953\u21D2\u211D\u2970\u21DB\u211B\u21B1\u29F4\u0429\u0428\u042C\u015A\u2ABC\u0160\u015E\u015C\u0421\u{1D516}\u2193\u2190\u2192\u2191\u03A3\u2218\u{1D54A}\u221A\u25A1\u2293\u228F\u2291\u2290\u2292\u2294\u{1D4AE}\u22C6\u22D0\u22D0\u2286\u227B\u2AB0\u227D\u227F\u220B\u2211\u22D1\u2283\u2287\u22D1\u00DE\u2122\u040B\u0426	\u03A4\u0164\u0162\u0422\u{1D517}\u2234\u0398\u205F\u200A\u2009\u223C\u2243\u2245\u2248\u{1D54B}\u20DB\u{1D4AF}\u0166\u00DA\u219F\u2949\u040E\u016C\u00DB\u0423\u0170\u{1D518}\u00D9\u016A_\u23DF\u23B5\u23DD\u22C3\u228E\u0172\u{1D54C}\u2191\u2912\u21C5\u2195\u296E\u22A5\u21A5\u21D1\u21D5\u2196\u2197\u03D2\u03A5\u016E\u{1D4B0}\u0168\u00DC\u22AB\u2AEB\u0412\u22A9\u2AE6\u22C1\u2016\u2016\u2223|\u2758\u2240\u200A\u{1D519}\u{1D54D}\u{1D4B1}\u22AA\u0174\u22C0\u{1D51A}\u{1D54E}\u{1D4B2}\u{1D51B}\u039E\u{1D54F}\u{1D4B3}\u042F\u0407\u042E\u00DD\u0176\u042B\u{1D51C}\u{1D550}\u{1D4B4}\u0178\u0416\u0179\u017D\u0417\u017B\u200B\u0396\u2128\u2124\u{1D4B5}\u00E1\u0103\u223E\u223E\u0333\u223F\u00E2\u00B4\u0430\u00E6\u2061\u{1D51E}\u00E0\u2135\u2135\u03B1\u0101\u2A3F&\u2227\u2A55\u2A5C\u2A58\u2A5A\u2220\u29A4\u2220\u2221\u29A8\u29A9\u29AA\u29AB\u29AC\u29AD\u29AE\u29AF\u221F\u22BE\u299D\u2222\u00C5\u237C\u0105\u{1D552}\u2248\u2A70\u2A6F\u224A\u224B'\u2248\u224A\u00E5\u{1D4B6}*\u2248\u224D\u00E3\u00E4\u2233\u2A11\u2AED\u224C\u03F6\u2035\u223D\u22CD\u22BD\u2305\u2305\u23B5\u23B6\u224C\u0431\u201E\u2235\u2235\u29B0\u03F6\u212C\u03B2\u2136\u226C\u{1D51F}\u22C2\u25EF\u22C3\u2A00\u2A01\u2A02\u2A06\u2605\u25BD\u25B3\u2A04\u22C1\u22C0\u290D\u29EB\u25AA\u25B4\u25BE\u25C2\u25B8\u2423\u2592\u2591\u2593\u2588=\u20E5\u2261\u20E5\u2310\u{1D553}\u22A5\u22A5\u22C8\u2557\u2554\u2556\u2553\u2550\u2566\u2569\u2564\u2567\u255D\u255A\u255C\u2559\u2551\u256C\u2563\u2560\u256B\u2562\u255F\u29C9\u2555\u2552\u2510\u250C\u2500\u2565\u2568\u252C\u2534\u229F\u229E\u22A0\u255B\u2558\u2518\u2514\u2502\u256A\u2561\u255E\u253C\u2524\u251C\u2035\u02D8\u00A6\u{1D4B7}\u204F\u223D\u22CD\\\u29C5\u27C8\u2022\u2022\u224E\u2AAE\u224F\u224F\u0107\u2229\u2A44\u2A49\u2A4B\u2A47\u2A40\u2229\uFE00\u2041\u02C7\u2A4D\u010D\u00E7\u0109\u2A4C\u2A50\u010B\u00B8\u29B2\u00A2\u00B7\u{1D520}\u0447\u2713\u2713\u03C7\u25CB\u29C3\u02C6\u2257\u21BA\u21BB\u00AE\u24C8\u229B\u229A\u229D\u2257\u2A10\u2AEF\u29C2\u2663\u2663:\u2254\u2254,@\u2201\u2218\u2201\u2102\u2245\u2A6D\u222E\u{1D554}\u2210\u00A9\u2117\u21B5\u2717\u{1D4B8}\u2ACF\u2AD1\u2AD0\u2AD2\u22EF\u2938\u2935\u22DE\u22DF\u21B6\u293D\u222A\u2A48\u2A46\u2A4A\u228D\u2A45\u222A\uFE00\u21B7\u293C\u22DE\u22DF\u22CE\u22CF\u00A4\u21B6\u21B7\u22CE\u22CF\u2232\u2231\u232D\u21D3\u2965\u2020\u2138\u2193\u2010\u22A3\u290F\u02DD\u010F\u0434\u2146\u2021\u21CA\u2A77\u00B0\u03B4\u29B1\u297F\u{1D521}\u21C3\u21C2\u22C4\u22C4\u2666\u2666\u00A8\u03DD\u22F2\u00F7\u00F7\u22C7\u22C7\u0452\u231E\u230D$\u{1D555}\u02D9\u2250\u2251\u2238\u2214\u22A1\u2306\u2193\u21CA\u21C3\u21C2\u2910\u231F\u230C\u{1D4B9}\u0455\u29F6\u0111\u22F1\u25BF\u25BE\u21F5\u296F\u29A6\u045F\u27FF\u2A77\u2251\u00E9\u2A6E\u011B\u2256\u00EA\u2255\u044D\u0117\u2147\u2252\u{1D522}\u2A9A\u00E8\u2A96\u2A98\u2A99\u23E7\u2113\u2A95\u2A97\u0113\u2205\u2205\u2205\u2003\u2004\u2005\u014B\u2002\u0119\u{1D556}\u22D5\u29E3\u2A71\u03B5\u03B5\u03F5\u2256\u2255\u2242\u2A96\u2A95=\u225F\u2261\u2A78\u29E5\u2253\u2971\u212F\u2250\u2242\u03B7\u00F0\u00EB\u20AC!\u2203\u2130\u2147\u2252\u0444\u2640\uFB03\uFB00\uFB04\u{1D523}\uFB01fj\u266D\uFB02\u25B1\u0192\u{1D557}\u2200\u22D4\u2AD9\u2A0D\u00BD\u2153\u00BC\u2155\u2159\u215B\u2154\u2156\u00BE\u2157\u215C\u2158\u215A\u215D\u215E\u2044\u2322\u{1D4BB}\u2267\u2A8C\u01F5\u03B3\u03DD\u2A86\u011F\u011D\u0433\u0121\u2265\u22DB\u2265\u2267\u2A7E\u2A7E\u2AA9\u2A80\u2A82\u2A84\u22DB\uFE00\u2A94\u{1D524}\u226B\u22D9\u2137\u0453\u2277\u2A92\u2AA5\u2AA4\u2269\u2A8A\u2A8A\u2A88\u2A88\u2269\u22E7\u{1D558}`\u210A\u2273\u2A8E\u2A90>\u2AA7\u2A7A\u22D7\u2995\u2A7C\u2A86\u2978\u22D7\u22DB\u2A8C\u2277\u2273\u2269\uFE00\u2269\uFE00\u21D4\u200A\u00BD\u210B\u044A\u2194\u2948\u21AD\u210F\u0125\u2665\u2665\u2026\u22B9\u{1D525}\u2925\u2926\u21FF\u223B\u21A9\u21AA\u{1D559}\u2015\u{1D4BD}\u210F\u0127\u2043\u2010\u00ED\u2063\u00EE\u0438\u0435\u00A1\u21D4\u{1D526}\u00EC\u2148\u2A0C\u222D\u29DC\u2129\u0133\u012B\u2111\u2110\u2111\u0131\u22B7\u01B5\u2208\u2105\u221E\u29DD\u0131\u222B\u22BA\u2124\u22BA\u2A17\u2A3C\u0451\u012F\u{1D55A}\u03B9\u2A3C\u00BF\u{1D4BE}\u2208\u22F9\u22F5\u22F4\u22F3\u2208\u2062\u0129\u0456\u00EF\u0135\u0439\u{1D527}\u0237\u{1D55B}\u{1D4BF}\u0458\u0454\u03BA\u03F0\u0137\u043A\u{1D528}\u0138\u0445\u045C\u{1D55C}\u{1D4C0}\u21DA\u21D0\u291B\u290E\u2266\u2A8B\u2962\u013A\u29B4\u2112\u03BB\u27E8\u2991\u27E8\u2A85\u00AB\u2190\u21E4\u291F\u291D\u21A9\u21AB\u2939\u2973\u21A2\u2AAB\u2919\u2AAD\u2AAD\uFE00\u290C\u2772{[\u298B\u298F\u298D\u013E\u013C\u2308{\u043B\u2936\u201C\u201E\u2967\u294B\u21B2\u2264\u2190\u21A2\u21BD\u21BC\u21C7\u2194\u21C6\u21CB\u21AD\u22CB\u22DA\u2264\u2266\u2A7D\u2A7D\u2AA8\u2A7F\u2A81\u2A83\u22DA\uFE00\u2A93\u2A85\u22D6\u22DA\u2A8B\u2276\u2272\u297C\u230A\u{1D529}\u2276\u2A91\u21BD\u21BC\u296A\u2584\u0459\u226A\u21C7\u231E\u296B\u25FA\u0140\u23B0\u23B0\u2268\u2A89\u2A89\u2A87\u2A87\u2268\u22E6\u27EC\u21FD\u27E6\u27F5\u27F7\u27FC\u27F6\u21AB\u21AC\u2985\u{1D55D}\u2A2D\u2A34\u2217_\u25CA\u25CA\u29EB(\u2993\u21C6\u231F\u21CB\u296D\u200E\u22BF\u2039\u{1D4C1}\u21B0\u2272\u2A8D\u2A8F[\u2018\u201A\u0142<\u2AA6\u2A79\u22D6\u22CB\u22C9\u2976\u2A7B\u2996\u25C3\u22B4\u25C2\u294A\u2966\u2268\uFE00\u2268\uFE00\u223A\u00AF\u2642\u2720\u2720\u21A6\u21A6\u21A7\u21A4\u21A5\u25AE\u2A29\u043C\u2014\u2221\u{1D52A}\u2127\u00B5\u2223*\u2AF0\u00B7\u2212\u229F\u2238\u2A2A\u2ADB\u2026\u2213\u22A7\u{1D55E}\u2213\u{1D4C2}\u223E\u03BC\u22B8\u22B8\u22D9\u0338\u226B\u20D2\u226B\u0338\u21CD\u21CE\u22D8\u0338\u226A\u20D2\u226A\u0338\u21CF\u22AF\u22AE\u2207\u0144\u2220\u20D2\u2249\u2A70\u0338\u224B\u0338\u0149\u2249\u266E\u266E\u2115\u00A0\u224E\u0338\u224F\u0338\u2A43\u0148\u0146\u2247\u2A6D\u0338\u2A42\u043D\u2013\u2260\u21D7\u2924\u2197\u2197\u2250\u0338\u2262\u2928\u2242\u0338\u2204\u2204\u{1D52B}\u2267\u0338\u2271\u2271\u2267\u0338\u2A7E\u0338\u2A7E\u0338\u2275\u226F\u226F\u21CE\u21AE\u2AF2\u220B\u22FC\u22FA\u220B\u045A\u21CD\u2266\u0338\u219A\u2025\u2270\u219A\u21AE\u2270\u2266\u0338\u2A7D\u0338\u2A7D\u0338\u226E\u2274\u226E\u22EA\u22EC\u2224\u{1D55F}\u00AC\u2209\u22F9\u0338\u22F5\u0338\u2209\u22F7\u22F6\u220C\u220C\u22FE\u22FD\u2226\u2226\u2AFD\u20E5\u2202\u0338\u2A14\u2280\u22E0\u2AAF\u0338\u2280\u2AAF\u0338\u21CF\u219B\u2933\u0338\u219D\u0338\u219B\u22EB\u22ED\u2281\u22E1\u2AB0\u0338\u{1D4C3}\u2224\u2226\u2241\u2244\u2244\u2224\u2226\u22E2\u22E3\u2284\u2AC5\u0338\u2288\u2282\u20D2\u2288\u2AC5\u0338\u2281\u2AB0\u0338\u2285\u2AC6\u0338\u2289\u2283\u20D2\u2289\u2AC6\u0338\u2279\u00F1\u2278\u22EA\u22EC\u22EB\u22ED\u03BD#\u2116\u2007\u22AD\u2904\u224D\u20D2\u22AC\u2265\u20D2>\u20D2\u29DE\u2902\u2264\u20D2<\u20D2\u22B4\u20D2\u2903\u22B5\u20D2\u223C\u20D2\u21D6\u2923\u2196\u2196\u2927\u24C8\u00F3\u229B\u229A\u00F4\u043E\u229D\u0151\u2A38\u2299\u29BC\u0153\u29BF\u{1D52C}\u02DB\u00F2\u29C1\u29B5\u03A9\u222E\u21BA\u29BE\u29BB\u203E\u29C0\u014D\u03C9\u03BF\u29B6\u2296\u{1D560}\u29B7\u29B9\u2295\u2228\u21BB\u2A5D\u2134\u2134\u00AA\u00BA\u22B6\u2A56\u2A57\u2A5B\u2134\u00F8\u2298\u00F5\u2297\u2A36\u00F6\u233D\u2225\u00B6\u2225\u2AF3\u2AFD\u2202\u043F%.\u2030\u22A5\u2031\u{1D52D}\u03C6\u03D5\u2133\u260E\u03C0\u22D4\u03D6\u210F\u210E\u210F+\u2A23\u229E\u2A22\u2214\u2A25\u2A72\u00B1\u2A26\u2A27\u00B1\u2A15\u{1D561}\u00A3\u227A\u2AB3\u2AB7\u227C\u2AAF\u227A\u2AB7\u227C\u2AAF\u2AB9\u2AB5\u22E8\u227E\u2032\u2119\u2AB5\u2AB9\u22E8\u220F\u232E\u2312\u2313\u221D\u221D\u227E\u22B0\u{1D4C5}\u03C8\u2008\u{1D52E}\u2A0C\u{1D562}\u2057\u{1D4C6}\u210D\u2A16?\u225F\"\u21DB\u21D2\u291C\u290F\u2964\u223D\u0331\u0155\u221A\u29B3\u27E9\u2992\u29A5\u27E9\u00BB\u2192\u2975\u21E5\u2920\u2933\u291E\u21AA\u21AC\u2945\u2974\u21A3\u219D\u291A\u2236\u211A\u290D\u2773}]\u298C\u298E\u2990\u0159\u0157\u2309}\u0440\u2937\u2969\u201D\u201D\u21B3\u211C\u211B\u211C\u211D\u25AD\u00AE\u297D\u230B\u{1D52F}\u21C1\u21C0\u296C\u03C1\u03F1\u2192\u21A3\u21C1\u21C0\u21C4\u21CC\u21C9\u219D\u22CC\u02DA\u2253\u21C4\u21CC\u200F\u23B1\u23B1\u2AEE\u27ED\u21FE\u27E7\u2986\u{1D563}\u2A2E\u2A35)\u2994\u2A12\u21C9\u203A\u{1D4C7}\u21B1]\u2019\u2019\u22CC\u22CA\u25B9\u22B5\u25B8\u29CE\u2968\u211E\u015B\u201A\u227B\u2AB4\u2AB8\u0161\u227D\u2AB0\u015F\u015D\u2AB6\u2ABA\u22E9\u2A13\u227F\u0441\u22C5\u22A1\u2A66\u21D8\u2925\u2198\u2198\u00A7;\u2929\u2216\u2216\u2736\u{1D530}\u2322\u266F\u0449\u0448\u2223\u2225\u00AD\u03C3\u03C2\u03C2\u223C\u2A6A\u2243\u2243\u2A9E\u2AA0\u2A9D\u2A9F\u2246\u2A24\u2972\u2190\u2216\u2A33\u29E4\u2223\u2323\u2AAA\u2AAC\u2AAC\uFE00\u044C/\u29C4\u233F\u{1D564}\u2660\u2660\u2225\u2293\u2293\uFE00\u2294\u2294\uFE00\u228F\u2291\u228F\u2291\u2290\u2292\u2290\u2292\u25A1\u25A1\u25AA\u25AA\u2192\u{1D4C8}\u2216\u2323\u22C6\u2606\u2605\u03F5\u03D5\u00AF\u2282\u2AC5\u2ABD\u2286\u2AC3\u2AC1\u2ACB\u228A\u2ABF\u2979\u2282\u2286\u2AC5\u228A\u2ACB\u2AC7\u2AD5\u2AD3\u227B\u2AB8\u227D\u2AB0\u2ABA\u2AB6\u22E9\u227F\u2211\u266A\u2283\u00B9\u00B2\u00B3\u2AC6\u2ABE\u2AD8\u2287\u2AC4\u27C9\u2AD7\u297B\u2AC2\u2ACC\u228B\u2AC0\u2283\u2287\u2AC6\u228B\u2ACC\u2AC8\u2AD4\u2AD6\u21D9\u2926\u2199\u2199\u292A\u00DF\u2316\u03C4\u23B4\u0165\u0163\u0442\u20DB\u2315\u{1D531}\u2234\u2234\u03B8\u03D1\u03D1\u2248\u223C\u2009\u2248\u223C\u00FE\u02DC\u00D7\u22A0\u2A31\u2A30\u222D\u2928\u22A4\u2336\u2AF1\u{1D565}\u2ADA\u2929\u2034\u2122\u25B5\u25BF\u25C3\u22B4\u225C\u25B9\u22B5\u25EC\u225C\u2A3A\u2A39\u29CD\u2A3B\u23E2\u{1D4C9}\u0446\u045B\u0167\u226C\u219E\u21A0\u21D1\u2963\u00FA\u2191\u045E\u016D\u00FB\u0443\u21C5\u0171\u296E\u297E\u{1D532}\u00F9\u21BF\u21BE\u2580\u231C\u231C\u230F\u25F8\u016B\u00A8\u0173\u{1D566}\u2191\u2195\u21BF\u21BE\u228E\u03C5\u03D2\u03C5\u21C8\u231D\u231D\u230E\u016F\u25F9\u{1D4CA}\u22F0\u0169\u25B5\u25B4\u21C8\u00FC\u29A7\u21D5\u2AE8\u2AE9\u22A8\u299C\u03F5\u03F0\u2205\u03D5\u03D6\u221D\u2195\u03F1\u03C2\u228A\uFE00\u2ACB\uFE00\u228B\uFE00\u2ACC\uFE00\u03D1\u22B2\u22B3\u0432\u22A2\u2228\u22BB\u225A\u22EE||\u{1D533}\u22B2\u2282\u20D2\u2283\u20D2\u{1D567}\u221D\u22B3\u{1D4CB}\u2ACB\uFE00\u228A\uFE00\u2ACC\uFE00\u228B\uFE00\u299A\u0175\u2A5F\u2227\u2259\u2118\u{1D534}\u{1D568}\u2118\u2240\u2240\u{1D4CC}\u22C2\u25EF\u22C3\u25BD\u{1D535}\u27FA\u27F7\u03BE\u27F8\u27F5\u27FC\u22FB\u2A00\u{1D569}\u2A01\u2A02\u27F9\u27F6\u{1D4CD}\u2A06\u2A04\u25B3\u22C1\u22C0\u00FD\u044F\u0177\u044B\u00A5\u{1D536}\u0457\u{1D56A}\u{1D4CE}\u044E\u00FF\u017A\u017E\u0437\u017C\u2128\u03B6\u{1D537}\u0436\u21DD\u{1D56B}\u{1D4CF}\u200D\u200C"];
const BUCKET_HASH_1 = 0x9e3779b1;
const BUCKET_HASH_2 = 0x85ebca6b;
const PAIR_TABLE_SIZE = 1024;
const CHAR_REMAP = (() => {
	const remap = new Uint8Array(128);
	for (let code = 48; code <= 57; code++) remap[code] = code - 47;
	for (let code = 65; code <= 90; code++) remap[code] = code - 54;
	for (let code = 97; code <= 122; code++) remap[code] = code - 60;
	return remap;
})();
function exactKey(text, nameStart, length) {
	return text.charCodeAt(nameStart) << 25 | text.charCodeAt(nameStart + 1) << 18 | text.charCodeAt(nameStart + length - 2) << 11 | CHAR_REMAP[text.charCodeAt(nameStart + length - 1)] << 5 | length;
}
function pairIndex(c0, c1) {
	return (c0 * 3 << 3 ^ c1) & 1023;
}
function bucketOne(key, buckets) {
	return (Math.imul(key, BUCKET_HASH_1) >>> 16) * buckets >>> 16;
}
function bucketTwo(key, buckets) {
	return (Math.imul(key, BUCKET_HASH_2) >>> 16) * buckets >>> 16;
}
function initDecodeData(packed) {
	const [data, values] = packed;
	const nameCount = data.charCodeAt(0) - 48 << 6 | data.charCodeAt(1) - 48;
	const suffixesLength = data.charCodeAt(2) - 48 << 6 | data.charCodeAt(3) - 48;
	const buckets = data.charCodeAt(4) - 48 << 6 | data.charCodeAt(5) - 48;
	const metaStart = 6 + suffixesLength;
	const choicesStart = metaStart + 2 * nameCount;
	const slotCount = 2 * buckets;
	const keys = new Int32Array(slotCount);
	const slotMidOff = new Uint16Array(slotCount);
	const slotValue = new Uint16Array(slotCount);
	const lengthBits = new Uint32Array(PAIR_TABLE_SIZE);
	const middleOffsets = new Map();
	const middles = [];
	let name = "";
	let suffixOffset = 6;
	let valueOffset = 0;
	for (let index = 0; index < nameCount; index++) {
		const meta0 = data.charCodeAt(metaStart + 2 * index) - 35;
		const meta1 = data.charCodeAt(metaStart + 2 * index + 1) - 35;
		const prefixLength = meta0 & 31;
		const length = prefixLength + (meta1 & 31);
		const valueLength = (meta1 >> 5) + 1;
		name = name.slice(0, prefixLength) + data.slice(suffixOffset, suffixOffset + length - prefixLength);
		suffixOffset += length - prefixLength;
		const key = exactKey(name, 0, length);
		let slot = 2 * ((data.charCodeAt(choicesStart + Math.floor(index / 6)) - 48 & 1 << index % 6) === 0 ? bucketOne : bucketTwo)(key, buckets);
		if (keys[slot] !== 0) slot += 1;
		keys[slot] = key;
		if (length > 4) {
			const middle = name.slice(2, length - 2);
			const existing = middleOffsets.get(middle);
			if (existing === void 0) {
				middleOffsets.set(middle, middles.length);
				slotMidOff[slot] = middles.length;
				for (let middleIndex = 0; middleIndex < middle.length; middleIndex += 2) middles.push(middle.charCodeAt(middleIndex) | middle.charCodeAt(middleIndex + 1) << 16);
			} else slotMidOff[slot] = existing;
		}
		const pair = pairIndex(name.charCodeAt(0), name.charCodeAt(1));
		lengthBits[pair] |= length <= 16 ? 1 << length - 2 : 32768;
		if ((meta0 & 32) !== 0) lengthBits[pair] |= 1 << length - 2 + 16;
		slotValue[slot] = valueOffset << 2 | valueLength - 1 | (meta0 & 32) >> 4;
		valueOffset += valueLength;
	}
	return {
		keys,
		buckets,
		slotMidOff,
		slotValue,
		values,
		lengthBits,
		middles: new Uint32Array(middles)
	};
}
const CHAR_NUM = 35;
const CHAR_SEMI = 59;
const CHAR_EQUALS = 61;
const CHAR_ZERO = 48;
const CHAR_LOWER_A = 97;
const CHAR_LOWER_X = 120;
const CHAR_UPPER_A = 65;
const TO_LOWER_BIT = 32;
function isNumber(code) {
	return code - CHAR_ZERO >>> 0 <= 9;
}
function isAlphaNumeric(code) {
	return isNumber(code) || (code | TO_LOWER_BIT) - CHAR_LOWER_A >>> 0 <= 25;
}
function isEntityInAttributeInvalidEnd(code) {
	return code === CHAR_EQUALS || isAlphaNumeric(code);
}
var DecodingMode;
(function(DecodingMode) {
	DecodingMode[DecodingMode["Legacy"] = 0] = "Legacy";
	DecodingMode[DecodingMode["Strict"] = 1] = "Strict";
	DecodingMode[DecodingMode["Attribute"] = 2] = "Attribute";
})(DecodingMode || (DecodingMode = {}));
const htmlDecode = initDecodeData(htmlDecodeData);
const htmlKeys = (() => htmlDecode.keys)();
const htmlBuckets = (() => htmlDecode.buckets)();
const htmlSlotMidOff = (() => htmlDecode.slotMidOff)();
const htmlLengthBits = (() => htmlDecode.lengthBits)();
const htmlMiddles = (() => htmlDecode.middles)();
const htmlSlotValue = (() => htmlDecode.slotValue)();
const htmlValues = (() => htmlDecode.values)();
function findSlotHtml(text, start, length) {
	const c0 = text.charCodeAt(start);
	const c1 = text.charCodeAt(start + 1);
	const c2 = text.charCodeAt(start + length - 2);
	const c3 = text.charCodeAt(start + length - 1);
	if ((c0 | c1 | c2 | c3) > 127) return -1;
	const key = c0 << 25 | c1 << 18 | c2 << 11 | CHAR_REMAP[c3] << 5 | length;
	let slot = 2 * ((Math.imul(key, BUCKET_HASH_1) >>> 16) * htmlBuckets >>> 16);
	for (let attempt = 0;; attempt++) {
		if (htmlKeys[slot] === key && (length <= 4 || isMidMatchHtml(slot, text, start, length))) return slot;
		if (htmlKeys[slot + 1] === key && (length <= 4 || isMidMatchHtml(slot + 1, text, start, length))) return slot + 1;
		if (attempt === 1) return -1;
		slot = 2 * ((Math.imul(key, BUCKET_HASH_2) >>> 16) * htmlBuckets >>> 16);
	}
}
function isMidMatchHtml(slot, text, start, length) {
	let wordIndex = htmlSlotMidOff[slot];
	let index = start + 2;
	const end = start + length - 2;
	while (index + 1 < end) {
		if ((text.charCodeAt(index) | text.charCodeAt(index + 1) << 16) !== htmlMiddles[wordIndex++]) return false;
		index += 2;
	}
	return index === end || text.charCodeAt(index) === (htmlMiddles[wordIndex] & 65535);
}
const numericDigits = (() => {
	const digits = new Uint8Array(128).fill(255);
	for (let digit = 0; digit < 10; digit++) digits[CHAR_ZERO + digit] = digit;
	for (let digit = 0; digit < 6; digit++) {
		digits[CHAR_UPPER_A + digit] = digit + 10;
		digits[CHAR_LOWER_A + digit] = digit + 10;
	}
	return digits;
})();
function findLegacySlot(input, start, maxLength) {
	let legacy = htmlLengthBits[pairIndex(input.charCodeAt(start), input.charCodeAt(start + 1))] >>> 16 & 31;
	while (legacy !== 0) {
		const top = 31 - Math.clz32(legacy);
		legacy ^= 1 << top;
		if (top + 2 > maxLength) continue;
		const slot = findSlotHtml(input, start, top + 2);
		if (slot >= 0 && (htmlSlotValue[slot] & 2) !== 0) return slot << 3 | top + 2;
	}
	return -1;
}
function findLongClassMatch(input, start, mode) {
	const length = input.slice(start, start + 32).indexOf(";");
	if (length - 2 >>> 0 <= 29) {
		const slot = findSlotHtml(input, start, length);
		if (slot >= 0) return slot << 6 | length + 1;
	}
	if (mode !== DecodingMode.Strict) {
		const packed = findLegacySlot(input, start, Math.min(31, input.length - start));
		if (packed >= 0) {
			const length = packed & 7;
			if (mode !== DecodingMode.Attribute || start + length >= input.length || !isEntityInAttributeInvalidEnd(input.charCodeAt(start + length))) return packed >> 3 << 6 | length;
		}
	}
	return -1;
}
const STATE_ENTITY_START = 0;
const STATE_NUMERIC_START = 1;
const STATE_NUMERIC_DECIMAL = 2;
const STATE_NUMERIC_HEX = 3;
const STATE_NAMED_ENTITY = 4;
var EntityDecoderBase = class {
	emitCodePoint;
	errors;
	state = STATE_ENTITY_START;
	consumed = 1;
	result = 0;
	decodeMode = DecodingMode.Strict;
	replaceNumericCodePoint = replaceCodePoint;
	constructor(emitCodePoint, errors) {
		this.emitCodePoint = emitCodePoint;
		this.errors = errors;
	}
	stateNumericStart(input, offset) {
		if (offset >= input.length) return -1;
		if ((input.charCodeAt(offset) | TO_LOWER_BIT) === CHAR_LOWER_X) {
			this.state = STATE_NUMERIC_HEX;
			this.consumed += 1;
			return this.stateNumericHex(input, offset + 1);
		}
		this.state = STATE_NUMERIC_DECIMAL;
		return this.stateNumericDecimal(input, offset);
	}
	stateNumericHex(input, offset) {
		const inputLength = input.length;
		let { result, consumed } = this;
		let index = offset;
		while (index < inputLength) {
			const char = input.charCodeAt(index);
			const digit = numericDigits[char];
			if (digit <= 15) result = result * 16 + digit;
			else {
				this.result = result;
				this.consumed = consumed;
				return this.emitNumericEntity(char, 3);
			}
			consumed += 1;
			index += 1;
		}
		this.result = result;
		this.consumed = consumed;
		return -1;
	}
	stateNumericDecimal(input, offset) {
		const inputLength = input.length;
		let { result, consumed } = this;
		let index = offset;
		while (index < inputLength) {
			const digit = input.charCodeAt(index) - CHAR_ZERO;
			if (digit >>> 0 > 9) {
				this.result = result;
				this.consumed = consumed;
				return this.emitNumericEntity(digit + CHAR_ZERO, 2);
			}
			result = result * 10 + digit;
			consumed += 1;
			index += 1;
		}
		this.result = result;
		this.consumed = consumed;
		return -1;
	}
	emitNumericEntity(lastCp, expectedLength) {
		if (this.consumed <= expectedLength) {
			this.errors?.absenceOfDigitsInNumericCharacterReference(this.consumed);
			return 0;
		}
		if (lastCp === CHAR_SEMI) this.consumed += 1;
		else if (this.decodeMode === DecodingMode.Strict) return 0;
		this.emitCodePoint(this.replaceNumericCodePoint(this.result), this.consumed);
		if (this.errors) {
			if (lastCp !== CHAR_SEMI) this.errors.missingSemicolonAfterCharacterReference();
			this.errors.validateNumericCharacterReference(this.result);
		}
		return this.consumed;
	}
	startEntity(decodeMode) {
		this.decodeMode = decodeMode;
		this.state = STATE_ENTITY_START;
		this.result = 0;
		this.consumed = 1;
	}
	write(input, offset) {
		switch (this.state) {
			case STATE_ENTITY_START:
				if (input.charCodeAt(offset) === CHAR_NUM) {
					this.state = STATE_NUMERIC_START;
					this.consumed += 1;
					return this.stateNumericStart(input, offset + 1);
				}
				this.state = STATE_NAMED_ENTITY;
				return this.stateNamedEntity(input, offset);
			case STATE_NUMERIC_START: return this.stateNumericStart(input, offset);
			case STATE_NUMERIC_DECIMAL: return this.stateNumericDecimal(input, offset);
			case STATE_NUMERIC_HEX: return this.stateNumericHex(input, offset);
			default: return this.stateNamedEntity(input, offset);
		}
	}
	end() {
		switch (this.state) {
			case STATE_NAMED_ENTITY: return this.endNamedEntity();
			case STATE_NUMERIC_DECIMAL: return this.emitNumericEntity(0, 2);
			case STATE_NUMERIC_HEX: return this.emitNumericEntity(0, 3);
			case STATE_NUMERIC_START:
				this.errors?.absenceOfDigitsInNumericCharacterReference(this.consumed);
				return 0;
			default: return 0;
		}
	}
};
var HtmlEntityDecoder = class extends EntityDecoderBase {
	runLength = 0;
	nameBuffer = new Uint8Array(32);
	emitSlot(slot) {
		const packed = htmlSlotValue[slot];
		const off = packed >> 2;
		this.emitCodePoint(htmlValues.charCodeAt(off), this.consumed);
		if ((packed & 1) !== 0) this.emitCodePoint(htmlValues.charCodeAt(off + 1), this.consumed);
	}
	startEntity(decodeMode) {
		super.startEntity(decodeMode);
		this.runLength = 0;
	}
	stateNamedEntity(input, offset) {
		const inputLength = input.length;
		if (this.runLength === 0 && offset + 17 <= inputLength) {
			const pair = pairIndex(input.charCodeAt(offset), input.charCodeAt(offset + 1));
			const bits = htmlLengthBits[pair];
			if ((bits & 32768) !== 0 && offset + 32 <= inputLength) {
				const packed = findLongClassMatch(input, offset, this.decodeMode);
				if (packed >= 0) {
					const length = packed & 63;
					this.consumed = length + 1;
					this.emitSlot(packed >> 6);
					if (input.charCodeAt(offset + length - 1) !== CHAR_SEMI) this.errors?.missingSemicolonAfterCharacterReference();
					return this.consumed;
				}
				return 0;
			}
			let probed = bits & 32767;
			while (probed !== 0) {
				const low = probed & -probed;
				probed ^= low;
				const length = 33 - Math.clz32(low);
				if (input.charCodeAt(offset + length) === CHAR_SEMI) {
					const slot = findSlotHtml(input, offset, length);
					if (slot >= 0) {
						this.consumed = length + 2;
						this.emitSlot(slot);
						return this.consumed;
					}
				}
			}
			if ((bits & 32768) === 0) {
				if (this.decodeMode !== DecodingMode.Strict) {
					const packed = findLegacySlot(input, offset, 31);
					if (packed >= 0) {
						const matchLength = packed & 7;
						const next = input.charCodeAt(offset + matchLength);
						if (this.decodeMode === DecodingMode.Attribute && isEntityInAttributeInvalidEnd(next)) return 0;
						this.consumed = matchLength + 1;
						this.emitSlot(packed >> 3);
						this.errors?.missingSemicolonAfterCharacterReference();
						return this.consumed;
					}
				}
				return 0;
			}
		}
		let index = offset;
		let { runLength } = this;
		let terminator = -1;
		const scanEnd = Math.min(inputLength, offset + 32 - runLength);
		while (index < scanEnd) {
			const char = input.charCodeAt(index);
			if (!isAlphaNumeric(char)) {
				terminator = char;
				break;
			}
			this.nameBuffer[runLength++] = char;
			index++;
		}
		if (terminator < 0 && runLength < 32) {
			this.runLength = runLength;
			return -1;
		}
		if (terminator === CHAR_SEMI && runLength - 2 >>> 0 <= 29) {
			const slot = findBufferedHtmlSlot(this.nameBuffer, runLength);
			if (slot >= 0) {
				this.consumed = runLength + 2;
				this.emitSlot(slot);
				return this.consumed;
			}
		}
		if (this.decodeMode !== DecodingMode.Strict && runLength >= 2) {
			const packed = findBufferedLegacySlot(this.nameBuffer, runLength);
			if (packed >= 0) {
				const length = packed & 7;
				const next = length < runLength ? this.nameBuffer[length] : terminator;
				if (this.decodeMode === DecodingMode.Attribute && isEntityInAttributeInvalidEnd(next)) return 0;
				this.consumed = length + 1;
				this.emitSlot(packed >> 3);
				this.errors?.missingSemicolonAfterCharacterReference();
				return this.consumed;
			}
		}
		return 0;
	}
	endNamedEntity() {
		if (this.decodeMode === DecodingMode.Strict || this.runLength < 2) return 0;
		const packed = findBufferedLegacySlot(this.nameBuffer, this.runLength);
		if (packed < 0) return 0;
		if (this.decodeMode === DecodingMode.Attribute && (packed & 7) < this.runLength) return 0;
		this.consumed = (packed & 7) + 1;
		this.emitSlot(packed >> 3);
		this.errors?.missingSemicolonAfterCharacterReference();
		return this.consumed;
	}
};
function findBufferedHtmlSlot(buffer, length) {
	const key = buffer[0] << 25 | buffer[1] << 18 | buffer[length - 2] << 11 | CHAR_REMAP[buffer[length - 1]] << 5 | length;
	let slot = 2 * ((Math.imul(key, BUCKET_HASH_1) >>> 16) * htmlBuckets >>> 16);
	for (let attempt = 0;; attempt++) {
		if (htmlKeys[slot] === key && (length <= 4 || isBufferedMiddle(slot, buffer, length))) return slot;
		if (htmlKeys[slot + 1] === key && (length <= 4 || isBufferedMiddle(slot + 1, buffer, length))) return slot + 1;
		if (attempt === 1) return -1;
		slot = 2 * ((Math.imul(key, BUCKET_HASH_2) >>> 16) * htmlBuckets >>> 16);
	}
}
function isBufferedMiddle(slot, buffer, length) {
	let wordIndex = htmlSlotMidOff[slot];
	let index = 2;
	const end = length - 2;
	while (index + 1 < end) {
		if ((buffer[index] | buffer[index + 1] << 16) !== htmlMiddles[wordIndex++]) return false;
		index += 2;
	}
	return index === end || buffer[index] === (htmlMiddles[wordIndex] & 65535);
}
function findBufferedLegacySlot(buffer, length) {
	let legacy = htmlLengthBits[pairIndex(buffer[0], buffer[1])] >>> 16 & 31;
	while (legacy !== 0) {
		const top = 31 - Math.clz32(legacy);
		legacy ^= 1 << top;
		if (top + 2 > length) continue;
		const slot = findBufferedHtmlSlot(buffer, top + 2);
		if (slot >= 0 && (htmlSlotValue[slot] & 2) !== 0) return slot << 3 | top + 2;
	}
	return -1;
}
var NS;
(function(NS) {
	NS["HTML"] = "http://www.w3.org/1999/xhtml";
	NS["MATHML"] = "http://www.w3.org/1998/Math/MathML";
	NS["SVG"] = "http://www.w3.org/2000/svg";
	NS["XLINK"] = "http://www.w3.org/1999/xlink";
	NS["XML"] = "http://www.w3.org/XML/1998/namespace";
	NS["XMLNS"] = "http://www.w3.org/2000/xmlns/";
})(NS || (NS = {}));
var ATTRS;
(function(ATTRS) {
	ATTRS["TYPE"] = "type";
	ATTRS["ACTION"] = "action";
	ATTRS["ENCODING"] = "encoding";
	ATTRS["PROMPT"] = "prompt";
	ATTRS["NAME"] = "name";
	ATTRS["COLOR"] = "color";
	ATTRS["FACE"] = "face";
	ATTRS["SIZE"] = "size";
})(ATTRS || (ATTRS = {}));
var DOCUMENT_MODE;
(function(DOCUMENT_MODE) {
	DOCUMENT_MODE["NO_QUIRKS"] = "no-quirks";
	DOCUMENT_MODE["QUIRKS"] = "quirks";
	DOCUMENT_MODE["LIMITED_QUIRKS"] = "limited-quirks";
})(DOCUMENT_MODE || (DOCUMENT_MODE = {}));
var TAG_NAMES;
(function(TAG_NAMES) {
	TAG_NAMES["A"] = "a";
	TAG_NAMES["ADDRESS"] = "address";
	TAG_NAMES["ANNOTATION_XML"] = "annotation-xml";
	TAG_NAMES["APPLET"] = "applet";
	TAG_NAMES["AREA"] = "area";
	TAG_NAMES["ARTICLE"] = "article";
	TAG_NAMES["ASIDE"] = "aside";
	TAG_NAMES["B"] = "b";
	TAG_NAMES["BASE"] = "base";
	TAG_NAMES["BASEFONT"] = "basefont";
	TAG_NAMES["BGSOUND"] = "bgsound";
	TAG_NAMES["BIG"] = "big";
	TAG_NAMES["BLOCKQUOTE"] = "blockquote";
	TAG_NAMES["BODY"] = "body";
	TAG_NAMES["BR"] = "br";
	TAG_NAMES["BUTTON"] = "button";
	TAG_NAMES["CAPTION"] = "caption";
	TAG_NAMES["CENTER"] = "center";
	TAG_NAMES["CODE"] = "code";
	TAG_NAMES["COL"] = "col";
	TAG_NAMES["COLGROUP"] = "colgroup";
	TAG_NAMES["DD"] = "dd";
	TAG_NAMES["DESC"] = "desc";
	TAG_NAMES["DETAILS"] = "details";
	TAG_NAMES["DIALOG"] = "dialog";
	TAG_NAMES["DIR"] = "dir";
	TAG_NAMES["DIV"] = "div";
	TAG_NAMES["DL"] = "dl";
	TAG_NAMES["DT"] = "dt";
	TAG_NAMES["EM"] = "em";
	TAG_NAMES["EMBED"] = "embed";
	TAG_NAMES["FIELDSET"] = "fieldset";
	TAG_NAMES["FIGCAPTION"] = "figcaption";
	TAG_NAMES["FIGURE"] = "figure";
	TAG_NAMES["FONT"] = "font";
	TAG_NAMES["FOOTER"] = "footer";
	TAG_NAMES["FOREIGN_OBJECT"] = "foreignObject";
	TAG_NAMES["FORM"] = "form";
	TAG_NAMES["FRAME"] = "frame";
	TAG_NAMES["FRAMESET"] = "frameset";
	TAG_NAMES["H1"] = "h1";
	TAG_NAMES["H2"] = "h2";
	TAG_NAMES["H3"] = "h3";
	TAG_NAMES["H4"] = "h4";
	TAG_NAMES["H5"] = "h5";
	TAG_NAMES["H6"] = "h6";
	TAG_NAMES["HEAD"] = "head";
	TAG_NAMES["HEADER"] = "header";
	TAG_NAMES["HGROUP"] = "hgroup";
	TAG_NAMES["HR"] = "hr";
	TAG_NAMES["HTML"] = "html";
	TAG_NAMES["I"] = "i";
	TAG_NAMES["IMG"] = "img";
	TAG_NAMES["IMAGE"] = "image";
	TAG_NAMES["INPUT"] = "input";
	TAG_NAMES["IFRAME"] = "iframe";
	TAG_NAMES["KEYGEN"] = "keygen";
	TAG_NAMES["LABEL"] = "label";
	TAG_NAMES["LI"] = "li";
	TAG_NAMES["LINK"] = "link";
	TAG_NAMES["LISTING"] = "listing";
	TAG_NAMES["MAIN"] = "main";
	TAG_NAMES["MALIGNMARK"] = "malignmark";
	TAG_NAMES["MARQUEE"] = "marquee";
	TAG_NAMES["MATH"] = "math";
	TAG_NAMES["MENU"] = "menu";
	TAG_NAMES["META"] = "meta";
	TAG_NAMES["MGLYPH"] = "mglyph";
	TAG_NAMES["MI"] = "mi";
	TAG_NAMES["MO"] = "mo";
	TAG_NAMES["MN"] = "mn";
	TAG_NAMES["MS"] = "ms";
	TAG_NAMES["MTEXT"] = "mtext";
	TAG_NAMES["NAV"] = "nav";
	TAG_NAMES["NOBR"] = "nobr";
	TAG_NAMES["NOFRAMES"] = "noframes";
	TAG_NAMES["NOEMBED"] = "noembed";
	TAG_NAMES["NOSCRIPT"] = "noscript";
	TAG_NAMES["OBJECT"] = "object";
	TAG_NAMES["OL"] = "ol";
	TAG_NAMES["OPTGROUP"] = "optgroup";
	TAG_NAMES["OPTION"] = "option";
	TAG_NAMES["P"] = "p";
	TAG_NAMES["PARAM"] = "param";
	TAG_NAMES["PLAINTEXT"] = "plaintext";
	TAG_NAMES["PRE"] = "pre";
	TAG_NAMES["RB"] = "rb";
	TAG_NAMES["RP"] = "rp";
	TAG_NAMES["RT"] = "rt";
	TAG_NAMES["RTC"] = "rtc";
	TAG_NAMES["RUBY"] = "ruby";
	TAG_NAMES["S"] = "s";
	TAG_NAMES["SCRIPT"] = "script";
	TAG_NAMES["SEARCH"] = "search";
	TAG_NAMES["SECTION"] = "section";
	TAG_NAMES["SELECT"] = "select";
	TAG_NAMES["SOURCE"] = "source";
	TAG_NAMES["SMALL"] = "small";
	TAG_NAMES["SPAN"] = "span";
	TAG_NAMES["STRIKE"] = "strike";
	TAG_NAMES["STRONG"] = "strong";
	TAG_NAMES["STYLE"] = "style";
	TAG_NAMES["SUB"] = "sub";
	TAG_NAMES["SUMMARY"] = "summary";
	TAG_NAMES["SUP"] = "sup";
	TAG_NAMES["TABLE"] = "table";
	TAG_NAMES["TBODY"] = "tbody";
	TAG_NAMES["TEMPLATE"] = "template";
	TAG_NAMES["TEXTAREA"] = "textarea";
	TAG_NAMES["TFOOT"] = "tfoot";
	TAG_NAMES["TD"] = "td";
	TAG_NAMES["TH"] = "th";
	TAG_NAMES["THEAD"] = "thead";
	TAG_NAMES["TITLE"] = "title";
	TAG_NAMES["TR"] = "tr";
	TAG_NAMES["TRACK"] = "track";
	TAG_NAMES["TT"] = "tt";
	TAG_NAMES["U"] = "u";
	TAG_NAMES["UL"] = "ul";
	TAG_NAMES["SVG"] = "svg";
	TAG_NAMES["VAR"] = "var";
	TAG_NAMES["WBR"] = "wbr";
	TAG_NAMES["XMP"] = "xmp";
})(TAG_NAMES || (TAG_NAMES = {}));
var TAG_ID;
(function(TAG_ID) {
	TAG_ID[TAG_ID["UNKNOWN"] = 0] = "UNKNOWN";
	TAG_ID[TAG_ID["A"] = 1] = "A";
	TAG_ID[TAG_ID["ADDRESS"] = 2] = "ADDRESS";
	TAG_ID[TAG_ID["ANNOTATION_XML"] = 3] = "ANNOTATION_XML";
	TAG_ID[TAG_ID["APPLET"] = 4] = "APPLET";
	TAG_ID[TAG_ID["AREA"] = 5] = "AREA";
	TAG_ID[TAG_ID["ARTICLE"] = 6] = "ARTICLE";
	TAG_ID[TAG_ID["ASIDE"] = 7] = "ASIDE";
	TAG_ID[TAG_ID["B"] = 8] = "B";
	TAG_ID[TAG_ID["BASE"] = 9] = "BASE";
	TAG_ID[TAG_ID["BASEFONT"] = 10] = "BASEFONT";
	TAG_ID[TAG_ID["BGSOUND"] = 11] = "BGSOUND";
	TAG_ID[TAG_ID["BIG"] = 12] = "BIG";
	TAG_ID[TAG_ID["BLOCKQUOTE"] = 13] = "BLOCKQUOTE";
	TAG_ID[TAG_ID["BODY"] = 14] = "BODY";
	TAG_ID[TAG_ID["BR"] = 15] = "BR";
	TAG_ID[TAG_ID["BUTTON"] = 16] = "BUTTON";
	TAG_ID[TAG_ID["CAPTION"] = 17] = "CAPTION";
	TAG_ID[TAG_ID["CENTER"] = 18] = "CENTER";
	TAG_ID[TAG_ID["CODE"] = 19] = "CODE";
	TAG_ID[TAG_ID["COL"] = 20] = "COL";
	TAG_ID[TAG_ID["COLGROUP"] = 21] = "COLGROUP";
	TAG_ID[TAG_ID["DD"] = 22] = "DD";
	TAG_ID[TAG_ID["DESC"] = 23] = "DESC";
	TAG_ID[TAG_ID["DETAILS"] = 24] = "DETAILS";
	TAG_ID[TAG_ID["DIALOG"] = 25] = "DIALOG";
	TAG_ID[TAG_ID["DIR"] = 26] = "DIR";
	TAG_ID[TAG_ID["DIV"] = 27] = "DIV";
	TAG_ID[TAG_ID["DL"] = 28] = "DL";
	TAG_ID[TAG_ID["DT"] = 29] = "DT";
	TAG_ID[TAG_ID["EM"] = 30] = "EM";
	TAG_ID[TAG_ID["EMBED"] = 31] = "EMBED";
	TAG_ID[TAG_ID["FIELDSET"] = 32] = "FIELDSET";
	TAG_ID[TAG_ID["FIGCAPTION"] = 33] = "FIGCAPTION";
	TAG_ID[TAG_ID["FIGURE"] = 34] = "FIGURE";
	TAG_ID[TAG_ID["FONT"] = 35] = "FONT";
	TAG_ID[TAG_ID["FOOTER"] = 36] = "FOOTER";
	TAG_ID[TAG_ID["FOREIGN_OBJECT"] = 37] = "FOREIGN_OBJECT";
	TAG_ID[TAG_ID["FORM"] = 38] = "FORM";
	TAG_ID[TAG_ID["FRAME"] = 39] = "FRAME";
	TAG_ID[TAG_ID["FRAMESET"] = 40] = "FRAMESET";
	TAG_ID[TAG_ID["H1"] = 41] = "H1";
	TAG_ID[TAG_ID["H2"] = 42] = "H2";
	TAG_ID[TAG_ID["H3"] = 43] = "H3";
	TAG_ID[TAG_ID["H4"] = 44] = "H4";
	TAG_ID[TAG_ID["H5"] = 45] = "H5";
	TAG_ID[TAG_ID["H6"] = 46] = "H6";
	TAG_ID[TAG_ID["HEAD"] = 47] = "HEAD";
	TAG_ID[TAG_ID["HEADER"] = 48] = "HEADER";
	TAG_ID[TAG_ID["HGROUP"] = 49] = "HGROUP";
	TAG_ID[TAG_ID["HR"] = 50] = "HR";
	TAG_ID[TAG_ID["HTML"] = 51] = "HTML";
	TAG_ID[TAG_ID["I"] = 52] = "I";
	TAG_ID[TAG_ID["IMG"] = 53] = "IMG";
	TAG_ID[TAG_ID["IMAGE"] = 54] = "IMAGE";
	TAG_ID[TAG_ID["INPUT"] = 55] = "INPUT";
	TAG_ID[TAG_ID["IFRAME"] = 56] = "IFRAME";
	TAG_ID[TAG_ID["KEYGEN"] = 57] = "KEYGEN";
	TAG_ID[TAG_ID["LABEL"] = 58] = "LABEL";
	TAG_ID[TAG_ID["LI"] = 59] = "LI";
	TAG_ID[TAG_ID["LINK"] = 60] = "LINK";
	TAG_ID[TAG_ID["LISTING"] = 61] = "LISTING";
	TAG_ID[TAG_ID["MAIN"] = 62] = "MAIN";
	TAG_ID[TAG_ID["MALIGNMARK"] = 63] = "MALIGNMARK";
	TAG_ID[TAG_ID["MARQUEE"] = 64] = "MARQUEE";
	TAG_ID[TAG_ID["MATH"] = 65] = "MATH";
	TAG_ID[TAG_ID["MENU"] = 66] = "MENU";
	TAG_ID[TAG_ID["META"] = 67] = "META";
	TAG_ID[TAG_ID["MGLYPH"] = 68] = "MGLYPH";
	TAG_ID[TAG_ID["MI"] = 69] = "MI";
	TAG_ID[TAG_ID["MO"] = 70] = "MO";
	TAG_ID[TAG_ID["MN"] = 71] = "MN";
	TAG_ID[TAG_ID["MS"] = 72] = "MS";
	TAG_ID[TAG_ID["MTEXT"] = 73] = "MTEXT";
	TAG_ID[TAG_ID["NAV"] = 74] = "NAV";
	TAG_ID[TAG_ID["NOBR"] = 75] = "NOBR";
	TAG_ID[TAG_ID["NOFRAMES"] = 76] = "NOFRAMES";
	TAG_ID[TAG_ID["NOEMBED"] = 77] = "NOEMBED";
	TAG_ID[TAG_ID["NOSCRIPT"] = 78] = "NOSCRIPT";
	TAG_ID[TAG_ID["OBJECT"] = 79] = "OBJECT";
	TAG_ID[TAG_ID["OL"] = 80] = "OL";
	TAG_ID[TAG_ID["OPTGROUP"] = 81] = "OPTGROUP";
	TAG_ID[TAG_ID["OPTION"] = 82] = "OPTION";
	TAG_ID[TAG_ID["P"] = 83] = "P";
	TAG_ID[TAG_ID["PARAM"] = 84] = "PARAM";
	TAG_ID[TAG_ID["PLAINTEXT"] = 85] = "PLAINTEXT";
	TAG_ID[TAG_ID["PRE"] = 86] = "PRE";
	TAG_ID[TAG_ID["RB"] = 87] = "RB";
	TAG_ID[TAG_ID["RP"] = 88] = "RP";
	TAG_ID[TAG_ID["RT"] = 89] = "RT";
	TAG_ID[TAG_ID["RTC"] = 90] = "RTC";
	TAG_ID[TAG_ID["RUBY"] = 91] = "RUBY";
	TAG_ID[TAG_ID["S"] = 92] = "S";
	TAG_ID[TAG_ID["SCRIPT"] = 93] = "SCRIPT";
	TAG_ID[TAG_ID["SEARCH"] = 94] = "SEARCH";
	TAG_ID[TAG_ID["SECTION"] = 95] = "SECTION";
	TAG_ID[TAG_ID["SELECT"] = 96] = "SELECT";
	TAG_ID[TAG_ID["SOURCE"] = 97] = "SOURCE";
	TAG_ID[TAG_ID["SMALL"] = 98] = "SMALL";
	TAG_ID[TAG_ID["SPAN"] = 99] = "SPAN";
	TAG_ID[TAG_ID["STRIKE"] = 100] = "STRIKE";
	TAG_ID[TAG_ID["STRONG"] = 101] = "STRONG";
	TAG_ID[TAG_ID["STYLE"] = 102] = "STYLE";
	TAG_ID[TAG_ID["SUB"] = 103] = "SUB";
	TAG_ID[TAG_ID["SUMMARY"] = 104] = "SUMMARY";
	TAG_ID[TAG_ID["SUP"] = 105] = "SUP";
	TAG_ID[TAG_ID["TABLE"] = 106] = "TABLE";
	TAG_ID[TAG_ID["TBODY"] = 107] = "TBODY";
	TAG_ID[TAG_ID["TEMPLATE"] = 108] = "TEMPLATE";
	TAG_ID[TAG_ID["TEXTAREA"] = 109] = "TEXTAREA";
	TAG_ID[TAG_ID["TFOOT"] = 110] = "TFOOT";
	TAG_ID[TAG_ID["TD"] = 111] = "TD";
	TAG_ID[TAG_ID["TH"] = 112] = "TH";
	TAG_ID[TAG_ID["THEAD"] = 113] = "THEAD";
	TAG_ID[TAG_ID["TITLE"] = 114] = "TITLE";
	TAG_ID[TAG_ID["TR"] = 115] = "TR";
	TAG_ID[TAG_ID["TRACK"] = 116] = "TRACK";
	TAG_ID[TAG_ID["TT"] = 117] = "TT";
	TAG_ID[TAG_ID["U"] = 118] = "U";
	TAG_ID[TAG_ID["UL"] = 119] = "UL";
	TAG_ID[TAG_ID["SVG"] = 120] = "SVG";
	TAG_ID[TAG_ID["VAR"] = 121] = "VAR";
	TAG_ID[TAG_ID["WBR"] = 122] = "WBR";
	TAG_ID[TAG_ID["XMP"] = 123] = "XMP";
})(TAG_ID || (TAG_ID = {}));
const TAG_NAME_TO_ID = new Map([
	[TAG_NAMES.A, TAG_ID.A],
	[TAG_NAMES.ADDRESS, TAG_ID.ADDRESS],
	[TAG_NAMES.ANNOTATION_XML, TAG_ID.ANNOTATION_XML],
	[TAG_NAMES.APPLET, TAG_ID.APPLET],
	[TAG_NAMES.AREA, TAG_ID.AREA],
	[TAG_NAMES.ARTICLE, TAG_ID.ARTICLE],
	[TAG_NAMES.ASIDE, TAG_ID.ASIDE],
	[TAG_NAMES.B, TAG_ID.B],
	[TAG_NAMES.BASE, TAG_ID.BASE],
	[TAG_NAMES.BASEFONT, TAG_ID.BASEFONT],
	[TAG_NAMES.BGSOUND, TAG_ID.BGSOUND],
	[TAG_NAMES.BIG, TAG_ID.BIG],
	[TAG_NAMES.BLOCKQUOTE, TAG_ID.BLOCKQUOTE],
	[TAG_NAMES.BODY, TAG_ID.BODY],
	[TAG_NAMES.BR, TAG_ID.BR],
	[TAG_NAMES.BUTTON, TAG_ID.BUTTON],
	[TAG_NAMES.CAPTION, TAG_ID.CAPTION],
	[TAG_NAMES.CENTER, TAG_ID.CENTER],
	[TAG_NAMES.CODE, TAG_ID.CODE],
	[TAG_NAMES.COL, TAG_ID.COL],
	[TAG_NAMES.COLGROUP, TAG_ID.COLGROUP],
	[TAG_NAMES.DD, TAG_ID.DD],
	[TAG_NAMES.DESC, TAG_ID.DESC],
	[TAG_NAMES.DETAILS, TAG_ID.DETAILS],
	[TAG_NAMES.DIALOG, TAG_ID.DIALOG],
	[TAG_NAMES.DIR, TAG_ID.DIR],
	[TAG_NAMES.DIV, TAG_ID.DIV],
	[TAG_NAMES.DL, TAG_ID.DL],
	[TAG_NAMES.DT, TAG_ID.DT],
	[TAG_NAMES.EM, TAG_ID.EM],
	[TAG_NAMES.EMBED, TAG_ID.EMBED],
	[TAG_NAMES.FIELDSET, TAG_ID.FIELDSET],
	[TAG_NAMES.FIGCAPTION, TAG_ID.FIGCAPTION],
	[TAG_NAMES.FIGURE, TAG_ID.FIGURE],
	[TAG_NAMES.FONT, TAG_ID.FONT],
	[TAG_NAMES.FOOTER, TAG_ID.FOOTER],
	[TAG_NAMES.FOREIGN_OBJECT, TAG_ID.FOREIGN_OBJECT],
	[TAG_NAMES.FORM, TAG_ID.FORM],
	[TAG_NAMES.FRAME, TAG_ID.FRAME],
	[TAG_NAMES.FRAMESET, TAG_ID.FRAMESET],
	[TAG_NAMES.H1, TAG_ID.H1],
	[TAG_NAMES.H2, TAG_ID.H2],
	[TAG_NAMES.H3, TAG_ID.H3],
	[TAG_NAMES.H4, TAG_ID.H4],
	[TAG_NAMES.H5, TAG_ID.H5],
	[TAG_NAMES.H6, TAG_ID.H6],
	[TAG_NAMES.HEAD, TAG_ID.HEAD],
	[TAG_NAMES.HEADER, TAG_ID.HEADER],
	[TAG_NAMES.HGROUP, TAG_ID.HGROUP],
	[TAG_NAMES.HR, TAG_ID.HR],
	[TAG_NAMES.HTML, TAG_ID.HTML],
	[TAG_NAMES.I, TAG_ID.I],
	[TAG_NAMES.IMG, TAG_ID.IMG],
	[TAG_NAMES.IMAGE, TAG_ID.IMAGE],
	[TAG_NAMES.INPUT, TAG_ID.INPUT],
	[TAG_NAMES.IFRAME, TAG_ID.IFRAME],
	[TAG_NAMES.KEYGEN, TAG_ID.KEYGEN],
	[TAG_NAMES.LABEL, TAG_ID.LABEL],
	[TAG_NAMES.LI, TAG_ID.LI],
	[TAG_NAMES.LINK, TAG_ID.LINK],
	[TAG_NAMES.LISTING, TAG_ID.LISTING],
	[TAG_NAMES.MAIN, TAG_ID.MAIN],
	[TAG_NAMES.MALIGNMARK, TAG_ID.MALIGNMARK],
	[TAG_NAMES.MARQUEE, TAG_ID.MARQUEE],
	[TAG_NAMES.MATH, TAG_ID.MATH],
	[TAG_NAMES.MENU, TAG_ID.MENU],
	[TAG_NAMES.META, TAG_ID.META],
	[TAG_NAMES.MGLYPH, TAG_ID.MGLYPH],
	[TAG_NAMES.MI, TAG_ID.MI],
	[TAG_NAMES.MO, TAG_ID.MO],
	[TAG_NAMES.MN, TAG_ID.MN],
	[TAG_NAMES.MS, TAG_ID.MS],
	[TAG_NAMES.MTEXT, TAG_ID.MTEXT],
	[TAG_NAMES.NAV, TAG_ID.NAV],
	[TAG_NAMES.NOBR, TAG_ID.NOBR],
	[TAG_NAMES.NOFRAMES, TAG_ID.NOFRAMES],
	[TAG_NAMES.NOEMBED, TAG_ID.NOEMBED],
	[TAG_NAMES.NOSCRIPT, TAG_ID.NOSCRIPT],
	[TAG_NAMES.OBJECT, TAG_ID.OBJECT],
	[TAG_NAMES.OL, TAG_ID.OL],
	[TAG_NAMES.OPTGROUP, TAG_ID.OPTGROUP],
	[TAG_NAMES.OPTION, TAG_ID.OPTION],
	[TAG_NAMES.P, TAG_ID.P],
	[TAG_NAMES.PARAM, TAG_ID.PARAM],
	[TAG_NAMES.PLAINTEXT, TAG_ID.PLAINTEXT],
	[TAG_NAMES.PRE, TAG_ID.PRE],
	[TAG_NAMES.RB, TAG_ID.RB],
	[TAG_NAMES.RP, TAG_ID.RP],
	[TAG_NAMES.RT, TAG_ID.RT],
	[TAG_NAMES.RTC, TAG_ID.RTC],
	[TAG_NAMES.RUBY, TAG_ID.RUBY],
	[TAG_NAMES.S, TAG_ID.S],
	[TAG_NAMES.SCRIPT, TAG_ID.SCRIPT],
	[TAG_NAMES.SEARCH, TAG_ID.SEARCH],
	[TAG_NAMES.SECTION, TAG_ID.SECTION],
	[TAG_NAMES.SELECT, TAG_ID.SELECT],
	[TAG_NAMES.SOURCE, TAG_ID.SOURCE],
	[TAG_NAMES.SMALL, TAG_ID.SMALL],
	[TAG_NAMES.SPAN, TAG_ID.SPAN],
	[TAG_NAMES.STRIKE, TAG_ID.STRIKE],
	[TAG_NAMES.STRONG, TAG_ID.STRONG],
	[TAG_NAMES.STYLE, TAG_ID.STYLE],
	[TAG_NAMES.SUB, TAG_ID.SUB],
	[TAG_NAMES.SUMMARY, TAG_ID.SUMMARY],
	[TAG_NAMES.SUP, TAG_ID.SUP],
	[TAG_NAMES.TABLE, TAG_ID.TABLE],
	[TAG_NAMES.TBODY, TAG_ID.TBODY],
	[TAG_NAMES.TEMPLATE, TAG_ID.TEMPLATE],
	[TAG_NAMES.TEXTAREA, TAG_ID.TEXTAREA],
	[TAG_NAMES.TFOOT, TAG_ID.TFOOT],
	[TAG_NAMES.TD, TAG_ID.TD],
	[TAG_NAMES.TH, TAG_ID.TH],
	[TAG_NAMES.THEAD, TAG_ID.THEAD],
	[TAG_NAMES.TITLE, TAG_ID.TITLE],
	[TAG_NAMES.TR, TAG_ID.TR],
	[TAG_NAMES.TRACK, TAG_ID.TRACK],
	[TAG_NAMES.TT, TAG_ID.TT],
	[TAG_NAMES.U, TAG_ID.U],
	[TAG_NAMES.UL, TAG_ID.UL],
	[TAG_NAMES.SVG, TAG_ID.SVG],
	[TAG_NAMES.VAR, TAG_ID.VAR],
	[TAG_NAMES.WBR, TAG_ID.WBR],
	[TAG_NAMES.XMP, TAG_ID.XMP]
]);
function getTagID(tagName) {
	var _a;
	return (_a = TAG_NAME_TO_ID.get(tagName)) !== null && _a !== void 0 ? _a : TAG_ID.UNKNOWN;
}
const $ = TAG_ID;
const SPECIAL_ELEMENTS = {
	[NS.HTML]: new Set([
		$.ADDRESS,
		$.APPLET,
		$.AREA,
		$.ARTICLE,
		$.ASIDE,
		$.BASE,
		$.BASEFONT,
		$.BGSOUND,
		$.BLOCKQUOTE,
		$.BODY,
		$.BR,
		$.BUTTON,
		$.CAPTION,
		$.CENTER,
		$.COL,
		$.COLGROUP,
		$.DD,
		$.DETAILS,
		$.DIR,
		$.DIV,
		$.DL,
		$.DT,
		$.EMBED,
		$.FIELDSET,
		$.FIGCAPTION,
		$.FIGURE,
		$.FOOTER,
		$.FORM,
		$.FRAME,
		$.FRAMESET,
		$.H1,
		$.H2,
		$.H3,
		$.H4,
		$.H5,
		$.H6,
		$.HEAD,
		$.HEADER,
		$.HGROUP,
		$.HR,
		$.HTML,
		$.IFRAME,
		$.IMG,
		$.INPUT,
		$.LI,
		$.LINK,
		$.LISTING,
		$.MAIN,
		$.MARQUEE,
		$.MENU,
		$.META,
		$.NAV,
		$.NOEMBED,
		$.NOFRAMES,
		$.NOSCRIPT,
		$.OBJECT,
		$.OL,
		$.P,
		$.PARAM,
		$.PLAINTEXT,
		$.PRE,
		$.SCRIPT,
		$.SECTION,
		$.SELECT,
		$.SOURCE,
		$.STYLE,
		$.SUMMARY,
		$.TABLE,
		$.TBODY,
		$.TD,
		$.TEMPLATE,
		$.TEXTAREA,
		$.TFOOT,
		$.TH,
		$.THEAD,
		$.TITLE,
		$.TR,
		$.TRACK,
		$.UL,
		$.WBR,
		$.XMP
	]),
	[NS.MATHML]: new Set([
		$.MI,
		$.MO,
		$.MN,
		$.MS,
		$.MTEXT,
		$.ANNOTATION_XML
	]),
	[NS.SVG]: new Set([
		$.TITLE,
		$.FOREIGN_OBJECT,
		$.DESC
	]),
	[NS.XLINK]: new Set(),
	[NS.XML]: new Set(),
	[NS.XMLNS]: new Set()
};
const NUMBERED_HEADERS$1 = new Set([
	$.H1,
	$.H2,
	$.H3,
	$.H4,
	$.H5,
	$.H6
]);
TAG_NAMES.STYLE, TAG_NAMES.SCRIPT, TAG_NAMES.XMP, TAG_NAMES.IFRAME, TAG_NAMES.NOEMBED, TAG_NAMES.NOFRAMES, TAG_NAMES.PLAINTEXT;
const ATTR_NAME_SET_THRESHOLD = 64;
var State;
(function(State) {
	State[State["DATA"] = 0] = "DATA";
	State[State["RCDATA"] = 1] = "RCDATA";
	State[State["RAWTEXT"] = 2] = "RAWTEXT";
	State[State["SCRIPT_DATA"] = 3] = "SCRIPT_DATA";
	State[State["PLAINTEXT"] = 4] = "PLAINTEXT";
	State[State["TAG_OPEN"] = 5] = "TAG_OPEN";
	State[State["END_TAG_OPEN"] = 6] = "END_TAG_OPEN";
	State[State["TAG_NAME"] = 7] = "TAG_NAME";
	State[State["RCDATA_LESS_THAN_SIGN"] = 8] = "RCDATA_LESS_THAN_SIGN";
	State[State["RCDATA_END_TAG_OPEN"] = 9] = "RCDATA_END_TAG_OPEN";
	State[State["RCDATA_END_TAG_NAME"] = 10] = "RCDATA_END_TAG_NAME";
	State[State["RAWTEXT_LESS_THAN_SIGN"] = 11] = "RAWTEXT_LESS_THAN_SIGN";
	State[State["RAWTEXT_END_TAG_OPEN"] = 12] = "RAWTEXT_END_TAG_OPEN";
	State[State["RAWTEXT_END_TAG_NAME"] = 13] = "RAWTEXT_END_TAG_NAME";
	State[State["SCRIPT_DATA_LESS_THAN_SIGN"] = 14] = "SCRIPT_DATA_LESS_THAN_SIGN";
	State[State["SCRIPT_DATA_END_TAG_OPEN"] = 15] = "SCRIPT_DATA_END_TAG_OPEN";
	State[State["SCRIPT_DATA_END_TAG_NAME"] = 16] = "SCRIPT_DATA_END_TAG_NAME";
	State[State["SCRIPT_DATA_ESCAPE_START"] = 17] = "SCRIPT_DATA_ESCAPE_START";
	State[State["SCRIPT_DATA_ESCAPE_START_DASH"] = 18] = "SCRIPT_DATA_ESCAPE_START_DASH";
	State[State["SCRIPT_DATA_ESCAPED"] = 19] = "SCRIPT_DATA_ESCAPED";
	State[State["SCRIPT_DATA_ESCAPED_DASH"] = 20] = "SCRIPT_DATA_ESCAPED_DASH";
	State[State["SCRIPT_DATA_ESCAPED_DASH_DASH"] = 21] = "SCRIPT_DATA_ESCAPED_DASH_DASH";
	State[State["SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN"] = 22] = "SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN";
	State[State["SCRIPT_DATA_ESCAPED_END_TAG_OPEN"] = 23] = "SCRIPT_DATA_ESCAPED_END_TAG_OPEN";
	State[State["SCRIPT_DATA_ESCAPED_END_TAG_NAME"] = 24] = "SCRIPT_DATA_ESCAPED_END_TAG_NAME";
	State[State["SCRIPT_DATA_DOUBLE_ESCAPE_START"] = 25] = "SCRIPT_DATA_DOUBLE_ESCAPE_START";
	State[State["SCRIPT_DATA_DOUBLE_ESCAPED"] = 26] = "SCRIPT_DATA_DOUBLE_ESCAPED";
	State[State["SCRIPT_DATA_DOUBLE_ESCAPED_DASH"] = 27] = "SCRIPT_DATA_DOUBLE_ESCAPED_DASH";
	State[State["SCRIPT_DATA_DOUBLE_ESCAPED_DASH_DASH"] = 28] = "SCRIPT_DATA_DOUBLE_ESCAPED_DASH_DASH";
	State[State["SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN"] = 29] = "SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN";
	State[State["SCRIPT_DATA_DOUBLE_ESCAPE_END"] = 30] = "SCRIPT_DATA_DOUBLE_ESCAPE_END";
	State[State["BEFORE_ATTRIBUTE_NAME"] = 31] = "BEFORE_ATTRIBUTE_NAME";
	State[State["ATTRIBUTE_NAME"] = 32] = "ATTRIBUTE_NAME";
	State[State["AFTER_ATTRIBUTE_NAME"] = 33] = "AFTER_ATTRIBUTE_NAME";
	State[State["BEFORE_ATTRIBUTE_VALUE"] = 34] = "BEFORE_ATTRIBUTE_VALUE";
	State[State["ATTRIBUTE_VALUE_DOUBLE_QUOTED"] = 35] = "ATTRIBUTE_VALUE_DOUBLE_QUOTED";
	State[State["ATTRIBUTE_VALUE_SINGLE_QUOTED"] = 36] = "ATTRIBUTE_VALUE_SINGLE_QUOTED";
	State[State["ATTRIBUTE_VALUE_UNQUOTED"] = 37] = "ATTRIBUTE_VALUE_UNQUOTED";
	State[State["AFTER_ATTRIBUTE_VALUE_QUOTED"] = 38] = "AFTER_ATTRIBUTE_VALUE_QUOTED";
	State[State["SELF_CLOSING_START_TAG"] = 39] = "SELF_CLOSING_START_TAG";
	State[State["BOGUS_COMMENT"] = 40] = "BOGUS_COMMENT";
	State[State["MARKUP_DECLARATION_OPEN"] = 41] = "MARKUP_DECLARATION_OPEN";
	State[State["COMMENT_START"] = 42] = "COMMENT_START";
	State[State["COMMENT_START_DASH"] = 43] = "COMMENT_START_DASH";
	State[State["COMMENT"] = 44] = "COMMENT";
	State[State["COMMENT_LESS_THAN_SIGN"] = 45] = "COMMENT_LESS_THAN_SIGN";
	State[State["COMMENT_LESS_THAN_SIGN_BANG"] = 46] = "COMMENT_LESS_THAN_SIGN_BANG";
	State[State["COMMENT_LESS_THAN_SIGN_BANG_DASH"] = 47] = "COMMENT_LESS_THAN_SIGN_BANG_DASH";
	State[State["COMMENT_LESS_THAN_SIGN_BANG_DASH_DASH"] = 48] = "COMMENT_LESS_THAN_SIGN_BANG_DASH_DASH";
	State[State["COMMENT_END_DASH"] = 49] = "COMMENT_END_DASH";
	State[State["COMMENT_END"] = 50] = "COMMENT_END";
	State[State["COMMENT_END_BANG"] = 51] = "COMMENT_END_BANG";
	State[State["DOCTYPE"] = 52] = "DOCTYPE";
	State[State["BEFORE_DOCTYPE_NAME"] = 53] = "BEFORE_DOCTYPE_NAME";
	State[State["DOCTYPE_NAME"] = 54] = "DOCTYPE_NAME";
	State[State["AFTER_DOCTYPE_NAME"] = 55] = "AFTER_DOCTYPE_NAME";
	State[State["AFTER_DOCTYPE_PUBLIC_KEYWORD"] = 56] = "AFTER_DOCTYPE_PUBLIC_KEYWORD";
	State[State["BEFORE_DOCTYPE_PUBLIC_IDENTIFIER"] = 57] = "BEFORE_DOCTYPE_PUBLIC_IDENTIFIER";
	State[State["DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED"] = 58] = "DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED";
	State[State["DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED"] = 59] = "DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED";
	State[State["AFTER_DOCTYPE_PUBLIC_IDENTIFIER"] = 60] = "AFTER_DOCTYPE_PUBLIC_IDENTIFIER";
	State[State["BETWEEN_DOCTYPE_PUBLIC_AND_SYSTEM_IDENTIFIERS"] = 61] = "BETWEEN_DOCTYPE_PUBLIC_AND_SYSTEM_IDENTIFIERS";
	State[State["AFTER_DOCTYPE_SYSTEM_KEYWORD"] = 62] = "AFTER_DOCTYPE_SYSTEM_KEYWORD";
	State[State["BEFORE_DOCTYPE_SYSTEM_IDENTIFIER"] = 63] = "BEFORE_DOCTYPE_SYSTEM_IDENTIFIER";
	State[State["DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED"] = 64] = "DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED";
	State[State["DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED"] = 65] = "DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED";
	State[State["AFTER_DOCTYPE_SYSTEM_IDENTIFIER"] = 66] = "AFTER_DOCTYPE_SYSTEM_IDENTIFIER";
	State[State["BOGUS_DOCTYPE"] = 67] = "BOGUS_DOCTYPE";
	State[State["CDATA_SECTION"] = 68] = "CDATA_SECTION";
	State[State["CDATA_SECTION_BRACKET"] = 69] = "CDATA_SECTION_BRACKET";
	State[State["CDATA_SECTION_END"] = 70] = "CDATA_SECTION_END";
	State[State["CHARACTER_REFERENCE"] = 71] = "CHARACTER_REFERENCE";
	State[State["AMBIGUOUS_AMPERSAND"] = 72] = "AMBIGUOUS_AMPERSAND";
})(State || (State = {}));
const TokenizerMode = {
	DATA: State.DATA,
	RCDATA: State.RCDATA,
	RAWTEXT: State.RAWTEXT,
	SCRIPT_DATA: State.SCRIPT_DATA,
	PLAINTEXT: State.PLAINTEXT,
	CDATA_SECTION: State.CDATA_SECTION
};
function isAsciiDigit(cp) {
	return cp >= CODE_POINTS.DIGIT_0 && cp <= CODE_POINTS.DIGIT_9;
}
function isAsciiUpper(cp) {
	return cp >= CODE_POINTS.LATIN_CAPITAL_A && cp <= CODE_POINTS.LATIN_CAPITAL_Z;
}
function isAsciiLower(cp) {
	return cp >= CODE_POINTS.LATIN_SMALL_A && cp <= CODE_POINTS.LATIN_SMALL_Z;
}
function isAsciiLetter(cp) {
	return isAsciiLower(cp) || isAsciiUpper(cp);
}
function isAsciiAlphaNumeric(cp) {
	return isAsciiLetter(cp) || isAsciiDigit(cp);
}
function toAsciiLower(cp) {
	return cp + 32;
}
function isWhitespace(cp) {
	return cp === CODE_POINTS.SPACE || cp === CODE_POINTS.LINE_FEED || cp === CODE_POINTS.TABULATION || cp === CODE_POINTS.FORM_FEED || cp === CODE_POINTS.CARRIAGE_RETURN;
}
function isScriptDataDoubleEscapeSequenceEnd(cp) {
	return isWhitespace(cp) || cp === CODE_POINTS.SOLIDUS || cp === CODE_POINTS.GREATER_THAN_SIGN;
}
function getErrorForNumericCharacterReference(code) {
	if (code === CODE_POINTS.NULL) return ERR.nullCharacterReference;
	else if (code > 1114111) return ERR.characterReferenceOutsideUnicodeRange;
	else if (isSurrogate(code)) return ERR.surrogateCharacterReference;
	else if (isUndefinedCodePoint(code)) return ERR.noncharacterCharacterReference;
	else if (isControlCodePoint(code) || code === CODE_POINTS.CARRIAGE_RETURN) return ERR.controlCharacterReference;
	return null;
}
var Tokenizer = class {
	constructor(options, handler) {
		this.options = options;
		this.handler = handler;
		this.paused = false;
		this.inLoop = false;
		this.inForeignNode = false;
		this.lastStartTagName = "";
		this.active = false;
		this.state = State.DATA;
		this.returnState = State.DATA;
		this.entityStartPos = 0;
		this.consumedAfterSnapshot = -1;
		this.currentCharacterToken = null;
		this.currentToken = null;
		this.currentAttr = {
			name: "",
			value: ""
		};
		this.currentAttrLocation = null;
		this.currentAttrNames = null;
		this.runStart = 0;
		this.runEnd = 0;
		this.preprocessor = new Preprocessor(handler);
		this.currentLocation = this.getCurrentLocation(-1);
		this.entityDecoder = new HtmlEntityDecoder((cp, consumed) => {
			this.preprocessor.pos = this.entityStartPos + consumed - 1;
			if (!this._isCharacterReferenceInAttribute()) this._ensureCharacterToken(isWhitespace(cp) ? TokenType.WHITESPACE_CHARACTER : cp === CODE_POINTS.NULL ? TokenType.NULL_CHARACTER : TokenType.CHARACTER);
			this._extendRunWith(String.fromCodePoint(cp), 0);
			this.entityStartPos = this.preprocessor.pos - consumed + 1;
		}, handler.onParseError ? {
			missingSemicolonAfterCharacterReference: () => {
				this._err(ERR.missingSemicolonAfterCharacterReference, 1);
			},
			absenceOfDigitsInNumericCharacterReference: (consumed) => {
				this._err(ERR.absenceOfDigitsInNumericCharacterReference, this.entityStartPos - this.preprocessor.pos + consumed);
			},
			validateNumericCharacterReference: (code) => {
				const error = getErrorForNumericCharacterReference(code);
				if (error) this._err(error, 1);
			}
		} : void 0);
	}
	_err(code, cpOffset = 0) {
		var _a, _b;
		(_b = (_a = this.handler).onParseError) === null || _b === void 0 || _b.call(_a, this.preprocessor.getError(code, cpOffset));
	}
	getCurrentLocation(offset) {
		if (!this.options.sourceCodeLocationInfo) return null;
		return {
			startLine: this.preprocessor.line,
			startCol: this.preprocessor.col - offset,
			startOffset: this.preprocessor.offset - offset,
			endLine: -1,
			endCol: -1,
			endOffset: -1
		};
	}
	_runParsingLoop() {
		if (this.inLoop) return;
		this.inLoop = true;
		while (this.active && !this.paused) {
			this.consumedAfterSnapshot = 0;
			const cp = this._consume();
			if (!this._ensureHibernation()) this._callState(cp);
		}
		this.inLoop = false;
	}
	flushCharacters() {
		var _a;
		if (this.inLoop) throw new Error("Cannot flush characters from a tokenizer callback");
		const location = (_a = this.currentCharacterToken) === null || _a === void 0 ? void 0 : _a.location;
		let nextLocation = null;
		if (location) {
			nextLocation = this.getCharacterTokenEndLocation(location);
			this.currentLocation = nextLocation;
		}
		this.inLoop = true;
		try {
			this._emitCurrentCharacterToken(nextLocation);
		} finally {
			this.inLoop = false;
		}
		this._runParsingLoop();
	}
	getCharacterTokenEndLocation(location) {
		const endOffset = this.getCharacterTokenEndOffset();
		const html = this.preprocessor.html.slice(location.startOffset - this.preprocessor.droppedBufferSize, endOffset - this.preprocessor.droppedBufferSize);
		let line = location.startLine;
		let lastLineBreak = -1;
		for (let i = html.indexOf("\n"); i !== -1; i = html.indexOf("\n", i + 1)) {
			line++;
			lastLineBreak = i;
		}
		for (let i = html.indexOf("\r"); i !== -1; i = html.indexOf("\r", i + 1)) if (html.charCodeAt(i + 1) !== CODE_POINTS.LINE_FEED) {
			line++;
			lastLineBreak = Math.max(lastLineBreak, i);
		}
		return {
			startLine: line,
			startCol: lastLineBreak === -1 ? location.startCol + html.length : html.length - lastLineBreak,
			startOffset: endOffset,
			endLine: -1,
			endCol: -1,
			endOffset: -1
		};
	}
	getCharacterTokenEndOffset() {
		var _a;
		const end = this.preprocessor.droppedBufferSize + this.preprocessor.pos + 1;
		const tokenLocation = (_a = this.currentToken) === null || _a === void 0 ? void 0 : _a.location;
		switch (this.state) {
			case State.TAG_OPEN:
			case State.RCDATA_LESS_THAN_SIGN:
			case State.RAWTEXT_LESS_THAN_SIGN:
			case State.SCRIPT_DATA_LESS_THAN_SIGN:
			case State.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN:
			case State.CDATA_SECTION_BRACKET: return end - 1;
			case State.END_TAG_OPEN:
			case State.MARKUP_DECLARATION_OPEN:
			case State.RCDATA_END_TAG_OPEN:
			case State.RCDATA_END_TAG_NAME:
			case State.RAWTEXT_END_TAG_OPEN:
			case State.RAWTEXT_END_TAG_NAME:
			case State.SCRIPT_DATA_END_TAG_OPEN:
			case State.SCRIPT_DATA_END_TAG_NAME:
			case State.SCRIPT_DATA_ESCAPED_END_TAG_OPEN:
			case State.SCRIPT_DATA_ESCAPED_END_TAG_NAME:
			case State.CDATA_SECTION_END: return end - 2;
			case State.CHARACTER_REFERENCE: return this._isCharacterReferenceInAttribute() && tokenLocation ? tokenLocation.startOffset : this.preprocessor.droppedBufferSize + this.entityStartPos;
			case State.DOCTYPE:
			case State.BEFORE_DOCTYPE_NAME: return this.currentLocation.startOffset;
			default:
				if (tokenLocation && (this.state === State.TAG_NAME || this.state >= State.BEFORE_ATTRIBUTE_NAME && this.state <= State.BOGUS_COMMENT || this.state >= State.COMMENT_START && this.state <= State.BOGUS_DOCTYPE)) return tokenLocation.startOffset;
				return end;
		}
	}
	pause() {
		this.paused = true;
	}
	resume(writeCallback) {
		if (!this.paused) throw new Error("Parser was already resumed");
		this.paused = false;
		if (this.inLoop) return;
		this._runParsingLoop();
		if (!this.paused) writeCallback === null || writeCallback === void 0 || writeCallback();
	}
	write(chunk, isLastChunk, writeCallback) {
		this.active = true;
		this.preprocessor.write(chunk, isLastChunk);
		this._runParsingLoop();
		if (!this.paused) writeCallback === null || writeCallback === void 0 || writeCallback();
	}
	insertHtmlAtCurrentPos(chunk) {
		this.active = true;
		this.preprocessor.insertHtmlAtCurrentPos(chunk);
		this._runParsingLoop();
	}
	flushCurrentCharacterToken() {
		if (this.paused || this.active || !this.currentCharacterToken || this.currentToken || this.state === State.DOCTYPE || this.state === State.BEFORE_DOCTYPE_NAME || !this.preprocessor.willDropParsedChunk()) return;
		const pending = this.preprocessor.droppedBufferSize + this.preprocessor.pos + 1 - this.getCharacterTokenEndOffset();
		this.preprocessor.advance();
		this.currentLocation = this.getCurrentLocation(pending);
		this.preprocessor.retreat(1);
		this._emitCurrentCharacterToken(this.currentLocation);
		this._createCharacterToken(TokenType.CHARACTER);
		this.preprocessor.dropParsedChunk(Math.max(pending - 1, 0));
		this.entityStartPos = this.preprocessor.pos + 1 - pending;
	}
	_ensureHibernation() {
		if (this.preprocessor.endOfChunkHit) {
			this.preprocessor.retreat(this.consumedAfterSnapshot);
			this.consumedAfterSnapshot = 0;
			this.active = false;
			return true;
		}
		return false;
	}
	_consume() {
		this.consumedAfterSnapshot++;
		return this.preprocessor.advance();
	}
	_advanceBy(count) {
		this.consumedAfterSnapshot += count;
		for (let i = 0; i < count; i++) this.preprocessor.advance();
	}
	_consumeSequenceIfMatch(pattern, caseSensitive) {
		if (this.preprocessor.startsWith(pattern, caseSensitive)) {
			this._advanceBy(pattern.length - 1);
			return true;
		}
		return false;
	}
	_createStartTagToken() {
		this._flushRun("");
		this.currentToken = {
			type: TokenType.START_TAG,
			tagName: "",
			tagID: TAG_ID.UNKNOWN,
			selfClosing: false,
			ackSelfClosing: false,
			attrs: [],
			location: this.getCurrentLocation(1)
		};
	}
	_createEndTagToken() {
		this._flushRun("");
		this.currentToken = {
			type: TokenType.END_TAG,
			tagName: "",
			tagID: TAG_ID.UNKNOWN,
			selfClosing: false,
			ackSelfClosing: false,
			attrs: [],
			location: this.getCurrentLocation(2)
		};
	}
	_createCommentToken(offset) {
		this._flushRun("");
		this.currentToken = {
			type: TokenType.COMMENT,
			data: "",
			location: this.getCurrentLocation(offset)
		};
	}
	_createDoctypeToken(initialName) {
		this._flushRun("");
		this.currentToken = {
			type: TokenType.DOCTYPE,
			name: initialName,
			forceQuirks: false,
			publicId: null,
			systemId: null,
			location: this.currentLocation
		};
	}
	_createCharacterToken(type) {
		if (this.currentLocation) {
			const start = this.currentLocation.startOffset - this.preprocessor.droppedBufferSize;
			if (this.preprocessor.html[start] === "\n" && this.preprocessor.html[start - 1] === "\r") this.currentLocation.startOffset++;
		}
		this.currentCharacterToken = {
			type,
			chars: "",
			location: this.currentLocation
		};
	}
	_createAttr(attrNameFirstCh) {
		this._flushRun("");
		this.currentAttr = {
			name: attrNameFirstCh,
			value: ""
		};
		this.currentAttrLocation = this.getCurrentLocation(0);
	}
	_leaveAttrName() {
		var _a;
		var _b;
		const token = this.currentToken;
		const { name } = this.currentAttr;
		const names = this.currentAttrNames;
		let duplicate;
		if (names === null) {
			duplicate = getTokenAttr(token, name) !== null;
			if (!duplicate && token.attrs.length === ATTR_NAME_SET_THRESHOLD) this.currentAttrNames = new Set(token.attrs.map((attr) => attr.name)).add(name);
		} else {
			duplicate = names.has(name);
			if (!duplicate) names.add(name);
		}
		if (duplicate) this._err(ERR.duplicateAttribute);
		else {
			token.attrs.push(this.currentAttr);
			if (token.location && this.currentAttrLocation) {
				const attrLocations = (_a = (_b = token.location).attrs) !== null && _a !== void 0 ? _a : _b.attrs = Object.create(null);
				attrLocations[this.currentAttr.name] = this.currentAttrLocation;
				this._leaveAttrValue();
			}
		}
	}
	_leaveAttrValue() {
		if (this.currentAttrLocation) {
			this.currentAttrLocation.endLine = this.preprocessor.line;
			this.currentAttrLocation.endCol = this.preprocessor.col;
			this.currentAttrLocation.endOffset = this.preprocessor.offset;
		}
	}
	_flushRun(text) {
		if (this.runEnd === this.runStart && text.length === 0) return;
		const slice = this.preprocessor.html.slice(this.runStart, this.runEnd);
		const run = (slice.length < 13 ? slice : ` ${slice}`.slice(1)) + text;
		const token = this.currentToken;
		this.runStart = this.runEnd;
		if (token === null) this.currentCharacterToken.chars += run;
		else if (token.type === TokenType.COMMENT) token.data += run;
		else this.currentAttr.value += run;
	}
	_extendRun(cp) {
		const { preprocessor } = this;
		if (cp === CODE_POINTS.LINE_FEED && preprocessor.html.charCodeAt(preprocessor.pos) !== CODE_POINTS.LINE_FEED) {
			this._flushRun("\n");
			this.runStart = preprocessor.pos + 1;
		} else {
			const start = preprocessor.pos - Number(cp > 65535);
			if (start !== this.runEnd) {
				this._flushRun("");
				this.runStart = start;
			}
		}
		this.runEnd = preprocessor.pos + 1;
	}
	_extendRunWith(text, cpOffset) {
		const { preprocessor } = this;
		const start = preprocessor.codePointStart + 1 + cpOffset - text.length;
		if (start >= 0 && preprocessor.html.startsWith(text, start)) {
			if (start !== this.runEnd) {
				this._flushRun("");
				this.runStart = start;
			}
		} else {
			this._flushRun(text);
			this.runStart = start + text.length;
		}
		this.runEnd = start + text.length;
	}
	prepareToken(ct) {
		this._emitCurrentCharacterToken(ct.location);
		this.currentToken = null;
		if (ct.location) {
			ct.location.endLine = this.preprocessor.line;
			ct.location.endCol = this.preprocessor.col + 1;
			ct.location.endOffset = this.preprocessor.offset + 1;
		}
		this.currentLocation = this.getCurrentLocation(-1);
	}
	emitCurrentTagToken() {
		const ct = this.currentToken;
		this.currentAttrNames = null;
		this.prepareToken(ct);
		ct.tagID = getTagID(ct.tagName);
		if (ct.type === TokenType.START_TAG) {
			this.lastStartTagName = ct.tagName;
			this.handler.onStartTag(ct);
		} else {
			if (ct.attrs.length > 0) this._err(ERR.endTagWithAttributes);
			if (ct.selfClosing) this._err(ERR.endTagWithTrailingSolidus);
			this.handler.onEndTag(ct);
		}
		this.preprocessor.dropParsedChunk();
	}
	emitCurrentComment(ct) {
		this.prepareToken(ct);
		this.handler.onComment(ct);
		this.preprocessor.dropParsedChunk();
	}
	emitCurrentDoctype(ct) {
		this.prepareToken(ct);
		this.handler.onDoctype(ct);
		this.preprocessor.dropParsedChunk();
	}
	_emitCurrentCharacterToken(nextLocation) {
		this._flushRun("");
		if (this.currentCharacterToken) {
			if (nextLocation && this.currentCharacterToken.location) {
				this.currentCharacterToken.location.endLine = nextLocation.startLine;
				this.currentCharacterToken.location.endCol = nextLocation.startCol;
				this.currentCharacterToken.location.endOffset = nextLocation.startOffset;
			}
			switch (this.currentCharacterToken.type) {
				case TokenType.CHARACTER:
					this.handler.onCharacter(this.currentCharacterToken);
					break;
				case TokenType.NULL_CHARACTER:
					this.handler.onNullCharacter(this.currentCharacterToken);
					break;
				case TokenType.WHITESPACE_CHARACTER: this.handler.onWhitespaceCharacter(this.currentCharacterToken);
			}
			this.currentCharacterToken = null;
		}
	}
	_emitEOFToken() {
		var _a, _b;
		const location = this.getCurrentLocation(0);
		if (location) {
			location.endLine = location.startLine;
			location.endCol = location.startCol;
			location.endOffset = location.startOffset;
		}
		this._emitCurrentCharacterToken((_b = (_a = this.currentToken) === null || _a === void 0 ? void 0 : _a.location) !== null && _b !== void 0 ? _b : location);
		this.handler.onEof({
			type: TokenType.EOF,
			location
		});
		this.active = false;
	}
	_ensureCharacterToken(type) {
		if (this.currentCharacterToken) {
			if (this.currentCharacterToken.type === type) return;
			this.currentLocation = this.getCurrentLocation(0);
			this._emitCurrentCharacterToken(this.currentLocation);
			this.preprocessor.dropParsedChunk();
		}
		this._createCharacterToken(type);
	}
	_emitCodePoint(cp) {
		const type = isWhitespace(cp) ? TokenType.WHITESPACE_CHARACTER : cp === CODE_POINTS.NULL ? TokenType.NULL_CHARACTER : TokenType.CHARACTER;
		const token = this.currentCharacterToken;
		if (token === null || token.type !== type) this._ensureCharacterToken(type);
		this._extendRun(cp);
	}
	_emitChars(ch, cpOffset = 0) {
		if (this.options.sourceCodeLocationInfo && cpOffset !== 0 && this.currentCharacterToken && this.currentCharacterToken.type !== TokenType.CHARACTER) {
			this.currentLocation = this.getCurrentLocation(ch.length - 1 - cpOffset);
			this._emitCurrentCharacterToken(this.currentLocation);
			this._createCharacterToken(TokenType.CHARACTER);
		} else this._ensureCharacterToken(TokenType.CHARACTER);
		this._extendRunWith(ch, cpOffset);
	}
	_startCharacterReference() {
		this.returnState = this.state;
		this.state = State.CHARACTER_REFERENCE;
		this.entityStartPos = this.preprocessor.pos;
		this.entityDecoder.startEntity(this._isCharacterReferenceInAttribute() ? DecodingMode.Attribute : DecodingMode.Legacy);
	}
	_isCharacterReferenceInAttribute() {
		return this.returnState === State.ATTRIBUTE_VALUE_DOUBLE_QUOTED || this.returnState === State.ATTRIBUTE_VALUE_SINGLE_QUOTED || this.returnState === State.ATTRIBUTE_VALUE_UNQUOTED;
	}
	_flushCodePointConsumedAsCharacterReference(cp) {
		if (this._isCharacterReferenceInAttribute()) this._extendRun(cp);
		else this._emitCodePoint(cp);
	}
	_callState(cp) {
		switch (this.state) {
			case State.DATA:
				this._stateData(cp);
				break;
			case State.RCDATA:
				this._stateRcdata(cp);
				break;
			case State.RAWTEXT:
				this._stateRawtext(cp);
				break;
			case State.SCRIPT_DATA:
				this._stateScriptData(cp);
				break;
			case State.PLAINTEXT:
				this._statePlaintext(cp);
				break;
			case State.TAG_OPEN:
				this._stateTagOpen(cp);
				break;
			case State.END_TAG_OPEN:
				this._stateEndTagOpen(cp);
				break;
			case State.TAG_NAME:
				this._stateTagName(cp);
				break;
			case State.RCDATA_LESS_THAN_SIGN:
				this._stateRcdataLessThanSign(cp);
				break;
			case State.RCDATA_END_TAG_OPEN:
				this._stateRcdataEndTagOpen(cp);
				break;
			case State.RCDATA_END_TAG_NAME:
				this._stateRcdataEndTagName(cp);
				break;
			case State.RAWTEXT_LESS_THAN_SIGN:
				this._stateRawtextLessThanSign(cp);
				break;
			case State.RAWTEXT_END_TAG_OPEN:
				this._stateRawtextEndTagOpen(cp);
				break;
			case State.RAWTEXT_END_TAG_NAME:
				this._stateRawtextEndTagName(cp);
				break;
			case State.SCRIPT_DATA_LESS_THAN_SIGN:
				this._stateScriptDataLessThanSign(cp);
				break;
			case State.SCRIPT_DATA_END_TAG_OPEN:
				this._stateScriptDataEndTagOpen(cp);
				break;
			case State.SCRIPT_DATA_END_TAG_NAME:
				this._stateScriptDataEndTagName(cp);
				break;
			case State.SCRIPT_DATA_ESCAPE_START:
				this._stateScriptDataEscapeStart(cp);
				break;
			case State.SCRIPT_DATA_ESCAPE_START_DASH:
				this._stateScriptDataEscapeStartDash(cp);
				break;
			case State.SCRIPT_DATA_ESCAPED:
				this._stateScriptDataEscaped(cp);
				break;
			case State.SCRIPT_DATA_ESCAPED_DASH:
				this._stateScriptDataEscapedDash(cp);
				break;
			case State.SCRIPT_DATA_ESCAPED_DASH_DASH:
				this._stateScriptDataEscapedDashDash(cp);
				break;
			case State.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN:
				this._stateScriptDataEscapedLessThanSign(cp);
				break;
			case State.SCRIPT_DATA_ESCAPED_END_TAG_OPEN:
				this._stateScriptDataEscapedEndTagOpen(cp);
				break;
			case State.SCRIPT_DATA_ESCAPED_END_TAG_NAME:
				this._stateScriptDataEscapedEndTagName(cp);
				break;
			case State.SCRIPT_DATA_DOUBLE_ESCAPE_START:
				this._stateScriptDataDoubleEscapeStart(cp);
				break;
			case State.SCRIPT_DATA_DOUBLE_ESCAPED:
				this._stateScriptDataDoubleEscaped(cp);
				break;
			case State.SCRIPT_DATA_DOUBLE_ESCAPED_DASH:
				this._stateScriptDataDoubleEscapedDash(cp);
				break;
			case State.SCRIPT_DATA_DOUBLE_ESCAPED_DASH_DASH:
				this._stateScriptDataDoubleEscapedDashDash(cp);
				break;
			case State.SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN:
				this._stateScriptDataDoubleEscapedLessThanSign(cp);
				break;
			case State.SCRIPT_DATA_DOUBLE_ESCAPE_END:
				this._stateScriptDataDoubleEscapeEnd(cp);
				break;
			case State.BEFORE_ATTRIBUTE_NAME:
				this._stateBeforeAttributeName(cp);
				break;
			case State.ATTRIBUTE_NAME:
				this._stateAttributeName(cp);
				break;
			case State.AFTER_ATTRIBUTE_NAME:
				this._stateAfterAttributeName(cp);
				break;
			case State.BEFORE_ATTRIBUTE_VALUE:
				this._stateBeforeAttributeValue(cp);
				break;
			case State.ATTRIBUTE_VALUE_DOUBLE_QUOTED:
				this._stateAttributeValueDoubleQuoted(cp);
				break;
			case State.ATTRIBUTE_VALUE_SINGLE_QUOTED:
				this._stateAttributeValueSingleQuoted(cp);
				break;
			case State.ATTRIBUTE_VALUE_UNQUOTED:
				this._stateAttributeValueUnquoted(cp);
				break;
			case State.AFTER_ATTRIBUTE_VALUE_QUOTED:
				this._stateAfterAttributeValueQuoted(cp);
				break;
			case State.SELF_CLOSING_START_TAG:
				this._stateSelfClosingStartTag(cp);
				break;
			case State.BOGUS_COMMENT:
				this._stateBogusComment(cp);
				break;
			case State.MARKUP_DECLARATION_OPEN:
				this._stateMarkupDeclarationOpen(cp);
				break;
			case State.COMMENT_START:
				this._stateCommentStart(cp);
				break;
			case State.COMMENT_START_DASH:
				this._stateCommentStartDash(cp);
				break;
			case State.COMMENT:
				this._stateComment(cp);
				break;
			case State.COMMENT_LESS_THAN_SIGN:
				this._stateCommentLessThanSign(cp);
				break;
			case State.COMMENT_LESS_THAN_SIGN_BANG:
				this._stateCommentLessThanSignBang(cp);
				break;
			case State.COMMENT_LESS_THAN_SIGN_BANG_DASH:
				this._stateCommentLessThanSignBangDash(cp);
				break;
			case State.COMMENT_LESS_THAN_SIGN_BANG_DASH_DASH:
				this._stateCommentLessThanSignBangDashDash(cp);
				break;
			case State.COMMENT_END_DASH:
				this._stateCommentEndDash(cp);
				break;
			case State.COMMENT_END:
				this._stateCommentEnd(cp);
				break;
			case State.COMMENT_END_BANG:
				this._stateCommentEndBang(cp);
				break;
			case State.DOCTYPE:
				this._stateDoctype(cp);
				break;
			case State.BEFORE_DOCTYPE_NAME:
				this._stateBeforeDoctypeName(cp);
				break;
			case State.DOCTYPE_NAME:
				this._stateDoctypeName(cp);
				break;
			case State.AFTER_DOCTYPE_NAME:
				this._stateAfterDoctypeName(cp);
				break;
			case State.AFTER_DOCTYPE_PUBLIC_KEYWORD:
				this._stateAfterDoctypePublicKeyword(cp);
				break;
			case State.BEFORE_DOCTYPE_PUBLIC_IDENTIFIER:
				this._stateBeforeDoctypePublicIdentifier(cp);
				break;
			case State.DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED:
				this._stateDoctypePublicIdentifierDoubleQuoted(cp);
				break;
			case State.DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED:
				this._stateDoctypePublicIdentifierSingleQuoted(cp);
				break;
			case State.AFTER_DOCTYPE_PUBLIC_IDENTIFIER:
				this._stateAfterDoctypePublicIdentifier(cp);
				break;
			case State.BETWEEN_DOCTYPE_PUBLIC_AND_SYSTEM_IDENTIFIERS:
				this._stateBetweenDoctypePublicAndSystemIdentifiers(cp);
				break;
			case State.AFTER_DOCTYPE_SYSTEM_KEYWORD:
				this._stateAfterDoctypeSystemKeyword(cp);
				break;
			case State.BEFORE_DOCTYPE_SYSTEM_IDENTIFIER:
				this._stateBeforeDoctypeSystemIdentifier(cp);
				break;
			case State.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED:
				this._stateDoctypeSystemIdentifierDoubleQuoted(cp);
				break;
			case State.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED:
				this._stateDoctypeSystemIdentifierSingleQuoted(cp);
				break;
			case State.AFTER_DOCTYPE_SYSTEM_IDENTIFIER:
				this._stateAfterDoctypeSystemIdentifier(cp);
				break;
			case State.BOGUS_DOCTYPE:
				this._stateBogusDoctype(cp);
				break;
			case State.CDATA_SECTION:
				this._stateCdataSection(cp);
				break;
			case State.CDATA_SECTION_BRACKET:
				this._stateCdataSectionBracket(cp);
				break;
			case State.CDATA_SECTION_END:
				this._stateCdataSectionEnd(cp);
				break;
			case State.CHARACTER_REFERENCE:
				this._stateCharacterReference();
				break;
			case State.AMBIGUOUS_AMPERSAND:
				this._stateAmbiguousAmpersand(cp);
				break;
			default: throw new Error("Unknown state");
		}
	}
	_stateData(cp) {
		switch (cp) {
			case CODE_POINTS.LESS_THAN_SIGN:
				this.state = State.TAG_OPEN;
				break;
			case CODE_POINTS.AMPERSAND:
				this._startCharacterReference();
				break;
			case CODE_POINTS.NULL:
				this._err(ERR.unexpectedNullCharacter);
				this._emitCodePoint(cp);
				break;
			case CODE_POINTS.EOF:
				this._emitEOFToken();
				break;
			default: this._emitCodePoint(cp);
		}
	}
	_stateRcdata(cp) {
		switch (cp) {
			case CODE_POINTS.AMPERSAND:
				this._startCharacterReference();
				break;
			case CODE_POINTS.LESS_THAN_SIGN:
				this.state = State.RCDATA_LESS_THAN_SIGN;
				break;
			case CODE_POINTS.NULL:
				this._err(ERR.unexpectedNullCharacter);
				this._emitChars("\uFFFD");
				break;
			case CODE_POINTS.EOF:
				this._emitEOFToken();
				break;
			default: this._emitCodePoint(cp);
		}
	}
	_stateRawtext(cp) {
		switch (cp) {
			case CODE_POINTS.LESS_THAN_SIGN:
				this.state = State.RAWTEXT_LESS_THAN_SIGN;
				break;
			case CODE_POINTS.NULL:
				this._err(ERR.unexpectedNullCharacter);
				this._emitChars("\uFFFD");
				break;
			case CODE_POINTS.EOF:
				this._emitEOFToken();
				break;
			default: this._emitCodePoint(cp);
		}
	}
	_stateScriptData(cp) {
		switch (cp) {
			case CODE_POINTS.LESS_THAN_SIGN:
				this.state = State.SCRIPT_DATA_LESS_THAN_SIGN;
				break;
			case CODE_POINTS.NULL:
				this._err(ERR.unexpectedNullCharacter);
				this._emitChars("\uFFFD");
				break;
			case CODE_POINTS.EOF:
				this._emitEOFToken();
				break;
			default: this._emitCodePoint(cp);
		}
	}
	_statePlaintext(cp) {
		switch (cp) {
			case CODE_POINTS.NULL:
				this._err(ERR.unexpectedNullCharacter);
				this._emitChars("\uFFFD");
				break;
			case CODE_POINTS.EOF:
				this._emitEOFToken();
				break;
			default: this._emitCodePoint(cp);
		}
	}
	_stateTagOpen(cp) {
		if (isAsciiLetter(cp)) {
			this._createStartTagToken();
			this.state = State.TAG_NAME;
			this._stateTagName(cp);
		} else switch (cp) {
			case CODE_POINTS.EXCLAMATION_MARK:
				this.state = State.MARKUP_DECLARATION_OPEN;
				break;
			case CODE_POINTS.SOLIDUS:
				this.state = State.END_TAG_OPEN;
				break;
			case CODE_POINTS.QUESTION_MARK:
				this._err(ERR.unexpectedQuestionMarkInsteadOfTagName);
				this._createCommentToken(1);
				this.state = State.BOGUS_COMMENT;
				this._stateBogusComment(cp);
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofBeforeTagName);
				this._emitChars("<", -1);
				this._emitEOFToken();
				break;
			default:
				this._err(ERR.invalidFirstCharacterOfTagName);
				this._emitChars("<", -1);
				this.state = State.DATA;
				this._stateData(cp);
		}
	}
	_stateEndTagOpen(cp) {
		if (isAsciiLetter(cp)) {
			this._createEndTagToken();
			this.state = State.TAG_NAME;
			this._stateTagName(cp);
		} else switch (cp) {
			case CODE_POINTS.GREATER_THAN_SIGN:
				this._err(ERR.missingEndTagName);
				this.state = State.DATA;
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofBeforeTagName);
				this._emitChars("</", -1);
				this._emitEOFToken();
				break;
			default:
				this._err(ERR.invalidFirstCharacterOfTagName);
				this._createCommentToken(2);
				this.state = State.BOGUS_COMMENT;
				this._stateBogusComment(cp);
		}
	}
	_stateTagName(cp) {
		const token = this.currentToken;
		switch (cp) {
			case CODE_POINTS.SPACE:
			case CODE_POINTS.LINE_FEED:
			case CODE_POINTS.TABULATION:
			case CODE_POINTS.FORM_FEED:
				this.state = State.BEFORE_ATTRIBUTE_NAME;
				break;
			case CODE_POINTS.SOLIDUS:
				this.state = State.SELF_CLOSING_START_TAG;
				break;
			case CODE_POINTS.GREATER_THAN_SIGN:
				this.state = State.DATA;
				this.emitCurrentTagToken();
				break;
			case CODE_POINTS.NULL:
				this._err(ERR.unexpectedNullCharacter);
				token.tagName += "\uFFFD";
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofInTag);
				this._emitEOFToken();
				break;
			default: token.tagName += String.fromCodePoint(isAsciiUpper(cp) ? toAsciiLower(cp) : cp);
		}
	}
	_stateRcdataLessThanSign(cp) {
		if (cp === CODE_POINTS.SOLIDUS) this.state = State.RCDATA_END_TAG_OPEN;
		else {
			this._emitChars("<", -1);
			this.state = State.RCDATA;
			this._stateRcdata(cp);
		}
	}
	_stateRcdataEndTagOpen(cp) {
		if (isAsciiLetter(cp)) {
			this.state = State.RCDATA_END_TAG_NAME;
			this._stateRcdataEndTagName(cp);
		} else {
			this._emitChars("</", -1);
			this.state = State.RCDATA;
			this._stateRcdata(cp);
		}
	}
	handleSpecialEndTag(_cp) {
		if (!this.preprocessor.startsWith(this.lastStartTagName, false)) return !this._ensureHibernation();
		this._createEndTagToken();
		const token = this.currentToken;
		token.tagName = this.lastStartTagName;
		switch (this.preprocessor.peek(this.lastStartTagName.length)) {
			case CODE_POINTS.SPACE:
			case CODE_POINTS.LINE_FEED:
			case CODE_POINTS.TABULATION:
			case CODE_POINTS.FORM_FEED:
				this._advanceBy(this.lastStartTagName.length);
				this.state = State.BEFORE_ATTRIBUTE_NAME;
				return false;
			case CODE_POINTS.SOLIDUS:
				this._advanceBy(this.lastStartTagName.length);
				this.state = State.SELF_CLOSING_START_TAG;
				return false;
			case CODE_POINTS.GREATER_THAN_SIGN:
				this._advanceBy(this.lastStartTagName.length);
				this.emitCurrentTagToken();
				this.state = State.DATA;
				return false;
			default:
				this.currentToken = null;
				return !this._ensureHibernation();
		}
	}
	_stateRcdataEndTagName(cp) {
		if (this.handleSpecialEndTag(cp)) {
			this._emitChars("</", -1);
			this.state = State.RCDATA;
			this._stateRcdata(cp);
		}
	}
	_stateRawtextLessThanSign(cp) {
		if (cp === CODE_POINTS.SOLIDUS) this.state = State.RAWTEXT_END_TAG_OPEN;
		else {
			this._emitChars("<", -1);
			this.state = State.RAWTEXT;
			this._stateRawtext(cp);
		}
	}
	_stateRawtextEndTagOpen(cp) {
		if (isAsciiLetter(cp)) {
			this.state = State.RAWTEXT_END_TAG_NAME;
			this._stateRawtextEndTagName(cp);
		} else {
			this._emitChars("</", -1);
			this.state = State.RAWTEXT;
			this._stateRawtext(cp);
		}
	}
	_stateRawtextEndTagName(cp) {
		if (this.handleSpecialEndTag(cp)) {
			this._emitChars("</", -1);
			this.state = State.RAWTEXT;
			this._stateRawtext(cp);
		}
	}
	_stateScriptDataLessThanSign(cp) {
		switch (cp) {
			case CODE_POINTS.SOLIDUS:
				this.state = State.SCRIPT_DATA_END_TAG_OPEN;
				break;
			case CODE_POINTS.EXCLAMATION_MARK:
				this.state = State.SCRIPT_DATA_ESCAPE_START;
				this._emitChars("<!");
				break;
			default:
				this._emitChars("<", -1);
				this.state = State.SCRIPT_DATA;
				this._stateScriptData(cp);
		}
	}
	_stateScriptDataEndTagOpen(cp) {
		if (isAsciiLetter(cp)) {
			this.state = State.SCRIPT_DATA_END_TAG_NAME;
			this._stateScriptDataEndTagName(cp);
		} else {
			this._emitChars("</", -1);
			this.state = State.SCRIPT_DATA;
			this._stateScriptData(cp);
		}
	}
	_stateScriptDataEndTagName(cp) {
		if (this.handleSpecialEndTag(cp)) {
			this._emitChars("</", -1);
			this.state = State.SCRIPT_DATA;
			this._stateScriptData(cp);
		}
	}
	_stateScriptDataEscapeStart(cp) {
		if (cp === CODE_POINTS.HYPHEN_MINUS) {
			this.state = State.SCRIPT_DATA_ESCAPE_START_DASH;
			this._emitChars("-");
		} else {
			this.state = State.SCRIPT_DATA;
			this._stateScriptData(cp);
		}
	}
	_stateScriptDataEscapeStartDash(cp) {
		if (cp === CODE_POINTS.HYPHEN_MINUS) {
			this.state = State.SCRIPT_DATA_ESCAPED_DASH_DASH;
			this._emitChars("-");
		} else {
			this.state = State.SCRIPT_DATA;
			this._stateScriptData(cp);
		}
	}
	_stateScriptDataEscaped(cp) {
		switch (cp) {
			case CODE_POINTS.HYPHEN_MINUS:
				this.state = State.SCRIPT_DATA_ESCAPED_DASH;
				this._emitChars("-");
				break;
			case CODE_POINTS.LESS_THAN_SIGN:
				this.state = State.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN;
				break;
			case CODE_POINTS.NULL:
				this._err(ERR.unexpectedNullCharacter);
				this._emitChars("\uFFFD");
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofInScriptHtmlCommentLikeText);
				this._emitEOFToken();
				break;
			default: this._emitCodePoint(cp);
		}
	}
	_stateScriptDataEscapedDash(cp) {
		switch (cp) {
			case CODE_POINTS.HYPHEN_MINUS:
				this.state = State.SCRIPT_DATA_ESCAPED_DASH_DASH;
				this._emitChars("-");
				break;
			case CODE_POINTS.LESS_THAN_SIGN:
				this.state = State.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN;
				break;
			case CODE_POINTS.NULL:
				this._err(ERR.unexpectedNullCharacter);
				this.state = State.SCRIPT_DATA_ESCAPED;
				this._emitChars("\uFFFD");
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofInScriptHtmlCommentLikeText);
				this._emitEOFToken();
				break;
			default:
				this.state = State.SCRIPT_DATA_ESCAPED;
				this._emitCodePoint(cp);
		}
	}
	_stateScriptDataEscapedDashDash(cp) {
		switch (cp) {
			case CODE_POINTS.HYPHEN_MINUS:
				this._emitChars("-");
				break;
			case CODE_POINTS.LESS_THAN_SIGN:
				this.state = State.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN;
				break;
			case CODE_POINTS.GREATER_THAN_SIGN:
				this.state = State.SCRIPT_DATA;
				this._emitChars(">");
				break;
			case CODE_POINTS.NULL:
				this._err(ERR.unexpectedNullCharacter);
				this.state = State.SCRIPT_DATA_ESCAPED;
				this._emitChars("\uFFFD");
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofInScriptHtmlCommentLikeText);
				this._emitEOFToken();
				break;
			default:
				this.state = State.SCRIPT_DATA_ESCAPED;
				this._emitCodePoint(cp);
		}
	}
	_stateScriptDataEscapedLessThanSign(cp) {
		if (cp === CODE_POINTS.SOLIDUS) this.state = State.SCRIPT_DATA_ESCAPED_END_TAG_OPEN;
		else if (isAsciiLetter(cp)) {
			this._emitChars("<", -1);
			this.state = State.SCRIPT_DATA_DOUBLE_ESCAPE_START;
			this._stateScriptDataDoubleEscapeStart(cp);
		} else {
			this._emitChars("<", -1);
			this.state = State.SCRIPT_DATA_ESCAPED;
			this._stateScriptDataEscaped(cp);
		}
	}
	_stateScriptDataEscapedEndTagOpen(cp) {
		if (isAsciiLetter(cp)) {
			this.state = State.SCRIPT_DATA_ESCAPED_END_TAG_NAME;
			this._stateScriptDataEscapedEndTagName(cp);
		} else {
			this._emitChars("</", -1);
			this.state = State.SCRIPT_DATA_ESCAPED;
			this._stateScriptDataEscaped(cp);
		}
	}
	_stateScriptDataEscapedEndTagName(cp) {
		if (this.handleSpecialEndTag(cp)) {
			this._emitChars("</", -1);
			this.state = State.SCRIPT_DATA_ESCAPED;
			this._stateScriptDataEscaped(cp);
		}
	}
	_stateScriptDataDoubleEscapeStart(cp) {
		if (this.preprocessor.startsWith(SEQUENCES.SCRIPT, false) && isScriptDataDoubleEscapeSequenceEnd(this.preprocessor.peek(SEQUENCES.SCRIPT.length))) {
			this._emitCodePoint(cp);
			for (let i = 0; i < SEQUENCES.SCRIPT.length; i++) this._emitCodePoint(this._consume());
			this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED;
		} else if (!this._ensureHibernation()) {
			this.state = State.SCRIPT_DATA_ESCAPED;
			this._stateScriptDataEscaped(cp);
		}
	}
	_stateScriptDataDoubleEscaped(cp) {
		switch (cp) {
			case CODE_POINTS.HYPHEN_MINUS:
				this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED_DASH;
				this._emitChars("-");
				break;
			case CODE_POINTS.LESS_THAN_SIGN:
				this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN;
				this._emitChars("<");
				break;
			case CODE_POINTS.NULL:
				this._err(ERR.unexpectedNullCharacter);
				this._emitChars("\uFFFD");
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofInScriptHtmlCommentLikeText);
				this._emitEOFToken();
				break;
			default: this._emitCodePoint(cp);
		}
	}
	_stateScriptDataDoubleEscapedDash(cp) {
		switch (cp) {
			case CODE_POINTS.HYPHEN_MINUS:
				this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED_DASH_DASH;
				this._emitChars("-");
				break;
			case CODE_POINTS.LESS_THAN_SIGN:
				this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN;
				this._emitChars("<");
				break;
			case CODE_POINTS.NULL:
				this._err(ERR.unexpectedNullCharacter);
				this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED;
				this._emitChars("\uFFFD");
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofInScriptHtmlCommentLikeText);
				this._emitEOFToken();
				break;
			default:
				this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED;
				this._emitCodePoint(cp);
		}
	}
	_stateScriptDataDoubleEscapedDashDash(cp) {
		switch (cp) {
			case CODE_POINTS.HYPHEN_MINUS:
				this._emitChars("-");
				break;
			case CODE_POINTS.LESS_THAN_SIGN:
				this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN;
				this._emitChars("<");
				break;
			case CODE_POINTS.GREATER_THAN_SIGN:
				this.state = State.SCRIPT_DATA;
				this._emitChars(">");
				break;
			case CODE_POINTS.NULL:
				this._err(ERR.unexpectedNullCharacter);
				this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED;
				this._emitChars("\uFFFD");
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofInScriptHtmlCommentLikeText);
				this._emitEOFToken();
				break;
			default:
				this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED;
				this._emitCodePoint(cp);
		}
	}
	_stateScriptDataDoubleEscapedLessThanSign(cp) {
		if (cp === CODE_POINTS.SOLIDUS) {
			this.state = State.SCRIPT_DATA_DOUBLE_ESCAPE_END;
			this._emitChars("/");
		} else {
			this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED;
			this._stateScriptDataDoubleEscaped(cp);
		}
	}
	_stateScriptDataDoubleEscapeEnd(cp) {
		if (this.preprocessor.startsWith(SEQUENCES.SCRIPT, false) && isScriptDataDoubleEscapeSequenceEnd(this.preprocessor.peek(SEQUENCES.SCRIPT.length))) {
			this._emitCodePoint(cp);
			for (let i = 0; i < SEQUENCES.SCRIPT.length; i++) this._emitCodePoint(this._consume());
			this.state = State.SCRIPT_DATA_ESCAPED;
		} else if (!this._ensureHibernation()) {
			this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED;
			this._stateScriptDataDoubleEscaped(cp);
		}
	}
	_stateBeforeAttributeName(cp) {
		switch (cp) {
			case CODE_POINTS.SPACE:
			case CODE_POINTS.LINE_FEED:
			case CODE_POINTS.TABULATION:
			case CODE_POINTS.FORM_FEED: break;
			case CODE_POINTS.SOLIDUS:
			case CODE_POINTS.GREATER_THAN_SIGN:
			case CODE_POINTS.EOF:
				this.state = State.AFTER_ATTRIBUTE_NAME;
				this._stateAfterAttributeName(cp);
				break;
			case CODE_POINTS.EQUALS_SIGN:
				this._err(ERR.unexpectedEqualsSignBeforeAttributeName);
				this._createAttr("=");
				this.state = State.ATTRIBUTE_NAME;
				break;
			default:
				this._createAttr("");
				this.state = State.ATTRIBUTE_NAME;
				this._stateAttributeName(cp);
		}
	}
	_stateAttributeName(cp) {
		switch (cp) {
			case CODE_POINTS.SPACE:
			case CODE_POINTS.LINE_FEED:
			case CODE_POINTS.TABULATION:
			case CODE_POINTS.FORM_FEED:
			case CODE_POINTS.SOLIDUS:
			case CODE_POINTS.GREATER_THAN_SIGN:
			case CODE_POINTS.EOF:
				this._leaveAttrName();
				this.state = State.AFTER_ATTRIBUTE_NAME;
				this._stateAfterAttributeName(cp);
				break;
			case CODE_POINTS.EQUALS_SIGN:
				this._leaveAttrName();
				this.state = State.BEFORE_ATTRIBUTE_VALUE;
				break;
			case CODE_POINTS.QUOTATION_MARK:
			case CODE_POINTS.APOSTROPHE:
			case CODE_POINTS.LESS_THAN_SIGN:
				this._err(ERR.unexpectedCharacterInAttributeName);
				this.currentAttr.name += String.fromCodePoint(cp);
				break;
			case CODE_POINTS.NULL:
				this._err(ERR.unexpectedNullCharacter);
				this.currentAttr.name += "\uFFFD";
				break;
			default: this.currentAttr.name += String.fromCodePoint(isAsciiUpper(cp) ? toAsciiLower(cp) : cp);
		}
	}
	_stateAfterAttributeName(cp) {
		switch (cp) {
			case CODE_POINTS.SPACE:
			case CODE_POINTS.LINE_FEED:
			case CODE_POINTS.TABULATION:
			case CODE_POINTS.FORM_FEED: break;
			case CODE_POINTS.SOLIDUS:
				this.state = State.SELF_CLOSING_START_TAG;
				break;
			case CODE_POINTS.EQUALS_SIGN:
				this.state = State.BEFORE_ATTRIBUTE_VALUE;
				break;
			case CODE_POINTS.GREATER_THAN_SIGN:
				this.state = State.DATA;
				this.emitCurrentTagToken();
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofInTag);
				this._emitEOFToken();
				break;
			default:
				this._createAttr("");
				this.state = State.ATTRIBUTE_NAME;
				this._stateAttributeName(cp);
		}
	}
	_stateBeforeAttributeValue(cp) {
		switch (cp) {
			case CODE_POINTS.SPACE:
			case CODE_POINTS.LINE_FEED:
			case CODE_POINTS.TABULATION:
			case CODE_POINTS.FORM_FEED: break;
			case CODE_POINTS.QUOTATION_MARK:
				this.state = State.ATTRIBUTE_VALUE_DOUBLE_QUOTED;
				break;
			case CODE_POINTS.APOSTROPHE:
				this.state = State.ATTRIBUTE_VALUE_SINGLE_QUOTED;
				break;
			case CODE_POINTS.GREATER_THAN_SIGN:
				this._err(ERR.missingAttributeValue);
				this.state = State.DATA;
				this.emitCurrentTagToken();
				break;
			default:
				this.state = State.ATTRIBUTE_VALUE_UNQUOTED;
				this._stateAttributeValueUnquoted(cp);
		}
	}
	_stateAttributeValueDoubleQuoted(cp) {
		switch (cp) {
			case CODE_POINTS.QUOTATION_MARK:
				this.state = State.AFTER_ATTRIBUTE_VALUE_QUOTED;
				break;
			case CODE_POINTS.AMPERSAND:
				this._startCharacterReference();
				break;
			case CODE_POINTS.NULL:
				this._err(ERR.unexpectedNullCharacter);
				this._extendRunWith("\uFFFD", 0);
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofInTag);
				this._emitEOFToken();
				break;
			default: this._extendRun(cp);
		}
	}
	_stateAttributeValueSingleQuoted(cp) {
		switch (cp) {
			case CODE_POINTS.APOSTROPHE:
				this.state = State.AFTER_ATTRIBUTE_VALUE_QUOTED;
				break;
			case CODE_POINTS.AMPERSAND:
				this._startCharacterReference();
				break;
			case CODE_POINTS.NULL:
				this._err(ERR.unexpectedNullCharacter);
				this._extendRunWith("\uFFFD", 0);
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofInTag);
				this._emitEOFToken();
				break;
			default: this._extendRun(cp);
		}
	}
	_stateAttributeValueUnquoted(cp) {
		switch (cp) {
			case CODE_POINTS.SPACE:
			case CODE_POINTS.LINE_FEED:
			case CODE_POINTS.TABULATION:
			case CODE_POINTS.FORM_FEED:
				this._leaveAttrValue();
				this.state = State.BEFORE_ATTRIBUTE_NAME;
				break;
			case CODE_POINTS.AMPERSAND:
				this._startCharacterReference();
				break;
			case CODE_POINTS.GREATER_THAN_SIGN:
				this._leaveAttrValue();
				this.state = State.DATA;
				this.emitCurrentTagToken();
				break;
			case CODE_POINTS.NULL:
				this._err(ERR.unexpectedNullCharacter);
				this._extendRunWith("\uFFFD", 0);
				break;
			case CODE_POINTS.QUOTATION_MARK:
			case CODE_POINTS.APOSTROPHE:
			case CODE_POINTS.LESS_THAN_SIGN:
			case CODE_POINTS.EQUALS_SIGN:
			case CODE_POINTS.GRAVE_ACCENT:
				this._err(ERR.unexpectedCharacterInUnquotedAttributeValue);
				this._extendRun(cp);
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofInTag);
				this._emitEOFToken();
				break;
			default: this._extendRun(cp);
		}
	}
	_stateAfterAttributeValueQuoted(cp) {
		switch (cp) {
			case CODE_POINTS.SPACE:
			case CODE_POINTS.LINE_FEED:
			case CODE_POINTS.TABULATION:
			case CODE_POINTS.FORM_FEED:
				this._leaveAttrValue();
				this.state = State.BEFORE_ATTRIBUTE_NAME;
				break;
			case CODE_POINTS.SOLIDUS:
				this._leaveAttrValue();
				this.state = State.SELF_CLOSING_START_TAG;
				break;
			case CODE_POINTS.GREATER_THAN_SIGN:
				this._leaveAttrValue();
				this.state = State.DATA;
				this.emitCurrentTagToken();
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofInTag);
				this._emitEOFToken();
				break;
			default:
				this._err(ERR.missingWhitespaceBetweenAttributes);
				this._leaveAttrValue();
				this.state = State.BEFORE_ATTRIBUTE_NAME;
				this._stateBeforeAttributeName(cp);
		}
	}
	_stateSelfClosingStartTag(cp) {
		switch (cp) {
			case CODE_POINTS.GREATER_THAN_SIGN: {
				const token = this.currentToken;
				token.selfClosing = true;
				this.state = State.DATA;
				this.emitCurrentTagToken();
				break;
			}
			case CODE_POINTS.EOF:
				this._err(ERR.eofInTag);
				this._emitEOFToken();
				break;
			default:
				this._err(ERR.unexpectedSolidusInTag);
				this.state = State.BEFORE_ATTRIBUTE_NAME;
				this._stateBeforeAttributeName(cp);
		}
	}
	_stateBogusComment(cp) {
		const token = this.currentToken;
		switch (cp) {
			case CODE_POINTS.GREATER_THAN_SIGN:
				this.state = State.DATA;
				this.emitCurrentComment(token);
				break;
			case CODE_POINTS.EOF:
				this.emitCurrentComment(token);
				this._emitEOFToken();
				break;
			case CODE_POINTS.NULL:
				this._err(ERR.unexpectedNullCharacter);
				this._extendRunWith("\uFFFD", 0);
				break;
			default: this._extendRun(cp);
		}
	}
	_stateMarkupDeclarationOpen(cp) {
		if (this._consumeSequenceIfMatch(SEQUENCES.DASH_DASH, true)) {
			this._createCommentToken(SEQUENCES.DASH_DASH.length + 1);
			this.state = State.COMMENT_START;
		} else if (this._consumeSequenceIfMatch(SEQUENCES.DOCTYPE, false)) {
			this.currentLocation = this.getCurrentLocation(SEQUENCES.DOCTYPE.length + 1);
			this.state = State.DOCTYPE;
		} else if (this._consumeSequenceIfMatch(SEQUENCES.CDATA_START, true)) {
			if (this.inForeignNode) this.state = State.CDATA_SECTION;
			else {
				this._err(ERR.cdataInHtmlContent);
				this._createCommentToken(SEQUENCES.CDATA_START.length + 1);
				this.currentToken.data = "[CDATA[";
				this.state = State.BOGUS_COMMENT;
			}
		} else if (!this._ensureHibernation()) {
			this._err(ERR.incorrectlyOpenedComment);
			this._createCommentToken(2);
			this.state = State.BOGUS_COMMENT;
			this._stateBogusComment(cp);
		}
	}
	_stateCommentStart(cp) {
		switch (cp) {
			case CODE_POINTS.HYPHEN_MINUS:
				this.state = State.COMMENT_START_DASH;
				break;
			case CODE_POINTS.GREATER_THAN_SIGN: {
				this._err(ERR.abruptClosingOfEmptyComment);
				this.state = State.DATA;
				const token = this.currentToken;
				this.emitCurrentComment(token);
				break;
			}
			default:
				this.state = State.COMMENT;
				this._stateComment(cp);
		}
	}
	_stateCommentStartDash(cp) {
		const token = this.currentToken;
		switch (cp) {
			case CODE_POINTS.HYPHEN_MINUS:
				this.state = State.COMMENT_END;
				break;
			case CODE_POINTS.GREATER_THAN_SIGN:
				this._err(ERR.abruptClosingOfEmptyComment);
				this.state = State.DATA;
				this.emitCurrentComment(token);
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofInComment);
				this.emitCurrentComment(token);
				this._emitEOFToken();
				break;
			default:
				this._extendRunWith("-", -1);
				this.state = State.COMMENT;
				this._stateComment(cp);
		}
	}
	_stateComment(cp) {
		const token = this.currentToken;
		switch (cp) {
			case CODE_POINTS.HYPHEN_MINUS:
				this.state = State.COMMENT_END_DASH;
				break;
			case CODE_POINTS.LESS_THAN_SIGN:
				this._extendRunWith("<", 0);
				this.state = State.COMMENT_LESS_THAN_SIGN;
				break;
			case CODE_POINTS.NULL:
				this._err(ERR.unexpectedNullCharacter);
				this._extendRunWith("\uFFFD", 0);
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofInComment);
				this.emitCurrentComment(token);
				this._emitEOFToken();
				break;
			default: this._extendRun(cp);
		}
	}
	_stateCommentLessThanSign(cp) {
		switch (cp) {
			case CODE_POINTS.EXCLAMATION_MARK:
				this._extendRunWith("!", 0);
				this.state = State.COMMENT_LESS_THAN_SIGN_BANG;
				break;
			case CODE_POINTS.LESS_THAN_SIGN:
				this._extendRunWith("<", 0);
				break;
			default:
				this.state = State.COMMENT;
				this._stateComment(cp);
		}
	}
	_stateCommentLessThanSignBang(cp) {
		if (cp === CODE_POINTS.HYPHEN_MINUS) this.state = State.COMMENT_LESS_THAN_SIGN_BANG_DASH;
		else {
			this.state = State.COMMENT;
			this._stateComment(cp);
		}
	}
	_stateCommentLessThanSignBangDash(cp) {
		if (cp === CODE_POINTS.HYPHEN_MINUS) this.state = State.COMMENT_LESS_THAN_SIGN_BANG_DASH_DASH;
		else {
			this.state = State.COMMENT_END_DASH;
			this._stateCommentEndDash(cp);
		}
	}
	_stateCommentLessThanSignBangDashDash(cp) {
		if (cp !== CODE_POINTS.GREATER_THAN_SIGN && cp !== CODE_POINTS.EOF) this._err(ERR.nestedComment);
		this.state = State.COMMENT_END;
		this._stateCommentEnd(cp);
	}
	_stateCommentEndDash(cp) {
		const token = this.currentToken;
		switch (cp) {
			case CODE_POINTS.HYPHEN_MINUS:
				this.state = State.COMMENT_END;
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofInComment);
				this.emitCurrentComment(token);
				this._emitEOFToken();
				break;
			default:
				this._extendRunWith("-", -1);
				this.state = State.COMMENT;
				this._stateComment(cp);
		}
	}
	_stateCommentEnd(cp) {
		const token = this.currentToken;
		switch (cp) {
			case CODE_POINTS.GREATER_THAN_SIGN:
				this.state = State.DATA;
				this.emitCurrentComment(token);
				break;
			case CODE_POINTS.EXCLAMATION_MARK:
				this.state = State.COMMENT_END_BANG;
				break;
			case CODE_POINTS.HYPHEN_MINUS:
				this._extendRunWith("-", -2);
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofInComment);
				this.emitCurrentComment(token);
				this._emitEOFToken();
				break;
			default:
				this._extendRunWith("--", -1);
				this.state = State.COMMENT;
				this._stateComment(cp);
		}
	}
	_stateCommentEndBang(cp) {
		const token = this.currentToken;
		switch (cp) {
			case CODE_POINTS.HYPHEN_MINUS:
				this._extendRunWith("--!", -1);
				this.state = State.COMMENT_END_DASH;
				break;
			case CODE_POINTS.GREATER_THAN_SIGN:
				this._err(ERR.incorrectlyClosedComment);
				this.state = State.DATA;
				this.emitCurrentComment(token);
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofInComment);
				this.emitCurrentComment(token);
				this._emitEOFToken();
				break;
			default:
				this._extendRunWith("--!", -1);
				this.state = State.COMMENT;
				this._stateComment(cp);
		}
	}
	_stateDoctype(cp) {
		switch (cp) {
			case CODE_POINTS.SPACE:
			case CODE_POINTS.LINE_FEED:
			case CODE_POINTS.TABULATION:
			case CODE_POINTS.FORM_FEED:
				this.state = State.BEFORE_DOCTYPE_NAME;
				break;
			case CODE_POINTS.GREATER_THAN_SIGN:
				this.state = State.BEFORE_DOCTYPE_NAME;
				this._stateBeforeDoctypeName(cp);
				break;
			case CODE_POINTS.EOF: {
				this._err(ERR.eofInDoctype);
				this._createDoctypeToken(null);
				const token = this.currentToken;
				token.forceQuirks = true;
				this.emitCurrentDoctype(token);
				this._emitEOFToken();
				break;
			}
			default:
				this._err(ERR.missingWhitespaceBeforeDoctypeName);
				this.state = State.BEFORE_DOCTYPE_NAME;
				this._stateBeforeDoctypeName(cp);
		}
	}
	_stateBeforeDoctypeName(cp) {
		if (isAsciiUpper(cp)) {
			this._createDoctypeToken(String.fromCharCode(toAsciiLower(cp)));
			this.state = State.DOCTYPE_NAME;
		} else switch (cp) {
			case CODE_POINTS.SPACE:
			case CODE_POINTS.LINE_FEED:
			case CODE_POINTS.TABULATION:
			case CODE_POINTS.FORM_FEED: break;
			case CODE_POINTS.NULL:
				this._err(ERR.unexpectedNullCharacter);
				this._createDoctypeToken("\uFFFD");
				this.state = State.DOCTYPE_NAME;
				break;
			case CODE_POINTS.GREATER_THAN_SIGN: {
				this._err(ERR.missingDoctypeName);
				this._createDoctypeToken(null);
				const token = this.currentToken;
				token.forceQuirks = true;
				this.emitCurrentDoctype(token);
				this.state = State.DATA;
				break;
			}
			case CODE_POINTS.EOF: {
				this._err(ERR.eofInDoctype);
				this._createDoctypeToken(null);
				const token = this.currentToken;
				token.forceQuirks = true;
				this.emitCurrentDoctype(token);
				this._emitEOFToken();
				break;
			}
			default:
				this._createDoctypeToken(String.fromCodePoint(cp));
				this.state = State.DOCTYPE_NAME;
		}
	}
	_stateDoctypeName(cp) {
		const token = this.currentToken;
		switch (cp) {
			case CODE_POINTS.SPACE:
			case CODE_POINTS.LINE_FEED:
			case CODE_POINTS.TABULATION:
			case CODE_POINTS.FORM_FEED:
				this.state = State.AFTER_DOCTYPE_NAME;
				break;
			case CODE_POINTS.GREATER_THAN_SIGN:
				this.state = State.DATA;
				this.emitCurrentDoctype(token);
				break;
			case CODE_POINTS.NULL:
				this._err(ERR.unexpectedNullCharacter);
				token.name += "\uFFFD";
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofInDoctype);
				token.forceQuirks = true;
				this.emitCurrentDoctype(token);
				this._emitEOFToken();
				break;
			default: token.name += String.fromCodePoint(isAsciiUpper(cp) ? toAsciiLower(cp) : cp);
		}
	}
	_stateAfterDoctypeName(cp) {
		const token = this.currentToken;
		switch (cp) {
			case CODE_POINTS.SPACE:
			case CODE_POINTS.LINE_FEED:
			case CODE_POINTS.TABULATION:
			case CODE_POINTS.FORM_FEED: break;
			case CODE_POINTS.GREATER_THAN_SIGN:
				this.state = State.DATA;
				this.emitCurrentDoctype(token);
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofInDoctype);
				token.forceQuirks = true;
				this.emitCurrentDoctype(token);
				this._emitEOFToken();
				break;
			default: if (this._consumeSequenceIfMatch(SEQUENCES.PUBLIC, false)) this.state = State.AFTER_DOCTYPE_PUBLIC_KEYWORD;
			else if (this._consumeSequenceIfMatch(SEQUENCES.SYSTEM, false)) this.state = State.AFTER_DOCTYPE_SYSTEM_KEYWORD;
			else if (!this._ensureHibernation()) {
				this._err(ERR.invalidCharacterSequenceAfterDoctypeName);
				token.forceQuirks = true;
				this.state = State.BOGUS_DOCTYPE;
				this._stateBogusDoctype(cp);
			}
		}
	}
	_stateAfterDoctypePublicKeyword(cp) {
		const token = this.currentToken;
		switch (cp) {
			case CODE_POINTS.SPACE:
			case CODE_POINTS.LINE_FEED:
			case CODE_POINTS.TABULATION:
			case CODE_POINTS.FORM_FEED:
				this.state = State.BEFORE_DOCTYPE_PUBLIC_IDENTIFIER;
				break;
			case CODE_POINTS.QUOTATION_MARK:
				this._err(ERR.missingWhitespaceAfterDoctypePublicKeyword);
				token.publicId = "";
				this.state = State.DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED;
				break;
			case CODE_POINTS.APOSTROPHE:
				this._err(ERR.missingWhitespaceAfterDoctypePublicKeyword);
				token.publicId = "";
				this.state = State.DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED;
				break;
			case CODE_POINTS.GREATER_THAN_SIGN:
				this._err(ERR.missingDoctypePublicIdentifier);
				token.forceQuirks = true;
				this.state = State.DATA;
				this.emitCurrentDoctype(token);
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofInDoctype);
				token.forceQuirks = true;
				this.emitCurrentDoctype(token);
				this._emitEOFToken();
				break;
			default:
				this._err(ERR.missingQuoteBeforeDoctypePublicIdentifier);
				token.forceQuirks = true;
				this.state = State.BOGUS_DOCTYPE;
				this._stateBogusDoctype(cp);
		}
	}
	_stateBeforeDoctypePublicIdentifier(cp) {
		const token = this.currentToken;
		switch (cp) {
			case CODE_POINTS.SPACE:
			case CODE_POINTS.LINE_FEED:
			case CODE_POINTS.TABULATION:
			case CODE_POINTS.FORM_FEED: break;
			case CODE_POINTS.QUOTATION_MARK:
				token.publicId = "";
				this.state = State.DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED;
				break;
			case CODE_POINTS.APOSTROPHE:
				token.publicId = "";
				this.state = State.DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED;
				break;
			case CODE_POINTS.GREATER_THAN_SIGN:
				this._err(ERR.missingDoctypePublicIdentifier);
				token.forceQuirks = true;
				this.state = State.DATA;
				this.emitCurrentDoctype(token);
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofInDoctype);
				token.forceQuirks = true;
				this.emitCurrentDoctype(token);
				this._emitEOFToken();
				break;
			default:
				this._err(ERR.missingQuoteBeforeDoctypePublicIdentifier);
				token.forceQuirks = true;
				this.state = State.BOGUS_DOCTYPE;
				this._stateBogusDoctype(cp);
		}
	}
	_stateDoctypePublicIdentifierDoubleQuoted(cp) {
		const token = this.currentToken;
		switch (cp) {
			case CODE_POINTS.QUOTATION_MARK:
				this.state = State.AFTER_DOCTYPE_PUBLIC_IDENTIFIER;
				break;
			case CODE_POINTS.NULL:
				this._err(ERR.unexpectedNullCharacter);
				token.publicId += "\uFFFD";
				break;
			case CODE_POINTS.GREATER_THAN_SIGN:
				this._err(ERR.abruptDoctypePublicIdentifier);
				token.forceQuirks = true;
				this.emitCurrentDoctype(token);
				this.state = State.DATA;
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofInDoctype);
				token.forceQuirks = true;
				this.emitCurrentDoctype(token);
				this._emitEOFToken();
				break;
			default: token.publicId += String.fromCodePoint(cp);
		}
	}
	_stateDoctypePublicIdentifierSingleQuoted(cp) {
		const token = this.currentToken;
		switch (cp) {
			case CODE_POINTS.APOSTROPHE:
				this.state = State.AFTER_DOCTYPE_PUBLIC_IDENTIFIER;
				break;
			case CODE_POINTS.NULL:
				this._err(ERR.unexpectedNullCharacter);
				token.publicId += "\uFFFD";
				break;
			case CODE_POINTS.GREATER_THAN_SIGN:
				this._err(ERR.abruptDoctypePublicIdentifier);
				token.forceQuirks = true;
				this.emitCurrentDoctype(token);
				this.state = State.DATA;
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofInDoctype);
				token.forceQuirks = true;
				this.emitCurrentDoctype(token);
				this._emitEOFToken();
				break;
			default: token.publicId += String.fromCodePoint(cp);
		}
	}
	_stateAfterDoctypePublicIdentifier(cp) {
		const token = this.currentToken;
		switch (cp) {
			case CODE_POINTS.SPACE:
			case CODE_POINTS.LINE_FEED:
			case CODE_POINTS.TABULATION:
			case CODE_POINTS.FORM_FEED:
				this.state = State.BETWEEN_DOCTYPE_PUBLIC_AND_SYSTEM_IDENTIFIERS;
				break;
			case CODE_POINTS.GREATER_THAN_SIGN:
				this.state = State.DATA;
				this.emitCurrentDoctype(token);
				break;
			case CODE_POINTS.QUOTATION_MARK:
				this._err(ERR.missingWhitespaceBetweenDoctypePublicAndSystemIdentifiers);
				token.systemId = "";
				this.state = State.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED;
				break;
			case CODE_POINTS.APOSTROPHE:
				this._err(ERR.missingWhitespaceBetweenDoctypePublicAndSystemIdentifiers);
				token.systemId = "";
				this.state = State.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED;
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofInDoctype);
				token.forceQuirks = true;
				this.emitCurrentDoctype(token);
				this._emitEOFToken();
				break;
			default:
				this._err(ERR.missingQuoteBeforeDoctypeSystemIdentifier);
				token.forceQuirks = true;
				this.state = State.BOGUS_DOCTYPE;
				this._stateBogusDoctype(cp);
		}
	}
	_stateBetweenDoctypePublicAndSystemIdentifiers(cp) {
		const token = this.currentToken;
		switch (cp) {
			case CODE_POINTS.SPACE:
			case CODE_POINTS.LINE_FEED:
			case CODE_POINTS.TABULATION:
			case CODE_POINTS.FORM_FEED: break;
			case CODE_POINTS.GREATER_THAN_SIGN:
				this.emitCurrentDoctype(token);
				this.state = State.DATA;
				break;
			case CODE_POINTS.QUOTATION_MARK:
				token.systemId = "";
				this.state = State.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED;
				break;
			case CODE_POINTS.APOSTROPHE:
				token.systemId = "";
				this.state = State.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED;
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofInDoctype);
				token.forceQuirks = true;
				this.emitCurrentDoctype(token);
				this._emitEOFToken();
				break;
			default:
				this._err(ERR.missingQuoteBeforeDoctypeSystemIdentifier);
				token.forceQuirks = true;
				this.state = State.BOGUS_DOCTYPE;
				this._stateBogusDoctype(cp);
		}
	}
	_stateAfterDoctypeSystemKeyword(cp) {
		const token = this.currentToken;
		switch (cp) {
			case CODE_POINTS.SPACE:
			case CODE_POINTS.LINE_FEED:
			case CODE_POINTS.TABULATION:
			case CODE_POINTS.FORM_FEED:
				this.state = State.BEFORE_DOCTYPE_SYSTEM_IDENTIFIER;
				break;
			case CODE_POINTS.QUOTATION_MARK:
				this._err(ERR.missingWhitespaceAfterDoctypeSystemKeyword);
				token.systemId = "";
				this.state = State.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED;
				break;
			case CODE_POINTS.APOSTROPHE:
				this._err(ERR.missingWhitespaceAfterDoctypeSystemKeyword);
				token.systemId = "";
				this.state = State.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED;
				break;
			case CODE_POINTS.GREATER_THAN_SIGN:
				this._err(ERR.missingDoctypeSystemIdentifier);
				token.forceQuirks = true;
				this.state = State.DATA;
				this.emitCurrentDoctype(token);
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofInDoctype);
				token.forceQuirks = true;
				this.emitCurrentDoctype(token);
				this._emitEOFToken();
				break;
			default:
				this._err(ERR.missingQuoteBeforeDoctypeSystemIdentifier);
				token.forceQuirks = true;
				this.state = State.BOGUS_DOCTYPE;
				this._stateBogusDoctype(cp);
		}
	}
	_stateBeforeDoctypeSystemIdentifier(cp) {
		const token = this.currentToken;
		switch (cp) {
			case CODE_POINTS.SPACE:
			case CODE_POINTS.LINE_FEED:
			case CODE_POINTS.TABULATION:
			case CODE_POINTS.FORM_FEED: break;
			case CODE_POINTS.QUOTATION_MARK:
				token.systemId = "";
				this.state = State.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED;
				break;
			case CODE_POINTS.APOSTROPHE:
				token.systemId = "";
				this.state = State.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED;
				break;
			case CODE_POINTS.GREATER_THAN_SIGN:
				this._err(ERR.missingDoctypeSystemIdentifier);
				token.forceQuirks = true;
				this.state = State.DATA;
				this.emitCurrentDoctype(token);
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofInDoctype);
				token.forceQuirks = true;
				this.emitCurrentDoctype(token);
				this._emitEOFToken();
				break;
			default:
				this._err(ERR.missingQuoteBeforeDoctypeSystemIdentifier);
				token.forceQuirks = true;
				this.state = State.BOGUS_DOCTYPE;
				this._stateBogusDoctype(cp);
		}
	}
	_stateDoctypeSystemIdentifierDoubleQuoted(cp) {
		const token = this.currentToken;
		switch (cp) {
			case CODE_POINTS.QUOTATION_MARK:
				this.state = State.AFTER_DOCTYPE_SYSTEM_IDENTIFIER;
				break;
			case CODE_POINTS.NULL:
				this._err(ERR.unexpectedNullCharacter);
				token.systemId += "\uFFFD";
				break;
			case CODE_POINTS.GREATER_THAN_SIGN:
				this._err(ERR.abruptDoctypeSystemIdentifier);
				token.forceQuirks = true;
				this.emitCurrentDoctype(token);
				this.state = State.DATA;
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofInDoctype);
				token.forceQuirks = true;
				this.emitCurrentDoctype(token);
				this._emitEOFToken();
				break;
			default: token.systemId += String.fromCodePoint(cp);
		}
	}
	_stateDoctypeSystemIdentifierSingleQuoted(cp) {
		const token = this.currentToken;
		switch (cp) {
			case CODE_POINTS.APOSTROPHE:
				this.state = State.AFTER_DOCTYPE_SYSTEM_IDENTIFIER;
				break;
			case CODE_POINTS.NULL:
				this._err(ERR.unexpectedNullCharacter);
				token.systemId += "\uFFFD";
				break;
			case CODE_POINTS.GREATER_THAN_SIGN:
				this._err(ERR.abruptDoctypeSystemIdentifier);
				token.forceQuirks = true;
				this.emitCurrentDoctype(token);
				this.state = State.DATA;
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofInDoctype);
				token.forceQuirks = true;
				this.emitCurrentDoctype(token);
				this._emitEOFToken();
				break;
			default: token.systemId += String.fromCodePoint(cp);
		}
	}
	_stateAfterDoctypeSystemIdentifier(cp) {
		const token = this.currentToken;
		switch (cp) {
			case CODE_POINTS.SPACE:
			case CODE_POINTS.LINE_FEED:
			case CODE_POINTS.TABULATION:
			case CODE_POINTS.FORM_FEED: break;
			case CODE_POINTS.GREATER_THAN_SIGN:
				this.emitCurrentDoctype(token);
				this.state = State.DATA;
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofInDoctype);
				token.forceQuirks = true;
				this.emitCurrentDoctype(token);
				this._emitEOFToken();
				break;
			default:
				this._err(ERR.unexpectedCharacterAfterDoctypeSystemIdentifier);
				this.state = State.BOGUS_DOCTYPE;
				this._stateBogusDoctype(cp);
		}
	}
	_stateBogusDoctype(cp) {
		const token = this.currentToken;
		switch (cp) {
			case CODE_POINTS.GREATER_THAN_SIGN:
				this.emitCurrentDoctype(token);
				this.state = State.DATA;
				break;
			case CODE_POINTS.NULL:
				this._err(ERR.unexpectedNullCharacter);
				break;
			case CODE_POINTS.EOF:
				this.emitCurrentDoctype(token);
				this._emitEOFToken();
		}
	}
	_stateCdataSection(cp) {
		switch (cp) {
			case CODE_POINTS.RIGHT_SQUARE_BRACKET:
				this.state = State.CDATA_SECTION_BRACKET;
				break;
			case CODE_POINTS.EOF:
				this._err(ERR.eofInCdata);
				this._emitEOFToken();
				break;
			default: this._emitCodePoint(cp);
		}
	}
	_stateCdataSectionBracket(cp) {
		if (cp === CODE_POINTS.RIGHT_SQUARE_BRACKET) this.state = State.CDATA_SECTION_END;
		else {
			this._emitChars("]", -1);
			this.state = State.CDATA_SECTION;
			this._stateCdataSection(cp);
		}
	}
	_stateCdataSectionEnd(cp) {
		switch (cp) {
			case CODE_POINTS.GREATER_THAN_SIGN:
				this.state = State.DATA;
				break;
			case CODE_POINTS.RIGHT_SQUARE_BRACKET:
				this._emitChars("]", -2);
				break;
			default:
				this._emitChars("]]", -1);
				this.state = State.CDATA_SECTION;
				this._stateCdataSection(cp);
		}
	}
	_stateCharacterReference() {
		let length = this.entityDecoder.write(this.preprocessor.html, this.preprocessor.pos);
		if (length < 0) {
			if (this.preprocessor.lastChunkWritten) length = this.entityDecoder.end();
			else {
				this.active = false;
				this.preprocessor.pos = this.preprocessor.html.length - 1;
				this.consumedAfterSnapshot = 0;
				this.preprocessor.endOfChunkHit = true;
				return;
			}
		}
		if (length === 0) {
			this.preprocessor.pos = this.entityStartPos;
			this._flushCodePointConsumedAsCharacterReference(CODE_POINTS.AMPERSAND);
			this.state = !this._isCharacterReferenceInAttribute() && isAsciiAlphaNumeric(this.preprocessor.peek(1)) ? State.AMBIGUOUS_AMPERSAND : this.returnState;
		} else this.state = this.returnState;
	}
	_stateAmbiguousAmpersand(cp) {
		if (isAsciiAlphaNumeric(cp)) this._flushCodePointConsumedAsCharacterReference(cp);
		else {
			if (cp === CODE_POINTS.SEMICOLON) this._err(ERR.unknownNamedCharacterReference);
			this.state = this.returnState;
			this._callState(cp);
		}
	}
};
const IMPLICIT_END_TAG_REQUIRED = new Set([
	TAG_ID.DD,
	TAG_ID.DT,
	TAG_ID.LI,
	TAG_ID.OPTGROUP,
	TAG_ID.OPTION,
	TAG_ID.P,
	TAG_ID.RB,
	TAG_ID.RP,
	TAG_ID.RT,
	TAG_ID.RTC
]);
const IMPLICIT_END_TAG_REQUIRED_THOROUGHLY = new Set([
	...IMPLICIT_END_TAG_REQUIRED,
	TAG_ID.CAPTION,
	TAG_ID.COLGROUP,
	TAG_ID.TBODY,
	TAG_ID.TD,
	TAG_ID.TFOOT,
	TAG_ID.TH,
	TAG_ID.THEAD,
	TAG_ID.TR
]);
const INDEX_DEPTH = 64;
const SVG_KEYS = 256;
const MATHML_KEYS = 512;
const NAME_KEYS = 768;
const NUMBERED_HEADERS = [
	TAG_ID.H1,
	TAG_ID.H2,
	TAG_ID.H3,
	TAG_ID.H4,
	TAG_ID.H5,
	TAG_ID.H6
];
const TABLE_BODIES = [
	TAG_ID.TBODY,
	TAG_ID.TFOOT,
	TAG_ID.THEAD
];
const TABLE_ROW_CONTEXT = [
	TAG_ID.TR,
	TAG_ID.TEMPLATE,
	TAG_ID.HTML
];
const TABLE_BODY_CONTEXT = [
	...TABLE_BODIES,
	TAG_ID.TEMPLATE,
	TAG_ID.HTML
];
const TABLE_CONTEXT = [
	TAG_ID.TABLE,
	TAG_ID.TEMPLATE,
	TAG_ID.HTML
];
const TABLE_CELLS = [TAG_ID.TD, TAG_ID.TH];
const SPECIAL = 1;
const LIST_ITEM_BOUNDARY = 2;
const SCOPE = 4;
const LIST_ITEM_SCOPE = 8;
const BUTTON_SCOPE = 16;
const TABLE_SCOPE = 32;
const KEY_CLASSES = new Uint8Array(NAME_KEYS);
for (const [ns, offset] of [
	[NS.HTML, 0],
	[NS.SVG, SVG_KEYS],
	[NS.MATHML, MATHML_KEYS]
]) for (const tn of SPECIAL_ELEMENTS[ns]) KEY_CLASSES[offset + tn] = ns === NS.HTML && (tn === TAG_ID.ADDRESS || tn === TAG_ID.DIV || tn === TAG_ID.P) ? SPECIAL : 3;
for (const key of [
	TAG_ID.APPLET,
	TAG_ID.CAPTION,
	TAG_ID.HTML,
	TAG_ID.MARQUEE,
	TAG_ID.OBJECT,
	TAG_ID.TABLE,
	TAG_ID.TD,
	TAG_ID.TEMPLATE,
	TAG_ID.TH,
	SVG_KEYS + TAG_ID.DESC,
	SVG_KEYS + TAG_ID.FOREIGN_OBJECT,
	SVG_KEYS + TAG_ID.TITLE,
	MATHML_KEYS + TAG_ID.ANNOTATION_XML,
	MATHML_KEYS + TAG_ID.MI,
	MATHML_KEYS + TAG_ID.MN,
	MATHML_KEYS + TAG_ID.MO,
	MATHML_KEYS + TAG_ID.MS,
	MATHML_KEYS + TAG_ID.MTEXT
]) KEY_CLASSES[key] |= 28;
KEY_CLASSES[TAG_ID.OL] |= LIST_ITEM_SCOPE;
KEY_CLASSES[TAG_ID.UL] |= LIST_ITEM_SCOPE;
KEY_CLASSES[TAG_ID.BUTTON] |= BUTTON_SCOPE;
KEY_CLASSES[TAG_ID.TABLE] |= TABLE_SCOPE;
KEY_CLASSES[TAG_ID.HTML] |= TABLE_SCOPE;
const FORMATTING_TAGS = new Uint8Array(NAME_KEYS);
for (const tn of [
	TAG_ID.A,
	TAG_ID.B,
	TAG_ID.BIG,
	TAG_ID.CODE,
	TAG_ID.EM,
	TAG_ID.FONT,
	TAG_ID.I,
	TAG_ID.NOBR,
	TAG_ID.S,
	TAG_ID.SMALL,
	TAG_ID.STRIKE,
	TAG_ID.STRONG,
	TAG_ID.TT,
	TAG_ID.U
]) FORMATTING_TAGS[tn] = 1;
function tagKey(ns, tagID) {
	if (tagID === TAG_ID.UNKNOWN) return -1;
	switch (ns) {
		case NS.HTML: return tagID;
		case NS.SVG: return SVG_KEYS + tagID;
		case NS.MATHML: return MATHML_KEYS + tagID;
		default: return -1;
	}
}
var OpenElementStack = class {
	get currentTmplContentOrNode() {
		return this._isInTemplate() ? this.treeAdapter.getTemplateContent(this.current) : this.current;
	}
	constructor(document, treeAdapter, handler) {
		this.treeAdapter = treeAdapter;
		this.handler = handler;
		this.items = [];
		this.tagIDs = [];
		this.stackTop = -1;
		this.depth = 0;
		this.tmplCount = 0;
		this.currentTagId = TAG_ID.UNKNOWN;
		this.indexed = false;
		this.below = [];
		this.above = [];
		this.keys = [];
		this.keyPrev = [];
		this.keyNext = [];
		this.keyTops = new Int32Array(0);
		this.specials = [];
		this.listItemBoundaries = [];
		this.scopeBoundaries = [];
		this.htmlSlots = [];
		this.formattingSlots = new Map();
		this.current = document;
	}
	_indexOf(element) {
		if (this.indexed) {
			const idx = this.formattingSlots.get(element);
			if (idx !== void 0) return idx;
			if (FORMATTING_TAGS[getTagID(this.treeAdapter.getTagName(element))]) return -1;
		}
		return this.items.lastIndexOf(element, this.stackTop);
	}
	slotBelow(idx) {
		return this.indexed ? this.below[idx] : idx - 1;
	}
	slotAbove(idx) {
		if (this.indexed) return this.above[idx];
		return idx === this.stackTop ? -1 : idx + 1;
	}
	_isInTemplate() {
		return this.currentTagId === TAG_ID.TEMPLATE && this.treeAdapter.getNamespaceURI(this.current) === NS.HTML;
	}
	_updateCurrentElement() {
		this.current = this.items[this.stackTop];
		this.currentTagId = this.tagIDs[this.stackTop];
	}
	_nameKey(ns, tagName, create) {
		var _a, _b;
		const name = `${ns} ${tagName}`;
		let key = (_a = this.nameKeys) === null || _a === void 0 ? void 0 : _a.get(name);
		if (key === void 0 && create) {
			(_b = this.nameKeys) !== null && _b !== void 0 || (this.nameKeys = new Map());
			key = NAME_KEYS + this.nameKeys.size;
			this.nameKeys.set(name, key);
			if (key === this.keyTops.length) {
				const keyTops = new Int32Array(2 * key).fill(-1);
				keyTops.set(this.keyTops);
				this.keyTops = keyTops;
			}
		}
		return key !== null && key !== void 0 ? key : -1;
	}
	_indexAll() {
		this.indexed = true;
		this.keyTops = new Int32Array(NAME_KEYS).fill(-1);
		for (let i = 0; i <= this.stackTop; i++) this._index(i, i - 1);
	}
	_index(slot, belowIdx) {
		const element = this.items[slot];
		const tagID = this.tagIDs[slot];
		const ns = this.treeAdapter.getNamespaceURI(element);
		let key = tagKey(ns, tagID);
		if (key === -1) key = this._nameKey(ns, this.treeAdapter.getTagName(element), true);
		const keyPrev = this.keyTops[key];
		this.keys[slot] = key;
		this.keyPrev[slot] = keyPrev;
		this.keyNext[slot] = -1;
		if (keyPrev !== -1) this.keyNext[keyPrev] = slot;
		this.keyTops[key] = slot;
		this.above[slot] = -1;
		this._link(slot, belowIdx, ns === NS.HTML);
		if (FORMATTING_TAGS[tagID]) this.formattingSlots.set(element, slot);
	}
	_link(slot, belowIdx, isHtml) {
		const key = this.keys[slot];
		const classes = key < NAME_KEYS ? KEY_CLASSES[key] : 0;
		this.below[slot] = belowIdx;
		if (belowIdx === -1) {
			this.specials[slot] = classes & SPECIAL;
			this.listItemBoundaries[slot] = (classes & LIST_ITEM_BOUNDARY) >> 1;
			this.scopeBoundaries[slot] = (classes & SCOPE) >> 2;
			this.htmlSlots[slot] = isHtml ? slot : -1;
		} else {
			this.above[belowIdx] = slot;
			this.specials[slot] = this.specials[belowIdx] + (classes & SPECIAL);
			this.listItemBoundaries[slot] = this.listItemBoundaries[belowIdx] + ((classes & LIST_ITEM_BOUNDARY) >> 1);
			this.scopeBoundaries[slot] = this.scopeBoundaries[belowIdx] + ((classes & SCOPE) >> 2);
			this.htmlSlots[slot] = isHtml ? slot : this.htmlSlots[belowIdx];
		}
	}
	_unindex(slot) {
		const key = this.keys[slot];
		const keyPrev = this.keyPrev[slot];
		const keyNext = this.keyNext[slot];
		if (keyPrev !== -1) this.keyNext[keyPrev] = keyNext;
		if (keyNext === -1) this.keyTops[key] = keyPrev;
		else this.keyPrev[keyNext] = keyPrev;
		if (FORMATTING_TAGS[this.tagIDs[slot]]) this.formattingSlots.delete(this.items[slot]);
	}
	_move(from, to) {
		const element = this.items[from];
		const key = this.keys[from];
		const keyPrev = this.keyPrev[from];
		const keyNext = this.keyNext[from];
		this.items[to] = element;
		this.tagIDs[to] = this.tagIDs[from];
		this.keys[to] = key;
		this.keyPrev[to] = keyPrev;
		this.keyNext[to] = keyNext;
		if (keyPrev !== -1) this.keyNext[keyPrev] = to;
		if (keyNext === -1) this.keyTops[key] = to;
		else this.keyPrev[keyNext] = to;
		if (FORMATTING_TAGS[this.tagIDs[to]]) this.formattingSlots.set(element, to);
	}
	indexOfTopmost(tagID) {
		if (this.indexed) return this.keyTops[tagID];
		for (let i = this.stackTop; i >= 0; i--) if (this.tagIDs[i] === tagID && this.treeAdapter.getNamespaceURI(this.items[i]) === NS.HTML) return i;
		return -1;
	}
	indexOfTopmostOf(tagIDs) {
		if (this.indexed) {
			let top = -1;
			for (const tagID of tagIDs) if (this.keyTops[tagID] > top) top = this.keyTops[tagID];
			return top;
		}
		for (let i = this.stackTop; i >= 0; i--) if (tagIDs.includes(this.tagIDs[i]) && this.treeAdapter.getNamespaceURI(this.items[i]) === NS.HTML) return i;
		return -1;
	}
	indexOfTopmostByName(ns, tagName) {
		if (this.indexed) {
			let key = tagKey(ns, getTagID(tagName));
			if (key === -1) key = this._nameKey(ns, tagName, false);
			return key === -1 ? -1 : this.keyTops[key];
		}
		for (let i = this.stackTop; i >= 0; i--) {
			const element = this.items[i];
			if (this.treeAdapter.getTagName(element) === tagName && this.treeAdapter.getNamespaceURI(element) === ns) return i;
		}
		return -1;
	}
	indexOfTopmostHtmlElement() {
		if (this.indexed) return this.stackTop === -1 ? -1 : this.htmlSlots[this.stackTop];
		let i = this.stackTop;
		while (i >= 0 && this.treeAdapter.getNamespaceURI(this.items[i]) !== NS.HTML) i--;
		return i;
	}
	_hasAbove(idx, classes) {
		for (let i = this.stackTop; i > idx; i--) {
			const key = tagKey(this.treeAdapter.getNamespaceURI(this.items[i]), this.tagIDs[i]);
			if (key !== -1 && KEY_CLASSES[key] & classes) return true;
		}
		return false;
	}
	hasSpecialElementAbove(idx) {
		return this.indexed ? this.specials[this.stackTop] !== this.specials[idx] : this._hasAbove(idx, SPECIAL);
	}
	hasListItemBoundaryAbove(idx) {
		return this.indexed ? this.listItemBoundaries[this.stackTop] !== this.listItemBoundaries[idx] : this._hasAbove(idx, LIST_ITEM_BOUNDARY);
	}
	push(element, tagID) {
		const belowIdx = this.stackTop;
		this.stackTop++;
		this.depth++;
		this.items[this.stackTop] = element;
		this.current = element;
		this.tagIDs[this.stackTop] = tagID;
		this.currentTagId = tagID;
		if (this.indexed) this._index(this.stackTop, belowIdx);
		else if (this.depth === INDEX_DEPTH) this._indexAll();
		if (this._isInTemplate()) this.tmplCount++;
		this.handler.onItemPush(element, tagID, true);
	}
	_popCurrent() {
		if (this.tmplCount > 0 && this._isInTemplate()) this.tmplCount--;
		if (this.indexed) {
			this._unindex(this.stackTop);
			this.stackTop = this.below[this.stackTop];
			if (this.stackTop !== -1) this.above[this.stackTop] = -1;
		} else this.stackTop--;
		this.depth--;
		this._updateCurrentElement();
	}
	pop() {
		const popped = this.current;
		this._popCurrent();
		this.handler.onItemPop(popped, true);
	}
	replace(oldElement, newElement) {
		const idx = this._indexOf(oldElement);
		this.items[idx] = newElement;
		if (this.indexed && FORMATTING_TAGS[this.tagIDs[idx]]) {
			this.formattingSlots.delete(oldElement);
			this.formattingSlots.set(newElement, idx);
		}
		if (idx === this.stackTop) this.current = newElement;
	}
	replaceFormattingElement(formattingIdx, furthestBlockIdx, element, tagID) {
		const formattingElement = this.items[formattingIdx];
		if (!this.indexed) {
			this.items.splice(formattingIdx, 1);
			this.tagIDs.splice(formattingIdx, 1);
			this.handler.onItemPop(formattingElement, false);
			this.items.splice(furthestBlockIdx, 0, element);
			this.tagIDs.splice(furthestBlockIdx, 0, tagID);
			if (furthestBlockIdx === this.stackTop) this._updateCurrentElement();
			if (this.current && this.currentTagId !== void 0) this.handler.onItemPush(this.current, this.currentTagId, furthestBlockIdx === this.stackTop);
			return;
		}
		const key = this.keys[formattingIdx];
		const belowIdx = this.below[formattingIdx];
		const aboveIdx = this.above[furthestBlockIdx];
		const kept = [];
		for (let i = this.above[formattingIdx]; i !== furthestBlockIdx; i = this.above[i]) kept.push(i);
		const keyNext = this.keyNext[formattingIdx];
		this._unindex(formattingIdx);
		this.items[formattingIdx] = void 0;
		this.handler.onItemPop(formattingElement, false);
		let free = furthestBlockIdx - 1;
		while (kept.length > 0 && kept[kept.length - 1] === free) {
			kept.pop();
			free--;
		}
		for (let i = free + 1; i <= furthestBlockIdx; i++) this._move(i, i - 1);
		const keyPrev = keyNext === -1 ? this.keyTops[key] : this.keyPrev[keyNext];
		this.items[furthestBlockIdx] = element;
		this.tagIDs[furthestBlockIdx] = tagID;
		this.keys[furthestBlockIdx] = key;
		this.keyPrev[furthestBlockIdx] = keyPrev;
		this.keyNext[furthestBlockIdx] = keyNext;
		if (keyPrev !== -1) this.keyNext[keyPrev] = furthestBlockIdx;
		if (keyNext === -1) this.keyTops[key] = furthestBlockIdx;
		else this.keyPrev[keyNext] = furthestBlockIdx;
		if (FORMATTING_TAGS[tagID]) this.formattingSlots.set(element, furthestBlockIdx);
		let prev = belowIdx;
		for (const i of kept) {
			this._link(i, prev, true);
			prev = i;
		}
		for (let i = free; i < furthestBlockIdx; i++) {
			this._link(i, prev, true);
			prev = i;
		}
		this._link(furthestBlockIdx, prev, true);
		if (aboveIdx === -1) this._updateCurrentElement();
		if (this.current && this.currentTagId !== void 0) this.handler.onItemPush(this.current, this.currentTagId, aboveIdx === -1);
	}
	popUntilTagNamePopped(tagName) {
		this.shortenToLength(Math.max(this.indexOfTopmost(tagName), 0));
	}
	shortenToLength(idx) {
		while (this.stackTop >= idx) {
			const popped = this.current;
			this._popCurrent();
			this.handler.onItemPop(popped, this.stackTop < idx);
		}
	}
	popUntilElementPopped(element) {
		const idx = this._indexOf(element);
		this.shortenToLength(Math.max(idx, 0));
	}
	popUntilNumberedHeaderPopped() {
		this.shortenToLength(Math.max(this.indexOfTopmostOf(NUMBERED_HEADERS), 0));
	}
	popUntilTableCellPopped() {
		this.shortenToLength(Math.max(this.indexOfTopmostOf(TABLE_CELLS), 0));
	}
	popAllUpToHtmlElement() {
		this.tmplCount = 0;
		this.shortenToLength(1);
	}
	clearBackToTableContext() {
		this.shortenToLength(this.indexOfTopmostOf(TABLE_CONTEXT) + 1);
	}
	clearBackToTableBodyContext() {
		this.shortenToLength(this.indexOfTopmostOf(TABLE_BODY_CONTEXT) + 1);
	}
	clearBackToTableRowContext() {
		this.shortenToLength(this.indexOfTopmostOf(TABLE_ROW_CONTEXT) + 1);
	}
	remove(element) {
		const idx = this._indexOf(element);
		if (idx !== -1) this.removeAt(idx);
	}
	removeAt(idx) {
		if (idx === this.stackTop) {
			this.pop();
			return;
		}
		const element = this.items[idx];
		this.depth--;
		if (this.indexed) {
			const classes = this.keys[idx] < NAME_KEYS ? KEY_CLASSES[this.keys[idx]] : 0;
			const belowIdx = this.below[idx];
			const aboveIdx = this.above[idx];
			this._unindex(idx);
			this.items[idx] = void 0;
			this.below[aboveIdx] = belowIdx;
			if (belowIdx !== -1) this.above[belowIdx] = aboveIdx;
			if (classes !== 0) for (let i = aboveIdx; i !== -1; i = this.above[i]) {
				this.specials[i] -= classes & SPECIAL;
				this.listItemBoundaries[i] -= (classes & LIST_ITEM_BOUNDARY) >> 1;
				this.scopeBoundaries[i] -= (classes & SCOPE) >> 2;
			}
			const html = belowIdx === -1 ? -1 : this.htmlSlots[belowIdx];
			for (let i = aboveIdx; i !== -1 && this.htmlSlots[i] === idx; i = this.above[i]) this.htmlSlots[i] = html;
		} else {
			this.items.splice(idx, 1);
			this.tagIDs.splice(idx, 1);
			this.stackTop--;
			this._updateCurrentElement();
		}
		this.handler.onItemPop(element, false);
	}
	tryPeekProperlyNestedBodyElement() {
		return this.stackTop >= 1 && this.tagIDs[1] === TAG_ID.BODY ? this.items[1] : null;
	}
	contains(element) {
		return this._indexOf(element) > -1;
	}
	getCommonAncestor(element) {
		const idx = this._indexOf(element);
		const belowIdx = idx === -1 ? -1 : this.slotBelow(idx);
		return belowIdx === -1 ? null : this.items[belowIdx];
	}
	isRootHtmlElementCurrent() {
		return this.stackTop === 0 && this.tagIDs[0] === TAG_ID.HTML;
	}
	_isInScope(target, scope) {
		let boundary = -1;
		switch (scope) {
			case LIST_ITEM_SCOPE:
				boundary = Math.max(this.keyTops[TAG_ID.OL], this.keyTops[TAG_ID.UL]);
				break;
			case BUTTON_SCOPE:
				boundary = this.keyTops[TAG_ID.BUTTON];
				break;
			case TABLE_SCOPE:
				boundary = Math.max(this.keyTops[TAG_ID.TABLE], this.keyTops[TAG_ID.HTML]);
				return target === -1 ? boundary === -1 : target >= boundary;
		}
		return target === -1 ? boundary === -1 && (this.stackTop === -1 || this.scopeBoundaries[this.stackTop] === 0) : target >= boundary && this.scopeBoundaries[this.stackTop] === this.scopeBoundaries[target];
	}
	_scanScope(tagID, tagIDs, scope, element) {
		for (let i = this.stackTop; i >= 0; i--) {
			const key = tagKey(this.treeAdapter.getNamespaceURI(this.items[i]), this.tagIDs[i]);
			if (key === -1) continue;
			if ((tagIDs ? tagIDs.includes(key) : key === tagID) && (!element || this.items[i] === element)) return true;
			if (KEY_CLASSES[key] & scope) return false;
		}
		return true;
	}
	hasInScope(tagName, element) {
		if (!this.indexed) return this._scanScope(tagName, null, SCOPE, element);
		return this._isInScope(element ? this._indexOf(element) : this.keyTops[tagName], SCOPE);
	}
	hasInListItemScope(tagName) {
		return this.indexed ? this._isInScope(this.keyTops[tagName], LIST_ITEM_SCOPE) : this._scanScope(tagName, null, LIST_ITEM_SCOPE);
	}
	hasInButtonScope(tagName) {
		return this.indexed ? this._isInScope(this.keyTops[tagName], BUTTON_SCOPE) : this._scanScope(tagName, null, BUTTON_SCOPE);
	}
	hasNumberedHeaderInScope() {
		return this.indexed ? this._isInScope(this.indexOfTopmostOf(NUMBERED_HEADERS), SCOPE) : this._scanScope(TAG_ID.UNKNOWN, NUMBERED_HEADERS, SCOPE);
	}
	hasInTableScope(tagName) {
		return this.indexed ? this._isInScope(this.keyTops[tagName], TABLE_SCOPE) : this._scanScope(tagName, null, TABLE_SCOPE);
	}
	hasTableBodyContextInTableScope() {
		return this.indexed ? this._isInScope(this.indexOfTopmostOf(TABLE_BODIES), TABLE_SCOPE) : this._scanScope(TAG_ID.UNKNOWN, TABLE_BODIES, TABLE_SCOPE);
	}
	hasInSelectScope(tagName) {
		for (let i = this.stackTop; i >= 0; i = this.slotBelow(i)) {
			if (this.treeAdapter.getNamespaceURI(this.items[i]) !== NS.HTML) continue;
			switch (this.tagIDs[i]) {
				case tagName: return true;
				case TAG_ID.OPTION:
				case TAG_ID.OPTGROUP: break;
				default: return false;
			}
		}
		return true;
	}
	generateImpliedEndTags() {
		while (this.currentTagId !== void 0 && IMPLICIT_END_TAG_REQUIRED.has(this.currentTagId) && this.treeAdapter.getNamespaceURI(this.current) === NS.HTML) this.pop();
	}
	generateImpliedEndTagsThoroughly() {
		while (this.currentTagId !== void 0 && IMPLICIT_END_TAG_REQUIRED_THOROUGHLY.has(this.currentTagId) && this.treeAdapter.getNamespaceURI(this.current) === NS.HTML) this.pop();
	}
	generateImpliedEndTagsWithExclusion(exclusionId) {
		while (this.currentTagId !== void 0 && this.currentTagId !== exclusionId && IMPLICIT_END_TAG_REQUIRED_THOROUGHLY.has(this.currentTagId) && this.treeAdapter.getNamespaceURI(this.current) === NS.HTML) this.pop();
	}
};
const NOAH_ARK_CAPACITY = 3;
var EntryType;
(function(EntryType) {
	EntryType[EntryType["Marker"] = 0] = "Marker";
	EntryType[EntryType["Element"] = 1] = "Element";
})(EntryType || (EntryType = {}));
var FormattingElementList = class {
	constructor() {
		this.newest = null;
		this.bookmark = null;
		this.index = null;
		this.elementEntries = new Map();
	}
	_insertElementEntry(element, token, older) {
		const newer = older === null ? null : older.newer;
		const entry = {
			type: EntryType.Element,
			element,
			token,
			older,
			newer,
			ark: null,
			olderSameTag: null,
			newerSameTag: null
		};
		if (newer === null) this.newest = entry;
		else newer.older = entry;
		if (older !== null) older.newer = entry;
		return this.index === null ? null : this._addToIndex(this.index, entry);
	}
	_addToIndex(index, entry) {
		const { tagName, attrs } = entry.token;
		const key = tagName + attrs.map(({ name, value }) => `\0${name}\0${value}`).sort().join("");
		let ark = index.arks.get(key);
		if (ark === void 0) {
			ark = {
				entries: [],
				key
			};
			index.arks.set(key, ark);
		}
		ark.entries.push(entry);
		entry.ark = ark;
		this.elementEntries.set(entry.element, entry);
		let head = index.tagNames.get(tagName);
		if (head === void 0) {
			head = { olderSameTag: null };
			index.tagNames.set(tagName, head);
		}
		entry.olderSameTag = head.olderSameTag;
		entry.newerSameTag = head;
		if (head.olderSameTag !== null) head.olderSameTag.newerSameTag = entry;
		head.olderSameTag = entry;
		return ark;
	}
	insertMarker() {
		if (this.index === null) for (let entry = this.newest; entry !== null && entry.type === EntryType.Element; entry = entry.older) this.elementEntries.set(entry.element, entry);
		const marker = {
			type: EntryType.Marker,
			older: this.newest,
			newer: null,
			outerIndex: this.index
		};
		if (this.newest !== null) this.newest.newer = marker;
		this.newest = marker;
		this.index = null;
	}
	pushElement(element, token) {
		if (this.index === null) {
			let oldest = null;
			let count = 0;
			for (let entry = this.newest; entry !== null && entry.type === EntryType.Element; entry = entry.older) {
				oldest = entry;
				count++;
			}
			if (count >= NOAH_ARK_CAPACITY) {
				this.index = {
					arks: new Map(),
					tagNames: new Map()
				};
				for (let entry = oldest; entry !== null && entry.type === EntryType.Element; entry = entry.newer) this._addToIndex(this.index, entry);
			}
		}
		const ark = this._insertElementEntry(element, token, this.newest);
		if (ark !== null && ark.entries.length > NOAH_ARK_CAPACITY) this.removeEntry(ark.entries[0]);
	}
	insertElementAfterBookmark(element, token) {
		const { bookmark } = this;
		this.bookmark = null;
		this._insertElementEntry(element, token, bookmark);
	}
	removeEntry(entry) {
		var _a;
		if (entry.newer === null ? this.newest !== entry : entry.newer.older !== entry) return;
		this.elementEntries.delete(entry.element);
		if (entry.newer === null) this.newest = entry.older;
		else entry.newer.older = entry.older;
		if (entry.older !== null) entry.older.newer = entry.newer;
		if (entry.ark !== null) {
			const { entries, key } = entry.ark;
			entries.splice(entries.indexOf(entry), 1);
			if (entries.length === 0) (_a = this.index) === null || _a === void 0 || _a.arks.delete(key);
		}
		if (entry.newerSameTag !== null) {
			entry.newerSameTag.olderSameTag = entry.olderSameTag;
			if (entry.olderSameTag !== null) entry.olderSameTag.newerSameTag = entry.newerSameTag;
		}
	}
	replaceElement(entry, element) {
		if (this.elementEntries.delete(entry.element)) this.elementEntries.set(element, entry);
		entry.element = element;
	}
	clearToLastMarker() {
		let marker = this.newest;
		for (; marker !== null && marker.type === EntryType.Element; marker = marker.older) this.elementEntries.delete(marker.element);
		this.newest = marker === null ? null : marker.older;
		this.index = marker === null ? null : marker.outerIndex;
		if (this.newest !== null) this.newest.newer = null;
	}
	getElementEntryInScopeWithTagName(tagName) {
		var _a, _b;
		if (this.index !== null) return (_b = (_a = this.index.tagNames.get(tagName)) === null || _a === void 0 ? void 0 : _a.olderSameTag) !== null && _b !== void 0 ? _b : null;
		for (let entry = this.newest; entry !== null && entry.type === EntryType.Element; entry = entry.older) if (entry.token.tagName === tagName) return entry;
		return null;
	}
	getElementEntry(element) {
		if (this.index === null) {
			for (let entry = this.newest; entry !== null && entry.type === EntryType.Element; entry = entry.older) if (entry.element === element) return entry;
		}
		return this.elementEntries.get(element);
	}
};
const attrListIndexes = new WeakMap();
const defaultTreeAdapter = {
	createDocument() {
		return {
			nodeName: "#document",
			mode: DOCUMENT_MODE.NO_QUIRKS,
			childNodes: []
		};
	},
	createDocumentFragment() {
		return {
			nodeName: "#document-fragment",
			childNodes: []
		};
	},
	createElement(tagName, namespaceURI, attrs) {
		return {
			nodeName: tagName,
			tagName,
			attrs,
			namespaceURI,
			childNodes: [],
			parentNode: null
		};
	},
	createCommentNode(data) {
		return {
			nodeName: "#comment",
			data,
			parentNode: null
		};
	},
	createTextNode(value) {
		return {
			nodeName: "#text",
			value,
			parentNode: null
		};
	},
	appendChild(parentNode, newNode) {
		parentNode.childNodes.push(newNode);
		newNode.parentNode = parentNode;
	},
	insertBefore(parentNode, newNode, referenceNode) {
		const { childNodes } = parentNode;
		const insertionIdx = childNodes[childNodes.length - 1] === referenceNode ? childNodes.length - 1 : childNodes.indexOf(referenceNode);
		childNodes.splice(insertionIdx, 0, newNode);
		newNode.parentNode = parentNode;
	},
	setTemplateContent(templateElement, contentElement) {
		templateElement.content = contentElement;
	},
	getTemplateContent(templateElement) {
		return templateElement.content;
	},
	setDocumentType(document, name, publicId, systemId) {
		const doctypeNode = document.childNodes.find((node) => node.nodeName === "#documentType");
		if (doctypeNode) {
			doctypeNode.name = name;
			doctypeNode.publicId = publicId;
			doctypeNode.systemId = systemId;
		} else {
			const node = {
				nodeName: "#documentType",
				name,
				publicId,
				systemId,
				parentNode: null
			};
			defaultTreeAdapter.appendChild(document, node);
		}
	},
	setDocumentMode(document, mode) {
		document.mode = mode;
	},
	getDocumentMode(document) {
		return document.mode;
	},
	detachNode(node) {
		if (node.parentNode) {
			const { childNodes } = node.parentNode;
			const idx = childNodes[childNodes.length - 1] === node ? childNodes.length - 1 : childNodes.indexOf(node);
			childNodes.splice(idx, 1);
			node.parentNode = null;
		}
	},
	insertText(parentNode, text) {
		if (parentNode.childNodes.length > 0) {
			const prevNode = parentNode.childNodes[parentNode.childNodes.length - 1];
			if (defaultTreeAdapter.isTextNode(prevNode)) {
				prevNode.value += text;
				return;
			}
		}
		defaultTreeAdapter.appendChild(parentNode, defaultTreeAdapter.createTextNode(text));
	},
	insertTextBefore(parentNode, text, referenceNode) {
		const { childNodes } = parentNode;
		const prevNode = childNodes[(childNodes[childNodes.length - 1] === referenceNode ? childNodes.length - 1 : childNodes.indexOf(referenceNode)) - 1];
		if (prevNode && defaultTreeAdapter.isTextNode(prevNode)) prevNode.value += text;
		else defaultTreeAdapter.insertBefore(parentNode, defaultTreeAdapter.createTextNode(text), referenceNode);
	},
	adoptAttributes(recipient, attrs) {
		if (attrs.length === 0 || attrs === recipient.attrs) return;
		const cached = attrListIndexes.get(recipient.attrs);
		const isIndexed = (cached === null || cached === void 0 ? void 0 : cached.size) === recipient.attrs.length && attrs.every(({ name }) => {
			var _a;
			const index = cached.get(name);
			return index === void 0 || ((_a = recipient.attrs[index]) === null || _a === void 0 ? void 0 : _a.name) === name;
		});
		const recipientAttrsMap = isIndexed ? cached : new Map();
		if (!isIndexed) {
			for (let i = 0; i < recipient.attrs.length; i++) {
				const attr = recipient.attrs[i];
				if (attr !== void 0) recipientAttrsMap.set(attr.name, i);
			}
			attrListIndexes.set(recipient.attrs, recipientAttrsMap);
		}
		const adoptedFrom = recipient.attrs.length;
		for (let j = 0; j < attrs.length; j++) if (!recipientAttrsMap.has(attrs[j].name)) recipient.attrs.push(attrs[j]);
		for (let j = adoptedFrom; j < recipient.attrs.length; j++) recipientAttrsMap.set(recipient.attrs[j].name, j);
		if (recipientAttrsMap.size !== recipient.attrs.length) attrListIndexes.delete(recipient.attrs);
	},
	getFirstChild(node) {
		return node.childNodes[0];
	},
	getChildNodes(node) {
		return node.childNodes;
	},
	getParentNode(node) {
		return node.parentNode;
	},
	getAttrList(element) {
		return element.attrs;
	},
	getTagName(element) {
		return element.tagName;
	},
	getNamespaceURI(element) {
		return element.namespaceURI;
	},
	getTextNodeContent(textNode) {
		return textNode.value;
	},
	getCommentNodeContent(commentNode) {
		return commentNode.data;
	},
	getDocumentTypeNodeName(doctypeNode) {
		return doctypeNode.name;
	},
	getDocumentTypeNodePublicId(doctypeNode) {
		return doctypeNode.publicId;
	},
	getDocumentTypeNodeSystemId(doctypeNode) {
		return doctypeNode.systemId;
	},
	isTextNode(node) {
		return node.nodeName === "#text";
	},
	isCommentNode(node) {
		return node.nodeName === "#comment";
	},
	isDocumentTypeNode(node) {
		return node.nodeName === "#documentType";
	},
	isElementNode(node) {
		return Object.prototype.hasOwnProperty.call(node, "tagName");
	},
	setNodeSourceCodeLocation(node, location) {
		node.sourceCodeLocation = location;
	},
	getNodeSourceCodeLocation(node) {
		return node.sourceCodeLocation;
	},
	updateNodeSourceCodeLocation(node, endLocation) {
		node.sourceCodeLocation = {
			...node.sourceCodeLocation,
			...endLocation
		};
	}
};
const VALID_DOCTYPE_NAME = "html";
const VALID_SYSTEM_ID = "about:legacy-compat";
const QUIRKS_MODE_SYSTEM_ID = "http://www.ibm.com/data/dtd/v11/ibmxhtml1-transitional.dtd";
const QUIRKS_MODE_PUBLIC_ID_PREFIXES = [
	"+//silmaril//dtd html pro v0r11 19970101//",
	"-//as//dtd html 3.0 aswedit + extensions//",
	"-//advasoft ltd//dtd html 3.0 aswedit + extensions//",
	"-//ietf//dtd html 2.0 level 1//",
	"-//ietf//dtd html 2.0 level 2//",
	"-//ietf//dtd html 2.0 strict level 1//",
	"-//ietf//dtd html 2.0 strict level 2//",
	"-//ietf//dtd html 2.0 strict//",
	"-//ietf//dtd html 2.0//",
	"-//ietf//dtd html 2.1e//",
	"-//ietf//dtd html 3.0//",
	"-//ietf//dtd html 3.2 final//",
	"-//ietf//dtd html 3.2//",
	"-//ietf//dtd html 3//",
	"-//ietf//dtd html level 0//",
	"-//ietf//dtd html level 1//",
	"-//ietf//dtd html level 2//",
	"-//ietf//dtd html level 3//",
	"-//ietf//dtd html strict level 0//",
	"-//ietf//dtd html strict level 1//",
	"-//ietf//dtd html strict level 2//",
	"-//ietf//dtd html strict level 3//",
	"-//ietf//dtd html strict//",
	"-//ietf//dtd html//",
	"-//metrius//dtd metrius presentational//",
	"-//microsoft//dtd internet explorer 2.0 html strict//",
	"-//microsoft//dtd internet explorer 2.0 html//",
	"-//microsoft//dtd internet explorer 2.0 tables//",
	"-//microsoft//dtd internet explorer 3.0 html strict//",
	"-//microsoft//dtd internet explorer 3.0 html//",
	"-//microsoft//dtd internet explorer 3.0 tables//",
	"-//netscape comm. corp.//dtd html//",
	"-//netscape comm. corp.//dtd strict html//",
	"-//o'reilly and associates//dtd html 2.0//",
	"-//o'reilly and associates//dtd html extended 1.0//",
	"-//o'reilly and associates//dtd html extended relaxed 1.0//",
	"-//sq//dtd html 2.0 hotmetal + extensions//",
	"-//softquad software//dtd hotmetal pro 6.0::19990601::extensions to html 4.0//",
	"-//softquad//dtd hotmetal pro 4.0::19971010::extensions to html 4.0//",
	"-//spyglass//dtd html 2.0 extended//",
	"-//sun microsystems corp.//dtd hotjava html//",
	"-//sun microsystems corp.//dtd hotjava strict html//",
	"-//w3c//dtd html 3 1995-03-24//",
	"-//w3c//dtd html 3.2 draft//",
	"-//w3c//dtd html 3.2 final//",
	"-//w3c//dtd html 3.2//",
	"-//w3c//dtd html 3.2s draft//",
	"-//w3c//dtd html 4.0 frameset//",
	"-//w3c//dtd html 4.0 transitional//",
	"-//w3c//dtd html experimental 19960712//",
	"-//w3c//dtd html experimental 970421//",
	"-//w3c//dtd w3 html//",
	"-//w3o//dtd w3 html 3.0//",
	"-//webtechs//dtd mozilla html 2.0//",
	"-//webtechs//dtd mozilla html//"
];
const QUIRKS_MODE_NO_SYSTEM_ID_PUBLIC_ID_PREFIXES = [
	...QUIRKS_MODE_PUBLIC_ID_PREFIXES,
	"-//w3c//dtd html 4.01 frameset//",
	"-//w3c//dtd html 4.01 transitional//"
];
const QUIRKS_MODE_PUBLIC_IDS = new Set([
	"-//w3o//dtd w3 html strict 3.0//en//",
	"-/w3c/dtd html 4.0 transitional/en",
	"html"
]);
const LIMITED_QUIRKS_PUBLIC_ID_PREFIXES = ["-//w3c//dtd xhtml 1.0 frameset//", "-//w3c//dtd xhtml 1.0 transitional//"];
const LIMITED_QUIRKS_WITH_SYSTEM_ID_PUBLIC_ID_PREFIXES = [
	...LIMITED_QUIRKS_PUBLIC_ID_PREFIXES,
	"-//w3c//dtd html 4.01 frameset//",
	"-//w3c//dtd html 4.01 transitional//"
];
function hasPrefix(publicId, prefixes) {
	return prefixes.some((prefix) => publicId.startsWith(prefix));
}
function isConforming(token) {
	return token.name === VALID_DOCTYPE_NAME && token.publicId === null && (token.systemId === null || token.systemId === VALID_SYSTEM_ID);
}
function getDocumentMode(token) {
	if (token.name !== VALID_DOCTYPE_NAME) return DOCUMENT_MODE.QUIRKS;
	const { systemId } = token;
	if (systemId && systemId.toLowerCase() === QUIRKS_MODE_SYSTEM_ID) return DOCUMENT_MODE.QUIRKS;
	let { publicId } = token;
	if (publicId !== null) {
		publicId = publicId.toLowerCase();
		if (QUIRKS_MODE_PUBLIC_IDS.has(publicId)) return DOCUMENT_MODE.QUIRKS;
		let prefixes = systemId === null ? QUIRKS_MODE_NO_SYSTEM_ID_PUBLIC_ID_PREFIXES : QUIRKS_MODE_PUBLIC_ID_PREFIXES;
		if (hasPrefix(publicId, prefixes)) return DOCUMENT_MODE.QUIRKS;
		prefixes = systemId === null ? LIMITED_QUIRKS_PUBLIC_ID_PREFIXES : LIMITED_QUIRKS_WITH_SYSTEM_ID_PUBLIC_ID_PREFIXES;
		if (hasPrefix(publicId, prefixes)) return DOCUMENT_MODE.LIMITED_QUIRKS;
	}
	return DOCUMENT_MODE.NO_QUIRKS;
}
const MIME_TYPES = {
	TEXT_HTML: "text/html",
	APPLICATION_XML: "application/xhtml+xml"
};
const DEFINITION_URL_ATTR = "definitionurl";
const ADJUSTED_DEFINITION_URL_ATTR = "definitionURL";
const SVG_ATTRS_ADJUSTMENT_MAP = new Map([
	"attributeName",
	"attributeType",
	"baseFrequency",
	"baseProfile",
	"calcMode",
	"clipPathUnits",
	"diffuseConstant",
	"edgeMode",
	"filterUnits",
	"glyphRef",
	"gradientTransform",
	"gradientUnits",
	"kernelMatrix",
	"kernelUnitLength",
	"keyPoints",
	"keySplines",
	"keyTimes",
	"lengthAdjust",
	"limitingConeAngle",
	"markerHeight",
	"markerUnits",
	"markerWidth",
	"maskContentUnits",
	"maskUnits",
	"numOctaves",
	"pathLength",
	"patternContentUnits",
	"patternTransform",
	"patternUnits",
	"pointsAtX",
	"pointsAtY",
	"pointsAtZ",
	"preserveAlpha",
	"preserveAspectRatio",
	"primitiveUnits",
	"refX",
	"refY",
	"repeatCount",
	"repeatDur",
	"requiredExtensions",
	"requiredFeatures",
	"specularConstant",
	"specularExponent",
	"spreadMethod",
	"startOffset",
	"stdDeviation",
	"stitchTiles",
	"surfaceScale",
	"systemLanguage",
	"tableValues",
	"targetX",
	"targetY",
	"textLength",
	"viewBox",
	"viewTarget",
	"xChannelSelector",
	"yChannelSelector",
	"zoomAndPan"
].map((attr) => [attr.toLowerCase(), attr]));
const XML_ATTRS_ADJUSTMENT_MAP = new Map([
	["xlink:actuate", {
		prefix: "xlink",
		name: "actuate",
		namespace: NS.XLINK
	}],
	["xlink:arcrole", {
		prefix: "xlink",
		name: "arcrole",
		namespace: NS.XLINK
	}],
	["xlink:href", {
		prefix: "xlink",
		name: "href",
		namespace: NS.XLINK
	}],
	["xlink:role", {
		prefix: "xlink",
		name: "role",
		namespace: NS.XLINK
	}],
	["xlink:show", {
		prefix: "xlink",
		name: "show",
		namespace: NS.XLINK
	}],
	["xlink:title", {
		prefix: "xlink",
		name: "title",
		namespace: NS.XLINK
	}],
	["xlink:type", {
		prefix: "xlink",
		name: "type",
		namespace: NS.XLINK
	}],
	["xml:lang", {
		prefix: "xml",
		name: "lang",
		namespace: NS.XML
	}],
	["xml:space", {
		prefix: "xml",
		name: "space",
		namespace: NS.XML
	}],
	["xmlns", {
		prefix: "",
		name: "xmlns",
		namespace: NS.XMLNS
	}],
	["xmlns:xlink", {
		prefix: "xmlns",
		name: "xlink",
		namespace: NS.XMLNS
	}]
]);
const SVG_TAG_NAMES_ADJUSTMENT_MAP = new Map([
	"altGlyph",
	"altGlyphDef",
	"altGlyphItem",
	"animateColor",
	"animateMotion",
	"animateTransform",
	"clipPath",
	"feBlend",
	"feColorMatrix",
	"feComponentTransfer",
	"feComposite",
	"feConvolveMatrix",
	"feDiffuseLighting",
	"feDisplacementMap",
	"feDistantLight",
	"feFlood",
	"feFuncA",
	"feFuncB",
	"feFuncG",
	"feFuncR",
	"feGaussianBlur",
	"feImage",
	"feMerge",
	"feMergeNode",
	"feMorphology",
	"feOffset",
	"fePointLight",
	"feSpecularLighting",
	"feSpotLight",
	"feTile",
	"feTurbulence",
	"foreignObject",
	"glyphRef",
	"linearGradient",
	"radialGradient",
	"textPath"
].map((tn) => [tn.toLowerCase(), tn]));
const EXITS_FOREIGN_CONTENT = new Set([
	TAG_ID.B,
	TAG_ID.BIG,
	TAG_ID.BLOCKQUOTE,
	TAG_ID.BODY,
	TAG_ID.BR,
	TAG_ID.CENTER,
	TAG_ID.CODE,
	TAG_ID.DD,
	TAG_ID.DIV,
	TAG_ID.DL,
	TAG_ID.DT,
	TAG_ID.EM,
	TAG_ID.EMBED,
	TAG_ID.H1,
	TAG_ID.H2,
	TAG_ID.H3,
	TAG_ID.H4,
	TAG_ID.H5,
	TAG_ID.H6,
	TAG_ID.HEAD,
	TAG_ID.HR,
	TAG_ID.I,
	TAG_ID.IMG,
	TAG_ID.LI,
	TAG_ID.LISTING,
	TAG_ID.MENU,
	TAG_ID.META,
	TAG_ID.NOBR,
	TAG_ID.OL,
	TAG_ID.P,
	TAG_ID.PRE,
	TAG_ID.RUBY,
	TAG_ID.S,
	TAG_ID.SMALL,
	TAG_ID.SPAN,
	TAG_ID.STRONG,
	TAG_ID.STRIKE,
	TAG_ID.SUB,
	TAG_ID.SUP,
	TAG_ID.TABLE,
	TAG_ID.TT,
	TAG_ID.U,
	TAG_ID.UL,
	TAG_ID.VAR
]);
function causesExit(startTagToken) {
	const tn = startTagToken.tagID;
	return tn === TAG_ID.FONT && startTagToken.attrs.some(({ name }) => name === ATTRS.COLOR || name === ATTRS.SIZE || name === ATTRS.FACE) || EXITS_FOREIGN_CONTENT.has(tn);
}
function adjustTokenMathMLAttrs(token) {
	for (let i = 0; i < token.attrs.length; i++) if (token.attrs[i].name === DEFINITION_URL_ATTR) {
		token.attrs[i].name = ADJUSTED_DEFINITION_URL_ATTR;
		break;
	}
}
function adjustTokenSVGAttrs(token) {
	for (let i = 0; i < token.attrs.length; i++) {
		const adjustedAttrName = SVG_ATTRS_ADJUSTMENT_MAP.get(token.attrs[i].name);
		if (adjustedAttrName != null) token.attrs[i].name = adjustedAttrName;
	}
}
function adjustTokenXMLAttrs(token) {
	for (let i = 0; i < token.attrs.length; i++) {
		const adjustedAttrEntry = XML_ATTRS_ADJUSTMENT_MAP.get(token.attrs[i].name);
		if (adjustedAttrEntry) {
			token.attrs[i].prefix = adjustedAttrEntry.prefix;
			token.attrs[i].name = adjustedAttrEntry.name;
			token.attrs[i].namespace = adjustedAttrEntry.namespace;
		}
	}
}
function adjustTokenSVGTagName(token) {
	const adjustedTagName = SVG_TAG_NAMES_ADJUSTMENT_MAP.get(token.tagName);
	if (adjustedTagName != null) {
		token.tagName = adjustedTagName;
		token.tagID = getTagID(token.tagName);
	}
}
function isMathMLTextIntegrationPoint(tn, ns) {
	return ns === NS.MATHML && (tn === TAG_ID.MI || tn === TAG_ID.MO || tn === TAG_ID.MN || tn === TAG_ID.MS || tn === TAG_ID.MTEXT);
}
function isHtmlIntegrationPoint(tn, ns, attrs) {
	if (ns === NS.MATHML && tn === TAG_ID.ANNOTATION_XML) {
		for (let i = 0; i < attrs.length; i++) if (attrs[i].name === ATTRS.ENCODING) {
			const value = attrs[i].value.toLowerCase();
			return value === MIME_TYPES.TEXT_HTML || value === MIME_TYPES.APPLICATION_XML;
		}
	}
	return ns === NS.SVG && (tn === TAG_ID.FOREIGN_OBJECT || tn === TAG_ID.DESC || tn === TAG_ID.TITLE);
}
function isIntegrationPoint(tn, ns, attrs, foreignNS) {
	return (!foreignNS || foreignNS === NS.HTML) && isHtmlIntegrationPoint(tn, ns, attrs) || (!foreignNS || foreignNS === NS.MATHML) && isMathMLTextIntegrationPoint(tn, ns);
}
const INSERTION_MODE_TAGS = [
	TAG_ID.TR,
	TAG_ID.TBODY,
	TAG_ID.THEAD,
	TAG_ID.TFOOT,
	TAG_ID.CAPTION,
	TAG_ID.COLGROUP,
	TAG_ID.TABLE,
	TAG_ID.FRAMESET,
	TAG_ID.SELECT,
	TAG_ID.TEMPLATE,
	TAG_ID.TD,
	TAG_ID.TH,
	TAG_ID.HEAD,
	TAG_ID.BODY,
	TAG_ID.HTML
];
const HIDDEN_INPUT_TYPE = "hidden";
const EMPTY_ATTRS = [];
const AA_OUTER_LOOP_ITER = 8;
const AA_INNER_LOOP_ITER = 3;
var InsertionMode;
(function(InsertionMode) {
	InsertionMode[InsertionMode["INITIAL"] = 0] = "INITIAL";
	InsertionMode[InsertionMode["BEFORE_HTML"] = 1] = "BEFORE_HTML";
	InsertionMode[InsertionMode["BEFORE_HEAD"] = 2] = "BEFORE_HEAD";
	InsertionMode[InsertionMode["IN_HEAD"] = 3] = "IN_HEAD";
	InsertionMode[InsertionMode["IN_HEAD_NO_SCRIPT"] = 4] = "IN_HEAD_NO_SCRIPT";
	InsertionMode[InsertionMode["AFTER_HEAD"] = 5] = "AFTER_HEAD";
	InsertionMode[InsertionMode["IN_BODY"] = 6] = "IN_BODY";
	InsertionMode[InsertionMode["TEXT"] = 7] = "TEXT";
	InsertionMode[InsertionMode["IN_TABLE"] = 8] = "IN_TABLE";
	InsertionMode[InsertionMode["IN_TABLE_TEXT"] = 9] = "IN_TABLE_TEXT";
	InsertionMode[InsertionMode["IN_CAPTION"] = 10] = "IN_CAPTION";
	InsertionMode[InsertionMode["IN_COLUMN_GROUP"] = 11] = "IN_COLUMN_GROUP";
	InsertionMode[InsertionMode["IN_TABLE_BODY"] = 12] = "IN_TABLE_BODY";
	InsertionMode[InsertionMode["IN_ROW"] = 13] = "IN_ROW";
	InsertionMode[InsertionMode["IN_CELL"] = 14] = "IN_CELL";
	InsertionMode[InsertionMode["IN_SELECT"] = 15] = "IN_SELECT";
	InsertionMode[InsertionMode["IN_SELECT_IN_TABLE"] = 16] = "IN_SELECT_IN_TABLE";
	InsertionMode[InsertionMode["IN_TEMPLATE"] = 17] = "IN_TEMPLATE";
	InsertionMode[InsertionMode["AFTER_BODY"] = 18] = "AFTER_BODY";
	InsertionMode[InsertionMode["IN_FRAMESET"] = 19] = "IN_FRAMESET";
	InsertionMode[InsertionMode["AFTER_FRAMESET"] = 20] = "AFTER_FRAMESET";
	InsertionMode[InsertionMode["AFTER_AFTER_BODY"] = 21] = "AFTER_AFTER_BODY";
	InsertionMode[InsertionMode["AFTER_AFTER_FRAMESET"] = 22] = "AFTER_AFTER_FRAMESET";
})(InsertionMode || (InsertionMode = {}));
const BASE_LOC = {
	startLine: -1,
	startCol: -1,
	startOffset: -1,
	endLine: -1,
	endCol: -1,
	endOffset: -1
};
const TABLE_STRUCTURE_TAGS = new Set([
	TAG_ID.TABLE,
	TAG_ID.TBODY,
	TAG_ID.TFOOT,
	TAG_ID.THEAD,
	TAG_ID.TR
]);
const defaultParserOptions = {
	scriptingEnabled: true,
	sourceCodeLocationInfo: false,
	treeAdapter: defaultTreeAdapter,
	onParseError: null
};
var Parser = class {
	constructor(options, document, fragmentContext = null, scriptHandler = null) {
		this.fragmentContext = fragmentContext;
		this.scriptHandler = scriptHandler;
		this.currentToken = null;
		this.stopped = false;
		this.insertionMode = InsertionMode.INITIAL;
		this.originalInsertionMode = InsertionMode.INITIAL;
		this.headElement = null;
		this.formElement = null;
		this.currentNotInHTML = false;
		this.tmplInsertionModeStack = [];
		this.pendingCharacterTokens = [];
		this.hasNonWhitespacePendingCharacterToken = false;
		this.framesetOk = true;
		this.skipNextNewLine = false;
		this.fosterParentingEnabled = false;
		this.options = {
			...defaultParserOptions,
			...options
		};
		this.treeAdapter = this.options.treeAdapter;
		this.onParseError = this.options.onParseError;
		if (this.onParseError) this.options.sourceCodeLocationInfo = true;
		this.document = document !== null && document !== void 0 ? document : this.treeAdapter.createDocument();
		this.tokenizer = new Tokenizer(this.options, this);
		this.activeFormattingElements = new FormattingElementList();
		this.fragmentContextID = fragmentContext ? getTagID(this.treeAdapter.getTagName(fragmentContext)) : TAG_ID.UNKNOWN;
		this._setContextModes(fragmentContext !== null && fragmentContext !== void 0 ? fragmentContext : this.document, this.fragmentContextID);
		this.openElements = new OpenElementStack(this.document, this.treeAdapter, this);
	}
	static parse(html, options) {
		const parser = new this(options);
		parser.tokenizer.write(html, true);
		return parser.document;
	}
	static getFragmentParser(fragmentContext, options) {
		const opts = {
			...defaultParserOptions,
			...options
		};
		fragmentContext !== null && fragmentContext !== void 0 || (fragmentContext = opts.treeAdapter.createElement(TAG_NAMES.TEMPLATE, NS.HTML, []));
		const documentMock = opts.treeAdapter.createElement("documentmock", NS.HTML, []);
		const parser = new this(opts, documentMock, fragmentContext);
		if (parser.fragmentContextID === TAG_ID.TEMPLATE) parser.tmplInsertionModeStack.push(InsertionMode.IN_TEMPLATE);
		parser._initTokenizerForFragmentParsing();
		parser._insertFakeRootElement();
		parser._resetInsertionMode();
		parser._findFormInFragmentContext();
		return parser;
	}
	getFragment() {
		const rootElement = this.treeAdapter.getFirstChild(this.document);
		const fragment = this.treeAdapter.createDocumentFragment();
		this._adoptNodes(rootElement, fragment);
		return fragment;
	}
	_err(token, code, beforeToken) {
		var _a;
		if (!this.onParseError) return;
		const loc = (_a = token.location) !== null && _a !== void 0 ? _a : BASE_LOC;
		const err = {
			code,
			startLine: loc.startLine,
			startCol: loc.startCol,
			startOffset: loc.startOffset,
			endLine: beforeToken ? loc.startLine : loc.endLine,
			endCol: beforeToken ? loc.startCol : loc.endCol,
			endOffset: beforeToken ? loc.startOffset : loc.endOffset
		};
		this.onParseError(err);
	}
	onItemPush(node, tid, isTop) {
		var _a, _b;
		(_b = (_a = this.treeAdapter).onItemPush) === null || _b === void 0 || _b.call(_a, node);
		if (isTop && this.openElements.stackTop > 0) this._setContextModes(node, tid);
	}
	onItemPop(node, isTop) {
		var _a, _b, _c;
		if (this.options.sourceCodeLocationInfo) this._setEndLocation(node, this.currentToken);
		(_b = (_a = this.treeAdapter).onItemPop) === null || _b === void 0 || _b.call(_a, node, this.openElements.current);
		(_c = this.annotationXmlIntegrationPoints) === null || _c === void 0 || _c.delete(node);
		if (isTop) {
			let current;
			let currentTagId;
			if (this.openElements.stackTop === 0 && this.fragmentContext) {
				current = this.fragmentContext;
				currentTagId = this.fragmentContextID;
			} else ({current, currentTagId} = this.openElements);
			this._setContextModes(current, currentTagId);
		}
	}
	_setContextModes(current, tid) {
		const isHTML = current === this.document || current && this.treeAdapter.getNamespaceURI(current) === NS.HTML;
		this.currentNotInHTML = !isHTML;
		this.tokenizer.inForeignNode = !isHTML && current !== void 0 && tid !== void 0 && !this._isIntegrationPoint(tid, current);
	}
	_switchToTextParsing(currentToken, nextTokenizerState) {
		this._insertElement(currentToken, NS.HTML);
		this.tokenizer.state = nextTokenizerState;
		this.originalInsertionMode = this.insertionMode;
		this.insertionMode = InsertionMode.TEXT;
	}
	switchToPlaintextParsing() {
		this.insertionMode = InsertionMode.TEXT;
		this.originalInsertionMode = InsertionMode.IN_BODY;
		this.tokenizer.state = TokenizerMode.PLAINTEXT;
	}
	_getAdjustedCurrentElement() {
		return this.openElements.stackTop === 0 && this.fragmentContext ? this.fragmentContext : this.openElements.current;
	}
	_findFormInFragmentContext() {
		let node = this.fragmentContext;
		while (node) {
			if (this.treeAdapter.getTagName(node) === TAG_NAMES.FORM && this.treeAdapter.getNamespaceURI(node) === NS.HTML) {
				this.formElement = node;
				break;
			}
			node = this.treeAdapter.getParentNode(node);
		}
	}
	_initTokenizerForFragmentParsing() {
		if (!this.fragmentContext || this.treeAdapter.getNamespaceURI(this.fragmentContext) !== NS.HTML) return;
		switch (this.fragmentContextID) {
			case TAG_ID.TITLE:
			case TAG_ID.TEXTAREA:
				this.tokenizer.state = TokenizerMode.RCDATA;
				break;
			case TAG_ID.STYLE:
			case TAG_ID.XMP:
			case TAG_ID.IFRAME:
			case TAG_ID.NOEMBED:
			case TAG_ID.NOFRAMES:
			case TAG_ID.NOSCRIPT:
				this.tokenizer.state = TokenizerMode.RAWTEXT;
				break;
			case TAG_ID.SCRIPT:
				this.tokenizer.state = TokenizerMode.SCRIPT_DATA;
				break;
			case TAG_ID.PLAINTEXT: this.tokenizer.state = TokenizerMode.PLAINTEXT;
		}
	}
	_setDocumentType(token) {
		const name = token.name || "";
		const publicId = token.publicId || "";
		const systemId = token.systemId || "";
		this.treeAdapter.setDocumentType(this.document, name, publicId, systemId);
		if (token.location) {
			const docTypeNode = this.treeAdapter.getChildNodes(this.document).find((node) => this.treeAdapter.isDocumentTypeNode(node));
			if (docTypeNode) this.treeAdapter.setNodeSourceCodeLocation(docTypeNode, token.location);
		}
	}
	_attachElementToTree(element, location, insertionLocation) {
		if (this.options.sourceCodeLocationInfo) {
			const loc = location && {
				...location,
				startTag: location
			};
			this.treeAdapter.setNodeSourceCodeLocation(element, loc);
		}
		if (insertionLocation.beforeElement) this.treeAdapter.insertBefore(insertionLocation.parent, element, insertionLocation.beforeElement);
		else this.treeAdapter.appendChild(insertionLocation.parent, element);
	}
	_getInsertionLocation() {
		var _a;
		if (this._shouldFosterParentOnInsertion()) return this._findFosterParentingLocation();
		return {
			parent: (_a = this.openElements.currentTmplContentOrNode) !== null && _a !== void 0 ? _a : this.document,
			beforeElement: null
		};
	}
	_createElement(tagName, namespaceURI, attrs, intendedParent) {
		var _a, _b;
		const element = this.treeAdapter.createElement(tagName, namespaceURI, attrs);
		(_b = (_a = this.treeAdapter).onElementCreated) === null || _b === void 0 || _b.call(_a, element, {
			intendedParent,
			formElement: this.formElement,
			isInTemplate: this.openElements.tmplCount > 0
		});
		return element;
	}
	_appendElement(token, namespaceURI) {
		const insertionLocation = this._getInsertionLocation();
		const element = this._createElement(token.tagName, namespaceURI, token.attrs, insertionLocation.parent);
		this._attachElementToTree(element, token.location, insertionLocation);
	}
	_insertElement(token, namespaceURI) {
		const insertionLocation = this._getInsertionLocation();
		const element = this._createElement(token.tagName, namespaceURI, token.attrs, insertionLocation.parent);
		this._attachElementToTree(element, token.location, insertionLocation);
		this.openElements.push(element, token.tagID);
	}
	_insertFakeElement(tagName, tagID) {
		const insertionLocation = this._getInsertionLocation();
		const element = this._createElement(tagName, NS.HTML, [], insertionLocation.parent);
		this._attachElementToTree(element, null, insertionLocation);
		this.openElements.push(element, tagID);
	}
	_insertTemplate(token) {
		const insertionLocation = this._getInsertionLocation();
		const tmpl = this._createElement(token.tagName, NS.HTML, token.attrs, insertionLocation.parent);
		const content = this.treeAdapter.createDocumentFragment();
		this.treeAdapter.setTemplateContent(tmpl, content);
		this._attachElementToTree(tmpl, token.location, insertionLocation);
		this.openElements.push(tmpl, token.tagID);
		if (this.options.sourceCodeLocationInfo) this.treeAdapter.setNodeSourceCodeLocation(content, null);
	}
	_insertFakeRootElement() {
		const element = this._createElement(TAG_NAMES.HTML, NS.HTML, [], this.document);
		if (this.options.sourceCodeLocationInfo) this.treeAdapter.setNodeSourceCodeLocation(element, null);
		this.treeAdapter.appendChild(this.document, element);
		this.openElements.push(element, TAG_ID.HTML);
	}
	_appendCommentNode(token, parent) {
		const commentNode = this.treeAdapter.createCommentNode(token.data);
		this.treeAdapter.appendChild(parent, commentNode);
		if (this.options.sourceCodeLocationInfo) this.treeAdapter.setNodeSourceCodeLocation(commentNode, token.location);
	}
	_insertCharacters(token) {
		let parent;
		let beforeElement;
		if (this._shouldFosterParentOnInsertion()) {
			({parent, beforeElement} = this._findFosterParentingLocation());
			if (beforeElement) this.treeAdapter.insertTextBefore(parent, token.chars, beforeElement);
			else this.treeAdapter.insertText(parent, token.chars);
		} else {
			parent = this.openElements.currentTmplContentOrNode;
			this.treeAdapter.insertText(parent, token.chars);
		}
		if (!token.location) return;
		const siblings = this.treeAdapter.getChildNodes(parent);
		const textNode = siblings[(beforeElement ? siblings.lastIndexOf(beforeElement) : siblings.length) - 1];
		if (this.treeAdapter.getNodeSourceCodeLocation(textNode)) {
			const { endLine, endCol, endOffset } = token.location;
			this.treeAdapter.updateNodeSourceCodeLocation(textNode, {
				endLine,
				endCol,
				endOffset
			});
		} else if (this.options.sourceCodeLocationInfo) this.treeAdapter.setNodeSourceCodeLocation(textNode, token.location);
	}
	_adoptNodes(donor, recipient) {
		const children = [...this.treeAdapter.getChildNodes(donor)];
		for (let i = children.length - 1; i >= 0; i--) this.treeAdapter.detachNode(children[i]);
		for (const child of children) this.treeAdapter.appendChild(recipient, child);
	}
	_setEndLocation(element, closingToken) {
		if (this.treeAdapter.getNodeSourceCodeLocation(element) && closingToken.location) {
			const ctLoc = closingToken.location;
			const tn = this.treeAdapter.getTagName(element);
			const endLoc = closingToken.type === TokenType.END_TAG && tn === closingToken.tagName ? {
				endTag: { ...ctLoc },
				endLine: ctLoc.endLine,
				endCol: ctLoc.endCol,
				endOffset: ctLoc.endOffset
			} : {
				endLine: ctLoc.startLine,
				endCol: ctLoc.startCol,
				endOffset: ctLoc.startOffset
			};
			this.treeAdapter.updateNodeSourceCodeLocation(element, endLoc);
		}
	}
	shouldProcessStartTagTokenInForeignContent(token) {
		if (!this.currentNotInHTML) return false;
		let current;
		let currentTagId;
		if (this.openElements.stackTop === 0 && this.fragmentContext) {
			current = this.fragmentContext;
			currentTagId = this.fragmentContextID;
		} else ({current, currentTagId} = this.openElements);
		if (token.tagID === TAG_ID.SVG && this.treeAdapter.getTagName(current) === TAG_NAMES.ANNOTATION_XML && this.treeAdapter.getNamespaceURI(current) === NS.MATHML) return false;
		return this.tokenizer.inForeignNode || (token.tagID === TAG_ID.MGLYPH || token.tagID === TAG_ID.MALIGNMARK) && currentTagId !== void 0 && !this._isIntegrationPoint(currentTagId, current, NS.HTML);
	}
	_processToken(token) {
		switch (token.type) {
			case TokenType.CHARACTER:
				this.onCharacter(token);
				break;
			case TokenType.NULL_CHARACTER:
				this.onNullCharacter(token);
				break;
			case TokenType.COMMENT:
				this.onComment(token);
				break;
			case TokenType.DOCTYPE:
				this.onDoctype(token);
				break;
			case TokenType.START_TAG:
				this._processStartTag(token);
				break;
			case TokenType.END_TAG:
				this.onEndTag(token);
				break;
			case TokenType.EOF:
				this.onEof(token);
				break;
			case TokenType.WHITESPACE_CHARACTER: this.onWhitespaceCharacter(token);
		}
	}
	_isIntegrationPoint(tid, element, foreignNS) {
		var _a;
		const ns = this.treeAdapter.getNamespaceURI(element);
		if (tid === TAG_ID.ANNOTATION_XML && ns === NS.MATHML && foreignNS !== NS.MATHML) {
			const verdicts = (_a = this.annotationXmlIntegrationPoints) !== null && _a !== void 0 ? _a : this.annotationXmlIntegrationPoints = new Map();
			let isIntegrationPoint$1 = verdicts.get(element);
			if (isIntegrationPoint$1 === void 0) {
				isIntegrationPoint$1 = isIntegrationPoint(tid, ns, this.treeAdapter.getAttrList(element));
				verdicts.set(element, isIntegrationPoint$1);
			}
			return isIntegrationPoint$1;
		}
		return isIntegrationPoint(tid, ns, EMPTY_ATTRS, foreignNS);
	}
	_reconstructActiveFormattingElements() {
		let oldest = null;
		for (let entry = this.activeFormattingElements.newest; entry !== null && entry.type === EntryType.Element && !this.openElements.contains(entry.element); entry = entry.older) oldest = entry;
		for (let entry = oldest; entry !== null && entry.type === EntryType.Element; entry = entry.newer) {
			this._insertElement(entry.token, this.treeAdapter.getNamespaceURI(entry.element));
			this.activeFormattingElements.replaceElement(entry, this.openElements.current);
		}
	}
	_closeTableCell() {
		this.openElements.generateImpliedEndTags();
		this.openElements.popUntilTableCellPopped();
		this.activeFormattingElements.clearToLastMarker();
		this.insertionMode = InsertionMode.IN_ROW;
	}
	_closePElement() {
		this.openElements.generateImpliedEndTagsWithExclusion(TAG_ID.P);
		this.openElements.popUntilTagNamePopped(TAG_ID.P);
	}
	_resetInsertionMode() {
		const i = this.openElements.indexOfTopmostOf(INSERTION_MODE_TAGS);
		const tn = i === 0 && this.fragmentContext ? this.fragmentContextID : this.openElements.tagIDs[i];
		const node = i === 0 && this.fragmentContext ? this.fragmentContext : this.openElements.items[i];
		if (node !== void 0 && this.treeAdapter.getNamespaceURI(node) === NS.HTML) switch (tn) {
			case TAG_ID.TR:
				this.insertionMode = InsertionMode.IN_ROW;
				return;
			case TAG_ID.TBODY:
			case TAG_ID.THEAD:
			case TAG_ID.TFOOT:
				this.insertionMode = InsertionMode.IN_TABLE_BODY;
				return;
			case TAG_ID.CAPTION:
				this.insertionMode = InsertionMode.IN_CAPTION;
				return;
			case TAG_ID.COLGROUP:
				this.insertionMode = InsertionMode.IN_COLUMN_GROUP;
				return;
			case TAG_ID.TABLE:
				this.insertionMode = InsertionMode.IN_TABLE;
				return;
			case TAG_ID.BODY:
				this.insertionMode = InsertionMode.IN_BODY;
				return;
			case TAG_ID.FRAMESET:
				this.insertionMode = InsertionMode.IN_FRAMESET;
				return;
			case TAG_ID.SELECT:
				this._resetInsertionModeForSelect(i);
				return;
			case TAG_ID.TEMPLATE:
				this.insertionMode = this.tmplInsertionModeStack[this.tmplInsertionModeStack.length - 1];
				return;
			case TAG_ID.HTML:
				this.insertionMode = this.headElement ? InsertionMode.AFTER_HEAD : InsertionMode.BEFORE_HEAD;
				return;
			case TAG_ID.TD:
			case TAG_ID.TH:
				if (i > 0) {
					this.insertionMode = InsertionMode.IN_CELL;
					return;
				}
				break;
			case TAG_ID.HEAD: if (i > 0) {
				this.insertionMode = InsertionMode.IN_HEAD;
				return;
			}
		}
		this.insertionMode = InsertionMode.IN_BODY;
	}
	_resetInsertionModeForSelect(selectIdx) {
		if (selectIdx > 0) {
			const tableIdx = this.openElements.indexOfTopmost(TAG_ID.TABLE);
			if (tableIdx > 0 && tableIdx > this.openElements.indexOfTopmost(TAG_ID.TEMPLATE)) {
				this.insertionMode = InsertionMode.IN_SELECT_IN_TABLE;
				return;
			}
		}
		this.insertionMode = InsertionMode.IN_SELECT;
	}
	_isElementCausesFosterParenting(tn) {
		return TABLE_STRUCTURE_TAGS.has(tn);
	}
	_shouldFosterParentOnInsertion() {
		return this.fosterParentingEnabled && this.openElements.currentTagId !== void 0 && this._isElementCausesFosterParenting(this.openElements.currentTagId);
	}
	_findFosterParentingLocation() {
		const { openElements } = this;
		const tableIdx = openElements.indexOfTopmost(TAG_ID.TABLE);
		const templateIdx = openElements.indexOfTopmost(TAG_ID.TEMPLATE);
		if (templateIdx > tableIdx) return {
			parent: this.treeAdapter.getTemplateContent(openElements.items[templateIdx]),
			beforeElement: null
		};
		if (tableIdx !== -1) {
			const table = openElements.items[tableIdx];
			const parent = this.treeAdapter.getParentNode(table);
			if (parent) return {
				parent,
				beforeElement: table
			};
			return {
				parent: openElements.items[openElements.slotBelow(tableIdx)],
				beforeElement: null
			};
		}
		return {
			parent: openElements.items[0],
			beforeElement: null
		};
	}
	_fosterParentElement(element) {
		const location = this._findFosterParentingLocation();
		if (location.beforeElement) this.treeAdapter.insertBefore(location.parent, element, location.beforeElement);
		else this.treeAdapter.appendChild(location.parent, element);
	}
	_isSpecialElement(element, id) {
		const ns = this.treeAdapter.getNamespaceURI(element);
		return SPECIAL_ELEMENTS[ns].has(id);
	}
	onCharacter(token) {
		this.skipNextNewLine = false;
		if (this.tokenizer.inForeignNode) {
			characterInForeignContent(this, token);
			return;
		}
		switch (this.insertionMode) {
			case InsertionMode.INITIAL:
				tokenInInitialMode(this, token);
				break;
			case InsertionMode.BEFORE_HTML:
				tokenBeforeHtml(this, token);
				break;
			case InsertionMode.BEFORE_HEAD:
				tokenBeforeHead(this, token);
				break;
			case InsertionMode.IN_HEAD:
				tokenInHead(this, token);
				break;
			case InsertionMode.IN_HEAD_NO_SCRIPT:
				tokenInHeadNoScript(this, token);
				break;
			case InsertionMode.AFTER_HEAD:
				tokenAfterHead(this, token);
				break;
			case InsertionMode.IN_BODY:
			case InsertionMode.IN_CAPTION:
			case InsertionMode.IN_CELL:
			case InsertionMode.IN_TEMPLATE:
				characterInBody(this, token);
				break;
			case InsertionMode.TEXT:
			case InsertionMode.IN_SELECT:
			case InsertionMode.IN_SELECT_IN_TABLE:
				this._insertCharacters(token);
				break;
			case InsertionMode.IN_TABLE:
			case InsertionMode.IN_TABLE_BODY:
			case InsertionMode.IN_ROW:
				characterInTable(this, token);
				break;
			case InsertionMode.IN_TABLE_TEXT:
				characterInTableText(this, token);
				break;
			case InsertionMode.IN_COLUMN_GROUP:
				tokenInColumnGroup(this, token);
				break;
			case InsertionMode.AFTER_BODY:
				tokenAfterBody(this, token);
				break;
			case InsertionMode.AFTER_AFTER_BODY: tokenAfterAfterBody(this, token);
		}
	}
	onNullCharacter(token) {
		this.skipNextNewLine = false;
		if (this.tokenizer.inForeignNode) {
			nullCharacterInForeignContent(this, token);
			return;
		}
		switch (this.insertionMode) {
			case InsertionMode.INITIAL:
				tokenInInitialMode(this, token);
				break;
			case InsertionMode.BEFORE_HTML:
				tokenBeforeHtml(this, token);
				break;
			case InsertionMode.BEFORE_HEAD:
				tokenBeforeHead(this, token);
				break;
			case InsertionMode.IN_HEAD:
				tokenInHead(this, token);
				break;
			case InsertionMode.IN_HEAD_NO_SCRIPT:
				tokenInHeadNoScript(this, token);
				break;
			case InsertionMode.AFTER_HEAD:
				tokenAfterHead(this, token);
				break;
			case InsertionMode.TEXT:
				this._insertCharacters(token);
				break;
			case InsertionMode.IN_TABLE:
			case InsertionMode.IN_TABLE_BODY:
			case InsertionMode.IN_ROW:
				characterInTable(this, token);
				break;
			case InsertionMode.IN_COLUMN_GROUP:
				tokenInColumnGroup(this, token);
				break;
			case InsertionMode.AFTER_BODY:
				tokenAfterBody(this, token);
				break;
			case InsertionMode.AFTER_AFTER_BODY: tokenAfterAfterBody(this, token);
		}
	}
	onComment(token) {
		this.skipNextNewLine = false;
		if (this.currentNotInHTML) {
			appendComment(this, token);
			return;
		}
		switch (this.insertionMode) {
			case InsertionMode.INITIAL:
			case InsertionMode.BEFORE_HTML:
			case InsertionMode.BEFORE_HEAD:
			case InsertionMode.IN_HEAD:
			case InsertionMode.IN_HEAD_NO_SCRIPT:
			case InsertionMode.AFTER_HEAD:
			case InsertionMode.IN_BODY:
			case InsertionMode.IN_TABLE:
			case InsertionMode.IN_CAPTION:
			case InsertionMode.IN_COLUMN_GROUP:
			case InsertionMode.IN_TABLE_BODY:
			case InsertionMode.IN_ROW:
			case InsertionMode.IN_CELL:
			case InsertionMode.IN_SELECT:
			case InsertionMode.IN_SELECT_IN_TABLE:
			case InsertionMode.IN_TEMPLATE:
			case InsertionMode.IN_FRAMESET:
			case InsertionMode.AFTER_FRAMESET:
				appendComment(this, token);
				break;
			case InsertionMode.IN_TABLE_TEXT:
				tokenInTableText(this, token);
				break;
			case InsertionMode.AFTER_BODY:
				appendCommentToRootHtmlElement(this, token);
				break;
			case InsertionMode.AFTER_AFTER_BODY:
			case InsertionMode.AFTER_AFTER_FRAMESET: appendCommentToDocument(this, token);
		}
	}
	onDoctype(token) {
		this.skipNextNewLine = false;
		switch (this.insertionMode) {
			case InsertionMode.INITIAL:
				doctypeInInitialMode(this, token);
				break;
			case InsertionMode.BEFORE_HEAD:
			case InsertionMode.IN_HEAD:
			case InsertionMode.IN_HEAD_NO_SCRIPT:
			case InsertionMode.AFTER_HEAD:
				this._err(token, ERR.misplacedDoctype);
				break;
			case InsertionMode.IN_TABLE_TEXT: tokenInTableText(this, token);
		}
	}
	onStartTag(token) {
		this.skipNextNewLine = false;
		this.currentToken = token;
		this._processStartTag(token);
		if (token.selfClosing && !token.ackSelfClosing) this._err(token, ERR.nonVoidHtmlElementStartTagWithTrailingSolidus);
	}
	_processStartTag(token) {
		if (this.shouldProcessStartTagTokenInForeignContent(token)) startTagInForeignContent(this, token);
		else this._startTagOutsideForeignContent(token);
	}
	_startTagOutsideForeignContent(token) {
		switch (this.insertionMode) {
			case InsertionMode.INITIAL:
				tokenInInitialMode(this, token);
				break;
			case InsertionMode.BEFORE_HTML:
				startTagBeforeHtml(this, token);
				break;
			case InsertionMode.BEFORE_HEAD:
				startTagBeforeHead(this, token);
				break;
			case InsertionMode.IN_HEAD:
				startTagInHead(this, token);
				break;
			case InsertionMode.IN_HEAD_NO_SCRIPT:
				startTagInHeadNoScript(this, token);
				break;
			case InsertionMode.AFTER_HEAD:
				startTagAfterHead(this, token);
				break;
			case InsertionMode.IN_BODY:
				startTagInBody(this, token);
				break;
			case InsertionMode.IN_TABLE:
				startTagInTable(this, token);
				break;
			case InsertionMode.IN_TABLE_TEXT:
				tokenInTableText(this, token);
				break;
			case InsertionMode.IN_CAPTION:
				startTagInCaption(this, token);
				break;
			case InsertionMode.IN_COLUMN_GROUP:
				startTagInColumnGroup(this, token);
				break;
			case InsertionMode.IN_TABLE_BODY:
				startTagInTableBody(this, token);
				break;
			case InsertionMode.IN_ROW:
				startTagInRow(this, token);
				break;
			case InsertionMode.IN_CELL:
				startTagInCell(this, token);
				break;
			case InsertionMode.IN_SELECT:
				startTagInSelect(this, token);
				break;
			case InsertionMode.IN_SELECT_IN_TABLE:
				startTagInSelectInTable(this, token);
				break;
			case InsertionMode.IN_TEMPLATE:
				startTagInTemplate(this, token);
				break;
			case InsertionMode.AFTER_BODY:
				startTagAfterBody(this, token);
				break;
			case InsertionMode.IN_FRAMESET:
				startTagInFrameset(this, token);
				break;
			case InsertionMode.AFTER_FRAMESET:
				startTagAfterFrameset(this, token);
				break;
			case InsertionMode.AFTER_AFTER_BODY:
				startTagAfterAfterBody(this, token);
				break;
			case InsertionMode.AFTER_AFTER_FRAMESET: startTagAfterAfterFrameset(this, token);
		}
	}
	onEndTag(token) {
		this.skipNextNewLine = false;
		this.currentToken = token;
		if (this.currentNotInHTML) endTagInForeignContent(this, token);
		else this._endTagOutsideForeignContent(token);
	}
	_endTagOutsideForeignContent(token) {
		switch (this.insertionMode) {
			case InsertionMode.INITIAL:
				tokenInInitialMode(this, token);
				break;
			case InsertionMode.BEFORE_HTML:
				endTagBeforeHtml(this, token);
				break;
			case InsertionMode.BEFORE_HEAD:
				endTagBeforeHead(this, token);
				break;
			case InsertionMode.IN_HEAD:
				endTagInHead(this, token);
				break;
			case InsertionMode.IN_HEAD_NO_SCRIPT:
				endTagInHeadNoScript(this, token);
				break;
			case InsertionMode.AFTER_HEAD:
				endTagAfterHead(this, token);
				break;
			case InsertionMode.IN_BODY:
				endTagInBody(this, token);
				break;
			case InsertionMode.TEXT:
				endTagInText(this, token);
				break;
			case InsertionMode.IN_TABLE:
				endTagInTable(this, token);
				break;
			case InsertionMode.IN_TABLE_TEXT:
				tokenInTableText(this, token);
				break;
			case InsertionMode.IN_CAPTION:
				endTagInCaption(this, token);
				break;
			case InsertionMode.IN_COLUMN_GROUP:
				endTagInColumnGroup(this, token);
				break;
			case InsertionMode.IN_TABLE_BODY:
				endTagInTableBody(this, token);
				break;
			case InsertionMode.IN_ROW:
				endTagInRow(this, token);
				break;
			case InsertionMode.IN_CELL:
				endTagInCell(this, token);
				break;
			case InsertionMode.IN_SELECT:
				endTagInSelect(this, token);
				break;
			case InsertionMode.IN_SELECT_IN_TABLE:
				endTagInSelectInTable(this, token);
				break;
			case InsertionMode.IN_TEMPLATE:
				endTagInTemplate(this, token);
				break;
			case InsertionMode.AFTER_BODY:
				endTagAfterBody(this, token);
				break;
			case InsertionMode.IN_FRAMESET:
				endTagInFrameset(this, token);
				break;
			case InsertionMode.AFTER_FRAMESET:
				endTagAfterFrameset(this, token);
				break;
			case InsertionMode.AFTER_AFTER_BODY: tokenAfterAfterBody(this, token);
		}
	}
	onEof(token) {
		switch (this.insertionMode) {
			case InsertionMode.INITIAL:
				tokenInInitialMode(this, token);
				break;
			case InsertionMode.BEFORE_HTML:
				tokenBeforeHtml(this, token);
				break;
			case InsertionMode.BEFORE_HEAD:
				tokenBeforeHead(this, token);
				break;
			case InsertionMode.IN_HEAD:
				tokenInHead(this, token);
				break;
			case InsertionMode.IN_HEAD_NO_SCRIPT:
				tokenInHeadNoScript(this, token);
				break;
			case InsertionMode.AFTER_HEAD:
				tokenAfterHead(this, token);
				break;
			case InsertionMode.IN_BODY:
			case InsertionMode.IN_TABLE:
			case InsertionMode.IN_CAPTION:
			case InsertionMode.IN_COLUMN_GROUP:
			case InsertionMode.IN_TABLE_BODY:
			case InsertionMode.IN_ROW:
			case InsertionMode.IN_CELL:
			case InsertionMode.IN_SELECT:
			case InsertionMode.IN_SELECT_IN_TABLE:
				eofInBody(this, token);
				break;
			case InsertionMode.TEXT:
				eofInText(this, token);
				break;
			case InsertionMode.IN_TABLE_TEXT:
				tokenInTableText(this, token);
				break;
			case InsertionMode.IN_TEMPLATE:
				eofInTemplate(this, token);
				break;
			case InsertionMode.AFTER_BODY:
			case InsertionMode.IN_FRAMESET:
			case InsertionMode.AFTER_FRAMESET:
			case InsertionMode.AFTER_AFTER_BODY:
			case InsertionMode.AFTER_AFTER_FRAMESET: stopParsing(this, token);
		}
	}
	onWhitespaceCharacter(token) {
		if (this.skipNextNewLine) {
			this.skipNextNewLine = false;
			if (token.chars.charCodeAt(0) === CODE_POINTS.LINE_FEED) {
				if (token.chars.length === 1) return;
				token.chars = token.chars.substr(1);
			}
		}
		if (this.tokenizer.inForeignNode) {
			this._insertCharacters(token);
			return;
		}
		switch (this.insertionMode) {
			case InsertionMode.IN_HEAD:
			case InsertionMode.IN_HEAD_NO_SCRIPT:
			case InsertionMode.AFTER_HEAD:
			case InsertionMode.TEXT:
			case InsertionMode.IN_COLUMN_GROUP:
			case InsertionMode.IN_SELECT:
			case InsertionMode.IN_SELECT_IN_TABLE:
			case InsertionMode.IN_FRAMESET:
			case InsertionMode.AFTER_FRAMESET:
				this._insertCharacters(token);
				break;
			case InsertionMode.IN_BODY:
			case InsertionMode.IN_CAPTION:
			case InsertionMode.IN_CELL:
			case InsertionMode.IN_TEMPLATE:
			case InsertionMode.AFTER_BODY:
			case InsertionMode.AFTER_AFTER_BODY:
			case InsertionMode.AFTER_AFTER_FRAMESET:
				whitespaceCharacterInBody(this, token);
				break;
			case InsertionMode.IN_TABLE:
			case InsertionMode.IN_TABLE_BODY:
			case InsertionMode.IN_ROW:
				characterInTable(this, token);
				break;
			case InsertionMode.IN_TABLE_TEXT: whitespaceCharacterInTableText(this, token);
		}
	}
};
function aaObtainFormattingElementEntry(p, token) {
	let formattingElementEntry = p.activeFormattingElements.getElementEntryInScopeWithTagName(token.tagName);
	if (formattingElementEntry) {
		if (!p.openElements.contains(formattingElementEntry.element)) {
			p.activeFormattingElements.removeEntry(formattingElementEntry);
			formattingElementEntry = null;
		} else if (!p.openElements.hasInScope(token.tagID, formattingElementEntry.element)) formattingElementEntry = null;
	} else genericEndTagInBody(p, token);
	return formattingElementEntry;
}
function aaObtainFurthestBlock(p, formattingElementEntry) {
	const { openElements } = p;
	const formattingIdx = openElements._indexOf(formattingElementEntry.element);
	for (let idx = openElements.slotAbove(formattingIdx); idx !== -1; idx = openElements.slotAbove(idx)) if (p._isSpecialElement(openElements.items[idx], openElements.tagIDs[idx])) return idx;
	openElements.shortenToLength(formattingIdx);
	p.activeFormattingElements.removeEntry(formattingElementEntry);
	return -1;
}
function aaInnerLoop(p, furthestBlockIdx, formattingElement) {
	const furthestBlock = p.openElements.items[furthestBlockIdx];
	let lastElement = furthestBlock;
	let nextIdx = p.openElements.slotBelow(furthestBlockIdx);
	const intendedParent = p.openElements.getCommonAncestor(formattingElement);
	for (let i = 0, idx = nextIdx; p.openElements.items[idx] !== formattingElement; i++, idx = nextIdx) {
		let element = p.openElements.items[idx];
		nextIdx = p.openElements.slotBelow(idx);
		const elementEntry = p.activeFormattingElements.getElementEntry(element);
		const counterOverflow = elementEntry && i >= AA_INNER_LOOP_ITER;
		if (!elementEntry || counterOverflow) {
			if (counterOverflow) p.activeFormattingElements.removeEntry(elementEntry);
			p.openElements.removeAt(idx);
		} else {
			element = aaRecreateElementFromEntry(p, elementEntry, intendedParent);
			if (lastElement === furthestBlock) p.activeFormattingElements.bookmark = elementEntry;
			p.treeAdapter.detachNode(lastElement);
			p.treeAdapter.appendChild(element, lastElement);
			lastElement = element;
		}
	}
	return lastElement;
}
function aaRecreateElementFromEntry(p, elementEntry, intendedParent) {
	const ns = p.treeAdapter.getNamespaceURI(elementEntry.element);
	const newElement = p._createElement(elementEntry.token.tagName, ns, elementEntry.token.attrs, intendedParent);
	p.openElements.replace(elementEntry.element, newElement);
	p.activeFormattingElements.replaceElement(elementEntry, newElement);
	return newElement;
}
function aaInsertLastNodeInCommonAncestor(p, commonAncestor, lastElement) {
	const tid = getTagID(p.treeAdapter.getTagName(commonAncestor));
	if (p._isElementCausesFosterParenting(tid)) p._fosterParentElement(lastElement);
	else {
		const ns = p.treeAdapter.getNamespaceURI(commonAncestor);
		if (tid === TAG_ID.TEMPLATE && ns === NS.HTML) commonAncestor = p.treeAdapter.getTemplateContent(commonAncestor);
		p.treeAdapter.appendChild(commonAncestor, lastElement);
	}
}
function aaReplaceFormattingElement(p, furthestBlock, formattingElementEntry) {
	const ns = p.treeAdapter.getNamespaceURI(formattingElementEntry.element);
	const { token } = formattingElementEntry;
	const newElement = p._createElement(token.tagName, ns, token.attrs, furthestBlock);
	p._adoptNodes(furthestBlock, newElement);
	p.treeAdapter.appendChild(furthestBlock, newElement);
	p.activeFormattingElements.insertElementAfterBookmark(newElement, token);
	p.activeFormattingElements.removeEntry(formattingElementEntry);
	const formattingIdx = p.openElements._indexOf(formattingElementEntry.element);
	let furthestBlockIdx = p.openElements.slotAbove(formattingIdx);
	while (p.openElements.items[furthestBlockIdx] !== furthestBlock) furthestBlockIdx = p.openElements.slotAbove(furthestBlockIdx);
	p.openElements.replaceFormattingElement(formattingIdx, furthestBlockIdx, newElement, token.tagID);
}
function callAdoptionAgency(p, token) {
	const { current, currentTagId } = p.openElements;
	if (currentTagId === token.tagID && p.treeAdapter.getNamespaceURI(current) === NS.HTML && !p.activeFormattingElements.getElementEntry(current)) {
		p.openElements.pop();
		return;
	}
	for (let i = 0; i < AA_OUTER_LOOP_ITER; i++) {
		const formattingElementEntry = aaObtainFormattingElementEntry(p, token);
		if (!formattingElementEntry) break;
		const furthestBlockIdx = aaObtainFurthestBlock(p, formattingElementEntry);
		if (furthestBlockIdx === -1) break;
		const furthestBlock = p.openElements.items[furthestBlockIdx];
		p.activeFormattingElements.bookmark = formattingElementEntry;
		const lastElement = aaInnerLoop(p, furthestBlockIdx, formattingElementEntry.element);
		const commonAncestor = p.openElements.getCommonAncestor(formattingElementEntry.element);
		p.treeAdapter.detachNode(lastElement);
		if (commonAncestor) aaInsertLastNodeInCommonAncestor(p, commonAncestor, lastElement);
		aaReplaceFormattingElement(p, furthestBlock, formattingElementEntry);
	}
}
function appendComment(p, token) {
	p._appendCommentNode(token, p.openElements.currentTmplContentOrNode);
}
function appendCommentToRootHtmlElement(p, token) {
	p._appendCommentNode(token, p.openElements.items[0]);
}
function appendCommentToDocument(p, token) {
	p._appendCommentNode(token, p.document);
}
function stopParsing(p, token) {
	p.stopped = true;
	if (token.location) {
		const target = p.fragmentContext ? 0 : 2;
		for (let i = p.openElements.stackTop; i >= target; i = p.openElements.slotBelow(i)) p._setEndLocation(p.openElements.items[i], token);
		if (!p.fragmentContext && p.openElements.stackTop >= 0) {
			const htmlElement = p.openElements.items[0];
			const htmlLocation = p.treeAdapter.getNodeSourceCodeLocation(htmlElement);
			if (htmlLocation && !htmlLocation.endTag) {
				p._setEndLocation(htmlElement, token);
				if (p.openElements.stackTop >= 1) {
					const bodyElement = p.openElements.items[1];
					const bodyLocation = p.treeAdapter.getNodeSourceCodeLocation(bodyElement);
					if (bodyLocation && !bodyLocation.endTag) p._setEndLocation(bodyElement, token);
				}
			}
		}
	}
}
function doctypeInInitialMode(p, token) {
	p._setDocumentType(token);
	const mode = token.forceQuirks ? DOCUMENT_MODE.QUIRKS : getDocumentMode(token);
	if (!isConforming(token)) p._err(token, ERR.nonConformingDoctype);
	p.treeAdapter.setDocumentMode(p.document, mode);
	p.insertionMode = InsertionMode.BEFORE_HTML;
}
function tokenInInitialMode(p, token) {
	p._err(token, ERR.missingDoctype, true);
	p.treeAdapter.setDocumentMode(p.document, DOCUMENT_MODE.QUIRKS);
	p.insertionMode = InsertionMode.BEFORE_HTML;
	p._processToken(token);
}
function startTagBeforeHtml(p, token) {
	if (token.tagID === TAG_ID.HTML) {
		p._insertElement(token, NS.HTML);
		p.insertionMode = InsertionMode.BEFORE_HEAD;
	} else tokenBeforeHtml(p, token);
}
function endTagBeforeHtml(p, token) {
	const tn = token.tagID;
	if (tn === TAG_ID.HTML || tn === TAG_ID.HEAD || tn === TAG_ID.BODY || tn === TAG_ID.BR) tokenBeforeHtml(p, token);
}
function tokenBeforeHtml(p, token) {
	p._insertFakeRootElement();
	p.insertionMode = InsertionMode.BEFORE_HEAD;
	p._processToken(token);
}
function startTagBeforeHead(p, token) {
	switch (token.tagID) {
		case TAG_ID.HTML:
			startTagInBody(p, token);
			break;
		case TAG_ID.HEAD:
			p._insertElement(token, NS.HTML);
			p.headElement = p.openElements.current;
			p.insertionMode = InsertionMode.IN_HEAD;
			break;
		default: tokenBeforeHead(p, token);
	}
}
function endTagBeforeHead(p, token) {
	const tn = token.tagID;
	if (tn === TAG_ID.HEAD || tn === TAG_ID.BODY || tn === TAG_ID.HTML || tn === TAG_ID.BR) tokenBeforeHead(p, token);
	else p._err(token, ERR.endTagWithoutMatchingOpenElement);
}
function tokenBeforeHead(p, token) {
	p._insertFakeElement(TAG_NAMES.HEAD, TAG_ID.HEAD);
	p.headElement = p.openElements.current;
	p.insertionMode = InsertionMode.IN_HEAD;
	p._processToken(token);
}
function startTagInHead(p, token) {
	switch (token.tagID) {
		case TAG_ID.HTML:
			startTagInBody(p, token);
			break;
		case TAG_ID.BASE:
		case TAG_ID.BASEFONT:
		case TAG_ID.BGSOUND:
		case TAG_ID.LINK:
		case TAG_ID.META:
			p._appendElement(token, NS.HTML);
			token.ackSelfClosing = true;
			break;
		case TAG_ID.TITLE:
			p._switchToTextParsing(token, TokenizerMode.RCDATA);
			break;
		case TAG_ID.NOSCRIPT:
			if (p.options.scriptingEnabled) p._switchToTextParsing(token, TokenizerMode.RAWTEXT);
			else {
				p._insertElement(token, NS.HTML);
				p.insertionMode = InsertionMode.IN_HEAD_NO_SCRIPT;
			}
			break;
		case TAG_ID.NOFRAMES:
		case TAG_ID.STYLE:
			p._switchToTextParsing(token, TokenizerMode.RAWTEXT);
			break;
		case TAG_ID.SCRIPT:
			p._switchToTextParsing(token, TokenizerMode.SCRIPT_DATA);
			break;
		case TAG_ID.TEMPLATE:
			p._insertTemplate(token);
			p.activeFormattingElements.insertMarker();
			p.framesetOk = false;
			p.insertionMode = InsertionMode.IN_TEMPLATE;
			p.tmplInsertionModeStack.push(InsertionMode.IN_TEMPLATE);
			break;
		case TAG_ID.HEAD:
			p._err(token, ERR.misplacedStartTagForHeadElement);
			break;
		default: tokenInHead(p, token);
	}
}
function endTagInHead(p, token) {
	switch (token.tagID) {
		case TAG_ID.HEAD:
			p.openElements.pop();
			p.insertionMode = InsertionMode.AFTER_HEAD;
			break;
		case TAG_ID.BODY:
		case TAG_ID.BR:
		case TAG_ID.HTML:
			tokenInHead(p, token);
			break;
		case TAG_ID.TEMPLATE:
			templateEndTagInHead(p, token);
			break;
		default: p._err(token, ERR.endTagWithoutMatchingOpenElement);
	}
}
function templateEndTagInHead(p, token) {
	if (p.openElements.tmplCount > 0) {
		p.openElements.generateImpliedEndTagsThoroughly();
		if (p.openElements.currentTagId !== TAG_ID.TEMPLATE) p._err(token, ERR.closingOfElementWithOpenChildElements);
		p.openElements.popUntilTagNamePopped(TAG_ID.TEMPLATE);
		p.activeFormattingElements.clearToLastMarker();
		p.tmplInsertionModeStack.pop();
		p._resetInsertionMode();
	} else p._err(token, ERR.endTagWithoutMatchingOpenElement);
}
function tokenInHead(p, token) {
	p.openElements.pop();
	p.insertionMode = InsertionMode.AFTER_HEAD;
	p._processToken(token);
}
function startTagInHeadNoScript(p, token) {
	switch (token.tagID) {
		case TAG_ID.HTML:
			startTagInBody(p, token);
			break;
		case TAG_ID.BASEFONT:
		case TAG_ID.BGSOUND:
		case TAG_ID.HEAD:
		case TAG_ID.LINK:
		case TAG_ID.META:
		case TAG_ID.NOFRAMES:
		case TAG_ID.STYLE:
			startTagInHead(p, token);
			break;
		case TAG_ID.NOSCRIPT:
			p._err(token, ERR.nestedNoscriptInHead);
			break;
		default: tokenInHeadNoScript(p, token);
	}
}
function endTagInHeadNoScript(p, token) {
	switch (token.tagID) {
		case TAG_ID.NOSCRIPT:
			p.openElements.pop();
			p.insertionMode = InsertionMode.IN_HEAD;
			break;
		case TAG_ID.BR:
			tokenInHeadNoScript(p, token);
			break;
		default: p._err(token, ERR.endTagWithoutMatchingOpenElement);
	}
}
function tokenInHeadNoScript(p, token) {
	const errCode = token.type === TokenType.EOF ? ERR.openElementsLeftAfterEof : ERR.disallowedContentInNoscriptInHead;
	p._err(token, errCode);
	p.openElements.pop();
	p.insertionMode = InsertionMode.IN_HEAD;
	p._processToken(token);
}
function startTagAfterHead(p, token) {
	switch (token.tagID) {
		case TAG_ID.HTML:
			startTagInBody(p, token);
			break;
		case TAG_ID.BODY:
			p._insertElement(token, NS.HTML);
			p.framesetOk = false;
			p.insertionMode = InsertionMode.IN_BODY;
			break;
		case TAG_ID.FRAMESET:
			p._insertElement(token, NS.HTML);
			p.insertionMode = InsertionMode.IN_FRAMESET;
			break;
		case TAG_ID.BASE:
		case TAG_ID.BASEFONT:
		case TAG_ID.BGSOUND:
		case TAG_ID.LINK:
		case TAG_ID.META:
		case TAG_ID.NOFRAMES:
		case TAG_ID.SCRIPT:
		case TAG_ID.STYLE:
		case TAG_ID.TEMPLATE:
		case TAG_ID.TITLE:
			p._err(token, ERR.abandonedHeadElementChild);
			p.openElements.push(p.headElement, TAG_ID.HEAD);
			startTagInHead(p, token);
			p.openElements.remove(p.headElement);
			break;
		case TAG_ID.HEAD:
			p._err(token, ERR.misplacedStartTagForHeadElement);
			break;
		default: tokenAfterHead(p, token);
	}
}
function endTagAfterHead(p, token) {
	switch (token.tagID) {
		case TAG_ID.BODY:
		case TAG_ID.HTML:
		case TAG_ID.BR:
			tokenAfterHead(p, token);
			break;
		case TAG_ID.TEMPLATE:
			templateEndTagInHead(p, token);
			break;
		default: p._err(token, ERR.endTagWithoutMatchingOpenElement);
	}
}
function tokenAfterHead(p, token) {
	p._insertFakeElement(TAG_NAMES.BODY, TAG_ID.BODY);
	p.insertionMode = InsertionMode.IN_BODY;
	modeInBody(p, token);
}
function modeInBody(p, token) {
	switch (token.type) {
		case TokenType.CHARACTER:
			characterInBody(p, token);
			break;
		case TokenType.WHITESPACE_CHARACTER:
			whitespaceCharacterInBody(p, token);
			break;
		case TokenType.COMMENT:
			appendComment(p, token);
			break;
		case TokenType.START_TAG:
			startTagInBody(p, token);
			break;
		case TokenType.END_TAG:
			endTagInBody(p, token);
			break;
		case TokenType.EOF: eofInBody(p, token);
	}
}
function whitespaceCharacterInBody(p, token) {
	p._reconstructActiveFormattingElements();
	p._insertCharacters(token);
}
function characterInBody(p, token) {
	p._reconstructActiveFormattingElements();
	p._insertCharacters(token);
	p.framesetOk = false;
}
function htmlStartTagInBody(p, token) {
	if (p.openElements.tmplCount === 0) p.treeAdapter.adoptAttributes(p.openElements.items[0], token.attrs);
}
function bodyStartTagInBody(p, token) {
	const bodyElement = p.openElements.tryPeekProperlyNestedBodyElement();
	if (bodyElement && p.openElements.tmplCount === 0) {
		p.framesetOk = false;
		p.treeAdapter.adoptAttributes(bodyElement, token.attrs);
	}
}
function framesetStartTagInBody(p, token) {
	const bodyElement = p.openElements.tryPeekProperlyNestedBodyElement();
	if (p.framesetOk && bodyElement) {
		p.treeAdapter.detachNode(bodyElement);
		p.openElements.popAllUpToHtmlElement();
		p._insertElement(token, NS.HTML);
		p.insertionMode = InsertionMode.IN_FRAMESET;
	}
}
function addressStartTagInBody(p, token) {
	if (p.openElements.hasInButtonScope(TAG_ID.P)) p._closePElement();
	p._insertElement(token, NS.HTML);
}
function numberedHeaderStartTagInBody(p, token) {
	if (p.openElements.hasInButtonScope(TAG_ID.P)) p._closePElement();
	if (p.openElements.currentTagId !== void 0 && NUMBERED_HEADERS$1.has(p.openElements.currentTagId)) p.openElements.pop();
	p._insertElement(token, NS.HTML);
}
function preStartTagInBody(p, token) {
	if (p.openElements.hasInButtonScope(TAG_ID.P)) p._closePElement();
	p._insertElement(token, NS.HTML);
	p.skipNextNewLine = true;
	p.framesetOk = false;
}
function formStartTagInBody(p, token) {
	const inTemplate = p.openElements.tmplCount > 0;
	if (!p.formElement || inTemplate) {
		if (p.openElements.hasInButtonScope(TAG_ID.P)) p._closePElement();
		p._insertElement(token, NS.HTML);
		if (!inTemplate) p.formElement = p.openElements.current;
	}
}
function listItemStartTagInBody(p, token) {
	p.framesetOk = false;
	const idx = token.tagID === TAG_ID.LI ? p.openElements.indexOfTopmost(TAG_ID.LI) : Math.max(p.openElements.indexOfTopmost(TAG_ID.DD), p.openElements.indexOfTopmost(TAG_ID.DT));
	if (idx !== -1 && !p.openElements.hasListItemBoundaryAbove(idx)) {
		const elementId = p.openElements.tagIDs[idx];
		p.openElements.generateImpliedEndTagsWithExclusion(elementId);
		p.openElements.popUntilTagNamePopped(elementId);
	}
	if (p.openElements.hasInButtonScope(TAG_ID.P)) p._closePElement();
	p._insertElement(token, NS.HTML);
}
function plaintextStartTagInBody(p, token) {
	if (p.openElements.hasInButtonScope(TAG_ID.P)) p._closePElement();
	p._insertElement(token, NS.HTML);
	p.tokenizer.state = TokenizerMode.PLAINTEXT;
}
function buttonStartTagInBody(p, token) {
	if (p.openElements.hasInScope(TAG_ID.BUTTON)) {
		p.openElements.generateImpliedEndTags();
		p.openElements.popUntilTagNamePopped(TAG_ID.BUTTON);
	}
	p._reconstructActiveFormattingElements();
	p._insertElement(token, NS.HTML);
	p.framesetOk = false;
}
function aStartTagInBody(p, token) {
	const activeElementEntry = p.activeFormattingElements.getElementEntryInScopeWithTagName(TAG_NAMES.A);
	if (activeElementEntry) {
		callAdoptionAgency(p, token);
		p.openElements.remove(activeElementEntry.element);
		p.activeFormattingElements.removeEntry(activeElementEntry);
	}
	p._reconstructActiveFormattingElements();
	p._insertElement(token, NS.HTML);
	p.activeFormattingElements.pushElement(p.openElements.current, token);
}
function bStartTagInBody(p, token) {
	p._reconstructActiveFormattingElements();
	p._insertElement(token, NS.HTML);
	p.activeFormattingElements.pushElement(p.openElements.current, token);
}
function nobrStartTagInBody(p, token) {
	p._reconstructActiveFormattingElements();
	if (p.openElements.hasInScope(TAG_ID.NOBR)) {
		callAdoptionAgency(p, token);
		p._reconstructActiveFormattingElements();
	}
	p._insertElement(token, NS.HTML);
	p.activeFormattingElements.pushElement(p.openElements.current, token);
}
function appletStartTagInBody(p, token) {
	p._reconstructActiveFormattingElements();
	p._insertElement(token, NS.HTML);
	p.activeFormattingElements.insertMarker();
	p.framesetOk = false;
}
function tableStartTagInBody(p, token) {
	if (p.treeAdapter.getDocumentMode(p.document) !== DOCUMENT_MODE.QUIRKS && p.openElements.hasInButtonScope(TAG_ID.P)) p._closePElement();
	p._insertElement(token, NS.HTML);
	p.framesetOk = false;
	p.insertionMode = InsertionMode.IN_TABLE;
}
function areaStartTagInBody(p, token) {
	p._reconstructActiveFormattingElements();
	p._appendElement(token, NS.HTML);
	p.framesetOk = false;
	token.ackSelfClosing = true;
}
function isHiddenInput(token) {
	const inputType = getTokenAttr(token, ATTRS.TYPE);
	return inputType != null && inputType.toLowerCase() === HIDDEN_INPUT_TYPE;
}
function inputStartTagInBody(p, token) {
	p._reconstructActiveFormattingElements();
	p._appendElement(token, NS.HTML);
	if (!isHiddenInput(token)) p.framesetOk = false;
	token.ackSelfClosing = true;
}
function paramStartTagInBody(p, token) {
	p._appendElement(token, NS.HTML);
	token.ackSelfClosing = true;
}
function hrStartTagInBody(p, token) {
	if (p.openElements.hasInButtonScope(TAG_ID.P)) p._closePElement();
	p._appendElement(token, NS.HTML);
	p.framesetOk = false;
	token.ackSelfClosing = true;
}
function imageStartTagInBody(p, token) {
	token.tagName = TAG_NAMES.IMG;
	token.tagID = TAG_ID.IMG;
	areaStartTagInBody(p, token);
}
function textareaStartTagInBody(p, token) {
	p._insertElement(token, NS.HTML);
	p.skipNextNewLine = true;
	p.tokenizer.state = TokenizerMode.RCDATA;
	p.originalInsertionMode = p.insertionMode;
	p.framesetOk = false;
	p.insertionMode = InsertionMode.TEXT;
}
function xmpStartTagInBody(p, token) {
	if (p.openElements.hasInButtonScope(TAG_ID.P)) p._closePElement();
	p._reconstructActiveFormattingElements();
	p.framesetOk = false;
	p._switchToTextParsing(token, TokenizerMode.RAWTEXT);
}
function iframeStartTagInBody(p, token) {
	p.framesetOk = false;
	p._switchToTextParsing(token, TokenizerMode.RAWTEXT);
}
function rawTextStartTagInBody(p, token) {
	p._switchToTextParsing(token, TokenizerMode.RAWTEXT);
}
function selectStartTagInBody(p, token) {
	p._reconstructActiveFormattingElements();
	p._insertElement(token, NS.HTML);
	p.framesetOk = false;
	p.insertionMode = p.insertionMode === InsertionMode.IN_TABLE || p.insertionMode === InsertionMode.IN_CAPTION || p.insertionMode === InsertionMode.IN_TABLE_BODY || p.insertionMode === InsertionMode.IN_ROW || p.insertionMode === InsertionMode.IN_CELL ? InsertionMode.IN_SELECT_IN_TABLE : InsertionMode.IN_SELECT;
}
function optgroupStartTagInBody(p, token) {
	if (p.openElements.currentTagId === TAG_ID.OPTION) p.openElements.pop();
	p._reconstructActiveFormattingElements();
	p._insertElement(token, NS.HTML);
}
function rbStartTagInBody(p, token) {
	if (p.openElements.hasInScope(TAG_ID.RUBY)) p.openElements.generateImpliedEndTags();
	p._insertElement(token, NS.HTML);
}
function rtStartTagInBody(p, token) {
	if (p.openElements.hasInScope(TAG_ID.RUBY)) p.openElements.generateImpliedEndTagsWithExclusion(TAG_ID.RTC);
	p._insertElement(token, NS.HTML);
}
function mathStartTagInBody(p, token) {
	p._reconstructActiveFormattingElements();
	adjustTokenMathMLAttrs(token);
	adjustTokenXMLAttrs(token);
	if (token.selfClosing) p._appendElement(token, NS.MATHML);
	else p._insertElement(token, NS.MATHML);
	token.ackSelfClosing = true;
}
function svgStartTagInBody(p, token) {
	p._reconstructActiveFormattingElements();
	adjustTokenSVGAttrs(token);
	adjustTokenXMLAttrs(token);
	if (token.selfClosing) p._appendElement(token, NS.SVG);
	else p._insertElement(token, NS.SVG);
	token.ackSelfClosing = true;
}
function genericStartTagInBody(p, token) {
	p._reconstructActiveFormattingElements();
	p._insertElement(token, NS.HTML);
}
function startTagInBody(p, token) {
	switch (token.tagID) {
		case TAG_ID.I:
		case TAG_ID.S:
		case TAG_ID.B:
		case TAG_ID.U:
		case TAG_ID.EM:
		case TAG_ID.TT:
		case TAG_ID.BIG:
		case TAG_ID.CODE:
		case TAG_ID.FONT:
		case TAG_ID.SMALL:
		case TAG_ID.STRIKE:
		case TAG_ID.STRONG:
			bStartTagInBody(p, token);
			break;
		case TAG_ID.A:
			aStartTagInBody(p, token);
			break;
		case TAG_ID.H1:
		case TAG_ID.H2:
		case TAG_ID.H3:
		case TAG_ID.H4:
		case TAG_ID.H5:
		case TAG_ID.H6:
			numberedHeaderStartTagInBody(p, token);
			break;
		case TAG_ID.P:
		case TAG_ID.DL:
		case TAG_ID.OL:
		case TAG_ID.UL:
		case TAG_ID.DIV:
		case TAG_ID.DIR:
		case TAG_ID.NAV:
		case TAG_ID.MAIN:
		case TAG_ID.MENU:
		case TAG_ID.ASIDE:
		case TAG_ID.CENTER:
		case TAG_ID.FIGURE:
		case TAG_ID.FOOTER:
		case TAG_ID.HEADER:
		case TAG_ID.HGROUP:
		case TAG_ID.DIALOG:
		case TAG_ID.DETAILS:
		case TAG_ID.ADDRESS:
		case TAG_ID.ARTICLE:
		case TAG_ID.SEARCH:
		case TAG_ID.SECTION:
		case TAG_ID.SUMMARY:
		case TAG_ID.FIELDSET:
		case TAG_ID.BLOCKQUOTE:
		case TAG_ID.FIGCAPTION:
			addressStartTagInBody(p, token);
			break;
		case TAG_ID.LI:
		case TAG_ID.DD:
		case TAG_ID.DT:
			listItemStartTagInBody(p, token);
			break;
		case TAG_ID.BR:
		case TAG_ID.IMG:
		case TAG_ID.WBR:
		case TAG_ID.AREA:
		case TAG_ID.EMBED:
		case TAG_ID.KEYGEN:
			areaStartTagInBody(p, token);
			break;
		case TAG_ID.HR:
			hrStartTagInBody(p, token);
			break;
		case TAG_ID.RB:
		case TAG_ID.RTC:
			rbStartTagInBody(p, token);
			break;
		case TAG_ID.RT:
		case TAG_ID.RP:
			rtStartTagInBody(p, token);
			break;
		case TAG_ID.PRE:
		case TAG_ID.LISTING:
			preStartTagInBody(p, token);
			break;
		case TAG_ID.XMP:
			xmpStartTagInBody(p, token);
			break;
		case TAG_ID.SVG:
			svgStartTagInBody(p, token);
			break;
		case TAG_ID.HTML:
			htmlStartTagInBody(p, token);
			break;
		case TAG_ID.BASE:
		case TAG_ID.LINK:
		case TAG_ID.META:
		case TAG_ID.STYLE:
		case TAG_ID.TITLE:
		case TAG_ID.SCRIPT:
		case TAG_ID.BGSOUND:
		case TAG_ID.BASEFONT:
		case TAG_ID.TEMPLATE:
			startTagInHead(p, token);
			break;
		case TAG_ID.BODY:
			bodyStartTagInBody(p, token);
			break;
		case TAG_ID.FORM:
			formStartTagInBody(p, token);
			break;
		case TAG_ID.NOBR:
			nobrStartTagInBody(p, token);
			break;
		case TAG_ID.MATH:
			mathStartTagInBody(p, token);
			break;
		case TAG_ID.TABLE:
			tableStartTagInBody(p, token);
			break;
		case TAG_ID.INPUT:
			inputStartTagInBody(p, token);
			break;
		case TAG_ID.PARAM:
		case TAG_ID.TRACK:
		case TAG_ID.SOURCE:
			paramStartTagInBody(p, token);
			break;
		case TAG_ID.IMAGE:
			imageStartTagInBody(p, token);
			break;
		case TAG_ID.BUTTON:
			buttonStartTagInBody(p, token);
			break;
		case TAG_ID.APPLET:
		case TAG_ID.OBJECT:
		case TAG_ID.MARQUEE:
			appletStartTagInBody(p, token);
			break;
		case TAG_ID.IFRAME:
			iframeStartTagInBody(p, token);
			break;
		case TAG_ID.SELECT:
			selectStartTagInBody(p, token);
			break;
		case TAG_ID.OPTION:
		case TAG_ID.OPTGROUP:
			optgroupStartTagInBody(p, token);
			break;
		case TAG_ID.NOEMBED:
		case TAG_ID.NOFRAMES:
			rawTextStartTagInBody(p, token);
			break;
		case TAG_ID.FRAMESET:
			framesetStartTagInBody(p, token);
			break;
		case TAG_ID.TEXTAREA:
			textareaStartTagInBody(p, token);
			break;
		case TAG_ID.NOSCRIPT:
			if (p.options.scriptingEnabled) rawTextStartTagInBody(p, token);
			else genericStartTagInBody(p, token);
			break;
		case TAG_ID.PLAINTEXT:
			plaintextStartTagInBody(p, token);
			break;
		case TAG_ID.COL:
		case TAG_ID.TH:
		case TAG_ID.TD:
		case TAG_ID.TR:
		case TAG_ID.HEAD:
		case TAG_ID.FRAME:
		case TAG_ID.TBODY:
		case TAG_ID.TFOOT:
		case TAG_ID.THEAD:
		case TAG_ID.CAPTION:
		case TAG_ID.COLGROUP: break;
		default: genericStartTagInBody(p, token);
	}
}
function bodyEndTagInBody(p, token) {
	if (p.openElements.hasInScope(TAG_ID.BODY)) {
		p.insertionMode = InsertionMode.AFTER_BODY;
		if (p.options.sourceCodeLocationInfo) {
			const bodyElement = p.openElements.tryPeekProperlyNestedBodyElement();
			if (bodyElement) p._setEndLocation(bodyElement, token);
		}
	}
}
function htmlEndTagInBody(p, token) {
	if (p.openElements.hasInScope(TAG_ID.BODY)) {
		p.insertionMode = InsertionMode.AFTER_BODY;
		endTagAfterBody(p, token);
	}
}
function addressEndTagInBody(p, token) {
	const tn = token.tagID;
	if (p.openElements.hasInScope(tn)) {
		p.openElements.generateImpliedEndTags();
		p.openElements.popUntilTagNamePopped(tn);
	}
}
function formEndTagInBody(p) {
	const inTemplate = p.openElements.tmplCount > 0;
	const { formElement } = p;
	if (!inTemplate) p.formElement = null;
	if ((formElement || inTemplate) && p.openElements.hasInScope(TAG_ID.FORM)) {
		p.openElements.generateImpliedEndTags();
		if (inTemplate) p.openElements.popUntilTagNamePopped(TAG_ID.FORM);
		else if (formElement) p.openElements.remove(formElement);
	}
}
function pEndTagInBody(p) {
	if (!p.openElements.hasInButtonScope(TAG_ID.P)) p._insertFakeElement(TAG_NAMES.P, TAG_ID.P);
	p._closePElement();
}
function liEndTagInBody(p) {
	if (p.openElements.hasInListItemScope(TAG_ID.LI)) {
		p.openElements.generateImpliedEndTagsWithExclusion(TAG_ID.LI);
		p.openElements.popUntilTagNamePopped(TAG_ID.LI);
	}
}
function ddEndTagInBody(p, token) {
	const tn = token.tagID;
	if (p.openElements.hasInScope(tn)) {
		p.openElements.generateImpliedEndTagsWithExclusion(tn);
		p.openElements.popUntilTagNamePopped(tn);
	}
}
function numberedHeaderEndTagInBody(p) {
	if (p.openElements.hasNumberedHeaderInScope()) {
		p.openElements.generateImpliedEndTags();
		p.openElements.popUntilNumberedHeaderPopped();
	}
}
function appletEndTagInBody(p, token) {
	const tn = token.tagID;
	if (p.openElements.hasInScope(tn)) {
		p.openElements.generateImpliedEndTags();
		p.openElements.popUntilTagNamePopped(tn);
		p.activeFormattingElements.clearToLastMarker();
	}
}
function brEndTagInBody(p) {
	p._reconstructActiveFormattingElements();
	p._insertFakeElement(TAG_NAMES.BR, TAG_ID.BR);
	p.openElements.pop();
	p.framesetOk = false;
}
function genericEndTagInBody(p, token) {
	const tid = token.tagID;
	const i = tid === TAG_ID.UNKNOWN ? p.openElements.indexOfTopmostByName(NS.HTML, token.tagName) : p.openElements.indexOfTopmost(tid);
	if (i > 0 && !p.openElements.hasSpecialElementAbove(i)) {
		p.openElements.generateImpliedEndTagsWithExclusion(tid);
		if (p.openElements.stackTop >= i) p.openElements.shortenToLength(i);
	}
}
function endTagInBody(p, token) {
	switch (token.tagID) {
		case TAG_ID.A:
		case TAG_ID.B:
		case TAG_ID.I:
		case TAG_ID.S:
		case TAG_ID.U:
		case TAG_ID.EM:
		case TAG_ID.TT:
		case TAG_ID.BIG:
		case TAG_ID.CODE:
		case TAG_ID.FONT:
		case TAG_ID.NOBR:
		case TAG_ID.SMALL:
		case TAG_ID.STRIKE:
		case TAG_ID.STRONG:
			callAdoptionAgency(p, token);
			break;
		case TAG_ID.P:
			pEndTagInBody(p);
			break;
		case TAG_ID.DL:
		case TAG_ID.UL:
		case TAG_ID.OL:
		case TAG_ID.DIR:
		case TAG_ID.DIV:
		case TAG_ID.NAV:
		case TAG_ID.PRE:
		case TAG_ID.MAIN:
		case TAG_ID.MENU:
		case TAG_ID.ASIDE:
		case TAG_ID.BUTTON:
		case TAG_ID.CENTER:
		case TAG_ID.FIGURE:
		case TAG_ID.FOOTER:
		case TAG_ID.HEADER:
		case TAG_ID.HGROUP:
		case TAG_ID.DIALOG:
		case TAG_ID.ADDRESS:
		case TAG_ID.ARTICLE:
		case TAG_ID.DETAILS:
		case TAG_ID.SEARCH:
		case TAG_ID.SECTION:
		case TAG_ID.SUMMARY:
		case TAG_ID.LISTING:
		case TAG_ID.FIELDSET:
		case TAG_ID.BLOCKQUOTE:
		case TAG_ID.FIGCAPTION:
			addressEndTagInBody(p, token);
			break;
		case TAG_ID.LI:
			liEndTagInBody(p);
			break;
		case TAG_ID.DD:
		case TAG_ID.DT:
			ddEndTagInBody(p, token);
			break;
		case TAG_ID.H1:
		case TAG_ID.H2:
		case TAG_ID.H3:
		case TAG_ID.H4:
		case TAG_ID.H5:
		case TAG_ID.H6:
			numberedHeaderEndTagInBody(p);
			break;
		case TAG_ID.BR:
			brEndTagInBody(p);
			break;
		case TAG_ID.BODY:
			bodyEndTagInBody(p, token);
			break;
		case TAG_ID.HTML:
			htmlEndTagInBody(p, token);
			break;
		case TAG_ID.FORM:
			formEndTagInBody(p);
			break;
		case TAG_ID.APPLET:
		case TAG_ID.OBJECT:
		case TAG_ID.MARQUEE:
			appletEndTagInBody(p, token);
			break;
		case TAG_ID.TEMPLATE:
			templateEndTagInHead(p, token);
			break;
		default: genericEndTagInBody(p, token);
	}
}
function eofInBody(p, token) {
	if (p.tmplInsertionModeStack.length > 0) eofInTemplate(p, token);
	else stopParsing(p, token);
}
function endTagInText(p, token) {
	var _a;
	if (token.tagID === TAG_ID.SCRIPT) (_a = p.scriptHandler) === null || _a === void 0 || _a.call(p, p.openElements.current);
	p.openElements.pop();
	p.insertionMode = p.originalInsertionMode;
}
function eofInText(p, token) {
	p._err(token, ERR.eofInElementThatCanContainOnlyText);
	p.openElements.pop();
	p.insertionMode = p.originalInsertionMode;
	p.onEof(token);
}
function characterInTable(p, token) {
	if (p.openElements.currentTagId !== void 0 && TABLE_STRUCTURE_TAGS.has(p.openElements.currentTagId)) {
		p.pendingCharacterTokens.length = 0;
		p.hasNonWhitespacePendingCharacterToken = false;
		p.originalInsertionMode = p.insertionMode;
		p.insertionMode = InsertionMode.IN_TABLE_TEXT;
		switch (token.type) {
			case TokenType.CHARACTER:
				characterInTableText(p, token);
				break;
			case TokenType.WHITESPACE_CHARACTER: whitespaceCharacterInTableText(p, token);
		}
	} else tokenInTable(p, token);
}
function captionStartTagInTable(p, token) {
	p.openElements.clearBackToTableContext();
	p.activeFormattingElements.insertMarker();
	p._insertElement(token, NS.HTML);
	p.insertionMode = InsertionMode.IN_CAPTION;
}
function colgroupStartTagInTable(p, token) {
	p.openElements.clearBackToTableContext();
	p._insertElement(token, NS.HTML);
	p.insertionMode = InsertionMode.IN_COLUMN_GROUP;
}
function colStartTagInTable(p, token) {
	p.openElements.clearBackToTableContext();
	p._insertFakeElement(TAG_NAMES.COLGROUP, TAG_ID.COLGROUP);
	p.insertionMode = InsertionMode.IN_COLUMN_GROUP;
	startTagInColumnGroup(p, token);
}
function tbodyStartTagInTable(p, token) {
	p.openElements.clearBackToTableContext();
	p._insertElement(token, NS.HTML);
	p.insertionMode = InsertionMode.IN_TABLE_BODY;
}
function tdStartTagInTable(p, token) {
	p.openElements.clearBackToTableContext();
	p._insertFakeElement(TAG_NAMES.TBODY, TAG_ID.TBODY);
	p.insertionMode = InsertionMode.IN_TABLE_BODY;
	startTagInTableBody(p, token);
}
function tableStartTagInTable(p, token) {
	if (p.openElements.hasInTableScope(TAG_ID.TABLE)) {
		p.openElements.popUntilTagNamePopped(TAG_ID.TABLE);
		p._resetInsertionMode();
		p._processStartTag(token);
	}
}
function inputStartTagInTable(p, token) {
	if (isHiddenInput(token)) p._appendElement(token, NS.HTML);
	else tokenInTable(p, token);
	token.ackSelfClosing = true;
}
function formStartTagInTable(p, token) {
	if (!p.formElement && p.openElements.tmplCount === 0) {
		p._insertElement(token, NS.HTML);
		p.formElement = p.openElements.current;
		p.openElements.pop();
	}
}
function startTagInTable(p, token) {
	switch (token.tagID) {
		case TAG_ID.TD:
		case TAG_ID.TH:
		case TAG_ID.TR:
			tdStartTagInTable(p, token);
			break;
		case TAG_ID.STYLE:
		case TAG_ID.SCRIPT:
		case TAG_ID.TEMPLATE:
			startTagInHead(p, token);
			break;
		case TAG_ID.COL:
			colStartTagInTable(p, token);
			break;
		case TAG_ID.FORM:
			formStartTagInTable(p, token);
			break;
		case TAG_ID.TABLE:
			tableStartTagInTable(p, token);
			break;
		case TAG_ID.TBODY:
		case TAG_ID.TFOOT:
		case TAG_ID.THEAD:
			tbodyStartTagInTable(p, token);
			break;
		case TAG_ID.INPUT:
			inputStartTagInTable(p, token);
			break;
		case TAG_ID.CAPTION:
			captionStartTagInTable(p, token);
			break;
		case TAG_ID.COLGROUP:
			colgroupStartTagInTable(p, token);
			break;
		default: tokenInTable(p, token);
	}
}
function endTagInTable(p, token) {
	switch (token.tagID) {
		case TAG_ID.TABLE:
			if (p.openElements.hasInTableScope(TAG_ID.TABLE)) {
				p.openElements.popUntilTagNamePopped(TAG_ID.TABLE);
				p._resetInsertionMode();
			}
			break;
		case TAG_ID.TEMPLATE:
			templateEndTagInHead(p, token);
			break;
		case TAG_ID.BODY:
		case TAG_ID.CAPTION:
		case TAG_ID.COL:
		case TAG_ID.COLGROUP:
		case TAG_ID.HTML:
		case TAG_ID.TBODY:
		case TAG_ID.TD:
		case TAG_ID.TFOOT:
		case TAG_ID.TH:
		case TAG_ID.THEAD:
		case TAG_ID.TR: break;
		default: tokenInTable(p, token);
	}
}
function tokenInTable(p, token) {
	const savedFosterParentingState = p.fosterParentingEnabled;
	p.fosterParentingEnabled = true;
	modeInBody(p, token);
	p.fosterParentingEnabled = savedFosterParentingState;
}
function whitespaceCharacterInTableText(p, token) {
	p.pendingCharacterTokens.push(token);
}
function characterInTableText(p, token) {
	p.pendingCharacterTokens.push(token);
	p.hasNonWhitespacePendingCharacterToken = true;
}
function tokenInTableText(p, token) {
	let i = 0;
	if (p.hasNonWhitespacePendingCharacterToken) for (; i < p.pendingCharacterTokens.length; i++) tokenInTable(p, p.pendingCharacterTokens[i]);
	else for (; i < p.pendingCharacterTokens.length; i++) p._insertCharacters(p.pendingCharacterTokens[i]);
	p.insertionMode = p.originalInsertionMode;
	p._processToken(token);
}
const TABLE_VOID_ELEMENTS = new Set([
	TAG_ID.CAPTION,
	TAG_ID.COL,
	TAG_ID.COLGROUP,
	TAG_ID.TBODY,
	TAG_ID.TD,
	TAG_ID.TFOOT,
	TAG_ID.TH,
	TAG_ID.THEAD,
	TAG_ID.TR
]);
function startTagInCaption(p, token) {
	const tn = token.tagID;
	if (TABLE_VOID_ELEMENTS.has(tn)) {
		if (p.openElements.hasInTableScope(TAG_ID.CAPTION)) {
			p.openElements.generateImpliedEndTags();
			p.openElements.popUntilTagNamePopped(TAG_ID.CAPTION);
			p.activeFormattingElements.clearToLastMarker();
			p.insertionMode = InsertionMode.IN_TABLE;
			startTagInTable(p, token);
		}
	} else startTagInBody(p, token);
}
function endTagInCaption(p, token) {
	const tn = token.tagID;
	switch (tn) {
		case TAG_ID.CAPTION:
		case TAG_ID.TABLE:
			if (p.openElements.hasInTableScope(TAG_ID.CAPTION)) {
				p.openElements.generateImpliedEndTags();
				p.openElements.popUntilTagNamePopped(TAG_ID.CAPTION);
				p.activeFormattingElements.clearToLastMarker();
				p.insertionMode = InsertionMode.IN_TABLE;
				if (tn === TAG_ID.TABLE) endTagInTable(p, token);
			}
			break;
		case TAG_ID.BODY:
		case TAG_ID.COL:
		case TAG_ID.COLGROUP:
		case TAG_ID.HTML:
		case TAG_ID.TBODY:
		case TAG_ID.TD:
		case TAG_ID.TFOOT:
		case TAG_ID.TH:
		case TAG_ID.THEAD:
		case TAG_ID.TR: break;
		default: endTagInBody(p, token);
	}
}
function startTagInColumnGroup(p, token) {
	switch (token.tagID) {
		case TAG_ID.HTML:
			startTagInBody(p, token);
			break;
		case TAG_ID.COL:
			p._appendElement(token, NS.HTML);
			token.ackSelfClosing = true;
			break;
		case TAG_ID.TEMPLATE:
			startTagInHead(p, token);
			break;
		default: tokenInColumnGroup(p, token);
	}
}
function endTagInColumnGroup(p, token) {
	switch (token.tagID) {
		case TAG_ID.COLGROUP:
			if (p.openElements.currentTagId === TAG_ID.COLGROUP) {
				p.openElements.pop();
				p.insertionMode = InsertionMode.IN_TABLE;
			}
			break;
		case TAG_ID.TEMPLATE:
			templateEndTagInHead(p, token);
			break;
		case TAG_ID.COL: break;
		default: tokenInColumnGroup(p, token);
	}
}
function tokenInColumnGroup(p, token) {
	if (p.openElements.currentTagId === TAG_ID.COLGROUP) {
		p.openElements.pop();
		p.insertionMode = InsertionMode.IN_TABLE;
		p._processToken(token);
	}
}
function startTagInTableBody(p, token) {
	switch (token.tagID) {
		case TAG_ID.TR:
			p.openElements.clearBackToTableBodyContext();
			p._insertElement(token, NS.HTML);
			p.insertionMode = InsertionMode.IN_ROW;
			break;
		case TAG_ID.TH:
		case TAG_ID.TD:
			p.openElements.clearBackToTableBodyContext();
			p._insertFakeElement(TAG_NAMES.TR, TAG_ID.TR);
			p.insertionMode = InsertionMode.IN_ROW;
			startTagInRow(p, token);
			break;
		case TAG_ID.CAPTION:
		case TAG_ID.COL:
		case TAG_ID.COLGROUP:
		case TAG_ID.TBODY:
		case TAG_ID.TFOOT:
		case TAG_ID.THEAD:
			if (p.openElements.hasTableBodyContextInTableScope()) {
				p.openElements.clearBackToTableBodyContext();
				p.openElements.pop();
				p.insertionMode = InsertionMode.IN_TABLE;
				startTagInTable(p, token);
			}
			break;
		default: startTagInTable(p, token);
	}
}
function endTagInTableBody(p, token) {
	const tn = token.tagID;
	switch (token.tagID) {
		case TAG_ID.TBODY:
		case TAG_ID.TFOOT:
		case TAG_ID.THEAD:
			if (p.openElements.hasInTableScope(tn)) {
				p.openElements.clearBackToTableBodyContext();
				p.openElements.pop();
				p.insertionMode = InsertionMode.IN_TABLE;
			}
			break;
		case TAG_ID.TABLE:
			if (p.openElements.hasTableBodyContextInTableScope()) {
				p.openElements.clearBackToTableBodyContext();
				p.openElements.pop();
				p.insertionMode = InsertionMode.IN_TABLE;
				endTagInTable(p, token);
			}
			break;
		case TAG_ID.BODY:
		case TAG_ID.CAPTION:
		case TAG_ID.COL:
		case TAG_ID.COLGROUP:
		case TAG_ID.HTML:
		case TAG_ID.TD:
		case TAG_ID.TH:
		case TAG_ID.TR: break;
		default: endTagInTable(p, token);
	}
}
function startTagInRow(p, token) {
	switch (token.tagID) {
		case TAG_ID.TH:
		case TAG_ID.TD:
			p.openElements.clearBackToTableRowContext();
			p._insertElement(token, NS.HTML);
			p.insertionMode = InsertionMode.IN_CELL;
			p.activeFormattingElements.insertMarker();
			break;
		case TAG_ID.CAPTION:
		case TAG_ID.COL:
		case TAG_ID.COLGROUP:
		case TAG_ID.TBODY:
		case TAG_ID.TFOOT:
		case TAG_ID.THEAD:
		case TAG_ID.TR:
			if (p.openElements.hasInTableScope(TAG_ID.TR)) {
				p.openElements.clearBackToTableRowContext();
				p.openElements.pop();
				p.insertionMode = InsertionMode.IN_TABLE_BODY;
				startTagInTableBody(p, token);
			}
			break;
		default: startTagInTable(p, token);
	}
}
function endTagInRow(p, token) {
	switch (token.tagID) {
		case TAG_ID.TR:
			if (p.openElements.hasInTableScope(TAG_ID.TR)) {
				p.openElements.clearBackToTableRowContext();
				p.openElements.pop();
				p.insertionMode = InsertionMode.IN_TABLE_BODY;
			}
			break;
		case TAG_ID.TABLE:
			if (p.openElements.hasInTableScope(TAG_ID.TR)) {
				p.openElements.clearBackToTableRowContext();
				p.openElements.pop();
				p.insertionMode = InsertionMode.IN_TABLE_BODY;
				endTagInTableBody(p, token);
			}
			break;
		case TAG_ID.TBODY:
		case TAG_ID.TFOOT:
		case TAG_ID.THEAD:
			if (p.openElements.hasInTableScope(token.tagID) || p.openElements.hasInTableScope(TAG_ID.TR)) {
				p.openElements.clearBackToTableRowContext();
				p.openElements.pop();
				p.insertionMode = InsertionMode.IN_TABLE_BODY;
				endTagInTableBody(p, token);
			}
			break;
		case TAG_ID.BODY:
		case TAG_ID.CAPTION:
		case TAG_ID.COL:
		case TAG_ID.COLGROUP:
		case TAG_ID.HTML:
		case TAG_ID.TD:
		case TAG_ID.TH: break;
		default: endTagInTable(p, token);
	}
}
function startTagInCell(p, token) {
	const tn = token.tagID;
	if (TABLE_VOID_ELEMENTS.has(tn)) {
		if (p.openElements.hasInTableScope(TAG_ID.TD) || p.openElements.hasInTableScope(TAG_ID.TH)) {
			p._closeTableCell();
			startTagInRow(p, token);
		}
	} else startTagInBody(p, token);
}
function endTagInCell(p, token) {
	const tn = token.tagID;
	switch (tn) {
		case TAG_ID.TD:
		case TAG_ID.TH:
			if (p.openElements.hasInTableScope(tn)) {
				p.openElements.generateImpliedEndTags();
				p.openElements.popUntilTagNamePopped(tn);
				p.activeFormattingElements.clearToLastMarker();
				p.insertionMode = InsertionMode.IN_ROW;
			}
			break;
		case TAG_ID.TABLE:
		case TAG_ID.TBODY:
		case TAG_ID.TFOOT:
		case TAG_ID.THEAD:
		case TAG_ID.TR:
			if (p.openElements.hasInTableScope(tn)) {
				p._closeTableCell();
				endTagInRow(p, token);
			}
			break;
		case TAG_ID.BODY:
		case TAG_ID.CAPTION:
		case TAG_ID.COL:
		case TAG_ID.COLGROUP:
		case TAG_ID.HTML: break;
		default: endTagInBody(p, token);
	}
}
function startTagInSelect(p, token) {
	switch (token.tagID) {
		case TAG_ID.HTML:
			startTagInBody(p, token);
			break;
		case TAG_ID.OPTION:
			if (p.openElements.currentTagId === TAG_ID.OPTION) p.openElements.pop();
			p._insertElement(token, NS.HTML);
			break;
		case TAG_ID.OPTGROUP:
			if (p.openElements.currentTagId === TAG_ID.OPTION) p.openElements.pop();
			if (p.openElements.currentTagId === TAG_ID.OPTGROUP) p.openElements.pop();
			p._insertElement(token, NS.HTML);
			break;
		case TAG_ID.HR:
			if (p.openElements.currentTagId === TAG_ID.OPTION) p.openElements.pop();
			if (p.openElements.currentTagId === TAG_ID.OPTGROUP) p.openElements.pop();
			p._appendElement(token, NS.HTML);
			token.ackSelfClosing = true;
			break;
		case TAG_ID.INPUT:
		case TAG_ID.KEYGEN:
		case TAG_ID.TEXTAREA:
		case TAG_ID.SELECT:
			if (p.openElements.hasInSelectScope(TAG_ID.SELECT)) {
				p.openElements.popUntilTagNamePopped(TAG_ID.SELECT);
				p._resetInsertionMode();
				if (token.tagID !== TAG_ID.SELECT) p._processStartTag(token);
			}
			break;
		case TAG_ID.SCRIPT:
		case TAG_ID.TEMPLATE: startTagInHead(p, token);
	}
}
function endTagInSelect(p, token) {
	switch (token.tagID) {
		case TAG_ID.OPTGROUP:
			if (p.openElements.stackTop > 0 && p.openElements.currentTagId === TAG_ID.OPTION && p.openElements.tagIDs[p.openElements.slotBelow(p.openElements.stackTop)] === TAG_ID.OPTGROUP) p.openElements.pop();
			if (p.openElements.currentTagId === TAG_ID.OPTGROUP) p.openElements.pop();
			break;
		case TAG_ID.OPTION:
			if (p.openElements.currentTagId === TAG_ID.OPTION) p.openElements.pop();
			break;
		case TAG_ID.SELECT:
			if (p.openElements.hasInSelectScope(TAG_ID.SELECT)) {
				p.openElements.popUntilTagNamePopped(TAG_ID.SELECT);
				p._resetInsertionMode();
			}
			break;
		case TAG_ID.TEMPLATE: templateEndTagInHead(p, token);
	}
}
function startTagInSelectInTable(p, token) {
	const tn = token.tagID;
	if (tn === TAG_ID.CAPTION || tn === TAG_ID.TABLE || tn === TAG_ID.TBODY || tn === TAG_ID.TFOOT || tn === TAG_ID.THEAD || tn === TAG_ID.TR || tn === TAG_ID.TD || tn === TAG_ID.TH) {
		p.openElements.popUntilTagNamePopped(TAG_ID.SELECT);
		p._resetInsertionMode();
		p._processStartTag(token);
	} else startTagInSelect(p, token);
}
function endTagInSelectInTable(p, token) {
	const tn = token.tagID;
	if (tn === TAG_ID.CAPTION || tn === TAG_ID.TABLE || tn === TAG_ID.TBODY || tn === TAG_ID.TFOOT || tn === TAG_ID.THEAD || tn === TAG_ID.TR || tn === TAG_ID.TD || tn === TAG_ID.TH) {
		if (p.openElements.hasInTableScope(tn)) {
			p.openElements.popUntilTagNamePopped(TAG_ID.SELECT);
			p._resetInsertionMode();
			p.onEndTag(token);
		}
	} else endTagInSelect(p, token);
}
function startTagInTemplate(p, token) {
	switch (token.tagID) {
		case TAG_ID.BASE:
		case TAG_ID.BASEFONT:
		case TAG_ID.BGSOUND:
		case TAG_ID.LINK:
		case TAG_ID.META:
		case TAG_ID.NOFRAMES:
		case TAG_ID.SCRIPT:
		case TAG_ID.STYLE:
		case TAG_ID.TEMPLATE:
		case TAG_ID.TITLE:
			startTagInHead(p, token);
			break;
		case TAG_ID.CAPTION:
		case TAG_ID.COLGROUP:
		case TAG_ID.TBODY:
		case TAG_ID.TFOOT:
		case TAG_ID.THEAD:
			p.tmplInsertionModeStack[p.tmplInsertionModeStack.length - 1] = InsertionMode.IN_TABLE;
			p.insertionMode = InsertionMode.IN_TABLE;
			startTagInTable(p, token);
			break;
		case TAG_ID.COL:
			p.tmplInsertionModeStack[p.tmplInsertionModeStack.length - 1] = InsertionMode.IN_COLUMN_GROUP;
			p.insertionMode = InsertionMode.IN_COLUMN_GROUP;
			startTagInColumnGroup(p, token);
			break;
		case TAG_ID.TR:
			p.tmplInsertionModeStack[p.tmplInsertionModeStack.length - 1] = InsertionMode.IN_TABLE_BODY;
			p.insertionMode = InsertionMode.IN_TABLE_BODY;
			startTagInTableBody(p, token);
			break;
		case TAG_ID.TD:
		case TAG_ID.TH:
			p.tmplInsertionModeStack[p.tmplInsertionModeStack.length - 1] = InsertionMode.IN_ROW;
			p.insertionMode = InsertionMode.IN_ROW;
			startTagInRow(p, token);
			break;
		default:
			p.tmplInsertionModeStack[p.tmplInsertionModeStack.length - 1] = InsertionMode.IN_BODY;
			p.insertionMode = InsertionMode.IN_BODY;
			startTagInBody(p, token);
	}
}
function endTagInTemplate(p, token) {
	if (token.tagID === TAG_ID.TEMPLATE) templateEndTagInHead(p, token);
}
function eofInTemplate(p, token) {
	if (p.openElements.tmplCount > 0) {
		do {
			p.openElements.popUntilTagNamePopped(TAG_ID.TEMPLATE);
			p.activeFormattingElements.clearToLastMarker();
			p.tmplInsertionModeStack.pop();
		} while (p.openElements.tmplCount > 0);
		p._resetInsertionMode();
		p.onEof(token);
	} else stopParsing(p, token);
}
function startTagAfterBody(p, token) {
	if (token.tagID === TAG_ID.HTML) startTagInBody(p, token);
	else tokenAfterBody(p, token);
}
function endTagAfterBody(p, token) {
	var _a;
	if (token.tagID === TAG_ID.HTML) {
		if (!p.fragmentContext) p.insertionMode = InsertionMode.AFTER_AFTER_BODY;
		if (p.options.sourceCodeLocationInfo && p.openElements.tagIDs[0] === TAG_ID.HTML) {
			p._setEndLocation(p.openElements.items[0], token);
			const bodyElement = p.openElements.items[1];
			if (bodyElement && !((_a = p.treeAdapter.getNodeSourceCodeLocation(bodyElement)) === null || _a === void 0 ? void 0 : _a.endTag)) p._setEndLocation(bodyElement, token);
		}
	} else tokenAfterBody(p, token);
}
function tokenAfterBody(p, token) {
	p.insertionMode = InsertionMode.IN_BODY;
	modeInBody(p, token);
}
function startTagInFrameset(p, token) {
	switch (token.tagID) {
		case TAG_ID.HTML:
			startTagInBody(p, token);
			break;
		case TAG_ID.FRAMESET:
			p._insertElement(token, NS.HTML);
			break;
		case TAG_ID.FRAME:
			p._appendElement(token, NS.HTML);
			token.ackSelfClosing = true;
			break;
		case TAG_ID.NOFRAMES: startTagInHead(p, token);
	}
}
function endTagInFrameset(p, token) {
	if (token.tagID === TAG_ID.FRAMESET && !p.openElements.isRootHtmlElementCurrent()) {
		p.openElements.pop();
		if (!p.fragmentContext && p.openElements.currentTagId !== TAG_ID.FRAMESET) p.insertionMode = InsertionMode.AFTER_FRAMESET;
	}
}
function startTagAfterFrameset(p, token) {
	switch (token.tagID) {
		case TAG_ID.HTML:
			startTagInBody(p, token);
			break;
		case TAG_ID.NOFRAMES: startTagInHead(p, token);
	}
}
function endTagAfterFrameset(p, token) {
	if (token.tagID === TAG_ID.HTML) p.insertionMode = InsertionMode.AFTER_AFTER_FRAMESET;
}
function startTagAfterAfterBody(p, token) {
	if (token.tagID === TAG_ID.HTML) startTagInBody(p, token);
	else tokenAfterAfterBody(p, token);
}
function tokenAfterAfterBody(p, token) {
	p.insertionMode = InsertionMode.IN_BODY;
	modeInBody(p, token);
}
function startTagAfterAfterFrameset(p, token) {
	switch (token.tagID) {
		case TAG_ID.HTML:
			startTagInBody(p, token);
			break;
		case TAG_ID.NOFRAMES: startTagInHead(p, token);
	}
}
function nullCharacterInForeignContent(p, token) {
	token.chars = "\uFFFD";
	p._insertCharacters(token);
}
function characterInForeignContent(p, token) {
	p._insertCharacters(token);
	p.framesetOk = false;
}
function popUntilHtmlOrIntegrationPoint(p) {
	while (p.treeAdapter.getNamespaceURI(p.openElements.current) !== NS.HTML && p.openElements.currentTagId !== void 0 && !p._isIntegrationPoint(p.openElements.currentTagId, p.openElements.current)) p.openElements.pop();
}
function startTagInForeignContent(p, token) {
	if (causesExit(token)) {
		popUntilHtmlOrIntegrationPoint(p);
		p._startTagOutsideForeignContent(token);
	} else {
		const current = p._getAdjustedCurrentElement();
		const currentNs = p.treeAdapter.getNamespaceURI(current);
		if (currentNs === NS.MATHML) adjustTokenMathMLAttrs(token);
		else if (currentNs === NS.SVG) {
			adjustTokenSVGTagName(token);
			adjustTokenSVGAttrs(token);
		}
		adjustTokenXMLAttrs(token);
		if (token.selfClosing) p._appendElement(token, currentNs);
		else p._insertElement(token, currentNs);
		token.ackSelfClosing = true;
	}
}
function endTagInForeignContent(p, token) {
	if (token.tagID === TAG_ID.P || token.tagID === TAG_ID.BR) {
		popUntilHtmlOrIntegrationPoint(p);
		p._endTagOutsideForeignContent(token);
		return;
	}
	if (p.openElements.stackTop === 0) return;
	const { tagName } = token;
	const adjustedTagName = SVG_TAG_NAMES_ADJUSTMENT_MAP.get(tagName);
	const contextNs = p.fragmentContext ? p.treeAdapter.getNamespaceURI(p.fragmentContext) : NS.HTML;
	const i = Math.max(p.openElements.indexOfTopmostByName(NS.SVG, tagName), p.openElements.indexOfTopmostByName(NS.MATHML, tagName), adjustedTagName === void 0 ? -1 : p.openElements.indexOfTopmostByName(NS.SVG, adjustedTagName), contextNs === NS.HTML || contextNs === NS.SVG || contextNs === NS.MATHML ? -1 : p.openElements.indexOfTopmostByName(contextNs, tagName));
	if (i > p.openElements.indexOfTopmostHtmlElement()) {
		token.tagName = p.treeAdapter.getTagName(p.openElements.items[i]);
		p.openElements.shortenToLength(i);
	} else p._endTagOutsideForeignContent(token);
}
TAG_NAMES.AREA, TAG_NAMES.BASE, TAG_NAMES.BASEFONT, TAG_NAMES.BGSOUND, TAG_NAMES.BR, TAG_NAMES.COL, TAG_NAMES.EMBED, TAG_NAMES.FRAME, TAG_NAMES.HR, TAG_NAMES.IMG, TAG_NAMES.INPUT, TAG_NAMES.KEYGEN, TAG_NAMES.LINK, TAG_NAMES.META, TAG_NAMES.PARAM, TAG_NAMES.SOURCE, TAG_NAMES.TRACK, TAG_NAMES.WBR;
function parseFragment(fragmentContext, html, options) {
	if (typeof fragmentContext === "string") {
		options = html;
		html = fragmentContext;
		fragmentContext = null;
	}
	const parser = Parser.getFragmentParser(fragmentContext, options);
	parser.tokenizer.write(html, true);
	return parser.getFragment();
}
const CHAT = "chat";
const REMINDER = "system-reminder";
const WAKE = "wake";
const RELAY = "coordinator-relay";
const TASK = "task-notification";
const HUMAN = "human";
const OWNER = "\u672C\u4EBA";
const CLAUDE = "Claude";
const childrenOf = (parent) => pipe(parent.childNodes, filter$1((node) => isElement(node)));
const isTagged = (...tags) => ({ tagName }) => contains(tags, tagName);
const childOf = (tag) => (parent) => pipe(childrenOf(parent), findFirst(isTagged(tag)));
const reminded = (element) => pipe(liftPredicate(element, isTagged(REMINDER)), map(childrenOf), getOrElse(() => []));
const topLevel = (prompt) => pipe(childrenOf(parseFragment(prompt)), flatMap((element) => [element, ...reminded(element)]));
const projectIn = (element) => pipe(liftPredicate(element, isTagged(WAKE)), flatMap$2(childOf("project")));
const messagesIn = (project) => pipe([project, ...childrenOf(project)], flatMap(childrenOf), filter$1(isTagged("message")));
const has = (name, value) => (element) => contains$1(attributeOf(name)(element), value);
const titleIn$1 = (project) => pipe(messagesIn(project), filter$1(has("role", "initiator")), findFirst(has("from", "agent")), map((message) => trim(textOf$1(message))));
const addressOf = (prompt) => pipe(liftPredicate(prompt, includes(`<${WAKE}`)), map(topLevel), flatMap$2(findFirst(projectIn)), flatMap$2((project) => map(attributeOf("id")(project), (id) => ({
	project: id,
	name: attributeOf("name")(project),
	thread: flatMap$2(childOf("thread")(project), attributeOf("ts")),
	title: titleIn$1(project)
}))));
const authorOf = (message) => pipe(attributeOf("author")(message), getOrElse(() => match(has("from", HUMAN)(message), {
	onTrue: () => OWNER,
	onFalse: () => CLAUDE
})));
const saidInWake = (wake) => pipe(toArray(childOf("project")(wake)), flatMap(messagesIn), filter$1(has("trigger", "true")), map$1((message) => ({
	who: authorOf(message),
	text: trim(textOf$1(message))
})));
const saidInRelay = (relay) => pipe(childrenOf(relay), flatMap(childrenOf), filter$1(isTagged("cited", "note")), map$1((element) => ({
	who: match(isTagged("note")(element), {
		onTrue: () => CLAUDE,
		onFalse: () => getOrElse(attributeOf("name")(element), () => OWNER)
	}),
	text: trim(textOf$1(element))
})));
const relayedIn = (text) => {
	const elements = topLevel(text);
	return [...pipe(elements, filter$1(isTagged(WAKE)), flatMap(saidInWake)), ...pipe(elements, filter$1(isTagged(RELAY)), flatMap(saidInRelay))];
};
const typedIn = (prompt) => {
	const machine = pipe(topLevel(prompt), some$1(isTagged(WAKE, RELAY, TASK)));
	const text = trim(prompt);
	return match(machine || isEmpty(text), {
		onTrue: () => [],
		onFalse: () => [{
			who: "\u5165\u529B",
			text
		}]
	});
};
const saidIn = (prompt) => pipe(relayedIn(prompt), liftPredicate(isReadonlyArrayNonEmpty), getOrElse(() => typedIn(prompt)));
const changedInstructions = (prompt) => pipe(topLevel(prompt), filter$1(isTagged(WAKE)), filter$1(has("reason", "settings-changed")), flatMap(childrenOf), some$1((element) => trim(textOf$1(element)) === "field=instructions"));
const byTime$1 = mapInput(String$2, ({ at }) => at);
const placeOf = ({ prompts }) => pipe(prompts, findFirst((prompt) => pipe(addressOf(prompt), flatMap$2(({ thread, project, name }) => pipe(thread, map((id) => ({
	thread: id,
	project,
	name
})))))));
const eventsOf = fn(function* eventsOf(input, { events }) {
	if (input.hook_event_name === "Stop") return events;
	const at = yield* nowIso;
	const { error, last_assistant_message: message = "" } = input;
	const stopped = {
		_tag: "Stopped",
		at,
		error,
		message
	};
	return [...events, stopped];
});
const heardSince = fn(function* heardSince(file, before) {
	const after = match$1(before, {
		onNone: () => "",
		onSome: ({ until }) => until
	});
	const transcript = yield* readText(file);
	const heard = heardIn(getOrElse(transcript, () => ""), after);
	const through = pipe(last(heard.events), match$1({
		onNone: () => after,
		onSome: ({ at }) => at
	}));
	const called = yield* agentEvents(file, {
		after,
		through
	});
	const all = sortBy(byTime$1)([...heard.events, ...called]);
	const events = yield* forEach(all, (event) => withWholeResult(event), { concurrency: 4 });
	return {
		...heard,
		events,
		through
	};
});
fn(function* recorded(input) {
	const before = yield* readSession(input.session_id);
	const heard = yield* heardSince(input.transcript_path, before);
	const place = placeOf(heard);
	if (isNone(place)) return none();
	const { project: self, thread, name } = place.value;
	const events = yield* eventsOf(input, heard);
	yield* putTurn(thread, events);
	yield* writeSession(input.session_id, {
		self,
		thread,
		told: exists(before, ({ told }) => told),
		until: heard.through
	});
	return some({
		thread,
		name,
		events,
		directories: heard.directories
	});
});
const ASKS_FOR_LOGIN = "could not read Username";
const lacksAccess = (reason) => includes(ASKS_FOR_LOGIN)(reason);
const taggedError$3 = (() => TaggedError)();
var CommandFailed = class extends (() => taggedError$3()("CommandFailed", {
	command: String$3,
	code: Int,
	output: String$3,
	message: String$3
}))() {};
const SUCCESS = 0;
const NOT_EXECUTABLE = 126;
const NOT_FOUND = 127;
const SIGNAL_BASE = 128;
const NO_SIGNAL = 0;
const FORCE_KILL_AFTER = (() => fromInputUnsafe("10 seconds"))();
const TRAILING_NEWLINES = /[\r\n]+$/u;
const signalNumbers = (() => constants.signals)();
const codeOf = (() => type().pipe(tagsExhaustive({
	Exited: ({ code }) => Number(code),
	Signaled: ({ signal }) => SIGNAL_BASE + (signalNumbers[signal] ?? NO_SIGNAL)
})))();
const shownTo = (terminal) => (chunk) => sync(() => {
	terminal.write(chunk);
});
const textOf = (bytes, terminal) => pipe(terminal, match$1({
	onNone: () => bytes,
	onSome: (shown) => bytes.pipe(tap(shownTo(shown)))
}), decodeText$1, mkString, map$2(stripVTControlCharacters), map$2(replace(TRAILING_NEWLINES, "")));
const failureMessage = (command, code, printed) => pipe([`${command} failed with exit code ${String(code)}`, printed], filter$1(isNonEmpty), join("\n"));
const unstartedCode = ({ reason }) => value(reason).pipe(tag("NotFound", () => NOT_FOUND), orElse(() => NOT_EXECUTABLE));
const unstarted = (command) => (error) => {
	const code = unstartedCode(error);
	return CommandFailed.make({
		command,
		code,
		output: "",
		message: failureMessage(command, code, error.message)
	});
};
const unlessShown = (printed, show) => {
	if (show) return "";
	return printed;
};
const run = (program, args = [], { show = false, cwd, env } = {}) => {
	const command = join([program, ...args], " ");
	const shown = liftPredicate(process, () => show);
	const toStdout = pipe(shown, map(get$1("stdout")));
	const toStderr = pipe(shown, map(get$1("stderr")));
	return gen(function* running() {
		const handle = yield* make$2(program, args, {
			cwd,
			env,
			extendEnv: true,
			stdin: "ignore",
			detached: false,
			forceKillAfter: FORCE_KILL_AFTER
		});
		const [stdout, stderr, status] = yield* all$1([
			textOf(handle.stdout, toStdout),
			textOf(handle.stderr, toStderr),
			handle.exitStatus
		], { concurrency: "unbounded" });
		const code = codeOf(status);
		if (code === SUCCESS) return stdout;
		const printed = pipe([stdout, stderr], filter$1(isNonEmpty), join("\n"));
		return yield* CommandFailed.make({
			command,
			code,
			output: stdout,
			message: failureMessage(command, code, unlessShown(printed, show))
		});
	}).pipe(scoped, catchTag("PlatformError", unstarted(command)));
};
const NAME = "cpe-claude-project-expander";
const EMAIL = "noreply@anthropic.com";
const REJECTED = [
	"[rejected]",
	"[remote rejected]",
	"fetch first",
	"non-fast-forward"
];
const PREPARATIONS = [
	[
		"init",
		"--quiet",
		"--bare"
	],
	[
		"config",
		"remote.origin.promisor",
		"true"
	],
	[
		"config",
		"remote.origin.partialclonefilter",
		"blob:none"
	]
];
const IDENTITY = {
	GIT_TERMINAL_PROMPT: "0",
	GIT_AUTHOR_NAME: NAME,
	GIT_AUTHOR_EMAIL: EMAIL,
	GIT_COMMITTER_NAME: NAME,
	GIT_COMMITTER_EMAIL: EMAIL
};
const taggedError$2 = TaggedError;
var PushRejected = class extends taggedError$2()("PushRejected", { branch: String$3 }) {};
const git = fn(function* git(directory, args, env = {}) {
	const output = yield* run("git", [
		"-C",
		directory,
		...args
	], { env: {
		...IDENTITY,
		...env
	} });
	return trim(output);
});
const isRejected = ({ message }) => pipe(REJECTED, some$1((word) => includes(word)(message)));
const retryRejected = {
	while: isTagged$1("PushRejected"),
	times: 5,
	schedule: jittered(exponential("200 millis"))
};
const push = fn(function* push(directory, sha, branch) {
	yield* git(directory, [
		"push",
		"--quiet",
		"origin",
		`${sha}:refs/heads/${branch}`
	]).pipe(catchIf(isRejected, () => fail$2(PushRejected.make({ branch }))));
});
const placesOf = fn(function* placesOf(repository) {
	const path = yield* Path;
	const home = yield* String$4("HOME").pipe(withDefault("/tmp"));
	const base = yield* String$4("CLAUDE_PROJECT_EXPANDER_GIT").pipe(withDefault("https://github.com"));
	const folder = `${replaceAll("/", "__")(repository)}.git`;
	return {
		url: `${base}/${repository}`,
		directory: path.join(home, ".cache", NAME, folder)
	};
});
const openRepository = fn(function* openRepository(repository) {
	const fs = yield* FileSystem;
	const path = yield* Path;
	const { url, directory } = yield* placesOf(repository);
	if (!(yield* fs.exists(path.join(directory, "config")))) {
		yield* fs.makeDirectory(directory, { recursive: true });
		yield* forEach(PREPARATIONS, (args) => git(directory, args), {
			concurrency: 1,
			discard: true
		});
	}
	yield* git(directory, [
		"config",
		"remote.origin.url",
		url
	]);
	return directory;
});
const FETCH_LISTED = "git -C \"$1\" -c fetch.negotiationAlgorithm=noop fetch --quiet --no-tags --no-write-fetch-head --filter=blob:none --stdin origin < \"$2\"";
const JOIN_BLOBS = "for sha; do git -C \"$DIRECTORY\" cat-file blob \"$sha\" || exit 1; done > \"$TARGET\"";
const AT_ONCE = 100;
const READABLE = 420;
const shasUnder = fn(function* shasUnder({ directory, commit }, folder) {
	if (isNone(commit)) return {};
	const listed = yield* git(directory, [
		"ls-tree",
		"-r",
		"-z",
		commit.value,
		"--",
		folder
	]);
	return pipe(split("\0")(listed), filter$1(isNonEmpty), map$1((line) => {
		const [about, name = ""] = split("	")(line);
		const sha = pipe(split(" ")(about), last);
		return [name, getOrElse(sha, () => "")];
	}), fromEntries);
});
const fetchBlobs = fn(function* fetchBlobs(directory, shas) {
	if (isReadonlyArrayEmpty(shas)) return;
	const fs = yield* FileSystem;
	const list = yield* fs.makeTempFileScoped({ prefix: "cpe-claude-project-expander-" });
	yield* fs.writeFileString(list, `${join(dedupe(shas), "\n")}\n`);
	yield* run("sh", [
		"-c",
		FETCH_LISTED,
		"sh",
		directory,
		list
	]);
}, scoped);
const writeBlobs = fn(function* writeBlobs(directory, shas, file) {
	const fs = yield* FileSystem;
	const path = yield* Path;
	const work = yield* inHome("writing");
	yield* fs.makeDirectory(work, { recursive: true });
	yield* fs.makeDirectory(path.dirname(file), { recursive: true });
	const part = yield* fs.makeTempFile({ directory: work });
	const env = {
		DIRECTORY: directory,
		TARGET: part
	};
	yield* run("sh", [
		"-c",
		JOIN_BLOBS,
		"sh",
		...shas
	], { env });
	yield* fs.chmod(part, READABLE);
	yield* fs.rename(part, file);
});
const foundAt = fn(function* foundAt(root, name) {
	const fs = yield* FileSystem;
	const path = yield* Path;
	const info = yield* fs.stat(path.join(root, name)).pipe(tapError(logDebug), option);
	return pipe(info, filter(({ type }) => type === "File"), map(({ mtime }) => ({
		name,
		modified: match$1(mtime, {
			onNone: () => "",
			onSome: (time) => formatIso(makeUnsafe(time))
		})
	})));
});
const localFiles = fn(function* localFiles(names) {
	const path = yield* Path;
	const root = yield* projectFiles;
	const stats = yield* forEach(names, (name) => foundAt(root, name), { concurrency: 8 });
	const found = getSomes(stats);
	const hashes = yield* forEach(chunksOf(found, AT_ONCE), (chunk) => {
		const files = pipe(chunk, map$1(({ name }) => path.join(root, name)));
		return run("git", [
			"hash-object",
			"--no-filters",
			"--",
			...files
		]);
	}, { concurrency: 4 });
	const shas = pipe(hashes, flatMap(split("\n")), map$1(trim), filter$1(isNonEmpty));
	return pipe(zip(found, shas), map$1(([{ name, modified }, sha]) => [name, {
		sha,
		modified
	}]), fromEntries);
});
const MISSING_BRANCH = "couldn't find remote ref";
const REGULAR = "100644";
const REMOVED = `0 ${repeat(40)("0")}`;
const INDEX_FROM_FILE = "git -C \"$1\" update-index -z --index-info < \"$2\"";
const branchOf = (project) => `project/${project}`;
const fetchTree = fn(function* fetchTree(directory, branch) {
	const ref = `refs/heads/${branch}`;
	return {
		directory,
		commit: yield* git(directory, [
			...[
				"fetch",
				"--quiet",
				"--depth=1",
				"--filter=blob:none",
				"--no-tags"
			],
			"origin",
			`+${ref}:${ref}`
		]).pipe(andThen(git(directory, ["rev-parse", ref])), asSome, catchIf(({ message }) => includes(MISSING_BRANCH)(message), () => succeedNone))
	};
});
const namesUnder = fn(function* namesUnder(tree, folder) {
	if (isNone(tree.commit)) return [];
	const listed = yield* git(tree.directory, [
		"-c",
		"core.quotepath=off",
		"ls-tree",
		"-r",
		"--name-only",
		tree.commit.value,
		"--",
		folder
	]);
	return pipe(split("\n")(listed), filter$1(isNonEmpty));
});
const readFile = fn(function* readFile(tree, file) {
	const spawner = yield* ChildProcessSpawner;
	const names = yield* namesUnder(tree, file);
	if (isNone(tree.commit) || !contains(names, file)) return none();
	const blob = `${tree.commit.value}:${file}`;
	yield* git(tree.directory, [
		"cat-file",
		"-e",
		blob
	]);
	const args = [
		"-C",
		tree.directory,
		"cat-file",
		"blob",
		blob
	];
	const text = yield* spawner.string(make$2("git", args, {
		extendEnv: true,
		stdin: "ignore",
		stderr: "ignore"
	}));
	return some(text);
});
const writeBytes = fn(function* writeBytes(file, bytes) {
	const fs = yield* FileSystem;
	if (isString(bytes)) return yield* fs.writeFileString(file, bytes);
	return yield* fs.writeFile(file, bytes);
});
const entryOf$1 = fn(function* entryOf(directory, file, [name, content]) {
	if (isNone(content)) return `${REMOVED}\t${name}`;
	yield* writeBytes(file, content.value);
	const hash = yield* git(directory, [
		"hash-object",
		"-w",
		"--no-filters",
		"--",
		file
	]);
	return `${REGULAR} ${hash}\t${name}`;
});
const writeTree = fn(function* writeTree(directory, base, files) {
	const fs = yield* FileSystem;
	const path = yield* Path;
	const work = yield* fs.makeTempDirectoryScoped({ prefix: "cpe-claude-project-expander-" });
	const env = { GIT_INDEX_FILE: path.join(work, "index") };
	const list = path.join(work, "entries");
	yield* git(directory, ["read-tree", base], env);
	const entries = yield* forEach(fromIterable(files), (entry, order) => entryOf$1(directory, path.join(work, String(order)), entry), { concurrency: 8 });
	yield* fs.writeFileString(list, `${join(entries, "\0")}\0`);
	yield* run("sh", [
		"-c",
		INDEX_FROM_FILE,
		"sh",
		directory,
		list
	], { env });
	return yield* git(directory, ["write-tree", "--missing-ok"], env);
}, scoped);
const commitFiles = fn(function* commitFiles({ directory, commit }, files, message) {
	const base = getOrElse(commit, () => "--empty");
	const tree = yield* writeTree(directory, base, files);
	const parents = pipe(toArray(commit), flatMap((sha) => ["-p", sha]));
	return yield* git(directory, [
		"commit-tree",
		tree,
		...parents,
		"-m",
		message
	]);
});
const makeDraft = (tree) => {
	const files = new Map();
	return {
		tree,
		changed: () => files,
		read: (file) => match$1(fromUndefinedOr(files.get(file)), {
			onNone: () => readFile(tree, file),
			onSome: (content) => succeed$1(pipe(content, filter(isString)))
		}),
		set: (file, bytes) => sync(() => {
			files.set(file, some(bytes));
		}),
		remove: (file) => sync(() => {
			files.set(file, none());
		})
	};
};
const SUFFIX = ".cpe-parts";
const WHOLE_UNTIL = 0xa00000;
const PART_SIZE = 4194304;
const NEWLINE = 10;
const DIGITS = 4;
const START$4 = 0;
const bytesOf = (content) => {
	if (isString(content)) return new TextEncoder().encode(content);
	return content;
};
const endOfPart = (bytes, start) => {
	const limit = start + PART_SIZE;
	if (bytes.length <= limit) return bytes.length;
	const newline = bytes.lastIndexOf(NEWLINE, limit);
	if (newline < start) return limit;
	return increment(newline);
};
const cut = (bytes) => unfold(START$4, (start) => {
	if (start >= bytes.length) return none();
	const end = endOfPart(bytes, start);
	return some([bytes.subarray(start, end), end]);
});
const partName = (name, order) => `${name}${SUFFIX}/${pipe(String(order), padStart(DIGITS, "0"))}`;
const stored = ([name, content]) => {
	const bytes = pipe(content, map(bytesOf));
	if (!exists(bytes, ({ length }) => length > WHOLE_UNTIL)) return [[name, content]];
	return pipe(toArray(bytes), flatMap(cut), map$1((part, order) => [partName(name, order), some(part)]));
};
const wholeName = (name) => pipe(lastIndexOf(`${SUFFIX}/`)(name), match$1({
	onNone: () => name,
	onSome: (end) => slice(START$4, end)(name)
}));
const splitLarge = fn(function* splitLarge(tree, files) {
	const known = yield* namesUnder(tree, FILES);
	const outdated = pipe(known, filter$1((name) => files.has(wholeName(name))), map$1((name) => [name, none()]));
	return new Map([...outdated, ...pipe(fromIterable(files), flatMap(stored))]);
});
const wholeFiles = flow(sortBy(String$2), groupBy(wholeName));
const openBranch = fn(function* openBranch(directory, project) {
	const tree = yield* fetchTree(directory, branchOf(project));
	return makeDraft(tree);
});
const saveBranch = fn(function* saveBranch({ tree }, { project, files, message }) {
	const parts = yield* splitLarge(tree, files);
	const commit = yield* commitFiles(tree, parts, message);
	yield* push(tree.directory, commit, branchOf(project));
	return makeDraft({
		directory: tree.directory,
		commit: some(commit)
	});
});
const FILE$6 = "synced.json";
const EntrySchema$1 = Struct({
	remote: String$3,
	local: String$3
});
const ManifestSchema = Struct({
	project: String$3,
	at: String$3,
	ignored: ArraySchema(String$3),
	files: Record(String$3, EntrySchema$1),
	logs: Record(String$3, String$3)
});
const localOf = ({ files }, name) => match$1(get(files, name), {
	onNone: () => "",
	onSome: ({ local }) => local
});
const decodeManifest = decodeUnknownOption(fromJsonString(ManifestSchema));
const readManifest = fn(function* readManifest(project) {
	const file = yield* inHome(FILE$6);
	const text = yield* readText(file);
	return pipe(text, flatMap$2((found) => decodeManifest(found)), filter((manifest) => manifest.project === project), getOrElse(() => ({
		project,
		at: "",
		ignored: [],
		files: {},
		logs: {}
	})));
});
const writeManifest = fn(function* writeManifest(manifest) {
	const file = yield* inHome(FILE$6);
	yield* writeText(file, pretty(manifest));
});
const LARGEST$1 = 0xa00000;
const EXTENSION = ".git";
const NAME_PARTS = 2;
const START$3 = 0;
const NOT_COPIED$1 = ":(exclude,glob)**/node_modules/**";
const repositoryOf = (origin) => pipe(liftPredicate(origin, endsWith(EXTENSION)), map(slice(START$3, -4)), getOrElse(() => origin), split("/"), takeRight(NAME_PARTS), join("/"));
const baseOf = fn(function* baseOf(root) {
	const unpushed = yield* git(root, [
		"rev-list",
		"HEAD",
		"--not",
		"--remotes"
	]);
	const oldest = pipe(split("\n")(unpushed), filter$1(isNonEmpty), last);
	return yield* git(root, ["rev-parse", match$1(oldest, {
		onNone: () => "HEAD",
		onSome: (sha) => `${sha}^`
	})]);
});
const differenceFrom = fn(function* differenceFrom(root, base) {
	const fs = yield* FileSystem;
	const path = yield* Path;
	const work = yield* fs.makeTempDirectoryScoped({ prefix: "cpe-claude-project-expander-" });
	const env = { GIT_INDEX_FILE: path.join(work, "index") };
	yield* git(root, ["read-tree", "HEAD"], env);
	yield* git(root, ["add", "--all"], env);
	return yield* git(root, [
		"diff",
		"--cached",
		"--binary",
		base,
		"--",
		".",
		NOT_COPIED$1
	], env);
}, scoped);
const patchOf = fn(function* patchOf(root) {
	const origin = yield* git(root, ["config", "remote.origin.url"]);
	const branch = yield* git(root, [
		"rev-parse",
		"--abbrev-ref",
		"HEAD"
	]);
	const base = yield* baseOf(root);
	const difference = yield* differenceFrom(root, base);
	const repository = repositoryOf(origin);
	const header = `\u30EA\u30DD\u30B8\u30C8\u30EA: ${repository}\n\u30D6\u30E9\u30F3\u30C1: ${branch}\n\u5143\u306E\u30B3\u30DF\u30C3\u30C8: ${base}`;
	return {
		repository,
		text: pipe(liftPredicate(difference, isNonEmpty), filter(({ length }) => length <= LARGEST$1), map((text) => `${header}\n\n${text}\n`))
	};
});
const putPatch = fn(function* putPatch(draft, file, text) {
	if (isSome(text)) return yield* draft.set(file, text.value);
	const stored = yield* namesUnder(draft.tree, file);
	return yield* forEach(stored, (name) => draft.remove(name), {
		concurrency: 1,
		discard: true
	});
});
const putPatches = fn(function* putPatches(draft, { thread, directories, except }) {
	const roots = yield* forEach(directories, (directory) => option(git(directory, ["rev-parse", "--show-toplevel"])), { concurrency: 4 });
	const patches = yield* forEach(pipe(getSomes(roots), dedupe), (root) => patchOf(root).pipe(tapError(logDebug), option), { concurrency: 2 });
	yield* forEach(pipe(getSomes(patches), filter$1(({ repository }) => repository !== except)), ({ repository, text }) => {
		const name = replaceAll("/", "__")(repository);
		return putPatch(draft, `threads/${thread}/changes/${name}.patch`, text);
	}, {
		concurrency: 1,
		discard: true
	});
});
const SKIPPED_FILE = "skipped.json";
const decodeSkipped = decodeUnknownOption(fromJsonString(Record(String$3, Finite)));
const isIgnored = (ignored) => (name) => pipe(ignored, some$1((left) => name === left || startsWith(`${left}/`)(name)));
const readSkipped = fn(function* readSkipped(draft) {
	const text = yield* draft.read(SKIPPED_FILE);
	return pipe(text, flatMap$2((known) => decodeSkipped(known)), getOrElse(() => ({})));
});
const addSkipped = fn(function* addSkipped(draft, found, ignored) {
	const before = yield* readSkipped(draft);
	const skipped = pipe({
		...before,
		...found
	}, filter$2((_size, name) => !isIgnored(ignored)(name)));
	if (!isEmptyReadonlyRecord(found) || size(skipped) !== size(before)) yield* draft.set(SKIPPED_FILE, pretty(skipped));
});
const FILE$5 = "state.json";
const StateSchema = Struct({
	projects: ArraySchema(String$3),
	name: String$3
});
const decodeState = decodeUnknownOption(fromJsonString(StateSchema));
const isShared$1 = (state, { project, self }) => pipe(toArray(state), flatMap(({ projects }) => projects), append(project), some$1((member) => member !== self));
const readState = fn(function* readState(draft) {
	const text = yield* draft.read(FILE$5);
	return pipe(text, flatMap$2((found) => decodeState(found)));
});
const writeState = fn(function* writeState(draft, state) {
	yield* draft.set(FILE$5, pretty(state));
});
const CHAT_TOOLS = "mcp__hearthbot__";
const NOTIFICATIONS = "ReadNotifications";
const SPOKEN = [
	"post_message",
	"edit_message",
	"request_decision",
	"message_coordinator",
	"message_thread",
	"start_thread",
	"rename_thread"
];
const SPOKEN_KEYS = [
	"title",
	"question",
	"text",
	"message",
	"instructions",
	"context"
];
const START$2 = 0;
const MINUTE = 16;
const quoted = (text) => pipe(split("\n")(text), map$1((line) => trimEnd(`> ${line}`)), join("\n"));
const minute = (at) => pipe(at, slice(START$2, MINUTE), replace("T", " "));
const chatTool = ({ name }) => pipe(liftPredicate(name, startsWith(CHAT_TOOLS)), map(slice(16)), filter((tool) => contains(SPOKEN, tool)));
const optionsOf = ({ input }) => pipe(ensure(input["options"]), filter$1(hasProperty("label")), map$1(({ label }) => `- ${String(label)}`));
const spokenBy = (event) => map(chatTool(event), (tool) => {
	const texts = pipe(SPOKEN_KEYS, map$1((key) => inputText(event, key)), getSomes);
	const lines = join([...texts, ...optionsOf(event)], "\n");
	return `**Claude**\uFF08${tool}\uFF09 ${minute(event.at)}\n\n${quoted(lines)}`;
});
const saidAt = (at) => ({ who, text }) => `**${who}** ${minute(at)}\n\n${quoted(text)}`;
const notedIn = (event) => pipe(liftPredicate(event, ({ name }) => name === NOTIFICATIONS), map(({ at, result }) => map$1(relayedIn(resultText(result)), saidAt(at))), getOrElse(() => []));
const entryOf = typeTags()({
	Prompt: ({ at, text }) => map$1(saidIn(text), saidAt(at)),
	Tool: (event) => [...toArray(spokenBy(event)), ...notedIn(event)],
	Stopped: ({ at, error, message }) => [`**\u505C\u6B62** ${minute(at)}\n\n${quoted(`${error} ${message}`)}`],
	Text: () => []
});
const toolCounts = (events) => pipe(events, filter$1(isTool), filter$1(({ name }) => !startsWith(CHAT_TOOLS)(name)), groupBy(({ name }) => name), toEntries, map$1(([name, { length }]) => `${name} ${String(length)} \u56DE`), join("\u3001"));
const logOf = (turn, events) => {
	const entries = pipe(events, flatMap(entryOf));
	const tools = toolCounts(events);
	const whole = `[\u3053\u306E\u56DE\u306E\u5168\u90E8](turns/${turn}.jsonl)`;
	const footer = match(isEmpty(tools), {
		onTrue: () => whole,
		onFalse: () => `\u4F7F\u3063\u305F\u30C4\u30FC\u30EB: ${tools}\uFF08${whole}\uFF09`
	});
	return `${join([
		...entries,
		footer,
		"---"
	], "\n\n")}\n\n`;
};
const FILE$4 = "threads.json";
const CHAT_TITLE = "\u30B3\u30FC\u30C7\u30A3\u30CD\u30FC\u30BF\u30FC\u3068\u306E\u4F1A\u8A71";
const RENAME = "mcp__hearthbot__rename_thread";
const RESOLVE = "mcp__hearthbot__set_thread_resolved";
const THREADS_TOOL = "mcp__hearthbot__list_threads";
const ThreadSchema = Struct({
	title: String$3,
	resolved: Boolean,
	updated: String$3,
	logged: Boolean,
	whole: optionalKey(Boolean),
	project: optionalKey(String$3),
	takenBy: optionalKey(String$3)
});
const decodeThreads = decodeEffect(fromJsonString(Record(String$3, ThreadSchema)));
const ListedSchema$1 = Struct({
	thread_id: String$3,
	title: String$3,
	last_activity_at: String$3,
	resolved: optionalKey(Boolean)
});
const ListSchema = Struct({ sessions: ArraySchema(ListedSchema$1) });
const decodeList = decodeUnknownOption(fromJsonString(ListSchema));
const later = max(String$2);
const readThreads = fn(function* readThreads(draft) {
	const text = yield* draft.read(FILE$4);
	const none = {};
	if (isNone(text)) return none;
	return yield* decodeThreads(text.value).pipe(tapError(logDebug), orElseSucceed(() => none));
});
const writeThreads = fn(function* writeThreads(draft, threads) {
	yield* draft.set(FILE$4, pretty(threads));
});
const PROJECT_ID = 24;
const PREFIX = "cmsg_";
const projectOf = (thread, unknown) => {
	const id = pipe(thread, slice(5, 29));
	return match(startsWith(PREFIX)(thread) && id.length === PROJECT_ID, {
		onTrue: () => `chan_${id}`,
		onFalse: () => unknown
	});
};
const ownThreads = fn(function* ownThreads(draft, project) {
	const threads = yield* readThreads(draft);
	yield* writeThreads(draft, pipe(threads, map$3((thread, id) => ({
		project: projectOf(id, project),
		...thread
	}))));
});
const titleOf = (thread, title) => match(thread === CHAT, {
	onTrue: () => CHAT_TITLE,
	onFalse: () => title
});
const threadIn = (threads, thread) => pipe(get(threads, thread), getOrElse(() => ({
	title: titleOf(thread, thread),
	resolved: false,
	updated: "",
	logged: false
})));
const titleIn = (event) => {
	if (isTagged$1(event, "Prompt")) return flatMap$2(addressOf(event.text), ({ title }) => title);
	return pipe(liftPredicate(event, isTool), filter(({ name }) => name === RENAME), flatMap$2((tool) => inputText(tool, "title")));
};
const resolvedIn = (event) => {
	if (isTagged$1(event, "Prompt")) return some(false);
	return pipe(liftPredicate(event, isTool), filter(({ name }) => name === RESOLVE), flatMap$2(({ input }) => liftPredicate(input["resolved"], isBoolean)));
};
const lastOf = (events, find) => pipe(events, map$1(find), getSomes, last);
const applyThread = fn(function* applyThread(draft, { thread, project }, events) {
	const threads = yield* readThreads(draft);
	const before = threadIn(threads, thread);
	const updated = lastOf(events, ({ at }) => some(at));
	const after = {
		...before,
		title: titleOf(thread, getOrElse(lastOf(events, titleIn), () => before.title)),
		resolved: getOrElse(lastOf(events, resolvedIn), () => before.resolved),
		updated: later(getOrElse(updated, () => ""), before.updated),
		logged: true,
		project
	};
	yield* writeThreads(draft, {
		...threads,
		[thread]: after
	});
});
const markHistory = fn(function* markHistory(draft, thread, reached) {
	const threads = yield* readThreads(draft);
	const before = threadIn(threads, thread);
	const whole = reached || before.whole === true;
	yield* writeThreads(draft, {
		...threads,
		[thread]: {
			...before,
			whole
		}
	});
});
const applyThreadList = fn(function* applyThreadList(draft, project, event) {
	const sessions = pipe(liftPredicate(event, ({ name }) => name === THREADS_TOOL), map(jsonLineIn), flatMap$2(findFirst((line) => decodeList(line))), map((list) => list.sessions));
	if (isNone(sessions)) return;
	const threads = yield* readThreads(draft);
	const listed = pipe(sessions.value, map$1(({ thread_id: id, title, last_activity_at: active, resolved = false }) => {
		const before = threadIn(threads, id);
		const updated = later(before.updated, active);
		return [id, {
			...before,
			title,
			resolved,
			updated,
			project
		}];
	}));
	yield* writeThreads(draft, {
		...threads,
		...fromEntries(listed)
	});
});
const takeThread = fn(function* takeThread(draft, { thread, by }) {
	const threads = yield* readThreads(draft);
	const taken = {
		...threadIn(threads, thread),
		takenBy: by
	};
	yield* writeThreads(draft, {
		...threads,
		[thread]: taken
	});
});
const FILE$3 = "README.md";
const UPDATED = "\u6700\u5F8C\u306E\u52D5\u304D\uFF08UTC\uFF09";
const BEFORE = "\u767B\u9332\u3088\u308A\u524D\u306E\u4F1A\u8A71";
const latestFirst$1 = mapInput(flip(String$2), ([, { updated }]) => updated);
const historyOf = (id, { whole, logged }) => {
	if (logged && id !== "chat") return "";
	if (isUndefined(whole)) return "\u8AAD\u3093\u3067\u3044\u306A\u3044";
	return `[${match(whole, {
		onTrue: () => "\u5168\u90E8\u3042\u308B",
		onFalse: () => "\u53E4\u3044\u5206\u304C\u7121\u3044"
	})}](threads/${id}/history.jsonl)`;
};
const TAKEN = "\u5225\u306E\u30B9\u30EC\u30C3\u30C9\u304C\u7D9A\u3051\u3066\u3044\u308B";
const conditionOf = ({ resolved, takenBy }) => {
	if (resolved) return "\u7D42\u308F\u308A";
	return match$1(fromUndefinedOr(takenBy), {
		onNone: () => "\u7D9A\u3044\u3066\u3044\u308B",
		onSome: (by) => `${TAKEN}\uFF08${by}\uFF09`
	});
};
const rowOf = ([id, thread]) => ({
	\u30B9\u30EC\u30C3\u30C9: match(thread.logged, {
		onTrue: () => `[${thread.title}](threads/${id}/log.md)`,
		onFalse: () => thread.title
	}),
	\u72B6\u614B: conditionOf(thread),
	\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8: thread.project ?? "",
	[UPDATED]: minute(thread.updated),
	[BEFORE]: historyOf(id, thread)
});
const skippedSections = (skipped) => {
	const rows = pipe(toEntries(skipped), map$1(([\u30D5\u30A1\u30A4\u30EB, \u30D0\u30A4\u30C8]) => ({
		\u30D5\u30A1\u30A4\u30EB,
		\u30D0\u30A4\u30C8
	})));
	return match(isReadonlyArrayEmpty(rows), {
		onTrue: () => [],
		onFalse: () => ["## \u5927\u304D\u3044\u306E\u3067\u5199\u3057\u3066\u3044\u306A\u3044\u30D5\u30A1\u30A4\u30EB", markdownTable(["\u30D5\u30A1\u30A4\u30EB", "\u30D0\u30A4\u30C8"])(rows)]
	});
};
const writeReadme = fn(function* writeReadme(draft, state) {
	const skipped = yield* readSkipped(draft);
	const threads = yield* readThreads(draft);
	const rows = pipe(toEntries(threads), sortBy(latestFirst$1), map$1(rowOf));
	const sections = [
		`# ${state.name}`,
		`\u3053\u306E\u8A18\u9332\u3092\u8AAD\u307F\u66F8\u304D\u3059\u308B\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8: ${pipe(state.projects, map$1((project) => `\`${project}\``), join("\u3001"))}`,
		"- [\u81EA\u52D5\u30E1\u30E2\u30EA](memory)\n- [\u30D5\u30A1\u30A4\u30EB](files)\n- [\u6307\u793A\u6B04](instructions.md)\n- [\u305D\u306E\u307B\u304B\u306E\u8A2D\u5B9A](settings.md)",
		"## \u30B9\u30EC\u30C3\u30C9",
		markdownTable([
			"\u30B9\u30EC\u30C3\u30C9",
			"\u72B6\u614B",
			"\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8",
			UPDATED,
			BEFORE
		])(rows),
		...skippedSections(skipped)
	];
	yield* draft.set(FILE$3, `${join(sections, "\n\n")}\n`);
});
const FILE$2 = "told.json";
const AGAIN_AFTER = { hours: 1 };
const ToldSchema = Struct({
	version: String$3,
	first: String$3,
	last: String$3,
	ours: String$3
});
const decodeTold = decodeUnknownOption(fromJsonString(Record(String$3, ToldSchema)));
const readTold = fn(function* readTold() {
	const file = yield* inHome(FILE$2);
	const text = yield* readText(file);
	return pipe(text, flatMap$2((found) => decodeTold(found)), getOrElse(() => ({})));
});
const knownOf = (told, { key, version }) => pipe(get(told, key), filter((before) => before.version === version));
const isAnswered = (told, news, at) => {
	const { ours = "" } = news;
	return exists(knownOf(told, news), (before) => at > before.first || before.ours !== ours);
};
const addTold = fn(function* addTold(told, news) {
	const at = yield* nowIso;
	const file = yield* inHome(FILE$2);
	const added = pipe(news, map$1((one) => {
		const { version, ours = "" } = one;
		const { first, ours: before } = getOrElse(knownOf(told, one), () => ({
			first: at,
			ours
		}));
		return [one.key, {
			version,
			first,
			ours: before,
			last: at
		}];
	}), fromEntries);
	yield* writeText(file, pretty({
		...told,
		...added
	}));
});
const tellOnce = fn(function* tellOnce(news) {
	const told = yield* readTold();
	const now$2 = yield* now;
	const limit = pipe(now$2, subtract(AGAIN_AFTER), formatIso);
	const due = pipe(news, filter$1((one) => !exists(knownOf(told, one), ({ last }) => last > limit)));
	if (isReadonlyArrayNonEmpty(due)) yield* addTold(told, due);
	return due;
});
const MEMORY_TOOLS = "mcp__memory__memory_";
const PRIVATE_FOLDER = "/account/";
const NEW = "new";
const START$1 = 0;
const EditSchema = Struct({
	at: String$3,
	from: String$3,
	to: String$3,
	old: optionalKey(String$3),
	text: String$3
});
const halves = (text, mark) => map(indexOf$1(mark)(text), (start) => [slice(START$1, start)(text), slice(start + mark.length)(text)]);
const between = (text, mark) => pipe(halves(text, mark), flatMap$2(([, after]) => halves(after, "]")), map(([found]) => found));
const versionIn = (text) => between(text, "[version: ");
const wholeOf = (event, path, text) => map(versionIn(resultText(event.result)), (version) => ({
	kind: "whole",
	path,
	at: event.at,
	version,
	text
}));
const readOf = (event, path) => {
	const text = resultText(event.result);
	const [header, body] = getOrElse(halves(text, "\n"), () => [text, ""]);
	const updated = getOrElse(between(header, "[updated: "), () => event.at);
	return map(versionIn(header), (version) => ({
		kind: "whole",
		path,
		at: event.at,
		updated,
		version,
		text: body
	}));
};
const editOf = (event, path, part) => {
	const to = versionIn(resultText(event.result));
	const from = inputText(event, "if_version");
	if (isNone(from) || isNone(to)) return none();
	const edit = {
		at: event.at,
		from: from.value,
		to: to.value,
		...part
	};
	return some({
		kind: "edit",
		path,
		edit
	});
};
const appendOf = (event, path, text) => pipe(inputText(event, "if_version"), contains$1(NEW), match({
	onTrue: () => wholeOf(event, path, text),
	onFalse: () => editOf(event, path, { text })
}));
const replaceOf = (event, path) => flatMap$2(inputText(event, "old_str"), (old) => editOf(event, path, {
	old,
	text: getOrElse(inputText(event, "new_str"), () => "")
}));
const changeAt = (event, path) => {
	const text = getOrElse(inputText(event, "content"), () => "");
	switch (slice(20)(event.name)) {
		case "read": return readOf(event, path);
		case "write": return wholeOf(event, path, text);
		case "append": return appendOf(event, path, text);
		case "str_replace": return replaceOf(event, path);
		case "delete": return some({
			kind: "delete",
			path,
			at: event.at
		});
		default: return none();
	}
};
const changeOf = (event) => {
	if (event.failed || !startsWith(MEMORY_TOOLS)(event.name)) return none();
	return pipe(inputText(event, "path"), filter((path) => startsWith("/")(path) && !startsWith(PRIVATE_FOLDER)(path)), flatMap$2((path) => changeAt(event, path)));
};
const VERSION_LENGTH = 12;
const START = 0;
const PageSchema = Struct({
	version: String$3,
	at: String$3,
	gone: Boolean,
	waiting: ArraySchema(EditSchema)
});
const NEW_PAGE = {
	version: "",
	at: "",
	gone: true,
	waiting: [],
	text: ""
};
const versionOf$1 = fn(function* versionOf(text) {
	const digest = yield* sha256Of(text);
	return slice(START, VERSION_LENGTH)(digest);
});
const appended = (text, added) => match(isEmpty(text) || endsWith("\n")(text), {
	onTrue: () => `${text}${added}`,
	onFalse: () => `${text}\n${added}`
});
const edited = (text, { old, text: added }) => match$1(fromUndefinedOr(old), {
	onNone: () => appended(text, added),
	onSome: (replaced) => match$1(halves(text, replaced), {
		onNone: () => text,
		onSome: ([before, after]) => `${before}${added}${after}`
	})
});
const fits = fn(function* fits(page, edit) {
	if (page.gone || edit.from !== page.version) return false;
	const before = yield* versionOf$1(page.text);
	const after = yield* versionOf$1(edited(page.text, edit));
	return before !== page.version || after === edit.to;
});
const settled = fn(function* settle(page) {
	const waiting = pipe(page.waiting, filter$1(({ at }) => at > page.at));
	const next = yield* findFirst$1(waiting, (edit) => fits(page, edit));
	if (isNone(next)) return {
		...page,
		waiting
	};
	const edit = next.value;
	return yield* settled({
		version: edit.to,
		at: edit.at,
		gone: false,
		text: edited(page.text, edit),
		waiting
	});
});
const isOld = (page, change) => change.at <= page.at || change.kind === "whole" && change.version !== page.version && isNotUndefined(change.updated) && change.updated < page.at;
const applied = fn(function* applied(page, change) {
	if (change.kind === "edit") return yield* settled({
		...page,
		waiting: [...page.waiting, change.edit]
	});
	if (isOld(page, change)) return page;
	const waiting = pipe(page.waiting, filter$1(({ at }) => at > change.at));
	if (change.kind === "delete") return {
		...NEW_PAGE,
		at: change.at,
		waiting
	};
	const { version, at, text } = change;
	return yield* settled({
		version,
		at,
		gone: false,
		text,
		waiting
	});
});
const FOLDER = "mirrors";
const MEMORY = "memory";
const INSTRUCTIONS = "instructions.md";
const GONE = "gone";
const READ_ONLY = "memory/channel_private/managed/";
const READ_SETTINGS = "mcp__hearthbot__get_project_settings";
const WRITE_SETTINGS = "mcp__hearthbot__update_project_settings";
const FIRST_PAGES = "memory.json";
const FIRST_SETTINGS = "settings.md";
const MirrorSchema = Struct({
	...PageSchema.fields,
	wrote: String$3,
	agreed: String$3
});
const decodeMirrors = decodeUnknownOption(fromJsonString(Record(String$3, MirrorSchema)));
const decodeFirstPages = decodeUnknownOption(fromJsonString(Record(String$3, PageSchema)));
const decodeSettings = decodeUnknownOption(fromJsonString(Struct({ instructions: String$3 })));
const NEW_MIRROR = {
	...NEW_PAGE,
	wrote: "",
	agreed: GONE
};
const mirrorFile = (project) => `${FOLDER}/${project}.json`;
const mirrorFolder = (project) => `${FOLDER}/${project}`;
const textFile = (project, page) => `${mirrorFolder(project)}/${page}`;
const markOf = fn(function* markOf(text) {
	if (isNone(text)) return GONE;
	return yield* versionOf$1(trimEnd(text.value));
});
const instructionsIn = (text) => pipe(jsonLinesIn(text), findFirst((line) => decodeSettings(line)), map(({ instructions }) => instructions));
const readMirrors = fn(function* readMirrors(draft, project) {
	const text = yield* draft.read(mirrorFile(project));
	return pipe(text, flatMap$2((found) => decodeMirrors(found)), getOrElse(() => ({})));
});
const putText = fn(function* putText(draft, file, text) {
	if (isSome(text)) return yield* draft.set(file, text.value);
	const before = yield* draft.read(file);
	if (isSome(before)) return yield* draft.remove(file);
	return yield* void_;
});
const firstPages = fn(function* firstPages(draft, project, pages) {
	return yield* forEach(toEntries(pages), fnUntraced(function* adopted([path, page]) {
		const file = `${MEMORY}${path}`;
		const shared = yield* draft.read(file);
		yield* putText(draft, textFile(project, file), shared);
		const agreed = yield* markOf(shared);
		return [file, {
			...page,
			wrote: "",
			agreed
		}];
	}), { concurrency: 1 });
});
const firstInstructions = fn(function* firstInstructions(draft, project) {
	const settings = yield* draft.read(FIRST_SETTINGS);
	const instructions = pipe(settings, flatMap$2((text) => instructionsIn(text)));
	if (isNone(instructions)) return [];
	const shared = yield* draft.read(INSTRUCTIONS);
	if (isNone(shared)) yield* draft.set(INSTRUCTIONS, instructions.value);
	yield* draft.set(textFile(project, INSTRUCTIONS), instructions.value);
	const agreed = yield* markOf(instructions);
	return [[INSTRUCTIONS, {
		...NEW_MIRROR,
		gone: false,
		agreed
	}]];
});
const adoptFirst = fn(function* adoptFirst(draft, project) {
	const text = yield* draft.read(FIRST_PAGES);
	const pages = pipe(text, flatMap$2((found) => decodeFirstPages(found)));
	if (isNone(pages)) return;
	const memory = yield* firstPages(draft, project, pages.value);
	const instructions = yield* firstInstructions(draft, project);
	const mirrors = fromEntries([...memory, ...instructions]);
	yield* draft.set(mirrorFile(project), pretty(mirrors));
	yield* draft.remove(FIRST_PAGES);
});
const wroteAt = (change, { wrote }) => {
	if (change.kind === "edit" || "updated" in change && isNotUndefined(change.updated)) return wrote;
	return change.at;
};
const applyChange = fn(function* applyChange(draft, { project, page }, change) {
	const mirrors = yield* readMirrors(draft, project);
	const file = textFile(project, page);
	const before = mirrors[page] ?? NEW_MIRROR;
	const found = yield* draft.read(file);
	const text = getOrElse(found, () => "");
	const { text: after, ...state } = yield* applied({
		...before,
		text
	}, change);
	const mirror = {
		...state,
		wrote: wroteAt(change, before),
		agreed: before.agreed
	};
	yield* draft.set(mirrorFile(project), pretty({
		...mirrors,
		[page]: mirror
	}));
	const kept = liftPredicate(after, () => !state.gone);
	yield* putText(draft, file, kept);
});
const settingsIn = (event) => {
	if (event.name === "mcp__hearthbot__get_project_settings") return instructionsIn(resultText(event.result));
	return pipe(inputText(event, "instructions"), filter(() => event.name === WRITE_SETTINGS));
};
const settingsChange = fn(function* settingsChange(event) {
	const text = settingsIn(event);
	if (event.failed || isNone(text)) return none();
	const version = yield* versionOf$1(text.value);
	const { at } = event;
	const whole = {
		kind: "whole",
		path: INSTRUCTIONS,
		at,
		version,
		text: text.value
	};
	return some(match(event.name === READ_SETTINGS, {
		onTrue: () => ({
			...whole,
			updated: at
		}),
		onFalse: () => whole
	}));
});
const applyPages = fn(function* applyPages(draft, project, event) {
	const memory = changeOf(event);
	if (isSome(memory)) return yield* applyChange(draft, {
		project,
		page: `${MEMORY}${memory.value.path}`
	}, memory.value);
	const settings = yield* settingsChange(event);
	if (isSome(settings)) return yield* applyChange(draft, {
		project,
		page: INSTRUCTIONS
	}, settings.value);
	return yield* void_;
});
const waitingPages = fn(function* waitingPages(draft, project) {
	const mirrors = yield* readMirrors(draft, project);
	return pipe(toEntries(mirrors), filter$1(([, { waiting }]) => isReadonlyArrayNonEmpty(waiting)), map$1(([page]) => slice(6)(page)));
});
const met = fn(function* met(draft, { project, page, told }, found) {
	const mirror = getOrElse(found, () => NEW_MIRROR);
	const shared = yield* draft.read(page);
	const mine = yield* draft.read(textFile(project, page));
	const [theirs, ours] = yield* all$1([markOf(shared), markOf(mine)], { concurrency: 1 });
	const news = {
		key: page,
		version: theirs
	};
	const settled = [ours, mirror.agreed];
	if (!contains(settled, theirs) && !isAnswered(told, news, mirror.wrote)) return {
		mirror,
		incoming: [{
			...news,
			text: shared,
			known: isSome(found)
		}]
	};
	yield* putText(draft, page, mine);
	return {
		mirror: {
			...mirror,
			agreed: ours
		},
		incoming: []
	};
});
const meetPages = fn(function* meetPages(draft, project, told) {
	const mirrors = yield* readMirrors(draft, project);
	const stored = yield* namesUnder(draft.tree, MEMORY);
	const pages = pipe([
		...stored,
		INSTRUCTIONS,
		...keys(mirrors)
	], dedupe, filter$1((page) => !startsWith(READ_ONLY)(page)));
	const meetings = yield* forEach(pages, (page) => map$2(met(draft, {
		project,
		page,
		told
	}, get(mirrors, page)), (meeting) => ({
		...meeting,
		page
	})), { concurrency: 1 });
	const after = pipe(meetings, filter$1(({ page }) => has$1(mirrors, page)), map$1(({ page, mirror }) => [page, mirror]), fromEntries);
	yield* draft.set(mirrorFile(project), pretty({
		...mirrors,
		...after
	}));
	return pipe(meetings, flatMap(({ incoming }) => incoming));
});
const disagreeing = ({ agreed: _agreed, ...mirror }) => ({
	...mirror,
	agreed: GONE
});
const withoutAgreement = (text) => pipe(decodeMirrors(text), map((mirrors) => pipe(mirrors, map$3(disagreeing))), match$1({
	onNone: () => text,
	onSome: pretty
}));
const adopt = fn(function* adopt(draft) {
	const known = yield* readState(draft);
	const first = pipe(known, flatMap$2(({ projects }) => head(projects)));
	if (isSome(first)) {
		yield* adoptFirst(draft, first.value);
		yield* ownThreads(draft, first.value);
	}
	return known;
});
const enroll = fn(function* enroll(draft, { project, self }, name) {
	const known = yield* adopt(draft);
	const before = getOrElse(known, () => ({
		projects: [],
		name: project
	}));
	const state = {
		name: getOrElse(name, () => before.name),
		projects: dedupe([
			project,
			...before.projects,
			self
		])
	};
	yield* writeState(draft, state);
	return state;
});
const READ_CHAT = "mcp__hearthbot__read_project_chat";
const READ_THREAD = "mcp__hearthbot__read_thread";
const MessageSchema = Struct({
	id: String$3,
	created_at: String$3,
	author: String$3,
	author_name: optionalKey(String$3),
	body: String$3
});
const decodeMessage = decodeUnknownOption(fromJsonString(MessageSchema));
const HistorySchema = Struct({
	thread_id: optionalKey(String$3),
	messages: ArraySchema(MessageSchema),
	has_more: optionalKey(Boolean)
});
const decodeHistory = decodeUnknownOption(fromJsonString(HistorySchema));
const FILE_NAME = ["history.jsonl"];
const fileOf = (thread) => join([
	"threads",
	thread,
	...FILE_NAME
], "/");
const savedMessages = fn(function* savedMessages(draft, thread) {
	const text = yield* draft.read(fileOf(thread));
	return pipe(getOrElse(text, () => ""), split("\n"), map$1((line) => decodeMessage(line)), getSomes);
});
const byTime = mapInput(String$2, (message) => message.created_at);
const applyHistory = fn(function* applyHistory(draft, own, event) {
	const history = pipe(liftPredicate(event, ({ name }) => name === READ_CHAT || name === READ_THREAD), map(jsonLineIn), flatMap$2(findFirst((line) => decodeHistory(line))));
	if (isNone(history)) return;
	const { thread_id: named = own, messages, has_more: more = true } = history.value;
	const thread = match(event.name === READ_CHAT, {
		onTrue: () => CHAT,
		onFalse: () => named
	});
	const before = yield* savedMessages(draft, thread);
	const all = pipe([...messages, ...before], dedupeWith((left, right) => left.id === right.id), sortBy(byTime));
	yield* draft.set(fileOf(thread), jsonLines(all));
	yield* markHistory(draft, thread, !more);
});
const threadOf = (name) => pipe(split("/")(name), dropRight(FILE_NAME.length), last, filter((thread) => fileOf(thread) === name));
const markOld = fn(function* markOld(draft, thread) {
	const messages = yield* savedMessages(draft, thread);
	const ids = pipe(messages, map$1(({ id }) => id));
	yield* markHistory(draft, thread, contains(ids, thread));
});
const markOldHistories = fn(function* markOldHistories(draft) {
	const names = yield* namesUnder(draft.tree, "threads");
	const threads = yield* readThreads(draft);
	const isMarked = (thread) => pipe(get(threads, thread), exists(({ whole }) => isNotUndefined(whole)));
	const unmarked = pipe(names, map$1(threadOf), getSomes, filter$1(not(isMarked)));
	yield* forEach(unmarked, (thread) => markOld(draft, thread), {
		concurrency: 1,
		discard: true
	});
});
const SETTINGS_FILE = "settings.md";
const WITHHELD = "\uFF08redact.json \u306E\u6307\u5B9A\u3067\u6B8B\u3057\u3066\u3044\u306A\u3044\uFF09";
const withheldFrom = (withheld) => (event) => {
	if (isTool(event) && contains(withheld, event.name)) return {
		...event,
		result: WITHHELD
	};
	return event;
};
const applyTool = fn(function* applyTool(draft, { thread, project }, event) {
	yield* applyHistory(draft, thread, event);
	yield* applyThreadList(draft, project, event);
	yield* applyPages(draft, project, event);
	if (event.name === "mcp__hearthbot__get_project_settings") yield* draft.set(SETTINGS_FILE, `${resultText(event.result)}\n`);
});
const addLog = fn(function* addLog(draft, file, text) {
	const before = yield* draft.read(file);
	yield* draft.set(file, `${getOrElse(before, () => "")}${text}`);
});
const applyTools = fn(function* applyTools(draft, events, owner) {
	const tools = pipe(events, filter$1(isTool), filter$1(({ failed }) => !failed), filter$1(isAbout(owner.project)));
	yield* forEach(tools, (event) => applyTool(draft, owner, event), {
		concurrency: 1,
		discard: true
	});
});
const applyTurn = fn(function* applyTurn(draft, { thread, turn, text }, { project, withheld }) {
	const file = `threads/${thread}/turns/${turn}.jsonl`;
	const done = yield* draft.read(file);
	const events = fromLines(text);
	if (isSome(done) || isReadonlyArrayEmpty(events)) return;
	const shown = pipe(events, map$1(withheldFrom(withheld)));
	yield* draft.set(file, jsonLines(shown));
	yield* addLog(draft, `threads/${thread}/log.md`, logOf(turn, events));
	yield* applyThread(draft, {
		thread,
		project
	}, events);
	yield* applyTools(draft, events, {
		thread,
		project
	});
});
const applyWaiting = fn(function* applyWaiting(draft, rules) {
	const turns = yield* waitingTurns();
	yield* forEach(turns, (turn) => applyTurn(draft, turn, rules), {
		concurrency: 1,
		discard: true
	});
	yield* markOldHistories(draft);
	return turns;
});
const MAIN = "main";
const PAGE = "README.md";
const FILE$1 = "projects.json";
const LIST_PROJECTS = "mcp__hearthbot__list_projects";
const DAY = { days: 1 };
const DATE = 10;
const WITHHELD_FILE = "redact.json";
const IGNORED_FILE = "ignore.json";
const MemberSchema = Struct({
	account: String$3,
	archived: Boolean,
	at: String$3
});
const EntrySchema = Struct({
	name: String$3,
	members: Record(String$3, MemberSchema)
});
const decodeNames = decodeUnknownOption(fromJsonString(ArraySchema(String$3)));
const decodeCatalog = decodeUnknownOption(fromJsonString(Record(String$3, EntrySchema)));
const ListedSchema = Struct({ project_id: String$3 });
const ListingSchema = Struct({
	projects: ArraySchema(ListedSchema),
	has_more: optionalKey(Boolean)
});
const decodeListing = decodeUnknownOption(fromJsonString(ListingSchema));
const accountId = String$4("CLAUDE_CODE_ACCOUNT_UUID").pipe(withDefault(""));
const namesIn = fn(function* namesIn(tree, file) {
	const text = yield* readFile(tree, file);
	return pipe(text, flatMap$2((found) => decodeNames(found)), getOrElse(() => []));
});
const leftOut = fn(function* leftOut(directory) {
	const tree = yield* fetchTree(directory, MAIN);
	return {
		withheld: yield* namesIn(tree, WITHHELD_FILE),
		ignored: yield* namesIn(tree, IGNORED_FILE)
	};
});
const readCatalog = fn(function* readCatalog(tree) {
	const text = yield* readFile(tree, FILE$1);
	return pipe(text, flatMap$2((found) => decodeCatalog(found)), getOrElse(() => ({})));
});
const dayOf = slice(0, DATE);
const statusOf = ({ archived, at }) => {
	if (at === "") return "\u672A\u78BA\u8A8D";
	return match(archived, {
		onTrue: () => "\u30A2\u30FC\u30AB\u30A4\u30D6\u6E08\u307F",
		onFalse: () => "\u7D9A\u3044\u3066\u3044\u308B"
	});
};
const pageOf = (catalog, repository) => {
	const rows = pipe(toEntries(catalog), sortBy(mapInput(String$2, ([, { name }]) => name)), flatMap(([project, { name, members }]) => pipe(toEntries(members), map$1(([id, { archived, at }]) => ({
		\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8: `[${name}](https://github.com/${repository}/tree/${branchOf(project)})`,
		ID: id,
		\u72B6\u614B: statusOf({
			archived,
			at
		}),
		"\u78BA\u304B\u3081\u305F\u65E5\u6642\uFF08UTC\uFF09": minute(at)
	})))));
	return `# \u4FDD\u5B58\u3057\u305F\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\n\n${markdownTable([
		"\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8",
		"ID",
		"\u72B6\u614B",
		"\u78BA\u304B\u3081\u305F\u65E5\u6642\uFF08UTC\uFF09"
	])(rows)}\n`;
};
const listingsIn = (turned) => pipe(turned, flatMap(({ text }) => fromLines(text)), filter$1(isTool), filter$1(({ name, failed }) => name === LIST_PROJECTS && !failed), map$1((event) => pipe(jsonLineIn(event), findFirst((line) => decodeListing(line)), filter((listed) => listed.has_more !== true), map(({ projects }) => ({
	at: event.at,
	ids: pipe(projects, map$1(({ project_id: id }) => id))
})))), getSomes);
const memberAfter = ({ at, ids }, account) => (member, id) => {
	const listed = contains(ids, id);
	if (at <= member.at || !listed && member.account !== account) return member;
	return {
		account,
		archived: !listed,
		at
	};
};
const withMembers = (catalog, change) => pipe(catalog, map$3(({ name, members }) => ({
	name,
	members: pipe(members, map$3(change))
})));
const withListing = (account) => (catalog, listing) => withMembers(catalog, memberAfter(listing, account));
const withSelf = (catalog, { project, self }, { state, now, account }) => {
	const { members = {} } = catalog[project] ?? {};
	const before = get(members, self);
	const me = {
		account,
		archived: false,
		at: pipe(before, filter((known) => !known.archived && dayOf(known.at) === dayOf(now)), match$1({
			onNone: () => now,
			onSome: (known) => known.at
		}))
	};
	const all = {
		...pipe(state.projects, map$1((id) => [id, {
			account: "",
			archived: false,
			at: ""
		}]), fromEntries),
		...members,
		[self]: me
	};
	return {
		...catalog,
		[project]: {
			name: state.name,
			members: all
		}
	};
};
const isUnsure = (catalog, account, limit) => pipe(values(catalog), flatMap(({ members }) => values(members)), some$1((member) => member.account === account && !member.archived && member.at < limit));
const askAgain = fn(function* askAgain(catalog, account) {
	const now$1 = yield* now;
	const limit = pipe(now$1, subtract(DAY), formatIso);
	const file = yield* inHome(UNSURE_FILE);
	if (isUnsure(catalog, account, limit)) return yield* writeText(file, "");
	return yield* discard([file]);
});
const putCatalog = fn(function* putCatalog(tree, repository, { catalog, message }) {
	const files = new Map([[FILE$1, some(pretty(catalog))], [PAGE, some(pageOf(catalog, repository))]]);
	const commit = yield* commitFiles(tree, files, message);
	yield* push(tree.directory, commit, MAIN);
});
const updateCatalog = fn(function* updateCatalog(directory, home, { state, turned }) {
	const account = yield* accountId;
	const now = yield* nowIso;
	const tree = yield* fetchTree(directory, MAIN);
	const before = yield* readCatalog(tree);
	const listed = reduce(listingsIn(turned), before, withListing(account));
	const catalog = withSelf(listed, home, {
		state,
		now,
		account
	});
	if (!equals(catalog, before)) yield* putCatalog(tree, home.repository, {
		catalog,
		message: `${state.name} \u3092\u4E00\u89A7\u306B\u8F09\u305B\u308B`
	});
	yield* askAgain(catalog, account);
});
const joinCatalog = fn(function* joinCatalog(directory, { repository, project, self }) {
	const tree = yield* fetchTree(directory, MAIN);
	const before = yield* readCatalog(tree);
	const catalog = remove(before, self);
	if (self !== project && has$1(before, self)) yield* putCatalog(tree, repository, {
		catalog,
		message: `${self} \u3092 ${project} \u306B\u307E\u3068\u3081\u308B`
	});
});
fn(function* markArchived(directory, repository, project) {
	const at = yield* nowIso;
	const tree = yield* fetchTree(directory, MAIN);
	const before = yield* readCatalog(tree);
	const catalog = withMembers(before, (member, id) => match(id === project, {
		onTrue: () => ({
			...member,
			archived: true,
			at
		}),
		onFalse: () => member
	}));
	yield* putCatalog(tree, repository, {
		catalog,
		message: `${project} \u306F\u30A2\u30FC\u30AB\u30A4\u30D6\u6E08\u307F`
	});
});
const REPEATED = 3;
const STEP = 1;
const INITIAL_COUNT = 0;
const FailuresSchema = Struct({
	count: Finite,
	reason: String$3
});
const decodeFailures = decodeUnknownOption(fromJsonString(FailuresSchema));
const readFailures = fn(function* readFailures() {
	const file = yield* inHome(FAILURES_FILE);
	const text = yield* readText(file);
	return pipe(text, flatMap$2((found) => decodeFailures(found)), getOrElse(() => ({
		count: INITIAL_COUNT,
		reason: ""
	})));
});
fn(function* countFailure(reason) {
	const { count } = yield* readFailures();
	const file = yield* inHome(FAILURES_FILE);
	yield* writeText(file, pretty({
		count: count + STEP,
		reason
	}));
});
fn(function* forgetFailures() {
	const file = yield* inHome(FAILURES_FILE);
	yield* discard([file]);
});
const repeatedFailure = fn(function* repeatedFailure() {
	const failures = yield* readFailures();
	if (failures.count < REPEATED) return none();
	const file = yield* inHome(FAILURES_FILE);
	yield* writeText(file, pretty({
		...failures,
		count: INITIAL_COUNT
	}));
	return liftPredicate(failures.reason, (reason) => !lacksAccess(reason));
});
const THREADS$1 = "threads";
const TAKEN_FILE = "taken.json";
const INDEX_FILE = "README.md";
const Taken = Record(String$3, String$3);
const decodeTaken = decodeUnknownOption(fromJsonString(Taken));
const latestFirst = mapInput(flip(String$2), ([, { updated }]) => updated);
const isCarried = (ids) => (name) => {
	const [, id = "", kind = ""] = split("/")(name);
	return contains(ids, id) && (kind === "log.md" || kind === "changes");
};
const bringLogs = fn(function* bringLogs(tree, { project }, ids) {
	const manifest = yield* readManifest(project);
	const stored = yield* shasUnder(tree, THREADS$1);
	const logs = pipe(stored, filter$2((_sha, name) => isCarried(ids)(name)));
	const changed = pipe(toEntries(logs), filter$1(([name, sha]) => manifest.logs[name] !== sha));
	yield* fetchBlobs(tree.directory, pipe(changed, map$1(([, sha]) => sha)));
	yield* forEach(changed, fnUntraced(function* bring([name, sha]) {
		const file = yield* inHome(OTHERS_FOLDER, name);
		yield* writeBlobs(tree.directory, [sha], file);
	}), {
		concurrency: 8,
		discard: true
	});
	if (isReadonlyArrayNonEmpty(changed)) yield* writeManifest({
		...manifest,
		logs
	});
});
const indexOf = (threads, fileOf) => {
	const rows = pipe(threads, map$1(([id, thread]) => ({
		\u30B9\u30EC\u30C3\u30C9: thread.title,
		\u72B6\u614B: conditionOf(thread),
		ID: id,
		"\u6700\u5F8C\u306E\u52D5\u304D\uFF08UTC\uFF09": minute(thread.updated),
		\u4F1A\u8A71: fileOf(id)
	})));
	return `# \u540C\u3058\u4ED5\u4E8B\u3092\u3059\u308B\u5225\u306E\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u306E\u30B9\u30EC\u30C3\u30C9\n\n${markdownTable([
		"\u30B9\u30EC\u30C3\u30C9",
		"\u72B6\u614B",
		"ID",
		"\u6700\u5F8C\u306E\u52D5\u304D\uFF08UTC\uFF09",
		"\u4F1A\u8A71"
	])(rows)}\n`;
};
const layOutOthers = fn(function* layOutOthers(tree, home, threads) {
	const path = yield* Path;
	const others = pipe(toEntries(threads), filter$1(([id, { project }]) => id === "chat" || project !== home.self), sortBy(latestFirst));
	yield* bringLogs(tree, home, pipe(others, map$1(([id]) => id)));
	const folder = yield* inHome(OTHERS_FOLDER);
	yield* writeText(path.join(folder, INDEX_FILE), indexOf(others, (id) => path.join(folder, THREADS$1, id, "log.md")));
	const taken = pipe(toEntries(threads), filter$1(([, { resolved }]) => !resolved), flatMap(([id, { takenBy: by }]) => pipe(toArray(fromUndefinedOr(by)), map$1((one) => [id, one]))), fromEntries);
	const file = yield* inHome(TAKEN_FILE);
	yield* writeText(file, pretty(taken));
});
const othersIndex = fn(function* othersIndex() {
	const file = yield* inHome(OTHERS_FOLDER, INDEX_FILE);
	const text = yield* readText(file);
	return pipe(text, as$1(file));
});
const takenBy = fn(function* takenBy(thread) {
	const file = yield* inHome(TAKEN_FILE);
	const text = yield* readText(file);
	const taken = pipe(text, flatMap$2((found) => decodeTaken(found)), getOrElse(() => ({})));
	const by = get(taken, thread);
	if (isNone(by)) return none();
	const log = yield* inHome(OTHERS_FOLDER, THREADS$1, by.value, "log.md");
	return some({
		by: by.value,
		log
	});
});
const FILE = "incoming.json";
const ArrivalSchema = Struct({
	key: String$3,
	version: String$3,
	kind: Literals(["page", "file"]),
	file: String$3,
	gone: Boolean,
	known: Boolean,
	ours: String$3
});
const decodeArrivals = decodeEffect(fromJsonString(ArraySchema(ArrivalSchema)));
const putPage = fn(function* putPage({ key, version, text, known }) {
	const file = yield* inHome(INCOMING_FOLDER, key);
	if (isSome(text)) yield* writeText(file, text.value);
	return {
		key,
		version,
		kind: "page",
		file,
		gone: isNone(text),
		known,
		ours: ""
	};
});
const layOutIncoming = fn(function* layOutIncoming(pages, conflicts) {
	const arrived = yield* forEach(pages, putPage, { concurrency: 8 });
	const clashed = pipe(conflicts, map$1(({ key, version, theirs, ours = "" }) => ({
		key,
		version,
		kind: "file",
		file: theirs,
		gone: false,
		known: true,
		ours
	})));
	const file = yield* inHome(FILE);
	yield* writeText(file, pretty([...arrived, ...clashed]));
});
const layOut = fn(function* layOut(draft, home, arriving) {
	yield* layOutIncoming(arriving.pages, arriving.conflicts);
	const state = yield* readState(draft);
	if (isShared$1(state, home)) {
		const threads = yield* readThreads(draft);
		yield* layOutOthers(draft.tree, home, threads);
	}
});
const readIncoming = fn(function* readIncoming() {
	const file = yield* inHome(FILE);
	const text = yield* readText(file);
	const none = [];
	if (isNone(text)) return none;
	return yield* decodeArrivals(text.value).pipe(tapError(logDebug), orElseSucceed(() => none));
});
const THREADS = "threads";
const isShared = (name) => name === `${THREADS}/chat/log.md` || name === `${THREADS}/chat/history.jsonl`;
const isOwn = (self) => (name) => startsWith(`${THREADS}/`)(name) || startsWith(`${mirrorFolder(self)}/`)(name);
const copyText = fn(function* copyText(from, to, name) {
	const text = yield* from.read(name);
	const before = yield* to.read(name);
	const kept = pipe(before, filter(() => isShared(name)), getOrElse(() => ""));
	if (isSome(text)) yield* to.set(name, `${kept}${text.value}`);
});
const fetchTexts = fn(function* fetchTexts({ tree }) {
	const stored = yield* shasUnder(tree, ".");
	const texts = pipe(stored, filter$2((_sha, name) => !startsWith("files/")(name)));
	yield* fetchBlobs(tree.directory, values(texts));
	return keys(texts);
});
const copyTexts = fn(function* copyTexts(from, to, self) {
	const stored = yield* fetchTexts(from);
	yield* adopt(from);
	const names = pipe([...stored, ...from.changed().keys()], dedupe, filter$1(isOwn(self)));
	yield* forEach(names, (name) => copyText(from, to, name), {
		concurrency: 1,
		discard: true
	});
});
const absorb = fn(function* absorb(directory, draft, self) {
	const old = yield* openBranch(directory, self);
	yield* copyTexts(old, draft, self);
	const mirrors = yield* old.read(mirrorFile(self));
	if (isSome(mirrors)) yield* draft.set(mirrorFile(self), withoutAgreement(mirrors.value));
	const added = yield* readThreads(old);
	const threads = yield* readThreads(draft);
	yield* writeThreads(draft, {
		...added,
		...threads
	});
});
const versionOf = (shas) => join(shas, "+");
const keyOf = (name) => `${FILES}/${name}`;
const remoteFiles = fn(function* remoteFiles(tree) {
	const shas = yield* shasUnder(tree, FILES);
	return pipe(wholeFiles(keys(shas)), toEntries, map$1(([name, parts]) => [slice(keyOf("").length)(name), pipe(parts, map$1((part) => shas[part] ?? ""))]), fromEntries);
});
const isUntouched = ({ entry, local }) => isSome(entry) && isSome(local) && entry.value.local === local.value.sha;
const goneStep = (facts) => {
	if (isUntouched(facts)) return "remove";
	return "drop";
};
const missingStep = ({ sole, entry }) => {
	if (sole && isNone(entry)) return "leave";
	return "write";
};
const isPutTogether = ({ told, name, shas }, { sha, modified }) => isAnswered(told, {
	key: keyOf(name),
	version: versionOf(shas),
	ours: sha
}, modified);
const differentStep = (facts, local) => {
	if (isUntouched(facts)) return "write";
	if (facts.sole && isNone(facts.entry) || isPutTogether(facts, local)) return "mine";
	return "conflict";
};
const stepOf = (facts) => {
	const { shas, local } = facts;
	if (isReadonlyArrayEmpty(shas)) return goneStep(facts);
	if (isNone(local)) return missingStep(facts);
	if (versionOf(shas) === local.value.sha) return "settle";
	return differentStep(facts, local.value);
};
const remoteOf = ({ files }, name) => pipe(get(files, name), map(({ remote }) => remote));
const planned = fn(function* planned(tree, manifest, { ignored, sole, told }) {
	const remote = yield* remoteFiles(tree);
	const isLeft = isIgnored(ignored);
	const names = pipe([...keys(remote), ...keys(manifest.files)], dedupe, filter$1((name) => !isLeft(name)), filter$1((name) => {
		const now = versionOf(remote[name] ?? []);
		return !contains$1(remoteOf(manifest, name), now);
	}));
	const locals = yield* localFiles(names);
	return pipe(names, map$1((name) => {
		const known = {
			name,
			shas: remote[name] ?? [],
			entry: get(manifest.files, name),
			local: get(locals, name)
		};
		return {
			...known,
			step: stepOf({
				...known,
				told,
				sole
			})
		};
	}));
});
const keepMasked = fn(function* keepMasked({ name, entry, local }, file) {
	const fs = yield* FileSystem;
	const path = yield* Path;
	const known = exists(entry, (before) => before.remote === before.local);
	if (isNone(local) || known) return;
	const spare = yield* inHome(REPLACED_FOLDER, name);
	yield* fs.makeDirectory(path.dirname(spare), { recursive: true });
	yield* fs.copyFile(file, spare);
});
const incomingFile = (name) => inHome(INCOMING_FOLDER, FILES, name);
const ownFile = fn(function* ownFile(name) {
	const path = yield* Path;
	const root = yield* projectFiles;
	return path.join(root, name);
});
const targetOf = ({ step, name }) => {
	if (step === "conflict") return incomingFile(name);
	return ownFile(name);
};
const carryOut = fn(function* carryOut(directory, plan) {
	const fs = yield* FileSystem;
	const file = yield* ownFile(plan.name);
	if (plan.step === "write" || plan.step === "remove") yield* keepMasked(plan, file);
	if (plan.step === "remove") yield* fs.remove(file, { force: true });
	if (plan.step === "write" || plan.step === "conflict") {
		const target = yield* targetOf(plan);
		yield* writeBlobs(directory, plan.shas, target);
	}
});
const carryOutAll = fn(function* carryOutAll(directory, plans) {
	const needed = pipe(plans, filter$1(({ step }) => step === "write" || step === "conflict"), flatMap(({ shas }) => shas));
	yield* fetchBlobs(directory, needed);
	yield* forEach(plans, (plan) => carryOut(directory, plan), {
		concurrency: 8,
		discard: true
	});
});
const entriesAfter = fn(function* entriesAfter(plans) {
	const written = pipe(plans, filter$1(({ step }) => step === "write"), map$1(({ name }) => name));
	const locals = yield* localFiles(written);
	return pipe(plans, filter$1(({ step }) => step === "write" || step === "settle" || step === "mine"), map$1(({ name, step, shas, local }) => {
		const remote = versionOf(shas);
		if (step === "mine") return [name, {
			remote,
			local: ""
		}];
		const now = orElse$2(get(locals, name), () => local);
		return [name, {
			remote,
			local: match$1(now, {
				onNone: () => "",
				onSome: ({ sha }) => sha
			})
		}];
	}), fromEntries);
});
const conflictsIn = fn(function* conflictsIn(plans) {
	const clashing = pipe(plans, filter$1(({ step }) => step === "conflict"));
	return yield* forEach(clashing, fnUntraced(function* clash({ name, shas, local }) {
		return {
			name,
			theirs: yield* incomingFile(name),
			ours: match$1(local, {
				onNone: () => "",
				onSome: ({ sha }) => sha
			}),
			key: keyOf(name),
			version: versionOf(shas)
		};
	}), { concurrency: 8 });
});
const settlePlans = fn(function* settlePlans(before, plans, ignored) {
	const gone = pipe(plans, filter$1(({ step }) => step === "drop" || step === "remove"), map$1(({ name }) => name));
	const added = yield* entriesAfter(plans);
	const kept = pipe(before.files, filter$2((_entry, name) => !contains(gone, name)));
	const manifest = {
		...before,
		files: {
			...kept,
			...added
		},
		ignored
	};
	yield* writeManifest(manifest);
	return manifest;
});
const pullFiles = fn(function* pullFiles(draft, home, ignored) {
	const before = yield* readManifest(home.project);
	const told = yield* readTold();
	if (isNone(draft.tree.commit)) return {
		manifest: before,
		conflicts: [],
		told
	};
	const state = yield* readState(draft);
	const sole = !isShared$1(state, home);
	const plans = yield* planned(draft.tree, before, {
		told,
		ignored,
		sole
	});
	yield* carryOutAll(draft.tree.directory, plans);
	return {
		manifest: yield* settlePlans(before, plans, ignored),
		conflicts: yield* conflictsIn(plans),
		told
	};
});
const settleFiles = fn(function* settleFiles(tree, { project, at, hashes }) {
	const remote = yield* remoteFiles(tree);
	const manifest = yield* readManifest(project);
	const sent = pipe(toEntries(hashes), map$1(([name, local]) => [name, {
		remote: versionOf(remote[name] ?? []),
		local
	}]), fromEntries);
	const files = pipe({
		...manifest.files,
		...sent
	}, filter$2((_entry, name) => has$1(remote, name)));
	yield* writeManifest({
		...manifest,
		at,
		files
	});
});
const LIMIT = "20 seconds";
const arrive = fn(function* arrive(draft, home, ignored) {
	const { conflicts, told } = yield* pullFiles(draft, home, ignored);
	const pages = yield* meetPages(draft, home.self, told);
	yield* layOut(draft, home, {
		pages,
		conflicts
	});
	return pipe([...pages, ...conflicts], map$1(({ key }) => key));
});
const synced = fn(function* synced(home) {
	const { at, files, ignored } = yield* readManifest(home.project);
	if (at === "" && isEmptyReadonlyRecord(files)) return;
	const directory = yield* openRepository(home.repository);
	const draft = yield* openBranch(directory, home.project);
	yield* adopt(draft);
	yield* arrive(draft, home, ignored);
});
const syncNow = fn(function* syncNow(home) {
	yield* synced(home).pipe(timeout(LIMIT), ignore({ log: "Debug" }));
});
const taggedError$1 = TaggedError;
var NoProject = class extends taggedError$1()("NoProject", { message: String$3 }) {};
const joined = fn(function* joined(directory, home, absorbs) {
	const { project, self } = home;
	const draft = yield* openBranch(directory, project);
	if (isNone(draft.tree.commit)) return yield* NoProject.make({ message: `${home.repository} \u306B ${project} \u304C\u7121\u3044\u3002` });
	const state = yield* enroll(draft, home, none());
	yield* when(absorb(directory, draft, self), succeed$1(absorbs));
	yield* writeReadme(draft, state);
	const change = {
		project,
		files: draft.changed(),
		message: `${self} \u3092\u3064\u306A\u3050`
	};
	const saved = yield* saveBranch(draft, change);
	return {
		name: state.name,
		saved
	};
});
fn(function* joinProject(home) {
	const directory = yield* openRepository(home.repository);
	const before = yield* readHome();
	const absorbs = exists(before, ({ project }) => project !== home.project);
	const { name, saved } = yield* joined(directory, home, absorbs).pipe(retry(retryRejected));
	yield* writeHome(home);
	yield* joinCatalog(directory, home).pipe(retry(retryRejected));
	const { ignored } = yield* leftOut(directory);
	const arriving = yield* arrive(saved, home, ignored);
	const others = yield* othersIndex();
	return {
		name,
		others: getOrElse(others, () => ""),
		arriving
	};
});
const QUOTES = [
	"'",
	"\"",
	"`"
];
const SPACES = [
	" ",
	"\n",
	"	"
];
const OPERATORS = [
	";",
	"&",
	"|",
	"<",
	">",
	"(",
	")",
	"{",
	"}",
	"*",
	"?",
	"\\",
	","
];
const LINE_END = "\n";
const PARENT = "..";
const CLOSING_OFFSET = -1;
const upTo = (ends, text) => pipe(fromIterable(text), takeWhile((char) => !contains(ends, char)), join(""));
const nameAfter = (before, text) => {
	const quote = slice(CLOSING_OFFSET)(before);
	return match(contains(QUOTES, quote), {
		onTrue: () => upTo([quote, LINE_END], text),
		onFalse: () => upTo([
			...QUOTES,
			...SPACES,
			...OPERATORS
		], text)
	});
};
const namesInText = (root) => (text) => {
	const parts = split(`${root}/`)(text);
	return pipe(zip(parts, tailNonEmpty(parts)), map$1(([before, after]) => nameAfter(before, after)));
};
const mentionedFiles = fn(function* mentionedFiles(events) {
	const path = yield* Path;
	const root = yield* projectFiles;
	return pipe(events, filter$1(isTool), filter$1(({ failed }) => !failed), flatMap(({ input }) => stringsIn(input)), flatMap(namesInText(root)), map$1((name) => path.relative(root, path.join(root, name))), filter$1(isNonEmpty), filter$1((name) => !startsWith(PARENT)(name) && !startsWith(".cpe-claude-project-expander")(name)), dedupe);
});
const LARGEST = 0x6400000;
const CLOCK_DIFFERENCE = { minutes: 1 };
const NOT_COPIED = [
	OWN_FOLDER,
	".git",
	NODE_MODULES_DIRECTORY
];
const nothing = [];
const modifiedAt = ({ mtime }) => pipe(mtime, map((time) => formatIso(makeUnsafe(time))), getOrElse(() => ""));
const statOf = fn(function* statOf(root, name) {
	const fs = yield* FileSystem;
	const path = yield* Path;
	return yield* fs.stat(path.join(root, name)).pipe(tapError(logDebug), option);
});
const innerNames = fn(function* innerNames(root, name) {
	const path = yield* Path;
	const names = yield* namesIn$1(path.join(root, name));
	return pipe(names, difference(NOT_COPIED), map$1((inner) => path.join(name, inner)));
});
const filesUnder = fn(function* walkFiles(root, name, ignored) {
	if (isIgnored(ignored)(name)) return nothing;
	const info = yield* statOf(root, name);
	if (isSome(info) && info.value.type === "File") return [{
		name,
		size: Number(info.value.size),
		modified: modifiedAt(info.value)
	}];
	if (isNone(info) || info.value.type !== "Directory") return nothing;
	const names = yield* innerNames(root, name);
	const found = yield* forEach(names, (inner) => filesUnder(root, inner, ignored), { concurrency: 8 });
	return flatten(found);
});
const copyFile = fn(function* copyFile(draft, root, name) {
	const fs = yield* FileSystem;
	const path = yield* Path;
	const bytes = yield* fs.readFile(path.join(root, name)).pipe(tapError(logDebug), option);
	if (isSome(bytes)) yield* draft.set(`${FILES}/${name}`, bytes.value);
});
const removeSaved = fn(function* removeSaved(draft, name) {
	const saved = yield* namesUnder(draft.tree, FILES);
	const files = pipe(saved, filter$1((file) => isIgnored([`${FILES}/${name}`])(wholeName(file))));
	yield* forEach(files, (file) => draft.remove(file), {
		concurrency: 1,
		discard: true
	});
});
const removeMissing = fn(function* removeMissing(draft, root, name) {
	const fs = yield* FileSystem;
	const path = yield* Path;
	if (yield* fs.exists(path.join(root, name))) return;
	yield* removeSaved(draft, name);
});
const sinceOf = ({ at: before }) => pipe(make$3(before), map((at) => at.pipe(subtract(CLOCK_DIFFERENCE), formatIso)), getOrElse(() => ""));
const changedFiles = fn(function* changedFiles({ manifest, ignored, unsettled }) {
	const root = yield* projectFiles;
	const names = yield* namesIn$1(root);
	const found = yield* forEach(difference(names, NOT_COPIED), (name) => filesUnder(root, name, ignored), { concurrency: 4 });
	const since = sinceOf(manifest);
	return pipe(flatten(found), filter$1(({ name }) => !contains(unsettled, name)), filter$1(({ name, modified }) => modified >= since || localOf(manifest, name) === ""));
});
const copyChanged = fn(function* copyChanged(draft, copying) {
	const root = yield* projectFiles;
	const changed = yield* changedFiles(copying);
	const small = pipe(changed, filter$1(({ size }) => size <= LARGEST), map$1(({ name }) => name));
	const locals = yield* localFiles(small);
	const hashes = pipe(locals, map$3(({ sha }) => sha), filter$2((sha, name) => localOf(copying.manifest, name) !== sha));
	yield* forEach(keys(hashes), (name) => copyFile(draft, root, name), {
		concurrency: 8,
		discard: true
	});
	return {
		large: pipe(changed, filter$1(({ size }) => size > LARGEST), map$1(({ name, size }) => [name, size]), fromEntries),
		hashes
	};
});
const removeDeleted = fn(function* removeDeleted(draft, events) {
	const root = yield* projectFiles;
	const names = yield* mentionedFiles(events);
	yield* forEach(names, (name) => removeMissing(draft, root, name), {
		concurrency: 1,
		discard: true
	});
});
const copyFiles = fn(function* copyFiles(draft, copying) {
	const { large, hashes } = yield* copyChanged(draft, copying);
	yield* removeDeleted(draft, copying.events);
	yield* forEach(copying.ignored, (name) => removeSaved(draft, name), {
		concurrency: 1,
		discard: true
	});
	yield* addSkipped(draft, large, copying.ignored);
	return hashes;
});
const filesOf = (job, { manifest, conflicts }) => ({
	...job,
	manifest,
	unsettled: pipe(conflicts, map$1((conflict) => conflict.name))
});
const fill = fn(function* fill(draft, job, pulled) {
	const { self, repository } = job.home;
	const state = yield* enroll(draft, job.home, job.name);
	const turned = yield* applyWaiting(draft, {
		project: self,
		withheld: job.withheld
	});
	const incoming = yield* meetPages(draft, self, pulled.told);
	const hashes = yield* copyFiles(draft, filesOf(job, pulled));
	yield* putPatches(draft, {
		...job,
		except: repository
	});
	yield* writeReadme(draft, state);
	return {
		state,
		waiting: yield* waitingPages(draft, self),
		turned,
		incoming,
		hashes
	};
});
const attempt$1 = fn(function* attempt(directory, job) {
	const { project } = job.home;
	const at = yield* nowIso;
	const draft = yield* openBranch(directory, project);
	const pulled = yield* pullFiles(draft, job.home, job.ignored);
	const filled = yield* fill(draft, job, pulled);
	const files = yield* job.redact(draft.changed());
	const message = `${job.thread} \u306E\u52D5\u304D\u3092\u6B8B\u3059`;
	const saved = yield* saveBranch(draft, {
		project,
		files,
		message
	});
	yield* settleFiles(saved.tree, {
		project,
		at,
		hashes: filled.hashes
	});
	return {
		...filled,
		saved,
		conflicts: pulled.conflicts
	};
});
fn(function* publish(session) {
	const { home } = session;
	const directory = yield* openRepository(home.repository);
	const left = yield* leftOut(directory);
	const filled = yield* attempt$1(directory, {
		...session,
		...left
	}).pipe(retry(retryRejected));
	const done = pipe(filled.turned, map$1(({ file }) => file));
	yield* discard(done);
	yield* layOut(filled.saved, home, {
		pages: filled.incoming,
		conflicts: filled.conflicts
	});
	yield* updateCatalog(directory, home, filled).pipe(retry(retryRejected));
	const file = yield* inHome(WAITING_FILE);
	yield* writeText(file, pretty(filled.waiting));
});
const PRIVATE = "private";
const taggedError = TaggedError;
var NoStorage = class extends taggedError()("NoStorage", { message: String$3 }) {};
const privateStorage = fn(function* privateStorage() {
	const repository = yield* readStorage().pipe(flatMap$1(fromOption), catchTag("NoSuchElementError", () => NoStorage.make({ message: "\u4FDD\u5B58\u5148\u306E\u30EA\u30DD\u30B8\u30C8\u30EA\u304C\u6C7A\u307E\u3063\u3066\u3044\u306A\u3044\u3002\u30B9\u30AD\u30EB cpe-claude-project-expander:prepare-storage \u3067\u6C7A\u3081\u308B\u3002" })));
	const visibility = yield* run("gh", [
		"api",
		`repos/${repository}`,
		"--jq",
		".visibility"
	]);
	if (trim(visibility) !== PRIVATE) return yield* NoStorage.make({ message: `${repository} \u306F private \u3067\u306F\u306A\u3044\u3002` });
	return repository;
});
fn(function* registerProject(self) {
	const repository = yield* privateStorage();
	yield* writeHome({
		project: self,
		self,
		repository
	});
	return repository;
});
const PROJECT_SESSION = "1";
const START_THREAD = "mcp__hearthbot__start_thread";
const kindFrom = (tools) => pipe(split(",")(tools), map$1(trim), contains(START_THREAD), match({
	onTrue: () => "coordinator",
	onFalse: () => "thread"
}));
const sessionKind = fn(function* sessionKind() {
	const project = yield* String$4("CLAUDE_CODE_PROJECTS_SESSION").pipe(withDefault(""));
	const tools = yield* String$4("CLAUDE_CODE_TERMINAL_MCP_TOOLS").pipe(withDefault(""));
	return match(project === PROJECT_SESSION, {
		onTrue: () => kindFrom(tools),
		onFalse: () => "other"
	});
});
const attempt = fn(function* attempt(directory, { project }, { thread, by }) {
	const draft = yield* openBranch(directory, project);
	const state = yield* adopt(draft);
	yield* takeThread(draft, {
		thread,
		by
	});
	if (isSome(state)) yield* writeReadme(draft, state.value);
	const message = `${by} \u304C ${thread} \u3092\u7D9A\u3051\u308B`;
	yield* saveBranch(draft, {
		project,
		files: draft.changed(),
		message
	});
});
fn(function* continueThread(home, taking) {
	const directory = yield* openRepository(home.repository);
	yield* attempt(directory, home, taking).pipe(retry(retryRejected));
});
export { readStorage as C, defineHook as D, addContext as E, runHook as O, readSession as S, writeSession as T, UNSURE_FILE as _, takenBy as a, nowIso as b, tellOnce as c, changedInstructions as d, discard as f, withoutImages as g, putTurn as h, othersIndex as i, match as k, CHAT as l, keepPending as m, syncNow as n, repeatedFailure as o, gatherPending as p, readIncoming as r, INSTRUCTIONS as s, sessionKind as t, addressOf as u, WAITING_FILE as v, readText as w, readHome as x, inHome as y };
