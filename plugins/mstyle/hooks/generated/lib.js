import { n as __exportAll, r as __toESM, t as __commonJSMin } from "./rolldown-runtime.js";
import { $a as Service, Aa as tailNonEmpty, Ba as getSuccess, Bo as mapInput, Bt as tap, Co as map$1, Da as some$1, Do as some, Eo as orElse$2, Es as isNotUndefined, F as flatMap, Fs as isTruthy, Gi as drop, Ha as isResult, Hi as chunksOf, Ht as tapError, Is as isUndefined, It as succeed, Ja as try_, K as gen, Ki as dropWhile, Kt as transposeOption, L as fn, La as fail, Ma as takeWhile, Mt as scoped, N as filter$2, Na as zip, Ns as isString, Oo as toArray, P as filterOrFail, Po as flip, Qa as Reference, Qi as findFirstIndex, Rs as not, Rt as suspend, Si as encode, St as reduce$1, T as die, Ta as reduce, To as none, Ua as isSuccess, Ui as contains, Vs as ownEnumerableKeys, W as fromOption, Wi as dedupe, Ws as pipeArguments, Xi as filter$1, Yi as every$1, Zi as findFirst, _a as map$2, _o as getOrElse, _t as provide, aa as groupBy, b as catchTag, ba as matchLeft, bn as effect, bo as isSome, ca as isArray, co as all$1, da as isReadonlyArrayEmpty, do as filter, ea as flatMap$2, fa as isReadonlyArrayNonEmpty, fc as pipe, fo as firstSomeOf, go as fromUndefinedOr, gt as promise, ha as lastNonEmpty, ho as fromNullishOr, ht as orElseSucceed, ia as getSomes, ja as take, jo as Number$1, ka as sortWith, lc as identity, lo as contains$1, ma as last, mo as flatMapNullishOr, mt as orDie, na as fromIterable, oa as head, pa as join, po as flatMap$1, pt as option, q as ignore, qa as succeed$1, qo as PipeInspectableProto, ra as get$1, rt as mapError, sa as headNonEmpty, sc as dual, ta as flatten, tt as map, uo as exists, va as mapAccum, wa as range, wo as match, xa as matchRight, xo as liftPredicate, xs as isBoolean, yo as isNone, ys as hasProperty, z as forEach, zt as sync } from "./PlatformError.js";
import { $ as fromJsonString, $t as toLowerCase, Bt as indexOf, C as option$1, D as ArraySchema, E as withDefault, F as Literals, G as Union, Gt as padStart, H as TaggedError, Ht as isNonEmpty, I as NonEmptyArray, J as decodeEffect, Jt as slice, K as Unknown, Kt as replace, L as NullOr, Lt as codePointAt, N as Finite, Nt as formatIso, O as Boolean$1, P as Literal, Pt as now, R as Record, Rt as endsWith, S as map$4, Sn as values, Ut as lastIndexOf, V as Struct, Vt as isEmpty, Wt as length, X as decodeUnknownOption, Xt as startsWith, Y as decodeUnknownEffect, Yt as split, Z as encodeEffect, Zt as takeLeft, _n as keys, a as SqlClient, an as isGreaterThan, at as optionalKey, bn as set, ct as withDecodingDefaultKey, en as toUpperCase, et as is, gn as isEmptyRecord, in as clamp, it as optional, mn as get$2, nn as trimEnd$1, nt as makeFilter, on as isLessThan, pn as filter$3, q as check, qt as replaceAll, r as toSchemaStore, rn as trimStart, rt as mutable, sn as max, t as KeyValueStore, tn as trim, vn as map$3, xn as toEntries, y as String$3, yn as remove, z as String$2, zt as includes } from "./KeyValueStore.js";
import { c as textOf$2, l as withoutLeadingNewline, n as localStore, o as attributeOf, s as baseName$4 } from "./local-state-dda0a95d.js";
import { L as make$1, S as run, h as make$2, i as decodeText, r as FileSystem, y as mkString } from "./NodeFileSystem.js";
import { E as error, S as Stdio, _ as isParam, f as make$3, g as argumentKind, h as String$4, p as provide$1, r as make$4, s as ChildProcessSpawner, v as variadic$1 } from "./ChildProcess.js";
import { i as Path } from "./NodePath.js";
import { enableCompileCache, setSourceMapsSupport } from "node:module";
import { homedir } from "node:os";
import { execFileSync } from "node:child_process";
enableCompileCache();
setSourceMapsSupport(true, { nodeModules: true });
const { launch } = await import("./run-main-43912fc3.js");
const start = launch;
const WebCrypto = Reference("effect/crypto/WebCrypto", { defaultValue: () => globalThis.crypto });
const subtleUnavailable = () => new Error("crypto.subtle is unavailable; browsers expose it only in secure contexts");
const webCryptoDigest = (crypto, algorithm, data) => {
	const implementation = algorithm.implementation;
	if (implementation !== void 0) return sync(() => implementation(data));
	return suspend(() => {
		const subtle = crypto?.subtle;
		if (subtle === void 0) return die(subtleUnavailable());
		return promise(async () => new Uint8Array(await subtle.digest(algorithm.name, data)));
	});
};
const sha256 = {
	name: "SHA-256",
	outputLength: 32,
	implementation: void 0
};
var Digest = class extends Service()("effect/crypto/Digest") {};
const layerWebCrypto = effect(Digest, WebCrypto.use((crypto) => succeed({
	digest: (algorithm, data) => webCryptoDigest(crypto, algorithm, data),
	digestHex: (algorithm, data) => map(webCryptoDigest(crypto, algorithm, data), encode)
})));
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
		if (_case._tag === "When" && _case.guard(this.provided) === true) return makeValueMatcher(this.provided, succeed$1(_case.evaluate(this.provided)));
		else if (_case._tag === "Not" && _case.guard(this.provided) === false) return makeValueMatcher(this.provided, succeed$1(_case.evaluate(this.provided)));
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
const value$2 = (i) => makeValueMatcher(i, fail(i));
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
			if (matches(_case, input)) return succeed$1(forwardArgs ? _case.evaluate(input, ...args) : _case.evaluate(input));
			return fail(input);
		};
	}
	return (...args) => {
		const input = self.select(...args);
		for (let i = 0; i < len; i++) {
			const _case = self.cases[i];
			if (matches(_case, input)) return succeed$1(forwardArgs ? _case.evaluate(input, ...args) : _case.evaluate(input));
		}
		return fail(input);
	};
};
const value$1 = value$2;
const when$1 = when$2;
const discriminators = discriminators$1;
const orElse = orElse$1;
const RefProto = {
	["~effect/Ref"]: { _A: identity },
	...PipeInspectableProto,
	toJSON() {
		return {
			_id: "Ref",
			ref: this.ref
		};
	}
};
const makeUnsafe = (value) => {
	const self = Object.create(RefProto);
	self.ref = make$1(value);
	return self;
};
const make = (value) => sync(() => makeUnsafe(value));
const get = (self) => sync(() => self.ref.current);
const update = dual(2, (self, f) => sync(() => {
	self.ref.current = f(self.ref.current);
}));
const findAll = (options) => {
	const encodeRequest = encodeEffect(options.Request);
	const decode = decodeUnknownEffect(mutable(ArraySchema(options.Result)));
	return (request) => flatMap(flatMap(encodeRequest(request), options.execute), decode);
};
const String$1 = (name) => String$4(argumentKind, name);
const variadic = dual((args) => isParam(args[0]), (self, options) => variadic$1(self, options));
const deny = (reason) => ({ hookSpecificOutput: {
	hookEventName: "PreToolUse",
	permissionDecision: "deny",
	permissionDecisionReason: reason
} });
const addContext = (event, text) => ({ hookSpecificOutput: {
	hookEventName: event,
	additionalContext: text
} });
const defineHook = (hook) => hook;
const baseFields = {
	session_id: String$2,
	transcript_path: String$2,
	cwd: String$2,
	prompt_id: optionalKey(String$2),
	permission_mode: optionalKey(String$2),
	agent_id: optionalKey(String$2),
	agent_type: optionalKey(String$2),
	effort: Struct({ level: String$2 }).pipe(optionalKey),
	model: optionalKey(String$2),
	context_window: Struct({ context_window_size: Finite }).pipe(optionalKey)
};
const McpServerProvenance = Struct({
	name: String$2,
	source: String$2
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
	toolName: String$2,
	ruleContent: optionalKey(String$2)
});
const rulesFields = {
	rules: ArraySchema(PermissionRuleValue),
	behavior: PermissionBehavior,
	destination: PermissionUpdateDestination
};
const directoriesFields = {
	directories: ArraySchema(String$2),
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
	id: String$2,
	type: String$2,
	status: String$2,
	description: String$2,
	command: optionalKey(String$2),
	agent_type: optionalKey(String$2),
	server: optionalKey(String$2),
	tool: optionalKey(String$2),
	name: optionalKey(String$2)
});
const SessionCronSummary = Struct({
	id: String$2,
	schedule: String$2,
	recurring: Boolean$1,
	prompt: String$2
});
const ElicitationAction = Literals([
	"accept",
	"decline",
	"cancel"
]);
const ElicitationMode = Literals(["form", "url"]);
const JsonObject$1 = Record(String$2, Unknown);
const CompactTrigger = Literals(["manual", "auto"]);
const OptionalString$5 = optionalKey(String$2);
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
	media_type: OptionalString$5,
	file_path: OptionalString$5
}).pipe(ArraySchema, optionalKey);
const BatchedToolCall = Struct({
	tool_name: String$2,
	tool_input: Unknown,
	tool_use_id: String$2,
	tool_response: optionalKey(Unknown)
});
const SkillCommand = Struct({ command: String$2 });
const toolCall = {
	tool_name: String$2,
	tool_input: Unknown,
	tool_use_id: String$2,
	mcp_server: OptionalMcpServer
};
const modelSwitch = {
	from_model: String$2,
	to_model: String$2,
	requested_model: String$2.pipe(NullOr),
	context_tokens: Finite,
	prompt_cache_warm: Boolean$1,
	cache_ttl: Literals(["5m", "1h"]),
	estimated_cache_write_usd: Finite,
	pricing: Literals([
		"configured",
		"catalog",
		"default"
	])
};
const stopping = {
	stop_hook_active: Boolean$1,
	last_assistant_message: OptionalString$5,
	background_tasks: BackgroundTaskSummary.pipe(ArraySchema, optionalKey),
	session_crons: SessionCronSummary.pipe(ArraySchema, optionalKey)
};
const subagent = {
	agent_id: String$2,
	agent_type: String$2
};
const task = {
	task_id: String$2,
	task_subject: String$2,
	task_description: OptionalString$5,
	teammate_name: OptionalString$5,
	team_name: OptionalString$5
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
	agent_transcript_path: String$2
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
		error: String$2,
		is_interrupt: optionalKey(Boolean$1),
		duration_ms: OptionalFinite$1
	}),
	PostToolBatch: event("PostToolBatch", { tool_calls: ArraySchema(BatchedToolCall) }),
	Notification: event("Notification", {
		message: String$2,
		title: OptionalString$5,
		notification_type: String$2
	}),
	UserPromptSubmit: event("UserPromptSubmit", {
		prompt: String$2,
		source: PromptSource,
		session_title: OptionalString$5,
		attachments: PromptAttachments
	}),
	UserPromptExpansion: event("UserPromptExpansion", {
		expansion_type: Literals(["slash_command", "mcp_prompt"]),
		command_name: String$2,
		command_args: String$2,
		command_source: OptionalString$5,
		prompt: String$2
	}),
	SessionStart: event("SessionStart", {
		source: Literals([
			"startup",
			"resume",
			"clear",
			"compact",
			"fork"
		]),
		session_title: OptionalString$5,
		seconds_since_last_response: OptionalFinite$1,
		context_tokens: OptionalFinite$1,
		prompt_cache_likely_expired: optionalKey(Boolean$1),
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
		error_details: OptionalString$5,
		last_assistant_message: OptionalString$5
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
		custom_instructions: String$2.pipe(NullOr)
	}),
	PostCompact: event("PostCompact", {
		trigger: CompactTrigger,
		compact_summary: String$2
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
		tool_name: String$2,
		tool_input: Unknown,
		permission_suggestions: PermissionUpdate.pipe(ArraySchema, optionalKey),
		mcp_server: OptionalMcpServer
	}),
	PermissionDenied: event("PermissionDenied", {
		...toolCall,
		reason: String$2
	}),
	Setup: event("Setup", { trigger: Literals(["init", "maintenance"]) }),
	TeammateIdle: event("TeammateIdle", {
		teammate_name: String$2,
		team_name: String$2
	}),
	TaskCreated: event("TaskCreated", task),
	TaskCompleted: event("TaskCompleted", task),
	Elicitation: event("Elicitation", {
		mcp_server_name: String$2,
		message: String$2,
		mode: ElicitationMode.pipe(optionalKey),
		url: OptionalString$5,
		elicitation_id: OptionalString$5,
		requested_schema: JsonObject$1.pipe(optionalKey)
	}),
	ElicitationResult: event("ElicitationResult", {
		mcp_server_name: String$2,
		elicitation_id: OptionalString$5,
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
		file_path: OptionalString$5
	}),
	WorktreeCreate: event("WorktreeCreate", { name: String$2 }),
	WorktreeRemove: event("WorktreeRemove", { worktree_path: String$2 }),
	InstructionsLoaded: event("InstructionsLoaded", {
		file_path: String$2,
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
		globs: String$2.pipe(ArraySchema, optionalKey),
		trigger_file_path: OptionalString$5,
		parent_file_path: OptionalString$5
	}),
	CwdChanged: event("CwdChanged", {
		old_cwd: String$2,
		new_cwd: String$2
	}),
	FileChanged: event("FileChanged", {
		file_path: String$2,
		event: Literals([
			"change",
			"add",
			"unlink"
		])
	}),
	DirectoryAdded: event("DirectoryAdded", {
		directory: String$2,
		source: Literals(["slash_command", "register_repo_root"])
	}),
	MessageDisplay: event("MessageDisplay", {
		turn_id: String$2,
		message_id: String$2,
		index: Finite,
		final: Boolean$1,
		delta: String$2
	}),
	PreSkillShellCommand: event("PreSkillShellCommand", {
		tool_name: String$2,
		tool_input: SkillCommand,
		tool_use_id: String$2,
		command_name: String$2,
		command_source: OptionalString$5,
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
const matcherNames = (matcher) => pipe(liftPredicate(matcher, (text) => NAME_LIST.test(text)), map$1(split(NAME_SEPARATOR)), map$1(map$2(trim)));
const FLAGS = ["u", ""];
const regexOf = (matcher) => pipe(FLAGS, map$2((flags) => getSuccess(try_(() => new RegExp(matcher, flags)))), firstSomeOf);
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
const JsonObject = Record(String$2, Unknown);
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
const OptionalString$4 = optionalKey(String$2);
const OptionalBoolean$2 = optionalKey(Boolean$1);
const OptionalUnknown = optionalKey(Unknown);
const OptionalObject = JsonObject.pipe(optionalKey);
const AllowRequest = Struct({
	behavior: Literal("allow"),
	updatedInput: OptionalObject,
	updatedPermissions: PermissionUpdate.pipe(ArraySchema, optionalKey)
});
const DenyRequest = Struct({
	behavior: Literal("deny"),
	message: OptionalString$4,
	interrupt: OptionalBoolean$2
});
const context = { additionalContext: OptionalString$4 };
const watch = { watchPaths: String$2.pipe(ArraySchema, optionalKey) };
const elicitation = {
	action: ElicitationAction.pipe(optionalKey),
	content: OptionalObject
};
const OptionalDecision = PermissionDecision.pipe(optionalKey);
const HookSpecificOutputs = {
	PreToolUse: specific("PreToolUse", {
		permissionDecision: OptionalDecision,
		permissionDecisionReason: OptionalString$4,
		updatedInput: OptionalObject,
		...context
	}),
	PostToolUse: specific("PostToolUse", {
		...context,
		classifierContext: OptionalString$4,
		updatedToolOutput: OptionalUnknown,
		updatedMCPToolOutput: OptionalUnknown
	}),
	PostToolUseFailure: specific("PostToolUseFailure", context),
	PostToolBatch: specific("PostToolBatch", context),
	Notification: specific("Notification", context),
	UserPromptSubmit: specific("UserPromptSubmit", {
		...context,
		sessionTitle: OptionalString$4,
		suppressOriginalPrompt: OptionalBoolean$2
	}),
	UserPromptExpansion: specific("UserPromptExpansion", {
		...context,
		suppressOriginalPrompt: OptionalBoolean$2
	}),
	SessionStart: specific("SessionStart", {
		...context,
		...watch,
		initialUserMessage: OptionalString$4,
		sessionTitle: OptionalString$4,
		reloadSkills: OptionalBoolean$2
	}),
	Setup: specific("Setup", context),
	Stop: specific("Stop", context),
	SubagentStart: specific("SubagentStart", context),
	SubagentStop: specific("SubagentStop", context),
	PreModelSwitch: specific("PreModelSwitch", {
		permissionDecision: PermissionBehavior.pipe(optionalKey),
		permissionDecisionReason: OptionalString$4
	}),
	PostModelSwitch: specific("PostModelSwitch", context),
	PermissionRequest: specific("PermissionRequest", { decision: Union([AllowRequest, DenyRequest]) }),
	PermissionDenied: specific("PermissionDenied", { retry: OptionalBoolean$2 }),
	Elicitation: specific("Elicitation", elicitation),
	ElicitationResult: specific("ElicitationResult", elicitation),
	CwdChanged: specific("CwdChanged", watch),
	FileChanged: specific("FileChanged", watch),
	WorktreeCreate: specific("WorktreeCreate", { worktreePath: String$2 }),
	MessageDisplay: specific("MessageDisplay", { displayContent: OptionalString$4 }),
	PreSkillShellCommand: specific("PreSkillShellCommand", {
		permissionDecision: OptionalDecision,
		permissionDecisionReason: OptionalString$4,
		updatedInput: OptionalObject
	})
};
const commonFields = {
	continue: OptionalBoolean$2,
	suppressOutput: OptionalBoolean$2,
	stopReason: OptionalString$4,
	decision: Literals(["approve", "block"]).pipe(optionalKey),
	systemMessage: OptionalString$4,
	terminalSequence: OptionalString$4,
	reason: OptionalString$4
};
const HookOutputSchema = Struct({
	...commonFields,
	hookSpecificOutput: Union(values(HookSpecificOutputs)).pipe(optionalKey)
});
const CommandHandler = Struct({
	type: Literal("command"),
	command: String$2,
	timeout: optionalKey(Finite)
});
const MatchedHandlers = Struct({
	matcher: optionalKey(String$2),
	hooks: ArraySchema(CommandHandler)
});
const Handlers = ArraySchema(CommandHandler).pipe(optionalKey);
const Matched = ArraySchema(MatchedHandlers).pipe(optionalKey);
const AntigravityHookGroupSchema = Struct({
	enabled: optionalKey(Boolean$1),
	SessionStart: Handlers,
	PreToolUse: Matched,
	PostToolUse: Matched,
	PreInvocation: Handlers,
	PostInvocation: Handlers,
	Stop: Handlers
});
const AntigravityHooksFileSchema = Record(String$2, AntigravityHookGroupSchema);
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
const OptionalString$3 = optionalKey(String$2);
const OptionalBoolean$1 = optionalKey(Boolean$1);
const AntigravityToolCall = Struct({
	id: String$2,
	name: String$2,
	args: Record(String$2, Unknown).pipe(optionalKey)
});
const AntigravityInputSchema = Struct({
	hookEventName: String$2,
	conversationId: OptionalString$3,
	workspacePaths: String$2.pipe(ArraySchema, optionalKey),
	transcriptPath: OptionalString$3,
	artifactDirectoryPath: OptionalString$3,
	modelName: OptionalString$3,
	lastUserInput: OptionalString$3,
	cwd: OptionalString$3,
	toolCall: AntigravityToolCall.pipe(optionalKey),
	stepIdx: optionalKey(Finite),
	error: OptionalString$3,
	invocationNum: optionalKey(Finite),
	initialNumSteps: optionalKey(Finite),
	executionNum: optionalKey(Finite),
	terminationReason: OptionalString$3,
	fullyIdle: OptionalBoolean$1,
	continuationActive: OptionalBoolean$1
});
const EventCall$1 = Struct({ hookEventName: String$2 });
const isAntigravityInput = is(EventCall$1);
const MANIFEST_SCHEMA_URL = "https://antigravity.google/schemas/v1/plugin.json";
const OptionalString$2 = optionalKey(String$2);
const Author$1 = Struct({
	name: OptionalString$2,
	email: OptionalString$2,
	url: OptionalString$2
});
const AntigravityManifestSchema = Struct({
	$schema: Literal(MANIFEST_SCHEMA_URL),
	name: String$2,
	description: OptionalString$2,
	version: OptionalString$2,
	author: Author$1.pipe(optionalKey),
	homepage: OptionalString$2,
	repository: OptionalString$2,
	license: OptionalString$2,
	keywords: String$2.pipe(ArraySchema, optionalKey)
});
const OptionalString$1 = optionalKey(String$2);
const SystemStep = Struct({ systemMessage: Struct({ systemMessage: String$2 }) });
const ErrorStep = Struct({ errorMessage: Struct({ userMessage: String$2 }) });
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
	reason: OptionalString$1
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
	return pipe(indexOf(separator)(rest), flatMap$1((at) => {
		const server = slice(START$2, at)(rest);
		const name = slice(at + separator.length)(rest);
		return liftPredicate([server, name], () => isNonEmpty(server) && isNonEmpty(name));
	}));
};
const antigravityToolsOf = (tool) => pipe(get$2(NAMES, tool), orElse$2(() => pipe(splitPrefixed(MCP_PREFIX, MCP_SEPARATOR, tool), map$1(([server, name]) => [LAZY_MCP, `${EAGER_MCP_PREFIX}${server}_${name}`]))), getOrElse(() => []));
const ANY_MCP_TOOL = [LAZY_MCP, ANY_EAGER_MCP];
const stringArg = (args, key) => pipe(get$2(args, key), filter((value) => typeof value === "string"), getOrElse(() => ""));
const eagerMcpName = (tool) => map$1(splitPrefixed(EAGER_MCP_PREFIX, EAGER_MCP_SEPARATOR, tool), ([server, name]) => `${MCP_PREFIX}${server}${MCP_SEPARATOR}${name}`);
const claudeToolOf = (tool, args) => {
	if (tool === LAZY_MCP) return `${MCP_PREFIX}${stringArg(args, "ServerName")}${MCP_SEPARATOR}${stringArg(args, "ToolName")}`;
	return pipe(get$2(CLAUDE_NAMES, tool), orElse$2(() => eagerMcpName(tool)), getOrElse(() => tool));
};
const defined = (entries) => pipe(entries, filter$3(isNotUndefined));
const objectArg = (args, key) => pipe(get$2(args, key), filter((value) => typeof value === "object" && value !== null && !isArray(value)), getOrElse(() => ({})));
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
const USER_PROMPT_SUBMIT = "UserPromptSubmit";
const EVENTS$2 = {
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
const claudeEventOf = (event) => get$2(EVENTS$2, event);
const nonEmpty = (text) => pipe(text, filter(isNonEmpty));
const fieldOf = (key, value) => match(value, {
	onNone: () => ({}),
	onSome: (found) => ({ [key]: found })
});
const cwdOf = (input) => pipe(nonEmpty(fromUndefinedOr(input.cwd)), orElse$2(() => head(input.workspacePaths ?? [])), getOrElse(() => ""));
const toolCallOf$1 = (input) => {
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
	...toolCallOf$1(input),
	tool_response: fieldOf("error", nonEmpty(fromUndefinedOr(input.error)))
});
const FIELDS = {
	SessionStart: (input) => ({
		source: "startup",
		...fieldOf("model", fromUndefinedOr(input.modelName))
	}),
	UserPromptSubmit: (input) => ({ prompt: input.lastUserInput ?? "" }),
	Stop: (input) => ({ stop_hook_active: input.continuationActive ?? false }),
	PreToolUse: toolCallOf$1,
	PostToolUse: responseOf
};
const claudeInputOf = (input, event) => ({
	session_id: input.conversationId ?? "",
	transcript_path: input.transcriptPath ?? "",
	cwd: cwdOf(input),
	hook_event_name: event,
	...pipe(fromUndefinedOr(FIELDS[event]), map$1((fields) => fields(input)), getOrElse(() => ({})))
});
const NEUTRAL$1 = { PreToolUse: ALLOW };
const neutralOutputOf = (event) => NEUTRAL$1[event] ?? SILENT$1;
const specificField = (output, key) => pipe(fromUndefinedOr(output.hookSpecificOutput), filter(hasProperty(key)), map$1((specific) => specific[key]), filter(isString));
const contextOf$1 = (output) => nonEmpty(specificField(output, "additionalContext"));
const injected = (text) => ({ injectSteps: [{ systemMessage: { systemMessage: text } }] });
const terminated = (reason) => ({
	injectSteps: [{ errorMessage: { userMessage: reason } }],
	terminationBehavior: "terminate"
});
const reasonOf$1 = (output) => output.reason ?? output.stopReason ?? "";
const permissionOf = (output) => pipe(specificField(output, "permissionDecision"), flatMap$1((decision) => get$2(DECISIONS, decision)), map$1((decision) => ({
	decision,
	...fieldOf("reason", firstSomeOf([specificField(output, "permissionDecisionReason"), fromUndefinedOr(output.reason)]))
})));
const legacyDecisionOf = (output) => match(liftPredicate(output, ({ decision }) => decision === "block"), {
	onNone: () => ALLOW,
	onSome: (found) => ({
		decision: "deny",
		reason: reasonOf$1(found)
	})
});
const stopAnswer = (input, reason) => match(liftPredicate(input, ({ continuationActive }) => continuationActive === true), {
	onNone: () => ({
		decision: "continue",
		reason
	}),
	onSome: () => SILENT$1
});
const contextAnswer = (output) => match(contextOf$1(output), {
	onNone: () => SILENT$1,
	onSome: injected
});
const blocks = (output) => output.decision === "block" || output.continue === false;
const ANSWERS = {
	PreToolUse: (output) => getOrElse(permissionOf(output), () => legacyDecisionOf(output)),
	UserPromptSubmit: (output, input) => match(liftPredicate(output, blocks), {
		onNone: () => contextAnswer(output, input),
		onSome: (found) => terminated(reasonOf$1(found))
	}),
	SessionStart: contextAnswer,
	Stop: (output, input) => match(liftPredicate(output, ({ decision }) => decision === "block"), {
		onNone: () => SILENT$1,
		onSome: (found) => stopAnswer(input, reasonOf$1(found))
	})
};
const antigravityOutputOf = (event, output, input) => pipe(fromUndefinedOr(ANSWERS[event]), map$1((answer) => answer(output, input)), getOrElse(() => SILENT$1));
const decodeJson$1 = decodeEffect(fromJsonString(Unknown));
const readInput = Stdio.pipe(flatMap((stdio) => stdio.stdin.pipe(decodeText, mkString, orDie)), flatMap(decodeJson$1));
const writeAnswer = (text) => Stdio.pipe(flatMap((stdio) => make$2(text).pipe(run(stdio.stdout()), orDie)));
const schemaOf = (on) => (event) => pipe(fromUndefinedOr(on[event]), map$1(() => HookInputs[event]));
const EVENTS$1 = keys(HookInputs);
const inputSchemaOf = (on) => {
	const pick = schemaOf(on);
	return Union(pipe(EVENTS$1, map$2(pick), getSomes));
};
const answerOf = (output) => output;
const SILENT = "{}";
const encodeAnswer = encodeEffect(fromJsonString(HookOutputSchema));
const EventCall = Struct({
	hook_event_name: Literals(EVENTS$1),
	tool_name: optionalKey(String$2),
	source: optionalKey(String$2)
});
const eventCallOf = decodeUnknownOption(EventCall);
const isClaudeInput = is(Struct({ hook_event_name: String$2 }));
const taggedError$1 = TaggedError;
var ToolNotListed = class extends taggedError$1()("ToolNotListed", {
	event: String$2,
	tool: String$2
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
const matcherAllows = (on, input) => pipe(eventCallOf(input), flatMap$1(({ hook_event_name: event, tool_name: tool, source }) => all$1([pipe(fromUndefinedOr(on[event]), flatMapNullishOr((trigger) => trigger.matcher)), fromUndefinedOr(tool ?? source)])), match({
	onNone: () => true,
	onSome: ([matcher, value]) => matchesOf(matcher)(value)
}));
const decodeAntigravity = decodeUnknownEffect(AntigravityInputSchema);
const encodeAntigravity = encodeEffect(fromJsonString(AntigravityOutputSchema));
const prompts = localStore({
	owner: "agent-effect-plugins",
	name: "pre-invocation"
});
const PromptSeen = fromJsonString(Struct({
	prompt: String$2,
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
			return !pipe(fromUndefinedOr(before), flatMap$1(decodeUnknownOption(PromptSeen)), exists(follows(now)));
		}));
	}).pipe(provide([prompts]), orElseSucceed(() => true));
};
const handleClaude = (hook, raw) => gen(function* handleEvent() {
	const decoded = yield* decodeUnknownEffect(inputSchemaOf(hook.on))(raw);
	const input = yield* filterOrFail(succeed(decoded), isFor(hook.on), notListed);
	const output = yield* hook.run(input);
	const text = yield* encodeAnswer(answerOf(output)).pipe(orDie);
	if (text === SILENT) return;
	yield* writeAnswer(text);
});
const on = (triggers, event) => isSome(fromUndefinedOr(triggers[event]));
const runAntigravity = (hook, input, event) => gen(function* runForAntigravity() {
	const decoded = yield* decodeUnknownEffect(inputSchemaOf(hook.on))(claudeInputOf(input, event));
	if (!isFor(hook.on)(decoded) || !matcherAllows(hook.on, decoded)) return neutralOutputOf(event);
	return yield* hook.run(decoded).pipe(map((output) => antigravityOutputOf(event, answerOf(output), input)));
});
const answerAntigravity = (hook, input, event) => gen(function* answerForAntigravity() {
	if (!on(hook.on, event)) return neutralOutputOf(event);
	if (!(yield* match(liftPredicate(event, (name) => name === "UserPromptSubmit"), {
		onNone: () => succeed(true),
		onSome: () => freshPrompt(hook.entry, input)
	}))) return neutralOutputOf(event);
	return yield* runAntigravity(hook, input, event);
});
const handleAntigravity = (hook, raw) => gen(function* handleForAntigravity() {
	const input = yield* decodeAntigravity(raw);
	const answer = yield* match(claudeEventOf(input.hookEventName), {
		onNone: () => succeed({}),
		onSome: (event) => answerAntigravity(hook, input, event)
	});
	yield* encodeAntigravity(answer).pipe(orDie, flatMap(writeAnswer));
});
const handleHook = (hook) => gen(function* handleInput() {
	const raw = yield* readInput;
	if (isAntigravityInput(raw) && !isClaudeInput(raw)) return yield* handleAntigravity(hook, raw);
	return yield* handleClaude(hook, raw);
});
const UNVERSIONED = { version: "0.0.0" };
const launchWords = { words: String$1("word").pipe(variadic()) };
const runHook = (hook, serviceName) => {
	start(UNVERSIONED, { command: make$3(serviceName, launchWords, () => handleHook(hook)) });
};
const runHookWithServices = (hook, { serviceName, services }) => {
	start(UNVERSIONED, { command: make$3(serviceName, launchWords, () => handleHook(hook)).pipe(provide$1(services)) });
};
const ALL_TOOLS = new Set(["", "*"]);
const MCP_WORD = "mcp";
const when = (condition) => liftPredicate(true, () => condition);
const patternOf = (name) => match(when(contains(ANY_MCP_TOOL, name)), {
	onNone: () => RegExp.escape(name),
	onSome: () => name
});
const anchored = (names) => pipe(liftPredicate(dedupe(names), isReadonlyArrayNonEmpty), map$1((list) => `^(${pipe(list, map$2(patternOf), join("|"))})$`));
const EVERY_TOOL = some(none());
const someMatcher = (names) => map$1(anchored(names), some);
const fromTools = (tools) => someMatcher(pipe(tools, flatMap$2(antigravityToolsOf)));
const fromPattern = (matcher) => {
	const known = pipe(KNOWN_CLAUDE_TOOLS, filter$1(matchesOf(matcher)), flatMap$2(antigravityToolsOf));
	const hasMcp = pipe(matcher, toLowerCase, includes(MCP_WORD));
	const mcp = pipe(when(hasMcp), map$1(() => ANY_MCP_TOOL), getOrElse(() => []));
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
const taggedError = TaggedError;
var HookOutsidePlugin = class extends taggedError()("HookOutsidePlugin", {
	hook: String$2,
	root: String$2
}) {};
const HOOKS_DIR = "hooks/";
const HOOKS_DIR_LENGTH = length(HOOKS_DIR);
const rootOf$1 = (entry) => new URL(".", entry).href;
const moduleIn = (root, hook) => pipe(liftPredicate(hook.entry, startsWith(root)), map$1(slice(root.length)), fromOption, mapError(() => HookOutsidePlugin.make({
	hook: hook.entry,
	root
})));
const triggerOf = (on) => (event) => pipe(fromUndefinedOr(on[event]), map$1((trigger) => [event, trigger]));
const triggersOf = (on) => pipe(keys(HookInputs), map$2(triggerOf(on)), getSomes);
const timeoutOf = (hook, trigger) => firstSomeOf([fromUndefinedOr(trigger.timeout), fromUndefinedOr(hook.timeout)]);
const fromHooksDir = (module) => pipe(liftPredicate(module, startsWith(HOOKS_DIR)), map$1(slice(HOOKS_DIR_LENGTH)), getOrElse(() => `../${module}`));
const sessionStartTimeout = (timeout) => some(pipe(timeout, getOrElse(() => 120), max(120)));
const startsTheSession = (event) => event === "SessionStart";
const installTimeoutOf = (event, timeout) => pipe(liftPredicate(event, startsTheSession), match({
	onNone: () => timeout,
	onSome: () => sessionStartTimeout(timeout)
}));
const PROCESS_MILLIS_PER_SECOND = 900;
const millisOf = (seconds) => String(Math.floor(seconds * PROCESS_MILLIS_PER_SECOND));
const processTimeoutOf = (seconds) => `--process-timeout=${millisOf(seconds)}ms`;
const withinOf = (seconds) => `--within=${millisOf(seconds)}`;
const nodeFlagsOf = (hook, timeout) => [...hook.node ?? [], ...pipe(timeout, map$1(processTimeoutOf), toArray)];
const stopsOnFailure = (hook, event) => hook.onFailure === "block" && !startsTheSession(event);
const installerArgsOf = ({ hook, module, event, timeout }) => {
	const limitOf = match(liftPredicate(event, startsTheSession), {
		onNone: () => withinOf,
		onSome: () => processTimeoutOf
	});
	return [
		fromHooksDir(module),
		...pipe(liftPredicate("--must-run", () => stopsOnFailure(hook, event)), toArray),
		...hook.node ?? [],
		...pipe(timeout, map$1(limitOf), toArray)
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
const installsDependencies = (plugin) => plugin.installDependencies === true;
const needsInstallOnly = (plugin) => installsDependencies(plugin) && !startsSession(plugin.hooks ?? []);
const perHook = (plugin, build) => {
	const root = rootOf$1(plugin.entry);
	const installs = installsDependencies(plugin);
	return forEach(plugin.hooks ?? [], (hook) => build(root, installs && !bundled(hook), hook), { concurrency: 1 });
};
const INSTALL_DEPS_FILE = "hooks/install-deps.sh";
const INSTALL_PATCHES_DIRECTORY = "hooks/patches";
const INSTALLED_PATCHES_DIRECTORY = "patches";
const SCRIPT_HEAD = `#!/bin/sh
set -u
root="\${CLAUDE_PLUGIN_ROOT:-\${PLUGIN_ROOT:-$(dirname "$(dirname "$0")")}}"
data="\${CLAUDE_PLUGIN_DATA:-\${PLUGIN_DATA:-}}"
link="$root/node_modules"
wait_seconds="\${HOOK_DEPS_WAIT_SECONDS:-8}"
export NODE_COMPILE_CACHE="\${NODE_COMPILE_CACHE:-\${data:-$root}/compile-cache}" NODE_USE_ENV_PROXY=1
export NO_PROXY="localhost,127.0.0.1\${NO_PROXY:+,$NO_PROXY}"
spent=0
must_run=""
for word in "$@"; do
  [ "$word" = "--must-run" ] && must_run=1
done

inputs() {
  cat "$root/package.json" "$root/${INSTALL_DEPS_FILE}" "$root"/${INSTALL_PATCHES_DIRECTORY}/* 2>/dev/null
}

skip() {
  if [ -n "$must_run" ]; then
    echo "The hooks of the plugin in $root could not start: $1" >&2
    exit 1
  fi
  message="The hooks of the plugin in $root were skipped, so nothing they add or guard is active: $1"
  echo "$message" >&2
  if [ -n "\${CLAUDE_PLUGIN_ROOT:-}" ]; then
    echo "$message"
  fi
  exit 0
}

`;
const SCRIPT_TAIL = `installed() {
  [ -d "$packages/node_modules" ]
}

install() {
  staging="$data/packages/.staging-$$"
  rm -rf "$staging"
  mkdir -p "$staging"
  cp "$root/package.json" "$staging/package.json"
  workspace > "$staging/pnpm-workspace.yaml"
  if [ -d "$root/${INSTALL_PATCHES_DIRECTORY}" ]; then
    cp -R "$root/${INSTALL_PATCHES_DIRECTORY}" "$staging/${INSTALLED_PATCHES_DIRECTORY}"
  fi
  if pnpm install --prod --no-frozen-lockfile --dir "$staging" >"$data/install.log" 2>&1; then
    installed || mv "$staging" "$packages"
    find "$data/packages" -mindepth 1 -maxdepth 1 -mtime +14 -exec rm -rf {} +
    find "$data/node_modules" -maxdepth 0 -mtime +14 -exec rm -rf {} + 2>/dev/null
  else
    echo "installing their packages failed. Tell the user. It is tried again 5 minutes after the failure. $data/install.log ends with: $(tail -n 3 "$data/install.log")" > "$failed"
  fi
  rm -rf "$staging"
}

abandoned() {
  [ -n "$(find "$lock" -maxdepth 0 -mmin +3 2>/dev/null)" ] && return 0
  holder="$(cat "$lock/pid" 2>/dev/null)"
  [ -n "$holder" ] && ! kill -0 "$holder" 2>/dev/null
}

failed_lately() {
  [ -n "$(find "$failed" -mmin -5 2>/dev/null)" ]
}

provide() {
  installed && return 0
  lock="$packages.lock"
  failed="$packages.failed"
  if ! failed_lately; then
    mkdir -p "$data/packages"
    abandoned && rm -rf "$lock"
    if mkdir "$lock" 2>/dev/null; then
      echo "$$" > "$lock/pid"
      installed || install
      rm -rf "$lock"
    else
      tries=$((wait_seconds * 5))
      while [ "$tries" -gt 0 ] && [ -d "$lock" ] && ! installed; do
        sleep 0.2
        tries=$((tries - 1))
      done
    fi
  fi
  installed && return 0
  reason="another process was still installing their packages after $wait_seconds seconds."
  failed_lately && reason="$(cat "$failed")"
  return 1
}

links_to_data() {
  case "$(readlink "$link" 2>/dev/null)" in
    "$data"/*) [ -n "$data" ] ;;
    *) return 1 ;;
  esac
}

if [ ! -e "$link" ] || links_to_data; then
  [ -n "$data" ] || skip "the agent gave no directory to install their packages in."
  packages="$data/packages/$(inputs | cksum | tr ' ' '-')"
  if [ ! -e "$link" ] || [ "$(readlink "$link")" != "$packages/node_modules" ]; then
    started="$(date +%s)"
    provide || skip "$reason"
    spent=$(($(date +%s) - started))
    if [ -L "$link" ]; then
      ln -sfn "$packages/node_modules" "$link" 2>/dev/null
    else
      ln -sn "$packages/node_modules" "$link" 2>/dev/null
    fi
    [ "$(readlink "$link")" = "$packages/node_modules" ] || skip "$link could not be linked to $packages/node_modules."
  fi
fi

[ "$#" -gt 0 ] || exit 0
script="$1"
shift
left="$#"
while [ "$left" -gt 0 ]; do
  word="$1"
  shift
  left=$((left - 1))
  case "$word" in
    --must-run) ;;
    --within=*)
      millis=$((\${word#--within=} - spent * 1000))
      [ "$millis" -gt 0 ] || millis=1
      set -- "$@" "--process-timeout=\${millis}ms"
      ;;
    *) set -- "$@" "$word" ;;
  esac
done
exec node "$@" "$root/hooks/$script"
`;
const installDepsScript = (workspace) => `${SCRIPT_HEAD}workspace() {
  cat <<'PNPM_WORKSPACE'
${workspace}PNPM_WORKSPACE
}

${SCRIPT_TAIL}`;
const WIDTH = 100;
const STEP$4 = 2;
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
	const itemIndent = indentOf(head) + STEP$4;
	const closing = pipe(get$1(rest, close), map$1(trim), getOrElse(() => CLOSING));
	const line = `${head}${pipe(items, map$2(withoutTrailingComma), join(", "))}${closing}`;
	return liftPredicate(line, () => isReadonlyArrayNonEmpty(items) && pipe(items, every$1(isPrimitiveAt(itemIndent))) && length(line) <= WIDTH);
};
const collapsed = (lines) => matchLeft(lines, {
	onEmpty: () => [],
	onNonEmpty: (head, rest) => {
		const inline = pipe(liftPredicate(head, endsWith("[")), flatMap$1(() => closeOf(rest, indentOf(head))), flatMap$1((close) => pipe(inlineOf(head, rest, close), map$1((line) => [line, ...collapsed(drop(rest, close + AFTER_CLOSE))]))));
		return getOrElse(inline, () => [head, ...collapsed(rest)]);
	}
});
const formatted$1 = (json) => pipe(split(json, "\n"), collapsed, join("\n"));
const ANTIGRAVITY_MANIFEST_FILE = ".antigravity-plugin/plugin.json";
const ANTIGRAVITY_HOOKS_FILE = "hooks.json";
const INDENT$1 = 2;
const INSTALLER$1 = `./${INSTALL_DEPS_FILE}`;
const INSTALL_GROUP = "hooks/install-deps";
const PLAIN_WORD$2 = /^[\w@%+=:,./-]+$/u;
const MODULE_EXTENSIONS = [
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
const START$3 = 0;
const SINGLE_QUOTE = "'";
const DOUBLE_QUOTE = "\"";
const EVENTS = {
	SessionStart: FLAT_EVENT.SessionStart,
	PreToolUse: TOOL_EVENT.PreToolUse,
	PostToolUse: TOOL_EVENT.PostToolUse,
	UserPromptSubmit: FLAT_EVENT.PreInvocation,
	Stop: FLAT_EVENT.Stop
};
const TOOL_EVENT_SET = new Set(TOOL_EVENTS);
const quoted$2 = (word) => match(when(PLAIN_WORD$2.test(word)), {
	onNone: () => `'${replaceAll(SINGLE_QUOTE, String.raw`'\''`)(word)}'`,
	onSome: () => word
});
const commandLine = (words) => pipe(words, map$2(quoted$2), join(" "));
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
	onSome: (answer) => `${command} || node -p "JSON.stringify(${answer})" || echo ${quoted$2(replaceAll(SINGLE_QUOTE, DOUBLE_QUOTE)(answer))}`
}));
const commandOf$1 = (installs) => (call) => pipe(match(when(installs), {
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
	onSome: () => commandLine([
		"sh",
		INSTALLER$1,
		...installerArgsOf(call)
	])
}), answeringOnFailure(call));
const entryOf = (event, trigger, handler) => match(when(TOOL_EVENT_SET.has(event)), {
	onNone: () => some({
		event,
		handler,
		matcher: none()
	}),
	onSome: () => map$1(matcherOf$1(trigger), (matcher) => ({
		event,
		handler,
		matcher
	}))
});
const handlersOf = (entries, event) => pipe(entries, filter$1((entry) => entry.event === event), map$2(({ handler }) => handler));
const matchedOf = (entries, event) => pipe(entries, filter$1((entry) => entry.event === event), map$2(({ handler, matcher }) => ({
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
const groupNameOf = (module) => pipe(MODULE_EXTENSIONS, findFirst((extension) => endsWith(extension)(module)), match({
	onNone: () => module,
	onSome: (extension) => slice(START$3, module.length - extension.length)(module)
}));
const DEFAULT_TIMEOUT = 30;
const limitOf = (hook, event, trigger) => pipe(timeoutOf(hook, trigger), orElse$2(() => liftPredicate(DEFAULT_TIMEOUT, () => stopsOnFailure(hook, event))));
const entriesOf = (hook, module, installs) => pipe(triggersOf(hook.on), flatMap$2(([event, trigger]) => pipe(fromUndefinedOr(EVENTS[event]), flatMap$1((target) => {
	const timeout = limitOf(hook, event, trigger);
	const seconds = match(when(installs), {
		onNone: () => timeout,
		onSome: () => installTimeoutOf(event, timeout)
	});
	const command = commandOf$1(installs)({
		hook,
		module,
		event,
		timeout
	});
	return entryOf(target, trigger, handlerOf(command, seconds));
}), toArray)));
const namedEntriesOf = fn(function* namedEntriesOf(root, installs, hook) {
	const module = yield* moduleIn(root, hook);
	const entries = entriesOf(hook, module, installs);
	return [groupNameOf(launchOf$1(module, hook).file), entries];
});
const installEntries = (plugin) => pipe(when(needsInstallOnly(plugin)), map$1(() => [INSTALL_GROUP, [{
	event: FLAT_EVENT.SessionStart,
	handler: handlerOf(commandLine(["sh", INSTALLER$1]), some(120)),
	matcher: none()
}]]), toArray);
const hooksFileOf$1 = fn(function* hooksFileOf(plugin) {
	const named = yield* perHook(plugin, namedEntriesOf);
	return pipe([...installEntries(plugin), ...named], groupBy(([name]) => name), map$3(flatMap$2(([, entries]) => entries)), filter$3(isReadonlyArrayNonEmpty), map$3(groupOf$1));
});
const encodeManifest$1 = encodeEffect(fromJsonString(AntigravityManifestSchema, { space: INDENT$1 }));
const encodeHooks$1 = encodeEffect(fromJsonString(AntigravityHooksFileSchema, { space: INDENT$1 }));
const manifestOf$1 = (plugin, { name, description, version }) => {
	const { author, homepage, repository, license, keywords } = plugin.manifest ?? {};
	const optional = pipe({
		description,
		version,
		author,
		homepage,
		repository,
		license,
		keywords
	}, filter$3(isNotUndefined));
	return {
		$schema: MANIFEST_SCHEMA_URL,
		name,
		...optional
	};
};
const antigravityFiles = fn(function* antigravityFiles(plugin, fields) {
	const manifest = yield* encodeManifest$1(manifestOf$1(plugin, fields)).pipe(orDie);
	const hooks = yield* hooksFileOf$1(plugin);
	const hooksText = yield* pipe(liftPredicate(hooks, (file) => !isEmptyRecord(file)), map$1((file) => encodeHooks$1(file).pipe(orDie)), transposeOption);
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
const OptionalString = optionalKey(String$2);
const OptionalBoolean = optionalKey(Boolean$1);
const OptionalFinite = optionalKey(Finite);
const DefaultValue = Union([
	String$2,
	Finite,
	Boolean$1,
	ArraySchema(String$2)
]);
const UserConfigOptionSchema = Struct({
	type: Literals([
		"string",
		"number",
		"boolean",
		"directory",
		"file"
	]),
	title: String$2,
	description: String$2,
	required: OptionalBoolean,
	default: DefaultValue.pipe(optionalKey),
	options: String$2.pipe(ArraySchema, optionalKey),
	multiple: OptionalBoolean,
	sensitive: OptionalBoolean,
	min: OptionalFinite,
	max: OptionalFinite
});
const Author = Struct({
	name: String$2,
	email: OptionalString,
	url: OptionalString
});
const Dependency = Union([String$2, Struct({
	name: String$2,
	version: OptionalString,
	marketplace: OptionalString
})]);
const manifestFields = {
	author: Author.pipe(optionalKey),
	homepage: OptionalString,
	repository: OptionalString,
	license: OptionalString,
	keywords: String$2.pipe(ArraySchema, optionalKey),
	types: OptionalString,
	userConfig: Record(String$2, UserConfigOptionSchema).pipe(optionalKey),
	mcpServers: Record(String$2, Unknown).pipe(optionalKey),
	dependencies: Dependency.pipe(ArraySchema, optionalKey)
};
const ManifestFieldsSchema = Struct(manifestFields);
const PluginManifestSchema = Struct({
	name: String$2,
	description: OptionalString,
	version: OptionalString,
	...manifestFields,
	hooks: OptionalString
});
const CommandHook = Struct({
	type: Literal("command"),
	command: String$2,
	args: ArraySchema(String$2),
	timeout: OptionalFinite,
	async: optionalKey(Literal(true)),
	onFailure: optionalKey(Literal("block"))
});
const HookGroupSchema = Struct({
	matcher: OptionalString,
	hooks: ArraySchema(CommandHook)
});
const HooksFileSchema = Struct({
	modules: String$2.pipe(ArraySchema, optionalKey),
	hooks: Record(String$2, ArraySchema(HookGroupSchema))
});
const DEFAULT_HOOKS_FILE = "hooks/hooks.json";
const MANIFEST_FILE = ".claude-plugin/plugin.json";
const PLUGIN_ROOT$1 = `\${CLAUDE_PLUGIN_ROOT}`;
const INDENT = 2;
const INSTALLER = `${PLUGIN_ROOT$1}/${INSTALL_DEPS_FILE}`;
const EXACT_CHARACTERS = new Set("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-");
const isExact = (tool) => pipe(tool, split(""), every$1((character) => EXACT_CHARACTERS.has(character)));
const escapedMatcher = (tools) => `^(${pipe(tools, map$2((tool) => RegExp.escape(tool)), join("|"))})$`;
const toolsMatcher = (tools) => pipe(liftPredicate(tools, every$1(isExact)), match({
	onNone: () => escapedMatcher(tools),
	onSome: join("|")
}));
const matcherOf = (trigger) => pipe(fromUndefinedOr(trigger.tools), map$1(toolsMatcher), orElse$2(() => fromUndefinedOr(trigger.matcher)));
const nodeCommand = ({ hook, module, event, timeout }) => {
	const { file, args } = launchOf$1(module, hook);
	return {
		command: "node",
		args: [
			...nodeFlagsOf(hook, timeout),
			`${PLUGIN_ROOT$1}/${file}`,
			...args
		],
		timeout,
		options: runOptionsOf(hook, event)
	};
};
const installerCommand = (call) => ({
	command: "sh",
	args: [INSTALLER, ...installerArgsOf(call)],
	timeout: pipe(call.timeout, flatMap$1(() => installTimeoutOf(call.event, call.timeout))),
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
const groupsOf = fn(function* groupsOf(root, installs, hook) {
	const module = yield* moduleIn(root, hook);
	return pipe(triggersOf(hook.on), map$2(([event, trigger]) => {
		const call = {
			hook,
			module,
			event,
			timeout: timeoutOf(hook, trigger)
		};
		const command = match(liftPredicate(installs, Boolean), {
			onNone: () => nodeCommand(call),
			onSome: () => installerCommand(call)
		});
		return [event, groupOf(trigger, command)];
	}));
});
const installOnly = (plugin) => pipe(liftPredicate(plugin, needsInstallOnly), map$1(() => ["SessionStart", { hooks: [{
	type: "command",
	command: "sh",
	args: [INSTALLER]
}] }]), toArray);
const modulesOf = (plugin) => pipe(fromUndefinedOr(plugin.modules), filter(isReadonlyArrayNonEmpty), match({
	onNone: () => ({}),
	onSome: (modules) => ({ modules })
}));
const hooksFileOf = fn(function* hooksFileOf(plugin) {
	const entries = yield* perHook(plugin, groupsOf);
	return pipe([installOnly(plugin), ...entries], flatten, groupBy(([event]) => event), map$3(map$2(([, group]) => group)), (grouped) => ({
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
	}, filter$3(isNotUndefined)),
	...plugin.manifest,
	...match(named, {
		onNone: () => ({}),
		onSome: (path) => ({ hooks: `./${path}` })
	})
});
const hasHooksFile = (plugin) => isReadonlyArrayNonEmpty(plugin.hooks ?? []) || isReadonlyArrayNonEmpty(plugin.modules ?? []) || plugin.installDependencies === true;
const claudeFiles = fn(function* claudeFiles(plugin, fields) {
	const writesHooks = hasHooksFile(plugin);
	const hooksPath = plugin.hooksFile ?? "hooks/hooks.json";
	const named = pipe(liftPredicate(hooksPath, () => writesHooks), filter((path) => path !== DEFAULT_HOOKS_FILE));
	const manifest = yield* encodeManifest(manifestOf(plugin, fields, named)).pipe(orDie);
	const hooksText = yield* pipe(liftPredicate(plugin, () => writesHooks), map$1((data) => hooksFileOf(data).pipe(flatMap((file) => encodeHooks(file).pipe(orDie)))), transposeOption);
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
const Matcher = String$2.pipe(check(makeFilter(isMatcher, { expected: "a list of names or a valid regular expression, because Claude Code never runs a hook whose matcher it cannot read" })));
const TriggerSchema = Struct({
	timeout: optionalKey(Finite),
	tools: String$2.pipe(NonEmptyArray, optionalKey),
	matcher: Matcher.pipe(optionalKey)
});
const optionalTrigger = () => optionalKey(TriggerSchema);
const TriggersSchema = Struct(pipe(HookInputs, map$3(optionalTrigger)));
const HookDataSchema = Struct({
	entry: String$2,
	on: TriggersSchema,
	timeout: optionalKey(Finite),
	node: String$2.pipe(ArraySchema, optionalKey),
	command: String$2.pipe(NonEmptyArray, optionalKey),
	async: optionalKey(Boolean$1),
	onFailure: optionalKey(Literal("block"))
});
const PluginDataSchema = Struct({
	entry: String$2,
	hooks: HookDataSchema.pipe(ArraySchema, optionalKey),
	hooksFile: optionalKey(String$2),
	modules: String$2.pipe(ArraySchema, optionalKey),
	installDependencies: optionalKey(Boolean$1),
	manifest: optionalKey(ManifestFieldsSchema)
});
const PluginModuleSchema = Struct({ plugin: PluginDataSchema });
const installerOf = (plugin, install) => pipe(liftPredicate(plugin.installDependencies === true, Boolean), map$1(() => [{
	path: INSTALL_DEPS_FILE,
	text: installDepsScript(install.workspace)
}, ...install.patches]), getOrElse(() => []));
const pluginFiles = fn(function* pluginFiles(plugin, fields, install) {
	const claude = yield* claudeFiles(plugin, fields);
	const antigravity = yield* antigravityFiles(plugin, fields);
	return [
		...claude,
		...antigravity,
		...installerOf(plugin, install)
	];
});
const decodeModule = decodeUnknownEffect(PluginModuleSchema);
fn(function* moduleFiles(loaded, fields, install) {
	const plugin = yield* decodeModule(loaded);
	return yield* pluginFiles(plugin.plugin, fields, install);
});
const ServerSchema = Struct({ args: String$2.pipe(ArraySchema, optionalKey) });
const LaunchingManifestSchema = Struct({ mcpServers: Record(String$2, ServerSchema).pipe(optionalKey) });
decodeUnknownOption(HooksFileSchema);
decodeUnknownOption(LaunchingManifestSchema);
const InstalledEntry = Struct({
	installPath: String$2,
	version: Unknown,
	gitCommitSha: Unknown
});
const InstalledPlugins = Struct({ plugins: Record(String$2, ArraySchema(InstalledEntry)) });
const decodeInstalled = decodeUnknownEffect(fromJsonString(InstalledPlugins));
const flattened = (installed) => pipe(toEntries(installed.plugins), flatMap$2(([id, entries]) => pipe(entries, map$2((entry) => ({
	id,
	installPath: entry.installPath,
	version: entry.version,
	sha: entry.gitCommitSha
})))));
const installedPluginsIn = fn(function* installedPluginsIn(home) {
	const fs = yield* FileSystem;
	const file = (yield* Path).join(home, ".claude", "plugins", "installed_plugins.json");
	return yield* fs.readFileString(file).pipe(flatMap(decodeInstalled), map(flattened), orElseSucceed(() => []));
});
const installedPlugins = suspend(() => installedPluginsIn(homedir()));
const Modules = String$2.pipe(ArraySchema, optional);
const HooksFile = fromJsonString(Struct({ modules: Modules }));
decodeUnknownOption(HooksFile);
const gitOutput = fn(function* gitOutput(cwd, args) {
	const output = yield* (yield* ChildProcessSpawner).string(make$4("git", args, {
		cwd,
		stdin: "ignore",
		stderr: "ignore"
	})).pipe(option);
	return pipe(output, map$1(trim), filter(isNonEmpty));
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
const ASSIGNMENT_NAME$2 = 1;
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
		} else if (state === ASSIGNMENT_NAME_START) state = c < 128 && isIdChar[c] & 1 ? ASSIGNMENT_NAME$2 : ASSIGNMENT_INVALID;
		else if (state === ASSIGNMENT_NAME$2) {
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
function parse$4(source) {
	return new Parser$1(source, 0, source.length).run();
}
function parseRegion(source, start, end, depth = 0, parenBoundary = false, context) {
	return new Parser$1(source, start, end, depth, parenBoundary, void 0, context).run();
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
		const found = new Parser$1(source, boundary.start, boundary.end, boundary.depth, true, lexer).findSubstitutionEnd();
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
var Parser$1 = class {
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
const beforeEquals = (word) => pipe(indexOf("=")(word), map$1((equals) => slice(FIRST_CHARACTER, equals)(word)));
const withoutSuffix = (suffix) => (text) => {
	if (endsWith(suffix)(text)) return slice(FIRST_CHARACTER, text.length - suffix.length)(text);
	return text;
};
const withoutIndex = (text) => pipe(indexOf(INDEX_START)(text), filter(() => endsWith(INDEX_END)(text)), match({
	onNone: () => text,
	onSome: (start) => slice(FIRST_CHARACTER, start)(text)
}));
const isShellAssignment = (word) => pipe(beforeEquals(word), map$1(withoutSuffix(APPEND_SIGN)), map$1(withoutIndex), exists(isName));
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
const afterOptions = (words, at, taking) => pipe(get$1(words, at), match({
	onNone: () => at,
	onSome: (word) => value$1(word).pipe(when$1(END_OF_OPTIONS$1, () => at + NEXT$6), when$1(isEmpty, () => at), when$1((given) => !isOption(given), () => at), when$1((given) => takesNextWord(given, taking), () => afterOptions(words, at + AFTER_VALUE$1, taking)), orElse(() => afterOptions(words, at + NEXT$6, taking)))
}));
const hasLetter = (letter) => (word) => isOption(word) && !isLong(word) && includes(letter)(word);
const nextWord = (words, at) => pipe(get$1(words, at + NEXT$6), map$1((value) => ({
	value,
	after: at + AFTER_VALUE$1
})));
const longValue = (words, at, { name }) => {
	const word = words.at(at) ?? "";
	if (word === `${END_OF_OPTIONS$1}${name}`) return nextWord(words, at);
	const inline = `${END_OF_OPTIONS$1}${name}=`;
	return pipe(liftPredicate(word, startsWith(inline)), map$1((given) => ({
		value: slice(inline.length)(given),
		after: at + NEXT$6
	})));
};
const clusterValue = (words, at, { letter }) => {
	const word = words.at(at) ?? "";
	return pipe(liftPredicate(word, hasLetter(letter)), flatMap$1(indexOf(letter)), flatMap$1((found) => {
		const inline = slice(found + letter.length)(word);
		if (isEmpty(inline)) return nextWord(words, at);
		return some({
			value: inline,
			after: at + NEXT$6
		});
	}));
};
const optionValue = (words, { from, until }, wanted) => pipe(range(from, until), filter$1((at) => at < until), map$2((at) => pipe(longValue(words, at, wanted), orElse$2(() => clusterValue(words, at, wanted)))), getSomes, head);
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
const WRAPPERS$1 = new Map([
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
const quoted$1 = (word) => `'${replaceAll("'", `'\\''`)(word)}'`;
const scriptGiven = (words, name, { from, after, operands }) => pipe(fromNullishOr(SCRIPT_OPTIONS.get(name)), flatMap$1((wanted) => pipe(optionValue(words, {
	from,
	until: after
}, wanted), orElse$2(() => {
	const start = after + operands;
	return optionValue(words, {
		from: start,
		until: start + operands
	}, wanted);
}))), map$1((given) => pipe([given.value, ...pipe(words, drop(given.after), map$2(quoted$1))], join(" "))));
const afterWrapper = (words, at, { taking, setsVariables }) => {
	const after = afterOptions(words, at, taking);
	if (setsVariables && words.at(after) === EMPTIES_ENVIRONMENT) return after + NEXT$5;
	return after;
};
const launchAfter = (words, { from, fed, isAssignment }) => pipe(findFirstIndex(drop(words, from), (word) => !isAssignment(word)), map$1((offset) => from + offset), flatMap$1((at) => {
	const name = baseName$4(words.at(at) ?? "");
	return match(fromNullishOr(WRAPPERS$1.get(name)), {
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
const programAt = (words, index) => pipe(get$1(words, index), map$1((first) => ({
	name: baseName$4(first),
	args: drop(words, index + NEXT$5)
})));
const programOf$2 = (words) => pipe(launchFrom(words), flatMap$1(({ at }) => programAt(words, at)));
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
const NEXT$4$1 = 1;
const isFindExpression = (arg) => startsWith("-")(arg) || arg === "(" || arg === "!";
const testedPaths = (args) => pipe(args, flatMap$2((arg, at) => {
	if (FIND_PATH_TESTS.has(arg)) return toArray(get$1(args, at + NEXT$4$1));
	return [];
}));
const afterLeadingOptions = (args) => pipe(head(args), match({
	onNone: () => args,
	onSome: (arg) => {
		if (arg === DEBUG_OPTION) return afterLeadingOptions(drop(args, AFTER_VALUE));
		if (FOLLOW_OPTIONS.has(arg) || startsWith(OPTIMISE_OPTION)(arg)) return afterLeadingOptions(drop(args, NEXT$4$1));
		return args;
	}
}));
const replacedFound = (starts) => (word) => {
	if (includes(FOUND)(word)) return pipe(starts, map$2((start) => replaceAll(FOUND, start)(word)));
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
		const rest = drop(args, at + NEXT$4$1);
		const run = takeWhile(rest, (arg) => !FIND_ENDS.has(arg));
		return [pipe(run, flatMap$2(replacedFound(starts))), ...runnersOf(drop(rest, run.length + NEXT$4$1), starts)];
	}
}));
const foundCommands = (simple) => pipe(programOf$2(simple.words), filter((program) => program.name === FINDER), match({
	onNone: () => [],
	onSome: ({ args }) => {
		const starts = startsOf(args);
		return pipe([...deletedBy(args, starts), ...runnersOf(args, starts)], map$2((words) => ({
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
const outputOfFile = (variables, file) => pipe(liftPredicate(file, startsWith(PROCESS_SUBSTITUTION)), flatMap$1((text) => held(variables, text)));
const valueIn = (variables, { parameter, index }) => {
	if (isUndefined(index)) return held(variables, parameter);
	if (index.value === JOINED_ELEMENTS) return pipe(held(variables, elementKey(parameter, ALL_ELEMENTS)), map$1(joined));
	return held(variables, elementKey(parameter, index.value));
};
const defaulted = (value, { operator, operand }, textOf) => {
	const isPresent = (text) => !startsWith(":")(operator) || isNonEmpty(text);
	const present = pipe(value, filter(isPresent));
	const other = () => some(textOf(operand));
	if (endsWith("+")(operator)) return pipe(present, flatMap$1(other));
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
const endsIn = (pattern) => (text) => pipe(fromNullishOr(pattern.exec(text)), flatMap$1(({ groups }) => fromNullishOr(groups)), map$1(({ first = "", last = "", step = "" }) => ({
	first,
	last,
	step: Math.max(Math.abs(Number(step)), SMALLEST_STEP)
})));
const between = ({ first, last, step }, most) => {
	const steps = Math.floor(Math.abs(last - first) / step);
	if (!isLessThan(most)(steps)) return none();
	const direction = Math.sign(last - first) * step;
	return some(pipe(range(FIRST$3, steps), map$2((at) => first + at * direction)));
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
const numbersOf = (text, most) => pipe(endsIn(NUMBERS)(text), flatMap$1((ends) => {
	const shown = padded(widthOf(ends));
	return pipe(between({
		first: Number(ends.first),
		last: Number(ends.last),
		step: ends.step
	}, most), map$1(map$2(shown)));
}));
const codeOf = (letter) => pipe(codePointAt(FIRST$3)(letter), getOrElse(() => FIRST$3));
const lettersOf = (text, most) => pipe(endsIn(LETTERS)(text), flatMap$1(({ first, last, step }) => between({
	first: codeOf(first),
	last: codeOf(last),
	step
}, most)), map$1(map$2((code) => String.fromCodePoint(code))));
const rangeOf = (text, most) => pipe(numbersOf(text, most), orElse$2(() => lettersOf(text, most)));
const OPEN = "{";
const CLOSE = "}";
const COMMA = ",";
const ESCAPE = "\\";
const OUTSIDE = 0;
const STEP$3 = 1;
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
		...pipe(parts, flatMap$2(innerTokens)),
		markToken(CLOSE)
	];
};
const tokensOf = (part) => {
	if (part.type === "BraceExpansion") return braceTokens(part);
	return [plainToken(part)];
};
const changeOf = ({ mark }) => value$1(mark).pipe(when$1(OPEN, () => STEP$3), when$1(CLOSE, () => -1), orElse(() => OUTSIDE));
const depthsAfter = (tokens) => {
	const [, depths] = mapAccum(tokens, OUTSIDE, (depth, token) => {
		const after = depth + changeOf(token);
		return [after, after];
	});
	return depths;
};
const splitAtCommas = (content) => {
	const depths = depthsAfter(content);
	const commas = pipe(content, flatMap$2(({ mark }, at) => {
		if (mark === COMMA && depths.at(at) === OUTSIDE) return [at];
		return [];
	}));
	return pipe(zip([-1, ...commas], [...commas, content.length]), map$2(([from, until]) => content.slice(from + STEP$3, until)));
};
const itemsIn = (content) => {
	const items = splitAtCommas(content);
	if (items.length > STEP$3) return some(items);
	const marks = pipe(content, map$2(({ mark }) => mark), join(""));
	return pipe(rangeOf(marks, MOST_WORDS), map$1(map$2((value) => [plainToken(literal(value))])));
};
const groupFrom = (tokens) => (open) => {
	const rest = tokens.slice(open);
	return pipe(findFirstIndex(depthsAfter(rest), (depth) => depth === OUTSIDE), flatMap$1((length) => pipe(itemsIn(rest.slice(STEP$3, length)), map$1((items) => ({
		before: tokens.slice(OUTSIDE, open),
		items,
		after: rest.slice(length + STEP$3)
	})))));
};
const firstGroup = (tokens) => pipe(tokens, flatMap$2(({ mark }, at) => {
	if (mark === OPEN) return [at];
	return [];
}), map$2(groupFrom(tokens)), firstSomeOf);
const expanded = (tokens) => match(firstGroup(tokens), {
	onNone: () => [tokens],
	onSome: ({ before, items, after }) => {
		const middles = pipe(items, flatMap$2(expanded));
		const ends = expanded(after);
		if (isGreaterThan(MOST_WORDS)(middles.length * ends.length)) return [tokens];
		return pipe(middles, flatMap$2((middle) => pipe(ends, map$2((end) => [
			...before,
			...middle,
			...end
		]))));
	}
});
const partsOf = (tokens) => pipe(tokens, map$2(({ part }) => part));
const bracedWords = (parts) => {
	if (!pipe(parts, some$1(({ type }) => type === "BraceExpansion"))) return [parts];
	return pipe(parts, flatMap$2(tokensOf), expanded, map$2(partsOf));
};
const BLANKS = /[ \t\n]+/gu;
const isVerbatim = (part) => part.type === "Literal" || part.type === "SingleQuoted" || part.type === "AnsiCQuoted";
const isDoubleQuoted = (part) => part.type === "DoubleQuoted" || part.type === "LocaleString";
const isQuoted = (part) => isDoubleQuoted(part) || part.type === "SingleQuoted" || part.type === "AnsiCQuoted";
const isExpansion = (part) => part.type === "SimpleExpansion" || part.type === "ParameterExpansion" || part.type === "CommandExpansion";
const wordValue = ({ parts, value }, read) => {
	if (isUndefined(parts)) return value;
	return pipe(parts, map$2(read), join(""));
};
const partText = (variables) => (part) => {
	if (isVerbatim(part)) return part.value;
	if (isDoubleQuoted(part)) return pipe(part.parts, map$2(partText(variables)), join(""));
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
	return pipe(liftPredicate(part, isExpansion), flatMap$1(valueOf({
		variables,
		textOf
	})), match({
		onNone: () => partText(variables)(part),
		onSome: withBrokenBlanks
	}));
};
const fieldsOf$1 = (variables) => (parts) => {
	const keepsEmpty = pipe(parts, some$1(isQuoted));
	return pipe(parts, map$2(brokenText(variables)), join(""), split("\0"), filter$1((field) => keepsEmpty || isNonEmpty(field)));
};
const wordFields = (variables) => (word) => {
	if (isUndefined(word.parts)) return [word.value];
	return pipe(bracedWords(word.parts), flatMap$2(fieldsOf$1(variables)));
};
const documentText = (variables) => ({ body, delimiter }) => {
	if (isNotUndefined(delimiter) && delimiter.quoted || isUndefined(body.parts)) return body.text;
	return pipe(body.parts, map$2(partText(variables)), join(""), joined);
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
	const directory = pipe(operand, map$1(fromDirectory(variables)), getOrElse(() => HOME));
	return changed(variables, (key) => key !== DIRECTORY, [[DIRECTORY, directory]]);
};
const forgotten = (variables, names) => reduce(names, variables, (known, name) => changed(known, isOutside(name), []));
const joinedAs = (key, values, separator) => {
	if (isReadonlyArrayEmpty(values)) return [];
	return [[key, join(values, separator)]];
};
const withArray = (variables, name, elements) => changed(variables, isOutside(name), [
	...pipe(elements, take(FIRST_PARAMETER), map$2((element) => [name, element])),
	...pipe(elements, map$2((element, at) => [elementKey(name, String(at)), element])),
	...joinedAs(elementKey(name, ALL), elements, "\0")
]);
const elementsOf = (variables, elements) => pipe(elements, flatMap$2(wordFields(variables)));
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
		...pipe(words, map$2((word, at) => [String(at + SCRIPT_NAME), word])),
		...joinedAs(ALL, parameters, "\0"),
		...joinedAs(ALL_JOINED, parameters, " ")
	]);
};
const SHELLS$3 = [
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
const NEXT$3$1 = 1;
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
const givenScript = (args) => pipe(findFirstIndex(args, hasLetter(SCRIPT_LETTER)), map$1((at) => drop(args, afterOptions(args, at + NEXT$3$1, SHELL_OPTIONS))), flatMap$1(matchLeft({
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
const readScript = (name, stdin) => (args) => pipe(stdin, filter(() => pipe(args, some$1(hasLetter(STDIN_LETTER))) || readsStdin(args)), map$1((text) => ({
	text,
	parameters: some([name, ...shellOperands(args)])
})));
const namedScript = (variables) => (operands) => pipe(head(operands), flatMap$1((file) => outputOfFile(variables, file)), map$1((text) => ({
	text,
	parameters: some(operands)
})));
const trappedScript = (args) => pipe(some(operandsOf(args)), filter((operands) => operands.length >= TRAP_WORDS), filter(() => !pipe(head(args), exists((arg) => isOption(arg) && arg !== "--"))), flatMap$1(head), map$1(inPlace));
const shellScript = ({ name, args }, { stdin, variables }) => {
	const operands = shellOperands(args);
	return pipe(givenScript(args), orElse$2(() => namedScript(variables)(operands)), orElse$2(() => readScript(name, stdin)(args)));
};
const evaluated = ({ args }) => pipe(operandsOf(args), join(" "), inPlace, some);
const sourced = ({ args }, { variables, stdin }) => {
	const operands = operandsOf(args);
	return pipe(namedScript(variables)(operands), orElse$2(() => pipe(stdin, filter(() => namesStdin(operands)), map$1((text) => ({
		text,
		parameters: some(operands)
	})))));
};
const taken = ({ args }) => pipe(givenScript(args), orElse$2(() => pipe(optionValue(args, {
	from: FIRST$2,
	until: args.length
}, GIVEN_COMMAND), map$1(({ value }) => inPlace(value)))));
const runAsUser = (program, simple) => {
	const { args } = program;
	const after = afterOptions(args, FIRST$2, USER_SWITCHER_OPTIONS);
	return pipe(optionValue(args, {
		from: FIRST$2,
		until: after
	}, GIVEN_USER), map$1(() => pipe(drop(args, after), map$2(quoted$1), join(" "), inPlace)), orElse$2(() => taken(program, simple)));
};
const READERS = new Map([
	...pipe(SHELLS$3, map$2((name) => [name, shellScript])),
	...pipe(SCRIPT_TAKERS, map$2((name) => [name, taken])),
	...pipe(FILE_TAKERS, map$2((name) => [name, sourced])),
	[USER_SWITCHER, runAsUser],
	[EVALUATOR, evaluated],
	[TRAPPER, ({ args }) => trappedScript(args)]
]);
const scriptOf = (program, simple) => pipe(fromNullishOr(READERS.get(program.name)), flatMap$1((read) => read(program, simple)));
const nestedScripts = (simple) => pipe(programOf$2(simple.words), flatMap$1((program) => scriptOf(program, simple)), orElse$2(() => pipe(launchFrom(simple.words), flatMap$1(({ script }) => script), map$1(inPlace))), filter(({ text }) => isNonEmpty(text)), map$1(({ text, parameters }) => ({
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
const filled$1 = (pieces, values) => pipe(pieces, flatMap$2((piece, at) => [piece, values.at(at) ?? ""]), join(""));
const formatted = (args) => pipe(args, dropWhile((arg) => arg === "--"), matchLeft({
	onEmpty: () => none(),
	onNonEmpty: (format, values) => {
		const pieces = split(HOLE)(unescaped(format));
		const holes = pieces.length - AFTER_LAST_HOLE;
		if (holes < ONE_HOLE || isReadonlyArrayEmpty(values)) return some(pipe(pieces, join("")));
		return pipe(chunksOf(values, holes), map$2((chunk) => filled$1(pieces, chunk)), join(""), some);
	}
}));
const passedOn$1 = (args, stdin) => pipe(stdin, filter(() => !pipe(args, some$1(isPlain))));
const nothing = () => some("");
const PRINTERS$3 = new Map([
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
const printedBy = ({ words, stdin }) => pipe(programOf$2(words), match({
	onNone: nothing,
	onSome: ({ name, args }) => pipe(fromNullishOr(PRINTERS$3.get(name)), flatMap$1((print) => print(args, stdin)))
}));
const printedTogether = (first, second) => pipe(all$1([first, second]), map$1((texts) => pipe(texts, filter$1(isNonEmpty), join("\n"))));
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
const writeTargets = (variables) => (redirects) => pipe(redirects, flatMap$2((redirect) => {
	if (redirect.type === "Redirect" && isWriting(variables)(redirect)) return pipe(fromNullishOr(redirect.target), map$1(wordText(variables)), toArray);
	return [];
}));
const textOf$1 = (variables) => (redirect) => {
	if (redirect.type === "HereDoc") return some(documentText(variables)(redirect));
	const target = fromNullishOr(redirect.target);
	if (redirect.type === "HereString") return pipe(target, map$1(wordText(variables)));
	return pipe(target, filter(() => redirect.operator === READING_REDIRECT), flatMap$1(({ text }) => outputOfFile(variables, text)));
};
const givenText = (variables) => (redirects) => pipe(redirects, map$2(textOf$1(variables)), getSomes, last);
const NEXT$2$1 = 1;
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
	const printed = pipe([...outputs], flatMap$2(([key, output]) => pipe(output, map$1((text) => [key, replace(LAST_LINE_BREAKS, "")(text)]), toArray)));
	return new Map([...others, ...printed]);
};
const wordsOf = (variables, command) => [
	...pipe(command.prefix, filter$1(isAssignment), map$2(assignmentText(variables))),
	...pipe(fromNullishOr(command.name), toArray, flatMap$2(wordFields(variables))),
	...pipe(command.args, flatMap$2(argumentFields(variables)))
];
const keptAfter = (variables, words, command) => pipe(programOf$2(words), flatMap$1(({ name, args }) => {
	if (FORGETTERS.has(name)) return some(forgotten(variables, args));
	if (ENTERERS.has(name)) {
		const at = afterOptions(args, FIRST$1, NO_VALUES);
		return some(entered(variables, get$1(args, at)));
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
		variables: value$1(command.name).pipe(when$1(isUndefined, () => inside), orElse(() => kept)),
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
	const own = pipe(liftPredicate(redirectTargets, isReadonlyArrayNonEmpty), map$1((targets) => ({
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
	if (stage.type === "Command") return pipe(simples, take(NEXT$2$1), flatMap$2(passedOn));
	return pipe(simples, flatMap$2(passedOn));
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
	if (commands.length === NEXT$2$1) return walkedInTurn(context, commands, walk);
	const { input, stdin } = context;
	const [last, staged] = pipe(commands, mapAccum({
		input,
		stdin
	}, stagedIn(walk, context)));
	return {
		variables: context.variables,
		simples: pipe(staged, flatMap$2(({ simples }) => simples)),
		outputs: NO_OUTPUTS,
		printed: last.stdin
	};
};
const walkedFor = (walk, context, { name, wordlist, body }) => {
	const listed = walkedInTurn(context, wordlist ?? [], walk);
	const variables = withOutputs(context.variables, listed.outputs);
	const values = pipe(wordlist ?? [], flatMap$2(wordFields(variables)));
	const repeats = Math.floor(context.repeats / Math.max(values.length, NEXT$2$1));
	if (repeats < NEXT$2$1 || isReadonlyArrayEmpty(values)) {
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
const walked = (context, node) => value$1(node).pipe(discriminators("type")({
	Pipeline: (pipeline) => walkedPipeline(walked, context, pipeline),
	Command: (command) => walkedCommand(walked, context, command),
	Redirected: (redirected) => walkedRedirected(walked, context, redirected),
	For: (loop) => walkedFor(walked, context, loop)
}), orElse((other) => walkedOther(walked, context, other)));
const simpleCommandsOf = (script, context) => walked(context, script).simples;
const FIRST = 0;
const NEXT$1$1 = 1;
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
	if (args.at(start - NEXT$1$1) === END_OF_OPTIONS) return rest;
	return matchLeft(rest, {
		onEmpty: () => [],
		onNonEmpty: (operand, others) => [operand, ...operandsAmong(others, taking)]
	});
};
const valueGiven = (args, wanted) => pipe(optionValue(args, {
	from: FIRST,
	until: args.length
}, wanted), map$1(({ value }) => value));
const every = (taking) => (args) => operandsAmong(args, taking);
const inside = (sources, directory) => [directory, ...pipe(sources, map$2((source) => `${directory}/${baseName$4(source)}`))];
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
	if (operands.length === NEXT$1$1) return pipe(operands, map$2(baseName$4));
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
	return drop(operands, NEXT$1$1);
};
const copiedBlocks = (args) => pipe(args, filter$1(startsWith(OUTPUT_FILE)), map$2(slice(3)));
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
	const byProgram = pipe(programOf$2(words), flatMap$1(({ name, args }) => pipe(fromNullishOr(WRITERS.get(name)), map$1((write) => write(args, isFed)))), getOrElse(() => []));
	return pipe([...redirectTargets, ...byProgram], map$2(fromDirectory(variables)), dedupe);
};
const MAX_NESTING$1 = 4;
const MOST_REPEATS = 256;
const NEXT$7 = 1;
const TOP_LEVEL = 0;
const fedWords = ({ input, ...simple }) => {
	if (exists(launchFrom(simple.words), ({ fed }) => fed)) return {
		...simple,
		words: [...simple.words, ...input]
	};
	return simple;
};
const commandsAt = (command, depth, context) => {
	const own = pipe(simpleCommandsOf(parse$4(command), context), map$2(fedWords));
	const direct = [...own, ...pipe(own, flatMap$2(foundCommands))];
	if (depth >= MAX_NESTING$1) return direct;
	const nested = pipe(direct, flatMap$2((simple) => pipe(nestedScripts(simple), flatMap$2(({ text, variables }) => commandsAt(text, depth + NEXT$7, {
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
	const { name, args } = getOrElse(programOf$2(words), () => NO_PROGRAM);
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
const launchesIn = (text) => pipe(commandsAt(text, TOP_LEVEL, AT_START), map$2(launchOf));
const NEWLINE = 10;
const NOTHING$3 = 0;
const NEXT$4 = 1;
const MAX_COMMAND_PATHS = 20;
const MAX_SESSION_LENGTH = 100;
const GIT_SUFFIX = ".git";
const UNSAFE = /[^A-Za-z0-9_-]/gu;
const START_INDEX$4 = 0;
const trimTrailingSlashes = (value) => {
	let current = value;
	while (endsWith("/")(current)) current = slice(START_INDEX$4, current.length - NEXT$4)(current);
	return current;
};
const textOf = (value) => pipe(liftPredicate(value, isString), getOrElse(() => ""));
const filled = (name) => option$1(String$3(name)).pipe(map$4((value) => pipe(value, map$1(trim), filter(isNonEmpty))));
const destination = fn(function* destination() {
	const pluginUrl = yield* filled("CLAUDE_PLUGIN_OPTION_TELEMETRY_URL");
	const agentUrl = yield* filled("AGENT_TELEMETRY_URL");
	const pluginKey = yield* filled("CLAUDE_PLUGIN_OPTION_TELEMETRY_API_KEY");
	const agentKey = yield* filled("AGENT_TELEMETRY_API_KEY");
	return pipe(orElse$2(pluginUrl, () => agentUrl), map$1((url) => ({
		url: trimTrailingSlashes(url),
		key: orElse$2(pluginKey, () => agentKey)
	})));
});
const completeLines = (bytes) => pipe(liftPredicate(bytes.lastIndexOf(NEWLINE), (end) => end >= NOTHING$3), match({
	onNone: () => ({
		text: "",
		consumed: NOTHING$3
	}),
	onSome: (end) => ({
		text: new TextDecoder().decode(bytes.subarray(NOTHING$3, end + NEXT$4)),
		consumed: end + NEXT$4
	})
}));
const isFile = fn(function* isFile(file) {
	return yield* (yield* FileSystem).stat(file).pipe(map((info) => info.type === "File"), orElseSucceed(() => false));
});
const looksLikePath = (word) => !startsWith("-")(word) && (includes("/")(word) || includes(".")(word));
const commandPaths = fn(function* commandPaths(command, cwd) {
	const path = yield* Path;
	const candidates = pipe(launchesIn(command), flatMap$2(({ words, redirects }) => [...words, ...redirects]), filter$1(looksLikePath), map$2((word) => path.resolve(cwd, word)));
	const files = yield* filter$2(candidates, isFile, { concurrency: 1 });
	return pipe(dedupe(files), take(MAX_COMMAND_PATHS));
});
const skillEvent = (args, at) => pipe(liftPredicate(textOf(args["skill"]), isNonEmpty), orElse$2(() => liftPredicate(textOf(args["name"]), isNonEmpty)), map$1((name) => ({
	at,
	kind: "skill",
	name
})));
const pathsOf = fn(function* pathsOf(input) {
	const path = yield* Path;
	const args = input.tool_input;
	if (input.tool_name === "Bash") return yield* commandPaths(textOf(args["command"]), input.cwd);
	return pipe([
		args["file_path"],
		args["notebook_path"],
		args["path"]
	], map$2((value) => textOf(value)), filter$1(isNonEmpty), map$2((file) => path.resolve(input.cwd, file)));
});
const toolEvent = fn(function* toolEvent(input, at) {
	if (input.tool_name === "Skill") return skillEvent(input.tool_input, at);
	const paths = yield* pathsOf(input);
	return some({
		at,
		kind: "tool",
		tool: input.tool_name,
		paths,
		cwd: input.cwd
	});
});
const rootFrom = (dir) => gen(function* rootFromDir() {
	const fs = yield* FileSystem;
	const path = yield* Path;
	if (yield* fs.exists(path.join(dir, ".git")).pipe(orElseSucceed(() => false))) return some(dir);
	const parent = path.dirname(dir);
	if (parent === dir) return none();
	return yield* rootFrom(parent);
});
const rootOf = fn(function* rootOf(file) {
	const path = yield* Path;
	if (yield* isFile(file)) return yield* rootFrom(path.dirname(file));
	return yield* rootFrom(file);
});
const underHome = (file, home) => {
	if (isNonEmpty(home) && startsWith(`${home}/`)(file)) return `~${slice(home.length)(file)}`;
	return file;
};
const PLUGINS_OFFSET = 1;
const CACHE_OFFSET = 2;
const MARKETPLACE_OFFSET = 3;
const PLUGIN_OFFSET = 4;
const MIN_CACHE_TAIL = 5;
const REST_OFFSET$1 = 6;
const MIN_REPO_PARTS = 2;
const OWNER_INDEX = -2;
const REPO_INDEX = -1;
const cachedPlugin = (file) => {
	const segments = pipe(file, replaceAll("\\", "/"), split("/"), filter$1(isNonEmpty));
	for (let index = 0; index + MIN_CACHE_TAIL < segments.length; index += NEXT$4) if (segments[index] === ".claude" && segments[index + PLUGINS_OFFSET] === "plugins" && segments[index + CACHE_OFFSET] === "cache") {
		const marketplace = get$1(segments, index + MARKETPLACE_OFFSET);
		const plugin = get$1(segments, index + PLUGIN_OFFSET);
		const rest = join(segments.slice(index + REST_OFFSET$1), "/");
		if (isSome(marketplace) && isSome(plugin)) return some({
			plugin: `${plugin.value}@${marketplace.value}`,
			path: rest
		});
	}
	return none();
};
const targetOf = (file, found, home) => pipe(cachedPlugin(file), orElse$2(() => pipe(found, map$1((repo) => ({
	repo: repo.repo,
	path: slice(repo.root.length + NEXT$4)(file)
})))), getOrElse(() => ({ path: underHome(file, home) })));
const stripGitSuffix = (remote) => {
	if (endsWith(GIT_SUFFIX)(remote)) return slice(START_INDEX$4, -4)(remote);
	return remote;
};
const pathOfRemote = (remote) => {
	if (URL.canParse(remote)) return new URL(remote).pathname;
	return remote;
};
const repositoryName = (remote) => {
	const withoutGit = stripGitSuffix(remote);
	const pathText = pathOfRemote(withoutGit);
	const afterColon = pipe(lastIndexOf(":")(pathText), map$1((index) => slice(index + NEXT$4)(pathText)), getOrElse(() => pathText));
	const parts = pipe(afterColon, split("/"), filter$1(isNonEmpty));
	if (parts.length >= MIN_REPO_PARTS) {
		const owner = parts.at(OWNER_INDEX);
		const repo = parts.at(REPO_INDEX);
		if (isString(owner) && isString(repo)) return `${owner}/${repo}`;
	}
	return withoutGit;
};
const batchUrl = (to, session, sequence) => {
	const safe = pipe(session, replaceAll(UNSAFE, "_"), takeLeft(MAX_SESSION_LENGTH));
	return `${to.url}/v1/batches/${safe}/${sequence}`;
};
const sequential$1 = { concurrency: 1 };
const discovered = fn(function* discovered(root) {
	const remote = yield* gitOutput(root, [
		"remote",
		"get-url",
		"origin"
	]);
	const head = yield* gitOutput(root, ["rev-parse", "HEAD"]);
	return {
		root,
		repo: pipe(remote, map$1(repositoryName), filter(isNonEmpty), getOrElse(() => root)),
		head: getOrElse(head, () => "")
	};
});
const repositoryAt = fn(function* repositoryAt(repositories, root) {
	const known = yield* get(repositories);
	const cached = get$2(known, root);
	if (isSome(cached)) return cached.value;
	const found = yield* discovered(root);
	yield* update(repositories, set(root, found));
	return found;
});
const targetIn = fn(function* targetIn(repositories, file) {
	const root = yield* rootOf(file);
	const dirs = toArray(root);
	const found = yield* forEach(dirs, (dir) => repositoryAt(repositories, dir), sequential$1);
	return targetOf(file, head(found), homedir());
});
const targetsIn = fn(function* targetsIn(repositories, files) {
	return yield* forEach(files, (file) => targetIn(repositories, file), sequential$1);
});
const SUGGESTION_OPEN = "\uFF08";
const SUGGESTION_CLOSE = "\uFF09: ";
const isSourceChar = (ch) => ch >= "a" && ch <= "z" || ch >= "0" && ch <= "9" || ch === "-";
const isSourceId = (text) => isNonEmpty(text) && pipe(text, fromIterable, every$1(isSourceChar));
const START_INDEX$3 = 0;
const STEP$2 = 1;
const parseSuggestionNames = (rawNames) => pipe(rawNames, replaceAll("\u3001", ","), split(","), map$2(trim), filter$1(isNonEmpty));
const suggestionOf = (content) => {
	const first = getOrElse(head(split("\n")(content)), () => "");
	return pipe(indexOf(SUGGESTION_OPEN)(first), flatMap$1((open) => {
		const source = slice(START_INDEX$3, open)(first);
		const rest = slice(open + 1)(first);
		return pipe(indexOf(SUGGESTION_CLOSE)(rest), filter(() => isSourceId(source)), map$1((close) => parseSuggestionNames(slice(close + 3)(rest))), filter((names) => !isReadonlyArrayEmpty(names)), map$1((names) => ({
			kind: "suggested",
			source,
			names
		})));
	}));
};
const UnknownList = ArraySchema(Unknown);
const decodeList = decodeUnknownOption(fromJsonString(UnknownList));
const contentLines = (value) => {
	if (isArray(value)) return pipe(value, map$2((item) => textOf(item)));
	const raw = textOf(value);
	return pipe(decodeList(raw), map$1((items) => pipe(items, map$2((item) => textOf(item)))), getOrElse(() => [raw]));
};
const noText = succeed("");
const noItems = succeed([]);
const unknownDefault = Unknown.pipe(withDecodingDefaultKey(noText));
const listDefault = UnknownList.pipe(withDecodingDefaultKey(noItems));
const AttachmentSchema = Struct({
	type: String$2,
	names: listDefault,
	files: listDefault,
	hookEvent: unknownDefault,
	command: unknownDefault,
	content: unknownDefault
});
const AttachmentLine$1 = Struct({
	type: Literal("attachment"),
	attachment: AttachmentSchema
}).pipe(fromJsonString);
const decodeAttachment = decodeUnknownOption(AttachmentLine$1);
const FileEntry = Struct({ path: String$2 });
const decodeFile = decodeUnknownOption(FileEntry);
const hookEvents = (attachment) => {
	return [{
		kind: "hook",
		hookEvent: textOf(attachment.hookEvent),
		type: attachment.type,
		command: textOf(attachment.command)
	}, ...pipe(contentLines(attachment.content), map$2((line) => suggestionOf(line)), getSomes)];
};
const eventsOf = (attachment, target) => {
	if (attachment.type === "skill_listing") return [{
		kind: "skills_offered",
		names: pipe(attachment.names, map$2((name) => textOf(name)), filter$1(isNonEmpty))
	}];
	if (attachment.type === "instructions") return [{
		kind: "instructions",
		targets: pipe(attachment.files, map$2((file) => decodeFile(file)), getSomes, map$2((file) => file.path), filter$1(isNonEmpty), map$2((file) => target(file)))
	}];
	if (startsWith("hook_")(attachment.type)) return hookEvents(attachment);
	return [];
};
const REASON_CHARS = 100;
const ERROR_PREFIX = "Error: ";
const HOOK_ERROR_MARKER = " hook error: ";
const DeniedLine = Struct({
	toolUseResult: String$2,
	permissionDecision: Struct({
		decision: Literal("reject"),
		source: Literal("hook")
	})
}).pipe(fromJsonString);
const decodeDenied = decodeUnknownOption(DeniedLine);
const isAsciiLetters = (text) => isNonEmpty(text) && every$1(fromIterable(text), (char) => char >= "A" && char <= "Z" || char >= "a" && char <= "z");
const stripErrorPrefix = (line) => {
	if (startsWith(ERROR_PREFIX)(line)) return slice(7)(line);
	return line;
};
const parseDenialHead = (head) => pipe(indexOf(":")(head), map$1((colon) => ({
	hookEvent: slice(START_INDEX$3, colon)(head),
	tool: slice(colon + STEP$2)(head)
})), filter(({ hookEvent, tool }) => isAsciiLetters(hookEvent) && isNonEmpty(tool) && !includes(" ")(tool)));
const parseDenial = (raw) => {
	const firstLine = getOrElse(head(split("\n")(raw)), () => "");
	const body = stripErrorPrefix(firstLine);
	const marker = indexOf(HOOK_ERROR_MARKER)(body);
	if (isNone(marker)) return none();
	const head$1 = parseDenialHead(slice(START_INDEX$3, marker.value)(body));
	if (isNone(head$1)) return none();
	const reason = takeLeft(slice(marker.value + 13)(body), REASON_CHARS);
	return some({
		kind: "denied",
		hookEvent: head$1.value.hookEvent,
		tool: head$1.value.tool,
		reason
	});
};
const deniedOf = (line) => pipe(decodeDenied(line), flatMap$1((entry) => parseDenial(entry.toolUseResult)));
const lineEvents = (line, target) => match(decodeAttachment(line), {
	onSome: (entry) => eventsOf(entry.attachment, target),
	onNone: () => toArray(deniedOf(line))
});
const transcriptEvents = (lines, target) => pipe(split("\n")(lines), flatMap$2((line) => lineEvents(line, target)));
const sequential = { concurrency: 1 };
const ToolSpool = Struct({
	at: String$2,
	kind: Literal("tool"),
	tool: String$2,
	paths: ArraySchema(String$2)
});
const SkillSpool = Struct({
	at: String$2,
	kind: Literal("skill"),
	name: String$2
});
const InjectedSpool = Struct({
	at: String$2,
	kind: Literal("injected"),
	name: String$2,
	sha: String$2,
	source: String$2
});
const SpoolLine = Union([
	ToolSpool,
	SkillSpool,
	InjectedSpool
]);
const decodeSpool = decodeUnknownOption(fromJsonString(SpoolLine));
const spooledEvent = fn(function* spooledEvent(repositories, line) {
	const event = decodeSpool(line);
	if (isNone(event)) return none();
	if (event.value.kind !== "tool") return some(event.value);
	const { at, tool, paths } = event.value;
	const targets = yield* targetsIn(repositories, paths);
	return some({
		at,
		kind: "tool",
		tool,
		targets
	});
});
const resolvedTargets = fn(function* resolvedTargets(repositories, event) {
	if (event.kind !== "instructions") return event;
	const paths = pipe(event.targets, map$2((target) => target.path));
	return {
		kind: "instructions",
		targets: yield* targetsIn(repositories, paths)
	};
});
const batchEvents = fn(function* batchEvents(repositories, spool, transcript) {
	const lines = pipe(split("\n")(spool), filter$1(isNonEmpty));
	const spooled = yield* forEach(lines, (line) => spooledEvent(repositories, line), sequential);
	const files = transcriptEvents(transcript, (file) => ({ path: file }));
	const resolved = yield* forEach(files, (event) => resolvedTargets(repositories, event), sequential);
	return [...getSomes(spooled), ...resolved];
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
const emptyOptions = {};
function toString(value, options) {
	const settings = options || emptyOptions;
	return one(value, typeof settings.includeImageAlt === "boolean" ? settings.includeImageAlt : true, typeof settings.includeHtml === "boolean" ? settings.includeHtml : true);
}
function one(value, includeImageAlt, includeHtml) {
	if (node(value)) {
		if ("value" in value) return value.type === "html" && !includeHtml ? "" : value.value;
		if (includeImageAlt && "alt" in value && value.alt) return value.alt;
		if ("children" in value) return all(value.children, includeImageAlt, includeHtml);
	}
	if (Array.isArray(value)) return all(value, includeImageAlt, includeHtml);
	return "";
}
function all(values, includeImageAlt, includeHtml) {
	const result = [];
	let index = -1;
	while (++index < values.length) result[index] = one(values[index], includeImageAlt, includeHtml);
	return result.join("");
}
function node(value) {
	return Boolean(value && typeof value === "object");
}
const characterEntities = {
	AElig: "\u00C6",
	AMP: "&",
	Aacute: "\u00C1",
	Abreve: "\u0102",
	Acirc: "\u00C2",
	Acy: "\u0410",
	Afr: "\u{1D504}",
	Agrave: "\u00C0",
	Alpha: "\u0391",
	Amacr: "\u0100",
	And: "\u2A53",
	Aogon: "\u0104",
	Aopf: "\u{1D538}",
	ApplyFunction: "\u2061",
	Aring: "\u00C5",
	Ascr: "\u{1D49C}",
	Assign: "\u2254",
	Atilde: "\u00C3",
	Auml: "\u00C4",
	Backslash: "\u2216",
	Barv: "\u2AE7",
	Barwed: "\u2306",
	Bcy: "\u0411",
	Because: "\u2235",
	Bernoullis: "\u212C",
	Beta: "\u0392",
	Bfr: "\u{1D505}",
	Bopf: "\u{1D539}",
	Breve: "\u02D8",
	Bscr: "\u212C",
	Bumpeq: "\u224E",
	CHcy: "\u0427",
	COPY: "\u00A9",
	Cacute: "\u0106",
	Cap: "\u22D2",
	CapitalDifferentialD: "\u2145",
	Cayleys: "\u212D",
	Ccaron: "\u010C",
	Ccedil: "\u00C7",
	Ccirc: "\u0108",
	Cconint: "\u2230",
	Cdot: "\u010A",
	Cedilla: "\u00B8",
	CenterDot: "\u00B7",
	Cfr: "\u212D",
	Chi: "\u03A7",
	CircleDot: "\u2299",
	CircleMinus: "\u2296",
	CirclePlus: "\u2295",
	CircleTimes: "\u2297",
	ClockwiseContourIntegral: "\u2232",
	CloseCurlyDoubleQuote: "\u201D",
	CloseCurlyQuote: "\u2019",
	Colon: "\u2237",
	Colone: "\u2A74",
	Congruent: "\u2261",
	Conint: "\u222F",
	ContourIntegral: "\u222E",
	Copf: "\u2102",
	Coproduct: "\u2210",
	CounterClockwiseContourIntegral: "\u2233",
	Cross: "\u2A2F",
	Cscr: "\u{1D49E}",
	Cup: "\u22D3",
	CupCap: "\u224D",
	DD: "\u2145",
	DDotrahd: "\u2911",
	DJcy: "\u0402",
	DScy: "\u0405",
	DZcy: "\u040F",
	Dagger: "\u2021",
	Darr: "\u21A1",
	Dashv: "\u2AE4",
	Dcaron: "\u010E",
	Dcy: "\u0414",
	Del: "\u2207",
	Delta: "\u0394",
	Dfr: "\u{1D507}",
	DiacriticalAcute: "\u00B4",
	DiacriticalDot: "\u02D9",
	DiacriticalDoubleAcute: "\u02DD",
	DiacriticalGrave: "`",
	DiacriticalTilde: "\u02DC",
	Diamond: "\u22C4",
	DifferentialD: "\u2146",
	Dopf: "\u{1D53B}",
	Dot: "\u00A8",
	DotDot: "\u20DC",
	DotEqual: "\u2250",
	DoubleContourIntegral: "\u222F",
	DoubleDot: "\u00A8",
	DoubleDownArrow: "\u21D3",
	DoubleLeftArrow: "\u21D0",
	DoubleLeftRightArrow: "\u21D4",
	DoubleLeftTee: "\u2AE4",
	DoubleLongLeftArrow: "\u27F8",
	DoubleLongLeftRightArrow: "\u27FA",
	DoubleLongRightArrow: "\u27F9",
	DoubleRightArrow: "\u21D2",
	DoubleRightTee: "\u22A8",
	DoubleUpArrow: "\u21D1",
	DoubleUpDownArrow: "\u21D5",
	DoubleVerticalBar: "\u2225",
	DownArrow: "\u2193",
	DownArrowBar: "\u2913",
	DownArrowUpArrow: "\u21F5",
	DownBreve: "\u0311",
	DownLeftRightVector: "\u2950",
	DownLeftTeeVector: "\u295E",
	DownLeftVector: "\u21BD",
	DownLeftVectorBar: "\u2956",
	DownRightTeeVector: "\u295F",
	DownRightVector: "\u21C1",
	DownRightVectorBar: "\u2957",
	DownTee: "\u22A4",
	DownTeeArrow: "\u21A7",
	Downarrow: "\u21D3",
	Dscr: "\u{1D49F}",
	Dstrok: "\u0110",
	ENG: "\u014A",
	ETH: "\u00D0",
	Eacute: "\u00C9",
	Ecaron: "\u011A",
	Ecirc: "\u00CA",
	Ecy: "\u042D",
	Edot: "\u0116",
	Efr: "\u{1D508}",
	Egrave: "\u00C8",
	Element: "\u2208",
	Emacr: "\u0112",
	EmptySmallSquare: "\u25FB",
	EmptyVerySmallSquare: "\u25AB",
	Eogon: "\u0118",
	Eopf: "\u{1D53C}",
	Epsilon: "\u0395",
	Equal: "\u2A75",
	EqualTilde: "\u2242",
	Equilibrium: "\u21CC",
	Escr: "\u2130",
	Esim: "\u2A73",
	Eta: "\u0397",
	Euml: "\u00CB",
	Exists: "\u2203",
	ExponentialE: "\u2147",
	Fcy: "\u0424",
	Ffr: "\u{1D509}",
	FilledSmallSquare: "\u25FC",
	FilledVerySmallSquare: "\u25AA",
	Fopf: "\u{1D53D}",
	ForAll: "\u2200",
	Fouriertrf: "\u2131",
	Fscr: "\u2131",
	GJcy: "\u0403",
	GT: ">",
	Gamma: "\u0393",
	Gammad: "\u03DC",
	Gbreve: "\u011E",
	Gcedil: "\u0122",
	Gcirc: "\u011C",
	Gcy: "\u0413",
	Gdot: "\u0120",
	Gfr: "\u{1D50A}",
	Gg: "\u22D9",
	Gopf: "\u{1D53E}",
	GreaterEqual: "\u2265",
	GreaterEqualLess: "\u22DB",
	GreaterFullEqual: "\u2267",
	GreaterGreater: "\u2AA2",
	GreaterLess: "\u2277",
	GreaterSlantEqual: "\u2A7E",
	GreaterTilde: "\u2273",
	Gscr: "\u{1D4A2}",
	Gt: "\u226B",
	HARDcy: "\u042A",
	Hacek: "\u02C7",
	Hat: "^",
	Hcirc: "\u0124",
	Hfr: "\u210C",
	HilbertSpace: "\u210B",
	Hopf: "\u210D",
	HorizontalLine: "\u2500",
	Hscr: "\u210B",
	Hstrok: "\u0126",
	HumpDownHump: "\u224E",
	HumpEqual: "\u224F",
	IEcy: "\u0415",
	IJlig: "\u0132",
	IOcy: "\u0401",
	Iacute: "\u00CD",
	Icirc: "\u00CE",
	Icy: "\u0418",
	Idot: "\u0130",
	Ifr: "\u2111",
	Igrave: "\u00CC",
	Im: "\u2111",
	Imacr: "\u012A",
	ImaginaryI: "\u2148",
	Implies: "\u21D2",
	Int: "\u222C",
	Integral: "\u222B",
	Intersection: "\u22C2",
	InvisibleComma: "\u2063",
	InvisibleTimes: "\u2062",
	Iogon: "\u012E",
	Iopf: "\u{1D540}",
	Iota: "\u0399",
	Iscr: "\u2110",
	Itilde: "\u0128",
	Iukcy: "\u0406",
	Iuml: "\u00CF",
	Jcirc: "\u0134",
	Jcy: "\u0419",
	Jfr: "\u{1D50D}",
	Jopf: "\u{1D541}",
	Jscr: "\u{1D4A5}",
	Jsercy: "\u0408",
	Jukcy: "\u0404",
	KHcy: "\u0425",
	KJcy: "\u040C",
	Kappa: "\u039A",
	Kcedil: "\u0136",
	Kcy: "\u041A",
	Kfr: "\u{1D50E}",
	Kopf: "\u{1D542}",
	Kscr: "\u{1D4A6}",
	LJcy: "\u0409",
	LT: "<",
	Lacute: "\u0139",
	Lambda: "\u039B",
	Lang: "\u27EA",
	Laplacetrf: "\u2112",
	Larr: "\u219E",
	Lcaron: "\u013D",
	Lcedil: "\u013B",
	Lcy: "\u041B",
	LeftAngleBracket: "\u27E8",
	LeftArrow: "\u2190",
	LeftArrowBar: "\u21E4",
	LeftArrowRightArrow: "\u21C6",
	LeftCeiling: "\u2308",
	LeftDoubleBracket: "\u27E6",
	LeftDownTeeVector: "\u2961",
	LeftDownVector: "\u21C3",
	LeftDownVectorBar: "\u2959",
	LeftFloor: "\u230A",
	LeftRightArrow: "\u2194",
	LeftRightVector: "\u294E",
	LeftTee: "\u22A3",
	LeftTeeArrow: "\u21A4",
	LeftTeeVector: "\u295A",
	LeftTriangle: "\u22B2",
	LeftTriangleBar: "\u29CF",
	LeftTriangleEqual: "\u22B4",
	LeftUpDownVector: "\u2951",
	LeftUpTeeVector: "\u2960",
	LeftUpVector: "\u21BF",
	LeftUpVectorBar: "\u2958",
	LeftVector: "\u21BC",
	LeftVectorBar: "\u2952",
	Leftarrow: "\u21D0",
	Leftrightarrow: "\u21D4",
	LessEqualGreater: "\u22DA",
	LessFullEqual: "\u2266",
	LessGreater: "\u2276",
	LessLess: "\u2AA1",
	LessSlantEqual: "\u2A7D",
	LessTilde: "\u2272",
	Lfr: "\u{1D50F}",
	Ll: "\u22D8",
	Lleftarrow: "\u21DA",
	Lmidot: "\u013F",
	LongLeftArrow: "\u27F5",
	LongLeftRightArrow: "\u27F7",
	LongRightArrow: "\u27F6",
	Longleftarrow: "\u27F8",
	Longleftrightarrow: "\u27FA",
	Longrightarrow: "\u27F9",
	Lopf: "\u{1D543}",
	LowerLeftArrow: "\u2199",
	LowerRightArrow: "\u2198",
	Lscr: "\u2112",
	Lsh: "\u21B0",
	Lstrok: "\u0141",
	Lt: "\u226A",
	Map: "\u2905",
	Mcy: "\u041C",
	MediumSpace: "\u205F",
	Mellintrf: "\u2133",
	Mfr: "\u{1D510}",
	MinusPlus: "\u2213",
	Mopf: "\u{1D544}",
	Mscr: "\u2133",
	Mu: "\u039C",
	NJcy: "\u040A",
	Nacute: "\u0143",
	Ncaron: "\u0147",
	Ncedil: "\u0145",
	Ncy: "\u041D",
	NegativeMediumSpace: "\u200B",
	NegativeThickSpace: "\u200B",
	NegativeThinSpace: "\u200B",
	NegativeVeryThinSpace: "\u200B",
	NestedGreaterGreater: "\u226B",
	NestedLessLess: "\u226A",
	NewLine: "\n",
	Nfr: "\u{1D511}",
	NoBreak: "\u2060",
	NonBreakingSpace: "\u00A0",
	Nopf: "\u2115",
	Not: "\u2AEC",
	NotCongruent: "\u2262",
	NotCupCap: "\u226D",
	NotDoubleVerticalBar: "\u2226",
	NotElement: "\u2209",
	NotEqual: "\u2260",
	NotEqualTilde: "\u2242\u0338",
	NotExists: "\u2204",
	NotGreater: "\u226F",
	NotGreaterEqual: "\u2271",
	NotGreaterFullEqual: "\u2267\u0338",
	NotGreaterGreater: "\u226B\u0338",
	NotGreaterLess: "\u2279",
	NotGreaterSlantEqual: "\u2A7E\u0338",
	NotGreaterTilde: "\u2275",
	NotHumpDownHump: "\u224E\u0338",
	NotHumpEqual: "\u224F\u0338",
	NotLeftTriangle: "\u22EA",
	NotLeftTriangleBar: "\u29CF\u0338",
	NotLeftTriangleEqual: "\u22EC",
	NotLess: "\u226E",
	NotLessEqual: "\u2270",
	NotLessGreater: "\u2278",
	NotLessLess: "\u226A\u0338",
	NotLessSlantEqual: "\u2A7D\u0338",
	NotLessTilde: "\u2274",
	NotNestedGreaterGreater: "\u2AA2\u0338",
	NotNestedLessLess: "\u2AA1\u0338",
	NotPrecedes: "\u2280",
	NotPrecedesEqual: "\u2AAF\u0338",
	NotPrecedesSlantEqual: "\u22E0",
	NotReverseElement: "\u220C",
	NotRightTriangle: "\u22EB",
	NotRightTriangleBar: "\u29D0\u0338",
	NotRightTriangleEqual: "\u22ED",
	NotSquareSubset: "\u228F\u0338",
	NotSquareSubsetEqual: "\u22E2",
	NotSquareSuperset: "\u2290\u0338",
	NotSquareSupersetEqual: "\u22E3",
	NotSubset: "\u2282\u20D2",
	NotSubsetEqual: "\u2288",
	NotSucceeds: "\u2281",
	NotSucceedsEqual: "\u2AB0\u0338",
	NotSucceedsSlantEqual: "\u22E1",
	NotSucceedsTilde: "\u227F\u0338",
	NotSuperset: "\u2283\u20D2",
	NotSupersetEqual: "\u2289",
	NotTilde: "\u2241",
	NotTildeEqual: "\u2244",
	NotTildeFullEqual: "\u2247",
	NotTildeTilde: "\u2249",
	NotVerticalBar: "\u2224",
	Nscr: "\u{1D4A9}",
	Ntilde: "\u00D1",
	Nu: "\u039D",
	OElig: "\u0152",
	Oacute: "\u00D3",
	Ocirc: "\u00D4",
	Ocy: "\u041E",
	Odblac: "\u0150",
	Ofr: "\u{1D512}",
	Ograve: "\u00D2",
	Omacr: "\u014C",
	Omega: "\u03A9",
	Omicron: "\u039F",
	Oopf: "\u{1D546}",
	OpenCurlyDoubleQuote: "\u201C",
	OpenCurlyQuote: "\u2018",
	Or: "\u2A54",
	Oscr: "\u{1D4AA}",
	Oslash: "\u00D8",
	Otilde: "\u00D5",
	Otimes: "\u2A37",
	Ouml: "\u00D6",
	OverBar: "\u203E",
	OverBrace: "\u23DE",
	OverBracket: "\u23B4",
	OverParenthesis: "\u23DC",
	PartialD: "\u2202",
	Pcy: "\u041F",
	Pfr: "\u{1D513}",
	Phi: "\u03A6",
	Pi: "\u03A0",
	PlusMinus: "\u00B1",
	Poincareplane: "\u210C",
	Popf: "\u2119",
	Pr: "\u2ABB",
	Precedes: "\u227A",
	PrecedesEqual: "\u2AAF",
	PrecedesSlantEqual: "\u227C",
	PrecedesTilde: "\u227E",
	Prime: "\u2033",
	Product: "\u220F",
	Proportion: "\u2237",
	Proportional: "\u221D",
	Pscr: "\u{1D4AB}",
	Psi: "\u03A8",
	QUOT: "\"",
	Qfr: "\u{1D514}",
	Qopf: "\u211A",
	Qscr: "\u{1D4AC}",
	RBarr: "\u2910",
	REG: "\u00AE",
	Racute: "\u0154",
	Rang: "\u27EB",
	Rarr: "\u21A0",
	Rarrtl: "\u2916",
	Rcaron: "\u0158",
	Rcedil: "\u0156",
	Rcy: "\u0420",
	Re: "\u211C",
	ReverseElement: "\u220B",
	ReverseEquilibrium: "\u21CB",
	ReverseUpEquilibrium: "\u296F",
	Rfr: "\u211C",
	Rho: "\u03A1",
	RightAngleBracket: "\u27E9",
	RightArrow: "\u2192",
	RightArrowBar: "\u21E5",
	RightArrowLeftArrow: "\u21C4",
	RightCeiling: "\u2309",
	RightDoubleBracket: "\u27E7",
	RightDownTeeVector: "\u295D",
	RightDownVector: "\u21C2",
	RightDownVectorBar: "\u2955",
	RightFloor: "\u230B",
	RightTee: "\u22A2",
	RightTeeArrow: "\u21A6",
	RightTeeVector: "\u295B",
	RightTriangle: "\u22B3",
	RightTriangleBar: "\u29D0",
	RightTriangleEqual: "\u22B5",
	RightUpDownVector: "\u294F",
	RightUpTeeVector: "\u295C",
	RightUpVector: "\u21BE",
	RightUpVectorBar: "\u2954",
	RightVector: "\u21C0",
	RightVectorBar: "\u2953",
	Rightarrow: "\u21D2",
	Ropf: "\u211D",
	RoundImplies: "\u2970",
	Rrightarrow: "\u21DB",
	Rscr: "\u211B",
	Rsh: "\u21B1",
	RuleDelayed: "\u29F4",
	SHCHcy: "\u0429",
	SHcy: "\u0428",
	SOFTcy: "\u042C",
	Sacute: "\u015A",
	Sc: "\u2ABC",
	Scaron: "\u0160",
	Scedil: "\u015E",
	Scirc: "\u015C",
	Scy: "\u0421",
	Sfr: "\u{1D516}",
	ShortDownArrow: "\u2193",
	ShortLeftArrow: "\u2190",
	ShortRightArrow: "\u2192",
	ShortUpArrow: "\u2191",
	Sigma: "\u03A3",
	SmallCircle: "\u2218",
	Sopf: "\u{1D54A}",
	Sqrt: "\u221A",
	Square: "\u25A1",
	SquareIntersection: "\u2293",
	SquareSubset: "\u228F",
	SquareSubsetEqual: "\u2291",
	SquareSuperset: "\u2290",
	SquareSupersetEqual: "\u2292",
	SquareUnion: "\u2294",
	Sscr: "\u{1D4AE}",
	Star: "\u22C6",
	Sub: "\u22D0",
	Subset: "\u22D0",
	SubsetEqual: "\u2286",
	Succeeds: "\u227B",
	SucceedsEqual: "\u2AB0",
	SucceedsSlantEqual: "\u227D",
	SucceedsTilde: "\u227F",
	SuchThat: "\u220B",
	Sum: "\u2211",
	Sup: "\u22D1",
	Superset: "\u2283",
	SupersetEqual: "\u2287",
	Supset: "\u22D1",
	THORN: "\u00DE",
	TRADE: "\u2122",
	TSHcy: "\u040B",
	TScy: "\u0426",
	Tab: "	",
	Tau: "\u03A4",
	Tcaron: "\u0164",
	Tcedil: "\u0162",
	Tcy: "\u0422",
	Tfr: "\u{1D517}",
	Therefore: "\u2234",
	Theta: "\u0398",
	ThickSpace: "\u205F\u200A",
	ThinSpace: "\u2009",
	Tilde: "\u223C",
	TildeEqual: "\u2243",
	TildeFullEqual: "\u2245",
	TildeTilde: "\u2248",
	Topf: "\u{1D54B}",
	TripleDot: "\u20DB",
	Tscr: "\u{1D4AF}",
	Tstrok: "\u0166",
	Uacute: "\u00DA",
	Uarr: "\u219F",
	Uarrocir: "\u2949",
	Ubrcy: "\u040E",
	Ubreve: "\u016C",
	Ucirc: "\u00DB",
	Ucy: "\u0423",
	Udblac: "\u0170",
	Ufr: "\u{1D518}",
	Ugrave: "\u00D9",
	Umacr: "\u016A",
	UnderBar: "_",
	UnderBrace: "\u23DF",
	UnderBracket: "\u23B5",
	UnderParenthesis: "\u23DD",
	Union: "\u22C3",
	UnionPlus: "\u228E",
	Uogon: "\u0172",
	Uopf: "\u{1D54C}",
	UpArrow: "\u2191",
	UpArrowBar: "\u2912",
	UpArrowDownArrow: "\u21C5",
	UpDownArrow: "\u2195",
	UpEquilibrium: "\u296E",
	UpTee: "\u22A5",
	UpTeeArrow: "\u21A5",
	Uparrow: "\u21D1",
	Updownarrow: "\u21D5",
	UpperLeftArrow: "\u2196",
	UpperRightArrow: "\u2197",
	Upsi: "\u03D2",
	Upsilon: "\u03A5",
	Uring: "\u016E",
	Uscr: "\u{1D4B0}",
	Utilde: "\u0168",
	Uuml: "\u00DC",
	VDash: "\u22AB",
	Vbar: "\u2AEB",
	Vcy: "\u0412",
	Vdash: "\u22A9",
	Vdashl: "\u2AE6",
	Vee: "\u22C1",
	Verbar: "\u2016",
	Vert: "\u2016",
	VerticalBar: "\u2223",
	VerticalLine: "|",
	VerticalSeparator: "\u2758",
	VerticalTilde: "\u2240",
	VeryThinSpace: "\u200A",
	Vfr: "\u{1D519}",
	Vopf: "\u{1D54D}",
	Vscr: "\u{1D4B1}",
	Vvdash: "\u22AA",
	Wcirc: "\u0174",
	Wedge: "\u22C0",
	Wfr: "\u{1D51A}",
	Wopf: "\u{1D54E}",
	Wscr: "\u{1D4B2}",
	Xfr: "\u{1D51B}",
	Xi: "\u039E",
	Xopf: "\u{1D54F}",
	Xscr: "\u{1D4B3}",
	YAcy: "\u042F",
	YIcy: "\u0407",
	YUcy: "\u042E",
	Yacute: "\u00DD",
	Ycirc: "\u0176",
	Ycy: "\u042B",
	Yfr: "\u{1D51C}",
	Yopf: "\u{1D550}",
	Yscr: "\u{1D4B4}",
	Yuml: "\u0178",
	ZHcy: "\u0416",
	Zacute: "\u0179",
	Zcaron: "\u017D",
	Zcy: "\u0417",
	Zdot: "\u017B",
	ZeroWidthSpace: "\u200B",
	Zeta: "\u0396",
	Zfr: "\u2128",
	Zopf: "\u2124",
	Zscr: "\u{1D4B5}",
	aacute: "\u00E1",
	abreve: "\u0103",
	ac: "\u223E",
	acE: "\u223E\u0333",
	acd: "\u223F",
	acirc: "\u00E2",
	acute: "\u00B4",
	acy: "\u0430",
	aelig: "\u00E6",
	af: "\u2061",
	afr: "\u{1D51E}",
	agrave: "\u00E0",
	alefsym: "\u2135",
	aleph: "\u2135",
	alpha: "\u03B1",
	amacr: "\u0101",
	amalg: "\u2A3F",
	amp: "&",
	and: "\u2227",
	andand: "\u2A55",
	andd: "\u2A5C",
	andslope: "\u2A58",
	andv: "\u2A5A",
	ang: "\u2220",
	ange: "\u29A4",
	angle: "\u2220",
	angmsd: "\u2221",
	angmsdaa: "\u29A8",
	angmsdab: "\u29A9",
	angmsdac: "\u29AA",
	angmsdad: "\u29AB",
	angmsdae: "\u29AC",
	angmsdaf: "\u29AD",
	angmsdag: "\u29AE",
	angmsdah: "\u29AF",
	angrt: "\u221F",
	angrtvb: "\u22BE",
	angrtvbd: "\u299D",
	angsph: "\u2222",
	angst: "\u00C5",
	angzarr: "\u237C",
	aogon: "\u0105",
	aopf: "\u{1D552}",
	ap: "\u2248",
	apE: "\u2A70",
	apacir: "\u2A6F",
	ape: "\u224A",
	apid: "\u224B",
	apos: "'",
	approx: "\u2248",
	approxeq: "\u224A",
	aring: "\u00E5",
	ascr: "\u{1D4B6}",
	ast: "*",
	asymp: "\u2248",
	asympeq: "\u224D",
	atilde: "\u00E3",
	auml: "\u00E4",
	awconint: "\u2233",
	awint: "\u2A11",
	bNot: "\u2AED",
	backcong: "\u224C",
	backepsilon: "\u03F6",
	backprime: "\u2035",
	backsim: "\u223D",
	backsimeq: "\u22CD",
	barvee: "\u22BD",
	barwed: "\u2305",
	barwedge: "\u2305",
	bbrk: "\u23B5",
	bbrktbrk: "\u23B6",
	bcong: "\u224C",
	bcy: "\u0431",
	bdquo: "\u201E",
	becaus: "\u2235",
	because: "\u2235",
	bemptyv: "\u29B0",
	bepsi: "\u03F6",
	bernou: "\u212C",
	beta: "\u03B2",
	beth: "\u2136",
	between: "\u226C",
	bfr: "\u{1D51F}",
	bigcap: "\u22C2",
	bigcirc: "\u25EF",
	bigcup: "\u22C3",
	bigodot: "\u2A00",
	bigoplus: "\u2A01",
	bigotimes: "\u2A02",
	bigsqcup: "\u2A06",
	bigstar: "\u2605",
	bigtriangledown: "\u25BD",
	bigtriangleup: "\u25B3",
	biguplus: "\u2A04",
	bigvee: "\u22C1",
	bigwedge: "\u22C0",
	bkarow: "\u290D",
	blacklozenge: "\u29EB",
	blacksquare: "\u25AA",
	blacktriangle: "\u25B4",
	blacktriangledown: "\u25BE",
	blacktriangleleft: "\u25C2",
	blacktriangleright: "\u25B8",
	blank: "\u2423",
	blk12: "\u2592",
	blk14: "\u2591",
	blk34: "\u2593",
	block: "\u2588",
	bne: "=\u20E5",
	bnequiv: "\u2261\u20E5",
	bnot: "\u2310",
	bopf: "\u{1D553}",
	bot: "\u22A5",
	bottom: "\u22A5",
	bowtie: "\u22C8",
	boxDL: "\u2557",
	boxDR: "\u2554",
	boxDl: "\u2556",
	boxDr: "\u2553",
	boxH: "\u2550",
	boxHD: "\u2566",
	boxHU: "\u2569",
	boxHd: "\u2564",
	boxHu: "\u2567",
	boxUL: "\u255D",
	boxUR: "\u255A",
	boxUl: "\u255C",
	boxUr: "\u2559",
	boxV: "\u2551",
	boxVH: "\u256C",
	boxVL: "\u2563",
	boxVR: "\u2560",
	boxVh: "\u256B",
	boxVl: "\u2562",
	boxVr: "\u255F",
	boxbox: "\u29C9",
	boxdL: "\u2555",
	boxdR: "\u2552",
	boxdl: "\u2510",
	boxdr: "\u250C",
	boxh: "\u2500",
	boxhD: "\u2565",
	boxhU: "\u2568",
	boxhd: "\u252C",
	boxhu: "\u2534",
	boxminus: "\u229F",
	boxplus: "\u229E",
	boxtimes: "\u22A0",
	boxuL: "\u255B",
	boxuR: "\u2558",
	boxul: "\u2518",
	boxur: "\u2514",
	boxv: "\u2502",
	boxvH: "\u256A",
	boxvL: "\u2561",
	boxvR: "\u255E",
	boxvh: "\u253C",
	boxvl: "\u2524",
	boxvr: "\u251C",
	bprime: "\u2035",
	breve: "\u02D8",
	brvbar: "\u00A6",
	bscr: "\u{1D4B7}",
	bsemi: "\u204F",
	bsim: "\u223D",
	bsime: "\u22CD",
	bsol: "\\",
	bsolb: "\u29C5",
	bsolhsub: "\u27C8",
	bull: "\u2022",
	bullet: "\u2022",
	bump: "\u224E",
	bumpE: "\u2AAE",
	bumpe: "\u224F",
	bumpeq: "\u224F",
	cacute: "\u0107",
	cap: "\u2229",
	capand: "\u2A44",
	capbrcup: "\u2A49",
	capcap: "\u2A4B",
	capcup: "\u2A47",
	capdot: "\u2A40",
	caps: "\u2229\uFE00",
	caret: "\u2041",
	caron: "\u02C7",
	ccaps: "\u2A4D",
	ccaron: "\u010D",
	ccedil: "\u00E7",
	ccirc: "\u0109",
	ccups: "\u2A4C",
	ccupssm: "\u2A50",
	cdot: "\u010B",
	cedil: "\u00B8",
	cemptyv: "\u29B2",
	cent: "\u00A2",
	centerdot: "\u00B7",
	cfr: "\u{1D520}",
	chcy: "\u0447",
	check: "\u2713",
	checkmark: "\u2713",
	chi: "\u03C7",
	cir: "\u25CB",
	cirE: "\u29C3",
	circ: "\u02C6",
	circeq: "\u2257",
	circlearrowleft: "\u21BA",
	circlearrowright: "\u21BB",
	circledR: "\u00AE",
	circledS: "\u24C8",
	circledast: "\u229B",
	circledcirc: "\u229A",
	circleddash: "\u229D",
	cire: "\u2257",
	cirfnint: "\u2A10",
	cirmid: "\u2AEF",
	cirscir: "\u29C2",
	clubs: "\u2663",
	clubsuit: "\u2663",
	colon: ":",
	colone: "\u2254",
	coloneq: "\u2254",
	comma: ",",
	commat: "@",
	comp: "\u2201",
	compfn: "\u2218",
	complement: "\u2201",
	complexes: "\u2102",
	cong: "\u2245",
	congdot: "\u2A6D",
	conint: "\u222E",
	copf: "\u{1D554}",
	coprod: "\u2210",
	copy: "\u00A9",
	copysr: "\u2117",
	crarr: "\u21B5",
	cross: "\u2717",
	cscr: "\u{1D4B8}",
	csub: "\u2ACF",
	csube: "\u2AD1",
	csup: "\u2AD0",
	csupe: "\u2AD2",
	ctdot: "\u22EF",
	cudarrl: "\u2938",
	cudarrr: "\u2935",
	cuepr: "\u22DE",
	cuesc: "\u22DF",
	cularr: "\u21B6",
	cularrp: "\u293D",
	cup: "\u222A",
	cupbrcap: "\u2A48",
	cupcap: "\u2A46",
	cupcup: "\u2A4A",
	cupdot: "\u228D",
	cupor: "\u2A45",
	cups: "\u222A\uFE00",
	curarr: "\u21B7",
	curarrm: "\u293C",
	curlyeqprec: "\u22DE",
	curlyeqsucc: "\u22DF",
	curlyvee: "\u22CE",
	curlywedge: "\u22CF",
	curren: "\u00A4",
	curvearrowleft: "\u21B6",
	curvearrowright: "\u21B7",
	cuvee: "\u22CE",
	cuwed: "\u22CF",
	cwconint: "\u2232",
	cwint: "\u2231",
	cylcty: "\u232D",
	dArr: "\u21D3",
	dHar: "\u2965",
	dagger: "\u2020",
	daleth: "\u2138",
	darr: "\u2193",
	dash: "\u2010",
	dashv: "\u22A3",
	dbkarow: "\u290F",
	dblac: "\u02DD",
	dcaron: "\u010F",
	dcy: "\u0434",
	dd: "\u2146",
	ddagger: "\u2021",
	ddarr: "\u21CA",
	ddotseq: "\u2A77",
	deg: "\u00B0",
	delta: "\u03B4",
	demptyv: "\u29B1",
	dfisht: "\u297F",
	dfr: "\u{1D521}",
	dharl: "\u21C3",
	dharr: "\u21C2",
	diam: "\u22C4",
	diamond: "\u22C4",
	diamondsuit: "\u2666",
	diams: "\u2666",
	die: "\u00A8",
	digamma: "\u03DD",
	disin: "\u22F2",
	div: "\u00F7",
	divide: "\u00F7",
	divideontimes: "\u22C7",
	divonx: "\u22C7",
	djcy: "\u0452",
	dlcorn: "\u231E",
	dlcrop: "\u230D",
	dollar: "$",
	dopf: "\u{1D555}",
	dot: "\u02D9",
	doteq: "\u2250",
	doteqdot: "\u2251",
	dotminus: "\u2238",
	dotplus: "\u2214",
	dotsquare: "\u22A1",
	doublebarwedge: "\u2306",
	downarrow: "\u2193",
	downdownarrows: "\u21CA",
	downharpoonleft: "\u21C3",
	downharpoonright: "\u21C2",
	drbkarow: "\u2910",
	drcorn: "\u231F",
	drcrop: "\u230C",
	dscr: "\u{1D4B9}",
	dscy: "\u0455",
	dsol: "\u29F6",
	dstrok: "\u0111",
	dtdot: "\u22F1",
	dtri: "\u25BF",
	dtrif: "\u25BE",
	duarr: "\u21F5",
	duhar: "\u296F",
	dwangle: "\u29A6",
	dzcy: "\u045F",
	dzigrarr: "\u27FF",
	eDDot: "\u2A77",
	eDot: "\u2251",
	eacute: "\u00E9",
	easter: "\u2A6E",
	ecaron: "\u011B",
	ecir: "\u2256",
	ecirc: "\u00EA",
	ecolon: "\u2255",
	ecy: "\u044D",
	edot: "\u0117",
	ee: "\u2147",
	efDot: "\u2252",
	efr: "\u{1D522}",
	eg: "\u2A9A",
	egrave: "\u00E8",
	egs: "\u2A96",
	egsdot: "\u2A98",
	el: "\u2A99",
	elinters: "\u23E7",
	ell: "\u2113",
	els: "\u2A95",
	elsdot: "\u2A97",
	emacr: "\u0113",
	empty: "\u2205",
	emptyset: "\u2205",
	emptyv: "\u2205",
	emsp13: "\u2004",
	emsp14: "\u2005",
	emsp: "\u2003",
	eng: "\u014B",
	ensp: "\u2002",
	eogon: "\u0119",
	eopf: "\u{1D556}",
	epar: "\u22D5",
	eparsl: "\u29E3",
	eplus: "\u2A71",
	epsi: "\u03B5",
	epsilon: "\u03B5",
	epsiv: "\u03F5",
	eqcirc: "\u2256",
	eqcolon: "\u2255",
	eqsim: "\u2242",
	eqslantgtr: "\u2A96",
	eqslantless: "\u2A95",
	equals: "=",
	equest: "\u225F",
	equiv: "\u2261",
	equivDD: "\u2A78",
	eqvparsl: "\u29E5",
	erDot: "\u2253",
	erarr: "\u2971",
	escr: "\u212F",
	esdot: "\u2250",
	esim: "\u2242",
	eta: "\u03B7",
	eth: "\u00F0",
	euml: "\u00EB",
	euro: "\u20AC",
	excl: "!",
	exist: "\u2203",
	expectation: "\u2130",
	exponentiale: "\u2147",
	fallingdotseq: "\u2252",
	fcy: "\u0444",
	female: "\u2640",
	ffilig: "\uFB03",
	fflig: "\uFB00",
	ffllig: "\uFB04",
	ffr: "\u{1D523}",
	filig: "\uFB01",
	fjlig: "fj",
	flat: "\u266D",
	fllig: "\uFB02",
	fltns: "\u25B1",
	fnof: "\u0192",
	fopf: "\u{1D557}",
	forall: "\u2200",
	fork: "\u22D4",
	forkv: "\u2AD9",
	fpartint: "\u2A0D",
	frac12: "\u00BD",
	frac13: "\u2153",
	frac14: "\u00BC",
	frac15: "\u2155",
	frac16: "\u2159",
	frac18: "\u215B",
	frac23: "\u2154",
	frac25: "\u2156",
	frac34: "\u00BE",
	frac35: "\u2157",
	frac38: "\u215C",
	frac45: "\u2158",
	frac56: "\u215A",
	frac58: "\u215D",
	frac78: "\u215E",
	frasl: "\u2044",
	frown: "\u2322",
	fscr: "\u{1D4BB}",
	gE: "\u2267",
	gEl: "\u2A8C",
	gacute: "\u01F5",
	gamma: "\u03B3",
	gammad: "\u03DD",
	gap: "\u2A86",
	gbreve: "\u011F",
	gcirc: "\u011D",
	gcy: "\u0433",
	gdot: "\u0121",
	ge: "\u2265",
	gel: "\u22DB",
	geq: "\u2265",
	geqq: "\u2267",
	geqslant: "\u2A7E",
	ges: "\u2A7E",
	gescc: "\u2AA9",
	gesdot: "\u2A80",
	gesdoto: "\u2A82",
	gesdotol: "\u2A84",
	gesl: "\u22DB\uFE00",
	gesles: "\u2A94",
	gfr: "\u{1D524}",
	gg: "\u226B",
	ggg: "\u22D9",
	gimel: "\u2137",
	gjcy: "\u0453",
	gl: "\u2277",
	glE: "\u2A92",
	gla: "\u2AA5",
	glj: "\u2AA4",
	gnE: "\u2269",
	gnap: "\u2A8A",
	gnapprox: "\u2A8A",
	gne: "\u2A88",
	gneq: "\u2A88",
	gneqq: "\u2269",
	gnsim: "\u22E7",
	gopf: "\u{1D558}",
	grave: "`",
	gscr: "\u210A",
	gsim: "\u2273",
	gsime: "\u2A8E",
	gsiml: "\u2A90",
	gt: ">",
	gtcc: "\u2AA7",
	gtcir: "\u2A7A",
	gtdot: "\u22D7",
	gtlPar: "\u2995",
	gtquest: "\u2A7C",
	gtrapprox: "\u2A86",
	gtrarr: "\u2978",
	gtrdot: "\u22D7",
	gtreqless: "\u22DB",
	gtreqqless: "\u2A8C",
	gtrless: "\u2277",
	gtrsim: "\u2273",
	gvertneqq: "\u2269\uFE00",
	gvnE: "\u2269\uFE00",
	hArr: "\u21D4",
	hairsp: "\u200A",
	half: "\u00BD",
	hamilt: "\u210B",
	hardcy: "\u044A",
	harr: "\u2194",
	harrcir: "\u2948",
	harrw: "\u21AD",
	hbar: "\u210F",
	hcirc: "\u0125",
	hearts: "\u2665",
	heartsuit: "\u2665",
	hellip: "\u2026",
	hercon: "\u22B9",
	hfr: "\u{1D525}",
	hksearow: "\u2925",
	hkswarow: "\u2926",
	hoarr: "\u21FF",
	homtht: "\u223B",
	hookleftarrow: "\u21A9",
	hookrightarrow: "\u21AA",
	hopf: "\u{1D559}",
	horbar: "\u2015",
	hscr: "\u{1D4BD}",
	hslash: "\u210F",
	hstrok: "\u0127",
	hybull: "\u2043",
	hyphen: "\u2010",
	iacute: "\u00ED",
	ic: "\u2063",
	icirc: "\u00EE",
	icy: "\u0438",
	iecy: "\u0435",
	iexcl: "\u00A1",
	iff: "\u21D4",
	ifr: "\u{1D526}",
	igrave: "\u00EC",
	ii: "\u2148",
	iiiint: "\u2A0C",
	iiint: "\u222D",
	iinfin: "\u29DC",
	iiota: "\u2129",
	ijlig: "\u0133",
	imacr: "\u012B",
	image: "\u2111",
	imagline: "\u2110",
	imagpart: "\u2111",
	imath: "\u0131",
	imof: "\u22B7",
	imped: "\u01B5",
	in: "\u2208",
	incare: "\u2105",
	infin: "\u221E",
	infintie: "\u29DD",
	inodot: "\u0131",
	int: "\u222B",
	intcal: "\u22BA",
	integers: "\u2124",
	intercal: "\u22BA",
	intlarhk: "\u2A17",
	intprod: "\u2A3C",
	iocy: "\u0451",
	iogon: "\u012F",
	iopf: "\u{1D55A}",
	iota: "\u03B9",
	iprod: "\u2A3C",
	iquest: "\u00BF",
	iscr: "\u{1D4BE}",
	isin: "\u2208",
	isinE: "\u22F9",
	isindot: "\u22F5",
	isins: "\u22F4",
	isinsv: "\u22F3",
	isinv: "\u2208",
	it: "\u2062",
	itilde: "\u0129",
	iukcy: "\u0456",
	iuml: "\u00EF",
	jcirc: "\u0135",
	jcy: "\u0439",
	jfr: "\u{1D527}",
	jmath: "\u0237",
	jopf: "\u{1D55B}",
	jscr: "\u{1D4BF}",
	jsercy: "\u0458",
	jukcy: "\u0454",
	kappa: "\u03BA",
	kappav: "\u03F0",
	kcedil: "\u0137",
	kcy: "\u043A",
	kfr: "\u{1D528}",
	kgreen: "\u0138",
	khcy: "\u0445",
	kjcy: "\u045C",
	kopf: "\u{1D55C}",
	kscr: "\u{1D4C0}",
	lAarr: "\u21DA",
	lArr: "\u21D0",
	lAtail: "\u291B",
	lBarr: "\u290E",
	lE: "\u2266",
	lEg: "\u2A8B",
	lHar: "\u2962",
	lacute: "\u013A",
	laemptyv: "\u29B4",
	lagran: "\u2112",
	lambda: "\u03BB",
	lang: "\u27E8",
	langd: "\u2991",
	langle: "\u27E8",
	lap: "\u2A85",
	laquo: "\u00AB",
	larr: "\u2190",
	larrb: "\u21E4",
	larrbfs: "\u291F",
	larrfs: "\u291D",
	larrhk: "\u21A9",
	larrlp: "\u21AB",
	larrpl: "\u2939",
	larrsim: "\u2973",
	larrtl: "\u21A2",
	lat: "\u2AAB",
	latail: "\u2919",
	late: "\u2AAD",
	lates: "\u2AAD\uFE00",
	lbarr: "\u290C",
	lbbrk: "\u2772",
	lbrace: "{",
	lbrack: "[",
	lbrke: "\u298B",
	lbrksld: "\u298F",
	lbrkslu: "\u298D",
	lcaron: "\u013E",
	lcedil: "\u013C",
	lceil: "\u2308",
	lcub: "{",
	lcy: "\u043B",
	ldca: "\u2936",
	ldquo: "\u201C",
	ldquor: "\u201E",
	ldrdhar: "\u2967",
	ldrushar: "\u294B",
	ldsh: "\u21B2",
	le: "\u2264",
	leftarrow: "\u2190",
	leftarrowtail: "\u21A2",
	leftharpoondown: "\u21BD",
	leftharpoonup: "\u21BC",
	leftleftarrows: "\u21C7",
	leftrightarrow: "\u2194",
	leftrightarrows: "\u21C6",
	leftrightharpoons: "\u21CB",
	leftrightsquigarrow: "\u21AD",
	leftthreetimes: "\u22CB",
	leg: "\u22DA",
	leq: "\u2264",
	leqq: "\u2266",
	leqslant: "\u2A7D",
	les: "\u2A7D",
	lescc: "\u2AA8",
	lesdot: "\u2A7F",
	lesdoto: "\u2A81",
	lesdotor: "\u2A83",
	lesg: "\u22DA\uFE00",
	lesges: "\u2A93",
	lessapprox: "\u2A85",
	lessdot: "\u22D6",
	lesseqgtr: "\u22DA",
	lesseqqgtr: "\u2A8B",
	lessgtr: "\u2276",
	lesssim: "\u2272",
	lfisht: "\u297C",
	lfloor: "\u230A",
	lfr: "\u{1D529}",
	lg: "\u2276",
	lgE: "\u2A91",
	lhard: "\u21BD",
	lharu: "\u21BC",
	lharul: "\u296A",
	lhblk: "\u2584",
	ljcy: "\u0459",
	ll: "\u226A",
	llarr: "\u21C7",
	llcorner: "\u231E",
	llhard: "\u296B",
	lltri: "\u25FA",
	lmidot: "\u0140",
	lmoust: "\u23B0",
	lmoustache: "\u23B0",
	lnE: "\u2268",
	lnap: "\u2A89",
	lnapprox: "\u2A89",
	lne: "\u2A87",
	lneq: "\u2A87",
	lneqq: "\u2268",
	lnsim: "\u22E6",
	loang: "\u27EC",
	loarr: "\u21FD",
	lobrk: "\u27E6",
	longleftarrow: "\u27F5",
	longleftrightarrow: "\u27F7",
	longmapsto: "\u27FC",
	longrightarrow: "\u27F6",
	looparrowleft: "\u21AB",
	looparrowright: "\u21AC",
	lopar: "\u2985",
	lopf: "\u{1D55D}",
	loplus: "\u2A2D",
	lotimes: "\u2A34",
	lowast: "\u2217",
	lowbar: "_",
	loz: "\u25CA",
	lozenge: "\u25CA",
	lozf: "\u29EB",
	lpar: "(",
	lparlt: "\u2993",
	lrarr: "\u21C6",
	lrcorner: "\u231F",
	lrhar: "\u21CB",
	lrhard: "\u296D",
	lrm: "\u200E",
	lrtri: "\u22BF",
	lsaquo: "\u2039",
	lscr: "\u{1D4C1}",
	lsh: "\u21B0",
	lsim: "\u2272",
	lsime: "\u2A8D",
	lsimg: "\u2A8F",
	lsqb: "[",
	lsquo: "\u2018",
	lsquor: "\u201A",
	lstrok: "\u0142",
	lt: "<",
	ltcc: "\u2AA6",
	ltcir: "\u2A79",
	ltdot: "\u22D6",
	lthree: "\u22CB",
	ltimes: "\u22C9",
	ltlarr: "\u2976",
	ltquest: "\u2A7B",
	ltrPar: "\u2996",
	ltri: "\u25C3",
	ltrie: "\u22B4",
	ltrif: "\u25C2",
	lurdshar: "\u294A",
	luruhar: "\u2966",
	lvertneqq: "\u2268\uFE00",
	lvnE: "\u2268\uFE00",
	mDDot: "\u223A",
	macr: "\u00AF",
	male: "\u2642",
	malt: "\u2720",
	maltese: "\u2720",
	map: "\u21A6",
	mapsto: "\u21A6",
	mapstodown: "\u21A7",
	mapstoleft: "\u21A4",
	mapstoup: "\u21A5",
	marker: "\u25AE",
	mcomma: "\u2A29",
	mcy: "\u043C",
	mdash: "\u2014",
	measuredangle: "\u2221",
	mfr: "\u{1D52A}",
	mho: "\u2127",
	micro: "\u00B5",
	mid: "\u2223",
	midast: "*",
	midcir: "\u2AF0",
	middot: "\u00B7",
	minus: "\u2212",
	minusb: "\u229F",
	minusd: "\u2238",
	minusdu: "\u2A2A",
	mlcp: "\u2ADB",
	mldr: "\u2026",
	mnplus: "\u2213",
	models: "\u22A7",
	mopf: "\u{1D55E}",
	mp: "\u2213",
	mscr: "\u{1D4C2}",
	mstpos: "\u223E",
	mu: "\u03BC",
	multimap: "\u22B8",
	mumap: "\u22B8",
	nGg: "\u22D9\u0338",
	nGt: "\u226B\u20D2",
	nGtv: "\u226B\u0338",
	nLeftarrow: "\u21CD",
	nLeftrightarrow: "\u21CE",
	nLl: "\u22D8\u0338",
	nLt: "\u226A\u20D2",
	nLtv: "\u226A\u0338",
	nRightarrow: "\u21CF",
	nVDash: "\u22AF",
	nVdash: "\u22AE",
	nabla: "\u2207",
	nacute: "\u0144",
	nang: "\u2220\u20D2",
	nap: "\u2249",
	napE: "\u2A70\u0338",
	napid: "\u224B\u0338",
	napos: "\u0149",
	napprox: "\u2249",
	natur: "\u266E",
	natural: "\u266E",
	naturals: "\u2115",
	nbsp: "\u00A0",
	nbump: "\u224E\u0338",
	nbumpe: "\u224F\u0338",
	ncap: "\u2A43",
	ncaron: "\u0148",
	ncedil: "\u0146",
	ncong: "\u2247",
	ncongdot: "\u2A6D\u0338",
	ncup: "\u2A42",
	ncy: "\u043D",
	ndash: "\u2013",
	ne: "\u2260",
	neArr: "\u21D7",
	nearhk: "\u2924",
	nearr: "\u2197",
	nearrow: "\u2197",
	nedot: "\u2250\u0338",
	nequiv: "\u2262",
	nesear: "\u2928",
	nesim: "\u2242\u0338",
	nexist: "\u2204",
	nexists: "\u2204",
	nfr: "\u{1D52B}",
	ngE: "\u2267\u0338",
	nge: "\u2271",
	ngeq: "\u2271",
	ngeqq: "\u2267\u0338",
	ngeqslant: "\u2A7E\u0338",
	nges: "\u2A7E\u0338",
	ngsim: "\u2275",
	ngt: "\u226F",
	ngtr: "\u226F",
	nhArr: "\u21CE",
	nharr: "\u21AE",
	nhpar: "\u2AF2",
	ni: "\u220B",
	nis: "\u22FC",
	nisd: "\u22FA",
	niv: "\u220B",
	njcy: "\u045A",
	nlArr: "\u21CD",
	nlE: "\u2266\u0338",
	nlarr: "\u219A",
	nldr: "\u2025",
	nle: "\u2270",
	nleftarrow: "\u219A",
	nleftrightarrow: "\u21AE",
	nleq: "\u2270",
	nleqq: "\u2266\u0338",
	nleqslant: "\u2A7D\u0338",
	nles: "\u2A7D\u0338",
	nless: "\u226E",
	nlsim: "\u2274",
	nlt: "\u226E",
	nltri: "\u22EA",
	nltrie: "\u22EC",
	nmid: "\u2224",
	nopf: "\u{1D55F}",
	not: "\u00AC",
	notin: "\u2209",
	notinE: "\u22F9\u0338",
	notindot: "\u22F5\u0338",
	notinva: "\u2209",
	notinvb: "\u22F7",
	notinvc: "\u22F6",
	notni: "\u220C",
	notniva: "\u220C",
	notnivb: "\u22FE",
	notnivc: "\u22FD",
	npar: "\u2226",
	nparallel: "\u2226",
	nparsl: "\u2AFD\u20E5",
	npart: "\u2202\u0338",
	npolint: "\u2A14",
	npr: "\u2280",
	nprcue: "\u22E0",
	npre: "\u2AAF\u0338",
	nprec: "\u2280",
	npreceq: "\u2AAF\u0338",
	nrArr: "\u21CF",
	nrarr: "\u219B",
	nrarrc: "\u2933\u0338",
	nrarrw: "\u219D\u0338",
	nrightarrow: "\u219B",
	nrtri: "\u22EB",
	nrtrie: "\u22ED",
	nsc: "\u2281",
	nsccue: "\u22E1",
	nsce: "\u2AB0\u0338",
	nscr: "\u{1D4C3}",
	nshortmid: "\u2224",
	nshortparallel: "\u2226",
	nsim: "\u2241",
	nsime: "\u2244",
	nsimeq: "\u2244",
	nsmid: "\u2224",
	nspar: "\u2226",
	nsqsube: "\u22E2",
	nsqsupe: "\u22E3",
	nsub: "\u2284",
	nsubE: "\u2AC5\u0338",
	nsube: "\u2288",
	nsubset: "\u2282\u20D2",
	nsubseteq: "\u2288",
	nsubseteqq: "\u2AC5\u0338",
	nsucc: "\u2281",
	nsucceq: "\u2AB0\u0338",
	nsup: "\u2285",
	nsupE: "\u2AC6\u0338",
	nsupe: "\u2289",
	nsupset: "\u2283\u20D2",
	nsupseteq: "\u2289",
	nsupseteqq: "\u2AC6\u0338",
	ntgl: "\u2279",
	ntilde: "\u00F1",
	ntlg: "\u2278",
	ntriangleleft: "\u22EA",
	ntrianglelefteq: "\u22EC",
	ntriangleright: "\u22EB",
	ntrianglerighteq: "\u22ED",
	nu: "\u03BD",
	num: "#",
	numero: "\u2116",
	numsp: "\u2007",
	nvDash: "\u22AD",
	nvHarr: "\u2904",
	nvap: "\u224D\u20D2",
	nvdash: "\u22AC",
	nvge: "\u2265\u20D2",
	nvgt: ">\u20D2",
	nvinfin: "\u29DE",
	nvlArr: "\u2902",
	nvle: "\u2264\u20D2",
	nvlt: "<\u20D2",
	nvltrie: "\u22B4\u20D2",
	nvrArr: "\u2903",
	nvrtrie: "\u22B5\u20D2",
	nvsim: "\u223C\u20D2",
	nwArr: "\u21D6",
	nwarhk: "\u2923",
	nwarr: "\u2196",
	nwarrow: "\u2196",
	nwnear: "\u2927",
	oS: "\u24C8",
	oacute: "\u00F3",
	oast: "\u229B",
	ocir: "\u229A",
	ocirc: "\u00F4",
	ocy: "\u043E",
	odash: "\u229D",
	odblac: "\u0151",
	odiv: "\u2A38",
	odot: "\u2299",
	odsold: "\u29BC",
	oelig: "\u0153",
	ofcir: "\u29BF",
	ofr: "\u{1D52C}",
	ogon: "\u02DB",
	ograve: "\u00F2",
	ogt: "\u29C1",
	ohbar: "\u29B5",
	ohm: "\u03A9",
	oint: "\u222E",
	olarr: "\u21BA",
	olcir: "\u29BE",
	olcross: "\u29BB",
	oline: "\u203E",
	olt: "\u29C0",
	omacr: "\u014D",
	omega: "\u03C9",
	omicron: "\u03BF",
	omid: "\u29B6",
	ominus: "\u2296",
	oopf: "\u{1D560}",
	opar: "\u29B7",
	operp: "\u29B9",
	oplus: "\u2295",
	or: "\u2228",
	orarr: "\u21BB",
	ord: "\u2A5D",
	order: "\u2134",
	orderof: "\u2134",
	ordf: "\u00AA",
	ordm: "\u00BA",
	origof: "\u22B6",
	oror: "\u2A56",
	orslope: "\u2A57",
	orv: "\u2A5B",
	oscr: "\u2134",
	oslash: "\u00F8",
	osol: "\u2298",
	otilde: "\u00F5",
	otimes: "\u2297",
	otimesas: "\u2A36",
	ouml: "\u00F6",
	ovbar: "\u233D",
	par: "\u2225",
	para: "\u00B6",
	parallel: "\u2225",
	parsim: "\u2AF3",
	parsl: "\u2AFD",
	part: "\u2202",
	pcy: "\u043F",
	percnt: "%",
	period: ".",
	permil: "\u2030",
	perp: "\u22A5",
	pertenk: "\u2031",
	pfr: "\u{1D52D}",
	phi: "\u03C6",
	phiv: "\u03D5",
	phmmat: "\u2133",
	phone: "\u260E",
	pi: "\u03C0",
	pitchfork: "\u22D4",
	piv: "\u03D6",
	planck: "\u210F",
	planckh: "\u210E",
	plankv: "\u210F",
	plus: "+",
	plusacir: "\u2A23",
	plusb: "\u229E",
	pluscir: "\u2A22",
	plusdo: "\u2214",
	plusdu: "\u2A25",
	pluse: "\u2A72",
	plusmn: "\u00B1",
	plussim: "\u2A26",
	plustwo: "\u2A27",
	pm: "\u00B1",
	pointint: "\u2A15",
	popf: "\u{1D561}",
	pound: "\u00A3",
	pr: "\u227A",
	prE: "\u2AB3",
	prap: "\u2AB7",
	prcue: "\u227C",
	pre: "\u2AAF",
	prec: "\u227A",
	precapprox: "\u2AB7",
	preccurlyeq: "\u227C",
	preceq: "\u2AAF",
	precnapprox: "\u2AB9",
	precneqq: "\u2AB5",
	precnsim: "\u22E8",
	precsim: "\u227E",
	prime: "\u2032",
	primes: "\u2119",
	prnE: "\u2AB5",
	prnap: "\u2AB9",
	prnsim: "\u22E8",
	prod: "\u220F",
	profalar: "\u232E",
	profline: "\u2312",
	profsurf: "\u2313",
	prop: "\u221D",
	propto: "\u221D",
	prsim: "\u227E",
	prurel: "\u22B0",
	pscr: "\u{1D4C5}",
	psi: "\u03C8",
	puncsp: "\u2008",
	qfr: "\u{1D52E}",
	qint: "\u2A0C",
	qopf: "\u{1D562}",
	qprime: "\u2057",
	qscr: "\u{1D4C6}",
	quaternions: "\u210D",
	quatint: "\u2A16",
	quest: "?",
	questeq: "\u225F",
	quot: "\"",
	rAarr: "\u21DB",
	rArr: "\u21D2",
	rAtail: "\u291C",
	rBarr: "\u290F",
	rHar: "\u2964",
	race: "\u223D\u0331",
	racute: "\u0155",
	radic: "\u221A",
	raemptyv: "\u29B3",
	rang: "\u27E9",
	rangd: "\u2992",
	range: "\u29A5",
	rangle: "\u27E9",
	raquo: "\u00BB",
	rarr: "\u2192",
	rarrap: "\u2975",
	rarrb: "\u21E5",
	rarrbfs: "\u2920",
	rarrc: "\u2933",
	rarrfs: "\u291E",
	rarrhk: "\u21AA",
	rarrlp: "\u21AC",
	rarrpl: "\u2945",
	rarrsim: "\u2974",
	rarrtl: "\u21A3",
	rarrw: "\u219D",
	ratail: "\u291A",
	ratio: "\u2236",
	rationals: "\u211A",
	rbarr: "\u290D",
	rbbrk: "\u2773",
	rbrace: "}",
	rbrack: "]",
	rbrke: "\u298C",
	rbrksld: "\u298E",
	rbrkslu: "\u2990",
	rcaron: "\u0159",
	rcedil: "\u0157",
	rceil: "\u2309",
	rcub: "}",
	rcy: "\u0440",
	rdca: "\u2937",
	rdldhar: "\u2969",
	rdquo: "\u201D",
	rdquor: "\u201D",
	rdsh: "\u21B3",
	real: "\u211C",
	realine: "\u211B",
	realpart: "\u211C",
	reals: "\u211D",
	rect: "\u25AD",
	reg: "\u00AE",
	rfisht: "\u297D",
	rfloor: "\u230B",
	rfr: "\u{1D52F}",
	rhard: "\u21C1",
	rharu: "\u21C0",
	rharul: "\u296C",
	rho: "\u03C1",
	rhov: "\u03F1",
	rightarrow: "\u2192",
	rightarrowtail: "\u21A3",
	rightharpoondown: "\u21C1",
	rightharpoonup: "\u21C0",
	rightleftarrows: "\u21C4",
	rightleftharpoons: "\u21CC",
	rightrightarrows: "\u21C9",
	rightsquigarrow: "\u219D",
	rightthreetimes: "\u22CC",
	ring: "\u02DA",
	risingdotseq: "\u2253",
	rlarr: "\u21C4",
	rlhar: "\u21CC",
	rlm: "\u200F",
	rmoust: "\u23B1",
	rmoustache: "\u23B1",
	rnmid: "\u2AEE",
	roang: "\u27ED",
	roarr: "\u21FE",
	robrk: "\u27E7",
	ropar: "\u2986",
	ropf: "\u{1D563}",
	roplus: "\u2A2E",
	rotimes: "\u2A35",
	rpar: ")",
	rpargt: "\u2994",
	rppolint: "\u2A12",
	rrarr: "\u21C9",
	rsaquo: "\u203A",
	rscr: "\u{1D4C7}",
	rsh: "\u21B1",
	rsqb: "]",
	rsquo: "\u2019",
	rsquor: "\u2019",
	rthree: "\u22CC",
	rtimes: "\u22CA",
	rtri: "\u25B9",
	rtrie: "\u22B5",
	rtrif: "\u25B8",
	rtriltri: "\u29CE",
	ruluhar: "\u2968",
	rx: "\u211E",
	sacute: "\u015B",
	sbquo: "\u201A",
	sc: "\u227B",
	scE: "\u2AB4",
	scap: "\u2AB8",
	scaron: "\u0161",
	sccue: "\u227D",
	sce: "\u2AB0",
	scedil: "\u015F",
	scirc: "\u015D",
	scnE: "\u2AB6",
	scnap: "\u2ABA",
	scnsim: "\u22E9",
	scpolint: "\u2A13",
	scsim: "\u227F",
	scy: "\u0441",
	sdot: "\u22C5",
	sdotb: "\u22A1",
	sdote: "\u2A66",
	seArr: "\u21D8",
	searhk: "\u2925",
	searr: "\u2198",
	searrow: "\u2198",
	sect: "\u00A7",
	semi: ";",
	seswar: "\u2929",
	setminus: "\u2216",
	setmn: "\u2216",
	sext: "\u2736",
	sfr: "\u{1D530}",
	sfrown: "\u2322",
	sharp: "\u266F",
	shchcy: "\u0449",
	shcy: "\u0448",
	shortmid: "\u2223",
	shortparallel: "\u2225",
	shy: "\u00AD",
	sigma: "\u03C3",
	sigmaf: "\u03C2",
	sigmav: "\u03C2",
	sim: "\u223C",
	simdot: "\u2A6A",
	sime: "\u2243",
	simeq: "\u2243",
	simg: "\u2A9E",
	simgE: "\u2AA0",
	siml: "\u2A9D",
	simlE: "\u2A9F",
	simne: "\u2246",
	simplus: "\u2A24",
	simrarr: "\u2972",
	slarr: "\u2190",
	smallsetminus: "\u2216",
	smashp: "\u2A33",
	smeparsl: "\u29E4",
	smid: "\u2223",
	smile: "\u2323",
	smt: "\u2AAA",
	smte: "\u2AAC",
	smtes: "\u2AAC\uFE00",
	softcy: "\u044C",
	sol: "/",
	solb: "\u29C4",
	solbar: "\u233F",
	sopf: "\u{1D564}",
	spades: "\u2660",
	spadesuit: "\u2660",
	spar: "\u2225",
	sqcap: "\u2293",
	sqcaps: "\u2293\uFE00",
	sqcup: "\u2294",
	sqcups: "\u2294\uFE00",
	sqsub: "\u228F",
	sqsube: "\u2291",
	sqsubset: "\u228F",
	sqsubseteq: "\u2291",
	sqsup: "\u2290",
	sqsupe: "\u2292",
	sqsupset: "\u2290",
	sqsupseteq: "\u2292",
	squ: "\u25A1",
	square: "\u25A1",
	squarf: "\u25AA",
	squf: "\u25AA",
	srarr: "\u2192",
	sscr: "\u{1D4C8}",
	ssetmn: "\u2216",
	ssmile: "\u2323",
	sstarf: "\u22C6",
	star: "\u2606",
	starf: "\u2605",
	straightepsilon: "\u03F5",
	straightphi: "\u03D5",
	strns: "\u00AF",
	sub: "\u2282",
	subE: "\u2AC5",
	subdot: "\u2ABD",
	sube: "\u2286",
	subedot: "\u2AC3",
	submult: "\u2AC1",
	subnE: "\u2ACB",
	subne: "\u228A",
	subplus: "\u2ABF",
	subrarr: "\u2979",
	subset: "\u2282",
	subseteq: "\u2286",
	subseteqq: "\u2AC5",
	subsetneq: "\u228A",
	subsetneqq: "\u2ACB",
	subsim: "\u2AC7",
	subsub: "\u2AD5",
	subsup: "\u2AD3",
	succ: "\u227B",
	succapprox: "\u2AB8",
	succcurlyeq: "\u227D",
	succeq: "\u2AB0",
	succnapprox: "\u2ABA",
	succneqq: "\u2AB6",
	succnsim: "\u22E9",
	succsim: "\u227F",
	sum: "\u2211",
	sung: "\u266A",
	sup1: "\u00B9",
	sup2: "\u00B2",
	sup3: "\u00B3",
	sup: "\u2283",
	supE: "\u2AC6",
	supdot: "\u2ABE",
	supdsub: "\u2AD8",
	supe: "\u2287",
	supedot: "\u2AC4",
	suphsol: "\u27C9",
	suphsub: "\u2AD7",
	suplarr: "\u297B",
	supmult: "\u2AC2",
	supnE: "\u2ACC",
	supne: "\u228B",
	supplus: "\u2AC0",
	supset: "\u2283",
	supseteq: "\u2287",
	supseteqq: "\u2AC6",
	supsetneq: "\u228B",
	supsetneqq: "\u2ACC",
	supsim: "\u2AC8",
	supsub: "\u2AD4",
	supsup: "\u2AD6",
	swArr: "\u21D9",
	swarhk: "\u2926",
	swarr: "\u2199",
	swarrow: "\u2199",
	swnwar: "\u292A",
	szlig: "\u00DF",
	target: "\u2316",
	tau: "\u03C4",
	tbrk: "\u23B4",
	tcaron: "\u0165",
	tcedil: "\u0163",
	tcy: "\u0442",
	tdot: "\u20DB",
	telrec: "\u2315",
	tfr: "\u{1D531}",
	there4: "\u2234",
	therefore: "\u2234",
	theta: "\u03B8",
	thetasym: "\u03D1",
	thetav: "\u03D1",
	thickapprox: "\u2248",
	thicksim: "\u223C",
	thinsp: "\u2009",
	thkap: "\u2248",
	thksim: "\u223C",
	thorn: "\u00FE",
	tilde: "\u02DC",
	times: "\u00D7",
	timesb: "\u22A0",
	timesbar: "\u2A31",
	timesd: "\u2A30",
	tint: "\u222D",
	toea: "\u2928",
	top: "\u22A4",
	topbot: "\u2336",
	topcir: "\u2AF1",
	topf: "\u{1D565}",
	topfork: "\u2ADA",
	tosa: "\u2929",
	tprime: "\u2034",
	trade: "\u2122",
	triangle: "\u25B5",
	triangledown: "\u25BF",
	triangleleft: "\u25C3",
	trianglelefteq: "\u22B4",
	triangleq: "\u225C",
	triangleright: "\u25B9",
	trianglerighteq: "\u22B5",
	tridot: "\u25EC",
	trie: "\u225C",
	triminus: "\u2A3A",
	triplus: "\u2A39",
	trisb: "\u29CD",
	tritime: "\u2A3B",
	trpezium: "\u23E2",
	tscr: "\u{1D4C9}",
	tscy: "\u0446",
	tshcy: "\u045B",
	tstrok: "\u0167",
	twixt: "\u226C",
	twoheadleftarrow: "\u219E",
	twoheadrightarrow: "\u21A0",
	uArr: "\u21D1",
	uHar: "\u2963",
	uacute: "\u00FA",
	uarr: "\u2191",
	ubrcy: "\u045E",
	ubreve: "\u016D",
	ucirc: "\u00FB",
	ucy: "\u0443",
	udarr: "\u21C5",
	udblac: "\u0171",
	udhar: "\u296E",
	ufisht: "\u297E",
	ufr: "\u{1D532}",
	ugrave: "\u00F9",
	uharl: "\u21BF",
	uharr: "\u21BE",
	uhblk: "\u2580",
	ulcorn: "\u231C",
	ulcorner: "\u231C",
	ulcrop: "\u230F",
	ultri: "\u25F8",
	umacr: "\u016B",
	uml: "\u00A8",
	uogon: "\u0173",
	uopf: "\u{1D566}",
	uparrow: "\u2191",
	updownarrow: "\u2195",
	upharpoonleft: "\u21BF",
	upharpoonright: "\u21BE",
	uplus: "\u228E",
	upsi: "\u03C5",
	upsih: "\u03D2",
	upsilon: "\u03C5",
	upuparrows: "\u21C8",
	urcorn: "\u231D",
	urcorner: "\u231D",
	urcrop: "\u230E",
	uring: "\u016F",
	urtri: "\u25F9",
	uscr: "\u{1D4CA}",
	utdot: "\u22F0",
	utilde: "\u0169",
	utri: "\u25B5",
	utrif: "\u25B4",
	uuarr: "\u21C8",
	uuml: "\u00FC",
	uwangle: "\u29A7",
	vArr: "\u21D5",
	vBar: "\u2AE8",
	vBarv: "\u2AE9",
	vDash: "\u22A8",
	vangrt: "\u299C",
	varepsilon: "\u03F5",
	varkappa: "\u03F0",
	varnothing: "\u2205",
	varphi: "\u03D5",
	varpi: "\u03D6",
	varpropto: "\u221D",
	varr: "\u2195",
	varrho: "\u03F1",
	varsigma: "\u03C2",
	varsubsetneq: "\u228A\uFE00",
	varsubsetneqq: "\u2ACB\uFE00",
	varsupsetneq: "\u228B\uFE00",
	varsupsetneqq: "\u2ACC\uFE00",
	vartheta: "\u03D1",
	vartriangleleft: "\u22B2",
	vartriangleright: "\u22B3",
	vcy: "\u0432",
	vdash: "\u22A2",
	vee: "\u2228",
	veebar: "\u22BB",
	veeeq: "\u225A",
	vellip: "\u22EE",
	verbar: "|",
	vert: "|",
	vfr: "\u{1D533}",
	vltri: "\u22B2",
	vnsub: "\u2282\u20D2",
	vnsup: "\u2283\u20D2",
	vopf: "\u{1D567}",
	vprop: "\u221D",
	vrtri: "\u22B3",
	vscr: "\u{1D4CB}",
	vsubnE: "\u2ACB\uFE00",
	vsubne: "\u228A\uFE00",
	vsupnE: "\u2ACC\uFE00",
	vsupne: "\u228B\uFE00",
	vzigzag: "\u299A",
	wcirc: "\u0175",
	wedbar: "\u2A5F",
	wedge: "\u2227",
	wedgeq: "\u2259",
	weierp: "\u2118",
	wfr: "\u{1D534}",
	wopf: "\u{1D568}",
	wp: "\u2118",
	wr: "\u2240",
	wreath: "\u2240",
	wscr: "\u{1D4CC}",
	xcap: "\u22C2",
	xcirc: "\u25EF",
	xcup: "\u22C3",
	xdtri: "\u25BD",
	xfr: "\u{1D535}",
	xhArr: "\u27FA",
	xharr: "\u27F7",
	xi: "\u03BE",
	xlArr: "\u27F8",
	xlarr: "\u27F5",
	xmap: "\u27FC",
	xnis: "\u22FB",
	xodot: "\u2A00",
	xopf: "\u{1D569}",
	xoplus: "\u2A01",
	xotime: "\u2A02",
	xrArr: "\u27F9",
	xrarr: "\u27F6",
	xscr: "\u{1D4CD}",
	xsqcup: "\u2A06",
	xuplus: "\u2A04",
	xutri: "\u25B3",
	xvee: "\u22C1",
	xwedge: "\u22C0",
	yacute: "\u00FD",
	yacy: "\u044F",
	ycirc: "\u0177",
	ycy: "\u044B",
	yen: "\u00A5",
	yfr: "\u{1D536}",
	yicy: "\u0457",
	yopf: "\u{1D56A}",
	yscr: "\u{1D4CE}",
	yucy: "\u044E",
	yuml: "\u00FF",
	zacute: "\u017A",
	zcaron: "\u017E",
	zcy: "\u0437",
	zdot: "\u017C",
	zeetrf: "\u2128",
	zeta: "\u03B6",
	zfr: "\u{1D537}",
	zhcy: "\u0436",
	zigrarr: "\u21DD",
	zopf: "\u{1D56B}",
	zscr: "\u{1D4CF}",
	zwj: "\u200D",
	zwnj: "\u200C"
};
const own$2 = {}.hasOwnProperty;
function decodeNamedCharacterReference(value) {
	return own$2.call(characterEntities, value) ? characterEntities[value] : false;
}
function splice(list, start, remove, items) {
	const end = list.length;
	let chunkStart = 0;
	let parameters;
	if (start < 0) start = -start > end ? 0 : end + start;
	else start = start > end ? end : start;
	remove = remove > 0 ? remove : 0;
	if (items.length < 1e4) {
		parameters = Array.from(items);
		parameters.unshift(start, remove);
		list.splice(...parameters);
	} else {
		if (remove) list.splice(start, remove);
		while (chunkStart < items.length) {
			parameters = items.slice(chunkStart, chunkStart + 1e4);
			parameters.unshift(start, 0);
			list.splice(...parameters);
			chunkStart += 1e4;
			start += 1e4;
		}
	}
}
function push(list, items) {
	if (list.length > 0) {
		splice(list, list.length, 0, items);
		return list;
	}
	return items;
}
const hasOwnProperty = {}.hasOwnProperty;
function combineExtensions(extensions) {
	const all = {};
	let index = -1;
	while (++index < extensions.length) syntaxExtension(all, extensions[index]);
	return all;
}
function syntaxExtension(all, extension) {
	let hook;
	for (hook in extension) {
		const left = (hasOwnProperty.call(all, hook) ? all[hook] : void 0) || (all[hook] = {});
		const right = extension[hook];
		let code;
		if (right) for (code in right) {
			if (!hasOwnProperty.call(left, code)) left[code] = [];
			const value = right[code];
			constructs(left[code], Array.isArray(value) ? value : value ? [value] : []);
		}
	}
}
function constructs(existing, list) {
	let index = -1;
	const before = [];
	while (++index < list.length) (list[index].add === "after" ? existing : before).push(list[index]);
	splice(existing, 0, 0, before);
}
function decodeNumericCharacterReference(value, base) {
	const code = Number.parseInt(value, base);
	if (code < 9 || code === 11 || code > 13 && code < 32 || code > 126 && code < 160 || code > 55295 && code < 57344 || code > 64975 && code < 65008 || (code & 65535) === 65535 || (code & 65535) === 65534 || code > 1114111) return "\uFFFD";
	return String.fromCodePoint(code);
}
function normalizeIdentifier(value) {
	return value.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
const asciiAlpha = regexCheck(/[A-Za-z]/);
const asciiAlphanumeric = regexCheck(/[\dA-Za-z]/);
const asciiAtext = regexCheck(/[#-'*+\--9=?A-Z^-~]/);
function asciiControl(code) {
	return code !== null && (code < 32 || code === 127);
}
const asciiDigit = regexCheck(/\d/);
const asciiHexDigit = regexCheck(/[\dA-Fa-f]/);
const asciiPunctuation = regexCheck(/[!-/:-@[-`{-~]/);
function markdownLineEnding(code) {
	return code !== null && code < -2;
}
function markdownLineEndingOrSpace(code) {
	return code !== null && (code < 0 || code === 32);
}
function markdownSpace(code) {
	return code === -2 || code === -1 || code === 32;
}
const unicodePunctuation = regexCheck(/\p{P}|\p{S}/u);
const unicodeWhitespace = regexCheck(/\s/);
function regexCheck(regex) {
	return check;
	function check(code) {
		return code !== null && code > -1 && regex.test(String.fromCharCode(code));
	}
}
function factorySpace(effects, ok, type, max) {
	const limit = max ? max - 1 : 1e400;
	let size = 0;
	return start;
	function start(code) {
		if (markdownSpace(code)) {
			effects.enter(type);
			return prefix(code);
		}
		return ok(code);
	}
	function prefix(code) {
		if (markdownSpace(code) && size++ < limit) {
			effects.consume(code);
			return prefix;
		}
		effects.exit(type);
		return ok(code);
	}
}
function factorySpaceMinMax(effects, ok, nok, type, min, max) {
	let size = 0;
	return start;
	function start(code) {
		if (max > 0 && markdownSpace(code)) {
			effects.enter(type);
			return prefix(code);
		}
		return after(code);
	}
	function prefix(code) {
		if (markdownSpace(code) && size < max) {
			effects.consume(code);
			size++;
			return prefix;
		}
		effects.exit(type);
		return after(code);
	}
	function after(code) {
		return size >= min ? ok(code) : nok(code);
	}
}
const content$1 = { tokenize: initializeContent };
function initializeContent(effects) {
	const contentStart = effects.attempt(this.parser.constructs.contentInitial, afterContentStartConstruct, paragraphInitial);
	let previous;
	return contentStart;
	function afterContentStartConstruct(code) {
		if (code === null) {
			effects.consume(code);
			return;
		}
		effects.enter("lineEnding");
		effects.consume(code);
		effects.exit("lineEnding");
		return factorySpace(effects, contentStart, "linePrefix");
	}
	function paragraphInitial(code) {
		effects.enter("paragraph");
		return lineStart(code);
	}
	function lineStart(code) {
		const token = effects.enter("chunkText", {
			contentType: "text",
			previous
		});
		if (previous) previous.next = token;
		previous = token;
		return data(code);
	}
	function data(code) {
		if (code === null) {
			effects.exit("chunkText");
			effects.exit("paragraph");
			effects.consume(code);
			return;
		}
		if (markdownLineEnding(code)) {
			effects.consume(code);
			effects.exit("chunkText");
			return lineStart;
		}
		effects.consume(code);
		return data;
	}
}
var EditMap = class {
	constructor() {
		this.index = new Map();
		this.map = [];
	}
	add(index, remove, add) {
		addImplementation(this, index, remove, add, false);
	}
	addBefore(index, remove, add) {
		addImplementation(this, index, remove, add, true);
	}
	consume(events) {
		this.map.sort(function(a, b) {
			return a[0] - b[0];
		});
		if (this.map.length === 0) return;
		let index = this.map.length;
		const vecs = [];
		while (index > 0) {
			index -= 1;
			vecs.push(events.slice(this.map[index][0] + this.map[index][1]), this.map[index][2]);
			events.length = this.map[index][0];
		}
		vecs.push(events.slice());
		events.length = 0;
		let slice = vecs.pop();
		while (slice) {
			for (const element of slice) events.push(element);
			slice = vecs.pop();
		}
		this.map.length = 0;
		this.index.clear();
	}
};
function addImplementation(editMap, at, remove, add, before) {
	if (remove === 0 && add.length === 0) return;
	const existing = editMap.index.get(at);
	if (existing) {
		existing[1] += remove;
		if (before) {
			add.push(...existing[2]);
			existing[2] = add;
		} else existing[2].push(...add);
		return;
	}
	const change = [
		at,
		remove,
		add
	];
	editMap.map.push(change);
	editMap.index.set(at, change);
}
const document$1 = { tokenize: initializeDocument };
const containerConstruct = { tokenize: tokenizeContainer };
function initializeDocument(effects) {
	const self = this;
	const stack = [];
	let continued = 0;
	let childFlow;
	let childToken;
	let lineStartOffset;
	return start;
	function start(code) {
		if (continued < stack.length) {
			const item = stack[continued];
			self.containerState = item[1];
			return effects.attempt(item[0].continuation, documentContinue, checkNewContainers)(code);
		}
		return checkNewContainers(code);
	}
	function documentContinue(code) {
		continued++;
		if (self.containerState._closeFlow) {
			self.containerState._closeFlow = void 0;
			if (childFlow) closeFlow();
			const indexBeforeExits = self.events.length;
			let indexBeforeFlow = indexBeforeExits;
			let point;
			while (indexBeforeFlow--) if (self.events[indexBeforeFlow][0] === "exit" && self.events[indexBeforeFlow][1].type === "chunkFlow") {
				point = self.events[indexBeforeFlow][1].end;
				break;
			}
			exitContainers(continued);
			let index = indexBeforeExits;
			while (index < self.events.length) {
				self.events[index][1].end = { ...point };
				index++;
			}
			const editMap = new EditMap();
			editMap.add(indexBeforeFlow + 1, 0, self.events.slice(indexBeforeExits));
			editMap.add(indexBeforeExits, index - indexBeforeExits, []);
			editMap.consume(self.events);
			return checkNewContainers(code);
		}
		return start(code);
	}
	function checkNewContainers(code) {
		if (continued === stack.length) {
			if (!childFlow) return documentContinued(code);
			if (childFlow.currentConstruct && childFlow.currentConstruct.concrete) return flowStart(code);
			self.interrupt = Boolean(childFlow.currentConstruct && !childFlow._gfmTableDynamicInterruptHack);
		}
		self.containerState = {};
		return effects.check(containerConstruct, thereIsANewContainer, thereIsNoNewContainer)(code);
	}
	function thereIsANewContainer(code) {
		if (childFlow) closeFlow();
		exitContainers(continued);
		return documentContinued(code);
	}
	function thereIsNoNewContainer(code) {
		self.parser.lazy[self.now().line] = continued !== stack.length;
		lineStartOffset = self.now().offset;
		return flowStart(code);
	}
	function documentContinued(code) {
		self.containerState = {};
		return effects.attempt(containerConstruct, containerContinue, flowStart)(code);
	}
	function containerContinue(code) {
		continued++;
		stack.push([self.currentConstruct, self.containerState]);
		return documentContinued(code);
	}
	function flowStart(code) {
		if (code === null) {
			if (childFlow) closeFlow();
			exitContainers(0);
			effects.consume(code);
			return;
		}
		childFlow = childFlow || self.parser.flow(self.now());
		effects.enter("chunkFlow", {
			_tokenizer: childFlow,
			contentType: "flow",
			previous: childToken
		});
		return flowContinue(code);
	}
	function flowContinue(code) {
		if (code === null) {
			writeToChild(effects.exit("chunkFlow"), true);
			exitContainers(0);
			effects.consume(code);
			return;
		}
		if (markdownLineEnding(code)) {
			effects.consume(code);
			writeToChild(effects.exit("chunkFlow"));
			continued = 0;
			self.interrupt = void 0;
			return start;
		}
		effects.consume(code);
		return flowContinue;
	}
	function writeToChild(token, endOfFile) {
		const stream = self.sliceStream(token);
		if (endOfFile) stream.push(null);
		token.previous = childToken;
		if (childToken) childToken.next = token;
		childToken = token;
		childFlow.defineSkip(token.start);
		childFlow.write(stream);
		if (self.parser.lazy[token.start.line]) {
			let index = childFlow.events.length;
			while (index--) if (childFlow.events[index][1].start.offset < lineStartOffset && (!childFlow.events[index][1].end || childFlow.events[index][1].end.offset > lineStartOffset)) return;
			const indexBeforeExits = self.events.length;
			let indexBeforeFlow = indexBeforeExits;
			let seen;
			let point;
			while (indexBeforeFlow--) if (self.events[indexBeforeFlow][0] === "exit" && self.events[indexBeforeFlow][1].type === "chunkFlow") {
				if (seen) {
					point = self.events[indexBeforeFlow][1].end;
					break;
				}
				seen = true;
			}
			exitContainers(continued);
			index = indexBeforeExits;
			while (index < self.events.length) {
				self.events[index][1].end = { ...point };
				index++;
			}
			const editMap = new EditMap();
			editMap.add(indexBeforeFlow + 1, 0, self.events.slice(indexBeforeExits));
			editMap.add(indexBeforeExits, index - indexBeforeExits, []);
			editMap.consume(self.events);
		}
	}
	function exitContainers(size) {
		let index = stack.length;
		while (index-- > size) {
			const entry = stack[index];
			self.containerState = entry[1];
			entry[0].exit.call(self, effects);
		}
		stack.length = size;
	}
	function closeFlow() {
		childFlow.write([null]);
		childToken = void 0;
		childFlow = void 0;
		self.containerState._closeFlow = void 0;
	}
}
function tokenizeContainer(effects, ok, nok) {
	return factorySpace(effects, effects.attempt(this.parser.constructs.document, ok, nok), "linePrefix", this.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4);
}
function classifyCharacter(code) {
	if (code === null || markdownLineEndingOrSpace(code) || unicodeWhitespace(code)) return 1;
	if (unicodePunctuation(code)) return 2;
}
function resolveAll(constructs, events, context) {
	const called = [];
	let index = -1;
	while (++index < constructs.length) {
		const resolve = constructs[index].resolveAll;
		if (resolve && !called.includes(resolve)) {
			events = resolve(events, context);
			called.push(resolve);
		}
	}
	return events;
}
const attention = {
	name: "attention",
	resolveAll: resolveAllAttention,
	tokenize: tokenizeAttention
};
function resolveAllAttention(events, context) {
	let index = -1;
	let nextEvents;
	while (++index < events.length) if (events[index][0] === "enter" && events[index][1].type === "attentionSequence" && events[index][1]._close) {
		let open = index;
		while (open--) if (events[open][0] === "exit" && events[open][1].type === "attentionSequence" && events[open][1]._open && context.sliceSerialize(events[open][1]).charCodeAt(0) === context.sliceSerialize(events[index][1]).charCodeAt(0)) {
			if ((events[open][1]._close || events[index][1]._open) && (events[index][1].end.offset - events[index][1].start.offset) % 3 && !((events[open][1].end.offset - events[open][1].start.offset + events[index][1].end.offset - events[index][1].start.offset) % 3)) continue;
			const use = events[open][1].end.offset - events[open][1].start.offset > 1 && events[index][1].end.offset - events[index][1].start.offset > 1 ? 2 : 1;
			const start = { ...events[open][1].end };
			const end = { ...events[index][1].start };
			movePoint(start, -use);
			movePoint(end, use);
			const openingSequence = {
				type: use > 1 ? "strongSequence" : "emphasisSequence",
				start,
				end: { ...events[open][1].end }
			};
			const closingSequence = {
				type: use > 1 ? "strongSequence" : "emphasisSequence",
				start: { ...events[index][1].start },
				end
			};
			const text = {
				type: use > 1 ? "strongText" : "emphasisText",
				start: { ...events[open][1].end },
				end: { ...events[index][1].start }
			};
			const group = {
				type: use > 1 ? "strong" : "emphasis",
				start: { ...openingSequence.start },
				end: { ...closingSequence.end }
			};
			events[open][1].end = { ...openingSequence.start };
			events[index][1].start = { ...closingSequence.end };
			nextEvents = [];
			if (events[open][1].end.offset - events[open][1].start.offset) nextEvents = push(nextEvents, [[
				"enter",
				events[open][1],
				context
			], [
				"exit",
				events[open][1],
				context
			]]);
			nextEvents = push(nextEvents, [
				[
					"enter",
					group,
					context
				],
				[
					"enter",
					openingSequence,
					context
				],
				[
					"exit",
					openingSequence,
					context
				],
				[
					"enter",
					text,
					context
				]
			]);
			nextEvents = push(nextEvents, resolveAll(context.parser.constructs.insideSpan.null, events.slice(open + 1, index), context));
			nextEvents = push(nextEvents, [
				[
					"exit",
					text,
					context
				],
				[
					"enter",
					closingSequence,
					context
				],
				[
					"exit",
					closingSequence,
					context
				],
				[
					"exit",
					group,
					context
				]
			]);
			let offset = 0;
			if (events[index][1].end.offset - events[index][1].start.offset) {
				offset = 2;
				nextEvents = push(nextEvents, [[
					"enter",
					events[index][1],
					context
				], [
					"exit",
					events[index][1],
					context
				]]);
			}
			splice(events, open - 1, index - open + 3, nextEvents);
			index = open + nextEvents.length - offset - 2;
			break;
		}
	}
	index = -1;
	while (++index < events.length) if (events[index][1].type === "attentionSequence") events[index][1].type = "data";
	return events;
}
function tokenizeAttention(effects, ok) {
	const attentionMarkers = this.parser.constructs.attentionMarkers.null;
	const previous = this.previous;
	const before = classifyCharacter(previous);
	let marker;
	return start;
	function start(code) {
		marker = code;
		effects.enter("attentionSequence");
		return inside(code);
	}
	function inside(code) {
		if (code === marker) {
			effects.consume(code);
			return inside;
		}
		const token = effects.exit("attentionSequence");
		const after = classifyCharacter(code);
		const open = !after || after === 2 && before || attentionMarkers.includes(code) && code !== 42 && code !== 95;
		const close = !before || before === 2 && after || attentionMarkers.includes(previous) && previous !== 42 && previous !== 95;
		token._open = Boolean(marker === 42 ? open : open && (before || !close));
		token._close = Boolean(marker === 42 ? close : close && (after || !open));
		return ok(code);
	}
}
function movePoint(point, offset) {
	point.column += offset;
	point.offset += offset;
	point._bufferIndex += offset;
}
const autolink = {
	name: "autolink",
	tokenize: tokenizeAutolink
};
function tokenizeAutolink(effects, ok, nok) {
	let size = 0;
	return start;
	function start(code) {
		effects.enter("autolink");
		effects.enter("autolinkMarker");
		effects.consume(code);
		effects.exit("autolinkMarker");
		effects.enter("autolinkProtocol");
		return open;
	}
	function open(code) {
		if (asciiAlpha(code)) {
			effects.consume(code);
			return schemeOrEmailAtext;
		}
		if (code === 64) return nok(code);
		return emailAtext(code);
	}
	function schemeOrEmailAtext(code) {
		if (code === 43 || code === 45 || code === 46 || asciiAlphanumeric(code)) {
			size = 1;
			return schemeInsideOrEmailAtext(code);
		}
		return emailAtext(code);
	}
	function schemeInsideOrEmailAtext(code) {
		if (code === 58) {
			effects.consume(code);
			size = 0;
			return urlInside;
		}
		if ((code === 43 || code === 45 || code === 46 || asciiAlphanumeric(code)) && size++ < 32) {
			effects.consume(code);
			return schemeInsideOrEmailAtext;
		}
		size = 0;
		return emailAtext(code);
	}
	function urlInside(code) {
		if (code === 62) {
			effects.exit("autolinkProtocol");
			effects.enter("autolinkMarker");
			effects.consume(code);
			effects.exit("autolinkMarker");
			effects.exit("autolink");
			return ok;
		}
		if (code === null || code === 32 || code === 60 || asciiControl(code)) return nok(code);
		effects.consume(code);
		return urlInside;
	}
	function emailAtext(code) {
		if (code === 64) {
			effects.consume(code);
			return emailAtSignOrDot;
		}
		if (asciiAtext(code)) {
			effects.consume(code);
			return emailAtext;
		}
		return nok(code);
	}
	function emailAtSignOrDot(code) {
		return asciiAlphanumeric(code) ? emailLabel(code) : nok(code);
	}
	function emailLabel(code) {
		if (code === 46) {
			effects.consume(code);
			size = 0;
			return emailAtSignOrDot;
		}
		if (code === 62) {
			effects.exit("autolinkProtocol").type = "autolinkEmail";
			effects.enter("autolinkMarker");
			effects.consume(code);
			effects.exit("autolinkMarker");
			effects.exit("autolink");
			return ok;
		}
		return emailValue(code);
	}
	function emailValue(code) {
		if ((code === 45 || asciiAlphanumeric(code)) && size++ < 63) {
			const next = code === 45 ? emailValue : emailLabel;
			effects.consume(code);
			return next;
		}
		return nok(code);
	}
}
const blankLine = {
	partial: true,
	tokenize: tokenizeBlankLine
};
function tokenizeBlankLine(effects, ok, nok) {
	return start;
	function start(code) {
		return markdownSpace(code) ? factorySpace(effects, after, "linePrefix")(code) : after(code);
	}
	function after(code) {
		return code === null || markdownLineEnding(code) ? ok(code) : nok(code);
	}
}
const blockQuote = {
	continuation: { tokenize: tokenizeBlockQuoteContinuation },
	exit,
	name: "blockQuote",
	tokenize: tokenizeBlockQuoteStart
};
function tokenizeBlockQuoteStart(effects, ok, nok) {
	const self = this;
	return start;
	function start(code) {
		if (code === 62) {
			const state = self.containerState;
			if (!state.open) {
				effects.enter("blockQuote", { _container: true });
				state.open = true;
			}
			effects.enter("blockQuotePrefix");
			effects.enter("blockQuoteMarker");
			effects.consume(code);
			effects.exit("blockQuoteMarker");
			return after;
		}
		return nok(code);
	}
	function after(code) {
		if (markdownSpace(code)) {
			effects.enter("blockQuotePrefixWhitespace");
			effects.consume(code);
			effects.exit("blockQuotePrefixWhitespace");
			effects.exit("blockQuotePrefix");
			return ok;
		}
		effects.exit("blockQuotePrefix");
		return ok(code);
	}
}
function tokenizeBlockQuoteContinuation(effects, ok, nok) {
	const self = this;
	return contStart;
	function contStart(code) {
		if (markdownSpace(code)) return factorySpace(effects, contBefore, "linePrefix", self.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(code);
		return contBefore(code);
	}
	function contBefore(code) {
		return effects.attempt(blockQuote, ok, nok)(code);
	}
}
function exit(effects) {
	effects.exit("blockQuote");
}
const characterEscape = {
	name: "characterEscape",
	tokenize: tokenizeCharacterEscape
};
function tokenizeCharacterEscape(effects, ok, nok) {
	return start;
	function start(code) {
		effects.enter("characterEscape");
		effects.enter("escapeMarker");
		effects.consume(code);
		effects.exit("escapeMarker");
		return inside;
	}
	function inside(code) {
		if (asciiPunctuation(code)) {
			effects.enter("characterEscapeValue");
			effects.consume(code);
			effects.exit("characterEscapeValue");
			effects.exit("characterEscape");
			return ok;
		}
		return nok(code);
	}
}
const characterReference = {
	name: "characterReference",
	tokenize: tokenizeCharacterReference
};
function tokenizeCharacterReference(effects, ok, nok) {
	const self = this;
	let size = 0;
	let max;
	let test;
	return start;
	function start(code) {
		effects.enter("characterReference");
		effects.enter("characterReferenceMarker");
		effects.consume(code);
		effects.exit("characterReferenceMarker");
		return open;
	}
	function open(code) {
		if (code === 35) {
			effects.enter("characterReferenceMarkerNumeric");
			effects.consume(code);
			effects.exit("characterReferenceMarkerNumeric");
			return numeric;
		}
		effects.enter("characterReferenceValue");
		max = 31;
		test = asciiAlphanumeric;
		return value(code);
	}
	function numeric(code) {
		if (code === 88 || code === 120) {
			effects.enter("characterReferenceMarkerHexadecimal");
			effects.consume(code);
			effects.exit("characterReferenceMarkerHexadecimal");
			effects.enter("characterReferenceValue");
			max = 6;
			test = asciiHexDigit;
			return value;
		}
		effects.enter("characterReferenceValue");
		max = 7;
		test = asciiDigit;
		return value(code);
	}
	function value(code) {
		if (code === 59 && size) {
			const token = effects.exit("characterReferenceValue");
			if (test === asciiAlphanumeric && !decodeNamedCharacterReference(self.sliceSerialize(token))) return nok(code);
			effects.enter("characterReferenceMarker");
			effects.consume(code);
			effects.exit("characterReferenceMarker");
			effects.exit("characterReference");
			return ok;
		}
		if (test(code) && size++ < max) {
			effects.consume(code);
			return value;
		}
		return nok(code);
	}
}
const nonLazyContinuation = {
	partial: true,
	tokenize: tokenizeNonLazyContinuation
};
function tokenizeNonLazyContinuation(effects, ok, nok) {
	const self = this;
	return start;
	function start(code) {
		if (code === null) return nok(code);
		effects.enter("lineEnding");
		effects.consume(code);
		effects.exit("lineEnding");
		return after;
	}
	function after(code) {
		return self.parser.lazy[self.now().line] ? nok(code) : ok(code);
	}
}
const codeFenced = {
	concrete: true,
	name: "codeFenced",
	tokenize: tokenizeCodeFenced
};
function tokenizeCodeFenced(effects, ok, nok) {
	const self = this;
	const closeStart = {
		partial: true,
		tokenize: tokenizeCloseStart
	};
	let initialPrefix = 0;
	let sizeOpen = 0;
	let marker;
	return start;
	function start(code) {
		return beforeSequenceOpen(code);
	}
	function beforeSequenceOpen(code) {
		const tail = self.events[self.events.length - 1];
		initialPrefix = tail && tail[1].type === "linePrefix" ? tail[2].sliceSerialize(tail[1], true).length : 0;
		marker = code;
		effects.enter("codeFenced");
		effects.enter("codeFencedFence");
		effects.enter("codeFencedFenceSequence");
		return sequenceOpen(code);
	}
	function sequenceOpen(code) {
		if (code === marker) {
			sizeOpen++;
			effects.consume(code);
			return sequenceOpen;
		}
		if (sizeOpen < 3) return nok(code);
		effects.exit("codeFencedFenceSequence");
		return markdownSpace(code) ? factorySpace(effects, infoBefore, "whitespace")(code) : infoBefore(code);
	}
	function infoBefore(code) {
		if (code === null || markdownLineEnding(code)) {
			effects.exit("codeFencedFence");
			return self.interrupt ? ok(code) : effects.check(nonLazyContinuation, atNonLazyBreak, after)(code);
		}
		effects.enter("codeFencedFenceInfo");
		effects.enter("chunkString", { contentType: "string" });
		return info(code);
	}
	function info(code) {
		if (code === null || markdownLineEnding(code)) {
			effects.exit("chunkString");
			effects.exit("codeFencedFenceInfo");
			return infoBefore(code);
		}
		if (markdownSpace(code)) {
			effects.exit("chunkString");
			effects.exit("codeFencedFenceInfo");
			return factorySpace(effects, metaBefore, "whitespace")(code);
		}
		if (code === 96 && code === marker) return nok(code);
		effects.consume(code);
		return info;
	}
	function metaBefore(code) {
		if (code === null || markdownLineEnding(code)) return infoBefore(code);
		effects.enter("codeFencedFenceMeta");
		effects.enter("chunkString", { contentType: "string" });
		return meta(code);
	}
	function meta(code) {
		if (code === null || markdownLineEnding(code)) {
			effects.exit("chunkString");
			effects.exit("codeFencedFenceMeta");
			return infoBefore(code);
		}
		if (code === 96 && code === marker) return nok(code);
		effects.consume(code);
		return meta;
	}
	function atNonLazyBreak(code) {
		return effects.attempt(closeStart, after, contentBefore)(code);
	}
	function contentBefore(code) {
		effects.enter("lineEnding");
		effects.consume(code);
		effects.exit("lineEnding");
		return contentStart;
	}
	function contentStart(code) {
		return initialPrefix > 0 && markdownSpace(code) ? factorySpace(effects, beforeContentChunk, "linePrefix", initialPrefix + 1)(code) : beforeContentChunk(code);
	}
	function beforeContentChunk(code) {
		if (code === null || markdownLineEnding(code)) return effects.check(nonLazyContinuation, atNonLazyBreak, after)(code);
		effects.enter("codeFlowValue");
		return contentChunk(code);
	}
	function contentChunk(code) {
		if (code === null || markdownLineEnding(code)) {
			effects.exit("codeFlowValue");
			return beforeContentChunk(code);
		}
		effects.consume(code);
		return contentChunk;
	}
	function after(code) {
		effects.exit("codeFenced");
		return ok(code);
	}
	function tokenizeCloseStart(effects, ok, nok) {
		let size = 0;
		return startBefore;
		function startBefore(code) {
			effects.enter("lineEnding");
			effects.consume(code);
			effects.exit("lineEnding");
			return start;
		}
		function start(code) {
			effects.enter("codeFencedFence");
			return markdownSpace(code) ? factorySpace(effects, beforeSequenceClose, "linePrefix", self.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(code) : beforeSequenceClose(code);
		}
		function beforeSequenceClose(code) {
			if (code === marker) {
				effects.enter("codeFencedFenceSequence");
				return sequenceClose(code);
			}
			return nok(code);
		}
		function sequenceClose(code) {
			if (code === marker) {
				size++;
				effects.consume(code);
				return sequenceClose;
			}
			if (size >= sizeOpen) {
				effects.exit("codeFencedFenceSequence");
				return markdownSpace(code) ? factorySpace(effects, sequenceCloseAfter, "whitespace")(code) : sequenceCloseAfter(code);
			}
			return nok(code);
		}
		function sequenceCloseAfter(code) {
			if (code === null || markdownLineEnding(code)) {
				effects.exit("codeFencedFence");
				return ok(code);
			}
			return nok(code);
		}
	}
}
const codeIndented = {
	name: "codeIndented",
	tokenize: tokenizeCodeIndented
};
const furtherStart = {
	partial: true,
	tokenize: tokenizeFurtherStart
};
function tokenizeCodeIndented(effects, ok, nok) {
	return start;
	function start(code) {
		effects.enter("codeIndented");
		return factorySpaceMinMax(effects, atBreak, nok, "linePrefix", 4, 4)(code);
	}
	function atBreak(code) {
		if (code === null) return after(code);
		if (markdownLineEnding(code)) return effects.attempt(furtherStart, atBreak, after)(code);
		effects.enter("codeFlowValue");
		return inside(code);
	}
	function inside(code) {
		if (code === null || markdownLineEnding(code)) {
			effects.exit("codeFlowValue");
			return atBreak(code);
		}
		effects.consume(code);
		return inside;
	}
	function after(code) {
		effects.exit("codeIndented");
		return ok(code);
	}
}
function tokenizeFurtherStart(effects, ok, nok) {
	const self = this;
	return furtherStart;
	function furtherStart(code) {
		if (self.parser.lazy[self.now().line]) return nok(code);
		if (markdownLineEnding(code)) {
			effects.enter("lineEnding");
			effects.consume(code);
			effects.exit("lineEnding");
			return furtherStart;
		}
		return factorySpaceMinMax(effects, ok, onNotEnoughPrefix, "linePrefix", 4, 4)(code);
	}
	function onNotEnoughPrefix(code) {
		return markdownLineEnding(code) ? furtherStart(code) : nok(code);
	}
}
const codeText = {
	name: "codeText",
	previous,
	resolve: resolveCodeText,
	tokenize: tokenizeCodeText
};
function resolveCodeText(events) {
	let tailExitIndex = events.length - 4;
	let headEnterIndex = 3;
	let index;
	let enter;
	if ((events[headEnterIndex][1].type === "lineEnding" || events[headEnterIndex][1].type === "space") && (events[tailExitIndex][1].type === "lineEnding" || events[tailExitIndex][1].type === "space")) {
		index = headEnterIndex;
		while (++index < tailExitIndex) if (events[index][1].type === "codeTextData") {
			events[headEnterIndex][1].type = "codeTextPadding";
			events[tailExitIndex][1].type = "codeTextPadding";
			headEnterIndex += 2;
			tailExitIndex -= 2;
			break;
		}
	}
	index = headEnterIndex - 1;
	tailExitIndex++;
	while (++index <= tailExitIndex) if (enter === void 0) {
		if (index !== tailExitIndex && events[index][1].type !== "lineEnding") enter = index;
	} else if (index === tailExitIndex || events[index][1].type === "lineEnding") {
		events[enter][1].type = "codeTextData";
		if (index !== enter + 2) {
			events[enter][1].end = events[index - 1][1].end;
			events.splice(enter + 2, index - enter - 2);
			tailExitIndex -= index - enter - 2;
			index = enter + 2;
		}
		enter = void 0;
	}
	return events;
}
function previous(code) {
	return code !== 96 || this.events[this.events.length - 1][1].type === "characterEscape";
}
function tokenizeCodeText(effects, ok, nok) {
	let sizeOpen = 0;
	let size;
	let token;
	return start;
	function start(code) {
		effects.enter("codeText");
		effects.enter("codeTextSequence");
		return sequenceOpen(code);
	}
	function sequenceOpen(code) {
		if (code === 96) {
			effects.consume(code);
			sizeOpen++;
			return sequenceOpen;
		}
		effects.exit("codeTextSequence");
		return between(code);
	}
	function between(code) {
		if (code === null) return nok(code);
		if (code === 32) {
			effects.enter("space");
			effects.consume(code);
			effects.exit("space");
			return between;
		}
		if (code === 96) {
			token = effects.enter("codeTextSequence");
			size = 0;
			return sequenceClose(code);
		}
		if (markdownLineEnding(code)) {
			effects.enter("lineEnding");
			effects.consume(code);
			effects.exit("lineEnding");
			return between;
		}
		effects.enter("codeTextData");
		return data(code);
	}
	function data(code) {
		if (code === null || code === 32 || code === 96 || markdownLineEnding(code)) {
			effects.exit("codeTextData");
			return between(code);
		}
		effects.consume(code);
		return data;
	}
	function sequenceClose(code) {
		if (code === 96) {
			effects.consume(code);
			size++;
			return sequenceClose;
		}
		if (size === sizeOpen) {
			effects.exit("codeTextSequence");
			effects.exit("codeText");
			return ok(code);
		}
		token.type = "codeTextData";
		return data(code);
	}
}
var SpliceBuffer = class {
	constructor(initial) {
		this.left = initial ? [...initial] : [];
		this.right = [];
	}
	get(index) {
		if (index < 0 || index >= this.left.length + this.right.length) throw new RangeError("Cannot access index `" + index + "` in a splice buffer of size `" + (this.left.length + this.right.length) + "`");
		if (index < this.left.length) return this.left[index];
		return this.right[this.right.length - index + this.left.length - 1];
	}
	get length() {
		return this.left.length + this.right.length;
	}
	shift() {
		this.setCursor(0);
		return this.right.pop();
	}
	slice(start, end) {
		const stop = end === null || end === void 0 ? Number.POSITIVE_INFINITY : end;
		if (stop < this.left.length) return this.left.slice(start, stop);
		if (start > this.left.length) return this.right.slice(this.right.length - stop + this.left.length, this.right.length - start + this.left.length).reverse();
		return this.left.slice(start).concat(this.right.slice(this.right.length - stop + this.left.length).reverse());
	}
	splice(start, deleteCount, items) {
		const count = deleteCount || 0;
		this.setCursor(Math.trunc(start));
		const removed = this.right.splice(this.right.length - count, Number.POSITIVE_INFINITY);
		if (items) chunkedPush(this.left, items);
		return removed.reverse();
	}
	pop() {
		this.setCursor(Number.POSITIVE_INFINITY);
		return this.left.pop();
	}
	push(item) {
		this.setCursor(Number.POSITIVE_INFINITY);
		this.left.push(item);
	}
	pushMany(items) {
		this.setCursor(Number.POSITIVE_INFINITY);
		chunkedPush(this.left, items);
	}
	unshift(item) {
		this.setCursor(0);
		this.right.push(item);
	}
	unshiftMany(items) {
		this.setCursor(0);
		chunkedPush(this.right, items.reverse());
	}
	setCursor(n) {
		if (n === this.left.length || n > this.left.length && this.right.length === 0 || n < 0 && this.left.length === 0) return;
		if (n < this.left.length) {
			const removed = this.left.splice(n, Number.POSITIVE_INFINITY);
			chunkedPush(this.right, removed.reverse());
		} else {
			const removed = this.right.splice(this.left.length + this.right.length - n, Number.POSITIVE_INFINITY);
			chunkedPush(this.left, removed.reverse());
		}
	}
};
function chunkedPush(list, right) {
	let chunkStart = 0;
	if (right.length < 1e4) list.push(...right);
	else while (chunkStart < right.length) {
		list.push(...right.slice(chunkStart, chunkStart + 1e4));
		chunkStart += 1e4;
	}
}
function subtokenize(eventsArray) {
	const jumps = {};
	let index = -1;
	let event;
	let lineIndex;
	let otherIndex;
	let otherEvent;
	let parameters;
	let subevents;
	let more;
	const events = new SpliceBuffer(eventsArray);
	while (++index < events.length) {
		while (index in jumps) index = jumps[index];
		event = events.get(index);
		if (index && event[1].type === "chunkFlow" && events.get(index - 1)[1].type === "listItemPrefix") {
			subevents = event[1]._tokenizer.events;
			otherIndex = 0;
			if (otherIndex < subevents.length && subevents[otherIndex][1].type === "lineEndingBlank") otherIndex += 2;
			if (otherIndex < subevents.length && subevents[otherIndex][1].type === "content") while (++otherIndex < subevents.length) {
				if (subevents[otherIndex][1].type === "content") break;
				if (subevents[otherIndex][1].type === "chunkText") {
					subevents[otherIndex][1]._isInFirstContentOfListItem = true;
					otherIndex++;
				}
			}
		}
		if (event[0] === "enter") {
			if (event[1].contentType) {
				Object.assign(jumps, subcontent(events, index));
				index = jumps[index];
				more = true;
			}
		} else if (event[1]._container) {
			otherIndex = index;
			lineIndex = void 0;
			while (otherIndex--) {
				otherEvent = events.get(otherIndex);
				if (otherEvent[1].type === "lineEnding" || otherEvent[1].type === "lineEndingBlank") {
					if (otherEvent[0] === "enter") {
						if (lineIndex) events.get(lineIndex)[1].type = "lineEndingBlank";
						otherEvent[1].type = "lineEnding";
						lineIndex = otherIndex;
					}
				} else if (otherEvent[1].type === "linePrefix" || otherEvent[1].type === "listItemIndent") {} else break;
			}
			if (lineIndex) {
				event[1].end = { ...events.get(lineIndex)[1].start };
				parameters = events.slice(lineIndex, index);
				parameters.unshift(event);
				events.splice(lineIndex, index - lineIndex + 1, parameters);
			}
		}
	}
	splice(eventsArray, 0, Number.POSITIVE_INFINITY, events.slice(0));
	return !more;
}
function subcontent(events, eventIndex) {
	const token = events.get(eventIndex)[1];
	const context = events.get(eventIndex)[2];
	let startPosition = eventIndex - 1;
	const startPositions = [];
	let tokenizer = token._tokenizer;
	if (!tokenizer) {
		tokenizer = context.parser[token.contentType](token.start);
		if (token._contentTypeTextTrailing) tokenizer._contentTypeTextTrailing = true;
	}
	const childEvents = tokenizer.events;
	const jumps = [];
	const gaps = {};
	let stream;
	let previous;
	let index = -1;
	let current = token;
	let adjust = 0;
	let start = 0;
	const breaks = [start];
	while (current) {
		while (events.get(++startPosition)[1] !== current);
		startPositions.push(startPosition);
		if (!current._tokenizer) {
			stream = context.sliceStream(current);
			if (!current.next) stream.push(null);
			if (previous) tokenizer.defineSkip(current.start);
			if (current._isInFirstContentOfListItem) tokenizer._gfmTasklistFirstContentOfListItem = true;
			tokenizer.write(stream);
			if (current._isInFirstContentOfListItem) tokenizer._gfmTasklistFirstContentOfListItem = void 0;
		}
		previous = current;
		current = current.next;
	}
	current = token;
	while (++index < childEvents.length) if (childEvents[index][0] === "exit" && childEvents[index - 1][0] === "enter" && childEvents[index][1].type === childEvents[index - 1][1].type && childEvents[index][1].start.line !== childEvents[index][1].end.line) {
		start = index + 1;
		breaks.push(start);
		current._tokenizer = void 0;
		current.previous = void 0;
		current = current.next;
	}
	tokenizer.events = [];
	if (current) {
		current._tokenizer = void 0;
		current.previous = void 0;
	} else breaks.pop();
	index = breaks.length;
	while (index--) {
		const slice = childEvents.slice(breaks[index], breaks[index + 1]);
		const start = startPositions.pop();
		jumps.push([start, start + slice.length - 1]);
		events.splice(start, 2, slice);
	}
	jumps.reverse();
	index = -1;
	while (++index < jumps.length) {
		gaps[adjust + jumps[index][0]] = adjust + jumps[index][1];
		adjust += jumps[index][1] - jumps[index][0] - 1;
	}
	return gaps;
}
const content = {
	resolve: resolveContent,
	tokenize: tokenizeContent
};
const continuationConstruct = {
	partial: true,
	tokenize: tokenizeContinuation
};
function resolveContent(events) {
	subtokenize(events);
	return events;
}
function tokenizeContent(effects, ok) {
	let previous;
	return chunkStart;
	function chunkStart(code) {
		effects.enter("content");
		previous = effects.enter("chunkContent", { contentType: "content" });
		return chunkInside(code);
	}
	function chunkInside(code) {
		if (code === null) return contentEnd(code);
		if (markdownLineEnding(code)) return effects.check(continuationConstruct, contentContinue, contentEnd)(code);
		effects.consume(code);
		return chunkInside;
	}
	function contentEnd(code) {
		effects.exit("chunkContent");
		effects.exit("content");
		return ok(code);
	}
	function contentContinue(code) {
		effects.consume(code);
		effects.exit("chunkContent");
		previous.next = effects.enter("chunkContent", {
			contentType: "content",
			previous
		});
		previous = previous.next;
		return chunkInside;
	}
}
function tokenizeContinuation(effects, ok, nok) {
	const self = this;
	return startLookahead;
	function startLookahead(code) {
		effects.exit("chunkContent");
		effects.enter("lineEnding");
		effects.consume(code);
		effects.exit("lineEnding");
		return factorySpace(effects, prefixed, "linePrefix");
	}
	function prefixed(code) {
		if (code === null || markdownLineEnding(code)) return nok(code);
		const tail = self.events[self.events.length - 1];
		if (!self.parser.constructs.disable.null.includes("codeIndented") && tail && tail[1].type === "linePrefix" && tail[2].sliceSerialize(tail[1], true).length >= 4) return ok(code);
		return effects.interrupt(self.parser.constructs.flow, nok, ok)(code);
	}
}
function factoryDestination(effects, ok, nok, type, literalType, literalMarkerType, rawType, stringType, max) {
	const limit = max || Number.POSITIVE_INFINITY;
	let balance = 0;
	return start;
	function start(code) {
		if (code === 60) {
			effects.enter(type);
			effects.enter(literalType);
			effects.enter(literalMarkerType);
			effects.consume(code);
			effects.exit(literalMarkerType);
			return enclosedBefore;
		}
		if (code === null || code === 32 || code === 41 || asciiControl(code)) return nok(code);
		effects.enter(type);
		effects.enter(rawType);
		effects.enter(stringType);
		effects.enter("chunkString", { contentType: "string" });
		return raw(code);
	}
	function enclosedBefore(code) {
		if (code === 62) {
			effects.enter(literalMarkerType);
			effects.consume(code);
			effects.exit(literalMarkerType);
			effects.exit(literalType);
			effects.exit(type);
			return ok;
		}
		effects.enter(stringType);
		effects.enter("chunkString", { contentType: "string" });
		return enclosed(code);
	}
	function enclosed(code) {
		if (code === 62) {
			effects.exit("chunkString");
			effects.exit(stringType);
			return enclosedBefore(code);
		}
		if (code === null || code === 60 || markdownLineEnding(code)) return nok(code);
		effects.consume(code);
		return code === 92 ? enclosedEscape : enclosed;
	}
	function enclosedEscape(code) {
		if (code === 60 || code === 62 || code === 92) {
			effects.consume(code);
			return enclosed;
		}
		return enclosed(code);
	}
	function raw(code) {
		if (!balance && (code === null || code === 41 || markdownLineEndingOrSpace(code))) {
			effects.exit("chunkString");
			effects.exit(stringType);
			effects.exit(rawType);
			effects.exit(type);
			return ok(code);
		}
		if (balance < limit && code === 40) {
			effects.consume(code);
			balance++;
			return raw;
		}
		if (code === 41) {
			effects.consume(code);
			balance--;
			return raw;
		}
		if (code === null || code === 32 || code === 40 || asciiControl(code)) return nok(code);
		effects.consume(code);
		return code === 92 ? rawEscape : raw;
	}
	function rawEscape(code) {
		if (code === 40 || code === 41 || code === 92) {
			effects.consume(code);
			return raw;
		}
		return raw(code);
	}
}
function factoryLabel(effects, ok, nok, type, markerType, stringType) {
	const self = this;
	let size = 0;
	let seen;
	return start;
	function start(code) {
		effects.enter(type);
		effects.enter(markerType);
		effects.consume(code);
		effects.exit(markerType);
		effects.enter(stringType);
		return atBreak;
	}
	function atBreak(code) {
		if (size > 999 || code === null || code === 91 || code === 93 && !seen || code === 94 && !size && "_hiddenFootnoteSupport" in self.parser.constructs) return nok(code);
		if (code === 93) {
			effects.exit(stringType);
			effects.enter(markerType);
			effects.consume(code);
			effects.exit(markerType);
			effects.exit(type);
			return ok;
		}
		if (markdownLineEnding(code)) {
			effects.enter("lineEnding");
			effects.consume(code);
			effects.exit("lineEnding");
			return atBreak;
		}
		effects.enter("chunkString", { contentType: "string" });
		return labelInside(code);
	}
	function labelInside(code) {
		if (code === null || code === 91 || code === 93 || markdownLineEnding(code) || size++ > 999) {
			effects.exit("chunkString");
			return atBreak(code);
		}
		effects.consume(code);
		if (!seen) seen = !markdownSpace(code);
		return code === 92 ? labelEscape : labelInside;
	}
	function labelEscape(code) {
		if (code === 91 || code === 92 || code === 93) {
			effects.consume(code);
			size++;
			return labelInside;
		}
		return labelInside(code);
	}
}
function factoryTitle(effects, ok, nok, type, markerType, stringType) {
	let marker;
	return start;
	function start(code) {
		if (code === 34 || code === 39 || code === 40) {
			effects.enter(type);
			effects.enter(markerType);
			effects.consume(code);
			effects.exit(markerType);
			marker = code === 40 ? 41 : code;
			return begin;
		}
		return nok(code);
	}
	function begin(code) {
		if (code === marker) {
			effects.enter(markerType);
			effects.consume(code);
			effects.exit(markerType);
			effects.exit(type);
			return ok;
		}
		effects.enter(stringType);
		return atBreak(code);
	}
	function atBreak(code) {
		if (code === marker) {
			effects.exit(stringType);
			return begin(marker);
		}
		if (code === null) return nok(code);
		if (markdownLineEnding(code)) {
			effects.enter("lineEnding");
			effects.consume(code);
			effects.exit("lineEnding");
			return factorySpace(effects, atBreak, "linePrefix");
		}
		effects.enter("chunkString", { contentType: "string" });
		return inside(code);
	}
	function inside(code) {
		if (code === marker || code === null || markdownLineEnding(code)) {
			effects.exit("chunkString");
			return atBreak(code);
		}
		effects.consume(code);
		return code === 92 ? escape : inside;
	}
	function escape(code) {
		if (code === marker || code === 92) {
			effects.consume(code);
			return inside;
		}
		return inside(code);
	}
}
function factoryWhitespace(effects, ok) {
	let seen;
	return start;
	function start(code) {
		if (markdownLineEnding(code)) {
			effects.enter("lineEnding");
			effects.consume(code);
			effects.exit("lineEnding");
			seen = true;
			return start;
		}
		if (markdownSpace(code)) return factorySpace(effects, start, seen ? "linePrefix" : "lineSuffix")(code);
		return ok(code);
	}
}
const definition = {
	name: "definition",
	tokenize: tokenizeDefinition
};
const titleBefore = {
	partial: true,
	tokenize: tokenizeTitleBefore
};
function tokenizeDefinition(effects, ok, nok) {
	const self = this;
	let identifier;
	return start;
	function start(code) {
		effects.enter("definition");
		return before(code);
	}
	function before(code) {
		return factoryLabel.call(self, effects, labelAfter, nok, "definitionLabel", "definitionLabelMarker", "definitionLabelString")(code);
	}
	function labelAfter(code) {
		identifier = normalizeIdentifier(self.sliceSerialize(self.events[self.events.length - 1][1]).slice(1, -1));
		if (code === 58) {
			effects.enter("definitionMarker");
			effects.consume(code);
			effects.exit("definitionMarker");
			return markerAfter;
		}
		return nok(code);
	}
	function markerAfter(code) {
		return markdownLineEndingOrSpace(code) ? factoryWhitespace(effects, destinationBefore)(code) : destinationBefore(code);
	}
	function destinationBefore(code) {
		return factoryDestination(effects, destinationAfter, nok, "definitionDestination", "definitionDestinationLiteral", "definitionDestinationLiteralMarker", "definitionDestinationRaw", "definitionDestinationString")(code);
	}
	function destinationAfter(code) {
		return effects.attempt(titleBefore, after, after)(code);
	}
	function after(code) {
		return markdownSpace(code) ? factorySpace(effects, afterWhitespace, "whitespace")(code) : afterWhitespace(code);
	}
	function afterWhitespace(code) {
		if (code === null || markdownLineEnding(code)) {
			effects.exit("definition");
			self.parser.defined.push(identifier);
			return ok(code);
		}
		return nok(code);
	}
}
function tokenizeTitleBefore(effects, ok, nok) {
	return titleBefore;
	function titleBefore(code) {
		return markdownLineEndingOrSpace(code) ? factoryWhitespace(effects, beforeMarker)(code) : nok(code);
	}
	function beforeMarker(code) {
		return factoryTitle(effects, titleAfter, nok, "definitionTitle", "definitionTitleMarker", "definitionTitleString")(code);
	}
	function titleAfter(code) {
		return markdownSpace(code) ? factorySpace(effects, titleAfterOptionalWhitespace, "whitespace")(code) : titleAfterOptionalWhitespace(code);
	}
	function titleAfterOptionalWhitespace(code) {
		return code === null || markdownLineEnding(code) ? ok(code) : nok(code);
	}
}
const hardBreakEscape = {
	name: "hardBreakEscape",
	tokenize: tokenizeHardBreakEscape
};
function tokenizeHardBreakEscape(effects, ok, nok) {
	return start;
	function start(code) {
		effects.enter("hardBreakEscape");
		effects.consume(code);
		return after;
	}
	function after(code) {
		if (markdownLineEnding(code)) {
			effects.exit("hardBreakEscape");
			return ok(code);
		}
		return nok(code);
	}
}
const headingAtx = {
	name: "headingAtx",
	resolve: resolveHeadingAtx,
	tokenize: tokenizeHeadingAtx
};
function resolveHeadingAtx(events, context) {
	let contentEnd = events.length - 2;
	let contentStart = 3;
	if (events[contentStart][1].type === "whitespace") contentStart += 2;
	if (contentEnd - 2 > contentStart && events[contentEnd][1].type === "whitespace") contentEnd -= 2;
	if (events[contentEnd][1].type === "atxHeadingSequence" && (contentStart === contentEnd - 1 || contentEnd - 4 > contentStart && events[contentEnd - 2][1].type === "whitespace")) contentEnd -= contentStart + 1 === contentEnd ? 2 : 4;
	if (contentEnd > contentStart) {
		const content = {
			type: "atxHeadingText",
			start: events[contentStart][1].start,
			end: events[contentEnd][1].end
		};
		const text = {
			type: "chunkText",
			start: events[contentStart][1].start,
			end: events[contentEnd][1].end,
			contentType: "text"
		};
		splice(events, contentStart, contentEnd - contentStart + 1, [
			[
				"enter",
				content,
				context
			],
			[
				"enter",
				text,
				context
			],
			[
				"exit",
				text,
				context
			],
			[
				"exit",
				content,
				context
			]
		]);
	}
	return events;
}
function tokenizeHeadingAtx(effects, ok, nok) {
	let size = 0;
	return start;
	function start(code) {
		effects.enter("atxHeading");
		return before(code);
	}
	function before(code) {
		effects.enter("atxHeadingSequence");
		return sequenceOpen(code);
	}
	function sequenceOpen(code) {
		if (code === 35 && size++ < 6) {
			effects.consume(code);
			return sequenceOpen;
		}
		if (code === null || markdownLineEndingOrSpace(code)) {
			effects.exit("atxHeadingSequence");
			return atBreak(code);
		}
		return nok(code);
	}
	function atBreak(code) {
		if (code === 35) {
			effects.enter("atxHeadingSequence");
			return sequenceFurther(code);
		}
		if (code === null || markdownLineEnding(code)) {
			effects.exit("atxHeading");
			return ok(code);
		}
		if (markdownSpace(code)) return factorySpace(effects, atBreak, "whitespace")(code);
		effects.enter("atxHeadingText");
		return data(code);
	}
	function sequenceFurther(code) {
		if (code === 35) {
			effects.consume(code);
			return sequenceFurther;
		}
		effects.exit("atxHeadingSequence");
		return atBreak(code);
	}
	function data(code) {
		if (code === null || code === 35 || markdownLineEndingOrSpace(code)) {
			effects.exit("atxHeadingText");
			return atBreak(code);
		}
		effects.consume(code);
		return data;
	}
}
const htmlBlockNames = [
	"address",
	"article",
	"aside",
	"base",
	"basefont",
	"blockquote",
	"body",
	"caption",
	"center",
	"col",
	"colgroup",
	"dd",
	"details",
	"dialog",
	"dir",
	"div",
	"dl",
	"dt",
	"fieldset",
	"figcaption",
	"figure",
	"footer",
	"form",
	"frame",
	"frameset",
	"h1",
	"h2",
	"h3",
	"h4",
	"h5",
	"h6",
	"head",
	"header",
	"hr",
	"html",
	"iframe",
	"legend",
	"li",
	"link",
	"main",
	"menu",
	"menuitem",
	"nav",
	"noframes",
	"ol",
	"optgroup",
	"option",
	"p",
	"param",
	"search",
	"section",
	"summary",
	"table",
	"tbody",
	"td",
	"tfoot",
	"th",
	"thead",
	"title",
	"tr",
	"track",
	"ul"
];
const htmlRawNames = [
	"pre",
	"script",
	"style",
	"textarea"
];
const htmlFlow = {
	concrete: true,
	name: "htmlFlow",
	resolveTo: resolveToHtmlFlow,
	tokenize: tokenizeHtmlFlow
};
const blankLineBefore = {
	partial: true,
	tokenize: tokenizeBlankLineBefore
};
function resolveToHtmlFlow(events) {
	let index = events.length;
	while (index--) if (events[index][0] === "enter" && events[index][1].type === "htmlFlow") break;
	if (index > 1 && events[index - 2][1].type === "linePrefix") {
		events[index][1].start = events[index - 2][1].start;
		events[index + 1][1].start = events[index - 2][1].start;
		events.splice(index - 2, 2);
	}
	return events;
}
function tokenizeHtmlFlow(effects, ok, nok) {
	const self = this;
	let marker;
	let closingTag;
	let buffer;
	let index;
	let markerB;
	return start;
	function start(code) {
		return before(code);
	}
	function before(code) {
		effects.enter("htmlFlow");
		effects.enter("htmlFlowData");
		effects.consume(code);
		return open;
	}
	function open(code) {
		if (code === 33) {
			effects.consume(code);
			return declarationOpen;
		}
		if (code === 47) {
			effects.consume(code);
			closingTag = true;
			return tagCloseStart;
		}
		if (code === 63) {
			effects.consume(code);
			marker = 3;
			return self.interrupt ? ok : continuationDeclarationInside;
		}
		if (asciiAlpha(code)) {
			effects.consume(code);
			buffer = String.fromCharCode(code);
			return tagName;
		}
		return nok(code);
	}
	function declarationOpen(code) {
		if (code === 45) {
			effects.consume(code);
			marker = 2;
			return commentOpenInside;
		}
		if (code === 91) {
			effects.consume(code);
			marker = 5;
			index = 0;
			return cdataOpenInside;
		}
		if (asciiAlpha(code)) {
			effects.consume(code);
			marker = 4;
			return self.interrupt ? ok : continuationDeclarationInside;
		}
		return nok(code);
	}
	function commentOpenInside(code) {
		if (code === 45) {
			effects.consume(code);
			return self.interrupt ? ok : continuationDeclarationInside;
		}
		return nok(code);
	}
	function cdataOpenInside(code) {
		if (code === "CDATA[".charCodeAt(index++)) {
			effects.consume(code);
			if (index === 6) return self.interrupt ? ok : continuation;
			return cdataOpenInside;
		}
		return nok(code);
	}
	function tagCloseStart(code) {
		if (asciiAlpha(code)) {
			effects.consume(code);
			buffer = String.fromCharCode(code);
			return tagName;
		}
		return nok(code);
	}
	function tagName(code) {
		if (code === null || code === 47 || code === 62 || markdownLineEndingOrSpace(code)) {
			const slash = code === 47;
			const name = buffer.toLowerCase();
			if (!slash && !closingTag && htmlRawNames.includes(name)) {
				marker = 1;
				return self.interrupt ? ok(code) : continuation(code);
			}
			if (htmlBlockNames.includes(buffer.toLowerCase())) {
				marker = 6;
				if (slash) {
					effects.consume(code);
					return basicSelfClosing;
				}
				return self.interrupt ? ok(code) : continuation(code);
			}
			marker = 7;
			return self.interrupt && !self.parser.lazy[self.now().line] ? nok(code) : closingTag ? completeClosingTagAfter(code) : completeAttributeNameBefore(code);
		}
		if (code === 45 || asciiAlphanumeric(code)) {
			effects.consume(code);
			buffer += String.fromCharCode(code);
			return tagName;
		}
		return nok(code);
	}
	function basicSelfClosing(code) {
		if (code === 62) {
			effects.consume(code);
			return self.interrupt ? ok : continuation;
		}
		return nok(code);
	}
	function completeClosingTagAfter(code) {
		if (markdownSpace(code)) {
			effects.consume(code);
			return completeClosingTagAfter;
		}
		return completeEnd(code);
	}
	function completeAttributeNameBefore(code) {
		if (code === 47) {
			effects.consume(code);
			return completeEnd;
		}
		if (code === 58 || code === 95 || asciiAlpha(code)) {
			effects.consume(code);
			return completeAttributeName;
		}
		if (markdownSpace(code)) {
			effects.consume(code);
			return completeAttributeNameBefore;
		}
		return completeEnd(code);
	}
	function completeAttributeName(code) {
		if (code === 45 || code === 46 || code === 58 || code === 95 || asciiAlphanumeric(code)) {
			effects.consume(code);
			return completeAttributeName;
		}
		return completeAttributeNameAfter(code);
	}
	function completeAttributeNameAfter(code) {
		if (code === 61) {
			effects.consume(code);
			return completeAttributeValueBefore;
		}
		if (markdownSpace(code)) {
			effects.consume(code);
			return completeAttributeNameAfter;
		}
		return completeAttributeNameBefore(code);
	}
	function completeAttributeValueBefore(code) {
		if (code === null || code === 60 || code === 61 || code === 62 || code === 96) return nok(code);
		if (code === 34 || code === 39) {
			effects.consume(code);
			markerB = code;
			return completeAttributeValueQuoted;
		}
		if (markdownSpace(code)) {
			effects.consume(code);
			return completeAttributeValueBefore;
		}
		return completeAttributeValueUnquoted(code);
	}
	function completeAttributeValueQuoted(code) {
		if (code === markerB) {
			effects.consume(code);
			markerB = null;
			return completeAttributeValueQuotedAfter;
		}
		if (code === null || markdownLineEnding(code)) return nok(code);
		effects.consume(code);
		return completeAttributeValueQuoted;
	}
	function completeAttributeValueUnquoted(code) {
		if (code === null || code === 34 || code === 39 || code === 47 || code === 60 || code === 61 || code === 62 || code === 96 || markdownLineEndingOrSpace(code)) return completeAttributeNameAfter(code);
		effects.consume(code);
		return completeAttributeValueUnquoted;
	}
	function completeAttributeValueQuotedAfter(code) {
		if (code === 47 || code === 62 || markdownSpace(code)) return completeAttributeNameBefore(code);
		return nok(code);
	}
	function completeEnd(code) {
		if (code === 62) {
			effects.consume(code);
			return completeAfter;
		}
		return nok(code);
	}
	function completeAfter(code) {
		if (code === null || markdownLineEnding(code)) return continuation(code);
		if (markdownSpace(code)) {
			effects.consume(code);
			return completeAfter;
		}
		return nok(code);
	}
	function continuation(code) {
		if (code === 45 && marker === 2) {
			effects.consume(code);
			return continuationCommentInside;
		}
		if (code === 60 && marker === 1) {
			effects.consume(code);
			return continuationRawTagOpen;
		}
		if (code === 62 && marker === 4) {
			effects.consume(code);
			return continuationClose;
		}
		if (code === 63 && marker === 3) {
			effects.consume(code);
			return continuationDeclarationInside;
		}
		if (code === 93 && marker === 5) {
			effects.consume(code);
			return continuationCdataInside;
		}
		if (markdownLineEnding(code) && (marker === 6 || marker === 7)) {
			effects.exit("htmlFlowData");
			return effects.check(blankLineBefore, continuationAfter, continuationStart)(code);
		}
		if (code === null || markdownLineEnding(code)) {
			effects.exit("htmlFlowData");
			return continuationStart(code);
		}
		effects.consume(code);
		return continuation;
	}
	function continuationStart(code) {
		return effects.check(nonLazyContinuation, continuationStartNonLazy, continuationAfter)(code);
	}
	function continuationStartNonLazy(code) {
		effects.enter("lineEnding");
		effects.consume(code);
		effects.exit("lineEnding");
		return continuationBefore;
	}
	function continuationBefore(code) {
		if (code === null || markdownLineEnding(code)) return continuationStart(code);
		effects.enter("htmlFlowData");
		return continuation(code);
	}
	function continuationCommentInside(code) {
		if (code === 45) {
			effects.consume(code);
			return continuationDeclarationInside;
		}
		return continuation(code);
	}
	function continuationRawTagOpen(code) {
		if (code === 47) {
			effects.consume(code);
			buffer = "";
			return continuationRawEndTag;
		}
		return continuation(code);
	}
	function continuationRawEndTag(code) {
		if (code === 62) {
			const name = buffer.toLowerCase();
			if (htmlRawNames.includes(name)) {
				effects.consume(code);
				return continuationClose;
			}
			return continuation(code);
		}
		if (asciiAlpha(code) && buffer.length < 8) {
			effects.consume(code);
			buffer += String.fromCharCode(code);
			return continuationRawEndTag;
		}
		return continuation(code);
	}
	function continuationCdataInside(code) {
		if (code === 93) {
			effects.consume(code);
			return continuationDeclarationInside;
		}
		return continuation(code);
	}
	function continuationDeclarationInside(code) {
		if (code === 62) {
			effects.consume(code);
			return continuationClose;
		}
		if (code === 45 && marker === 2) {
			effects.consume(code);
			return continuationDeclarationInside;
		}
		return continuation(code);
	}
	function continuationClose(code) {
		if (code === null || markdownLineEnding(code)) {
			effects.exit("htmlFlowData");
			return continuationAfter(code);
		}
		effects.consume(code);
		return continuationClose;
	}
	function continuationAfter(code) {
		effects.exit("htmlFlow");
		return ok(code);
	}
}
function tokenizeBlankLineBefore(effects, ok, nok) {
	return start;
	function start(code) {
		effects.enter("lineEnding");
		effects.consume(code);
		effects.exit("lineEnding");
		return effects.attempt(blankLine, ok, nok);
	}
}
const htmlText = {
	name: "htmlText",
	tokenize: tokenizeHtmlText
};
function tokenizeHtmlText(effects, ok, nok) {
	const self = this;
	let marker;
	let index;
	let returnState;
	return start;
	function start(code) {
		effects.enter("htmlText");
		effects.enter("htmlTextData");
		effects.consume(code);
		return open;
	}
	function open(code) {
		if (code === 33) {
			effects.consume(code);
			return declarationOpen;
		}
		if (code === 47) {
			effects.consume(code);
			return tagCloseStart;
		}
		if (code === 63) {
			effects.consume(code);
			return instruction;
		}
		if (asciiAlpha(code)) {
			effects.consume(code);
			return tagOpen;
		}
		return nok(code);
	}
	function declarationOpen(code) {
		if (code === 45) {
			effects.consume(code);
			return commentOpenInside;
		}
		if (code === 91) {
			effects.consume(code);
			index = 0;
			return cdataOpenInside;
		}
		if (asciiAlpha(code)) {
			effects.consume(code);
			return declaration;
		}
		return nok(code);
	}
	function commentOpenInside(code) {
		if (code === 45) {
			effects.consume(code);
			return commentEnd;
		}
		return nok(code);
	}
	function comment(code) {
		if (code === null) return nok(code);
		if (code === 45) {
			effects.consume(code);
			return commentClose;
		}
		if (markdownLineEnding(code)) {
			returnState = comment;
			return lineEndingBefore(code);
		}
		effects.consume(code);
		return comment;
	}
	function commentClose(code) {
		if (code === 45) {
			effects.consume(code);
			return commentEnd;
		}
		return comment(code);
	}
	function commentEnd(code) {
		return code === 62 ? end(code) : code === 45 ? commentClose(code) : comment(code);
	}
	function cdataOpenInside(code) {
		if (code === "CDATA[".charCodeAt(index++)) {
			effects.consume(code);
			return index === 6 ? cdata : cdataOpenInside;
		}
		return nok(code);
	}
	function cdata(code) {
		if (code === null) return nok(code);
		if (code === 93) {
			effects.consume(code);
			return cdataClose;
		}
		if (markdownLineEnding(code)) {
			returnState = cdata;
			return lineEndingBefore(code);
		}
		effects.consume(code);
		return cdata;
	}
	function cdataClose(code) {
		if (code === 93) {
			effects.consume(code);
			return cdataEnd;
		}
		return cdata(code);
	}
	function cdataEnd(code) {
		if (code === 62) return end(code);
		if (code === 93) {
			effects.consume(code);
			return cdataEnd;
		}
		return cdata(code);
	}
	function declaration(code) {
		if (code === null || code === 62) return end(code);
		if (markdownLineEnding(code)) {
			returnState = declaration;
			return lineEndingBefore(code);
		}
		effects.consume(code);
		return declaration;
	}
	function instruction(code) {
		if (code === null) return nok(code);
		if (code === 63) {
			effects.consume(code);
			return instructionClose;
		}
		if (markdownLineEnding(code)) {
			returnState = instruction;
			return lineEndingBefore(code);
		}
		effects.consume(code);
		return instruction;
	}
	function instructionClose(code) {
		return code === 62 ? end(code) : instruction(code);
	}
	function tagCloseStart(code) {
		if (asciiAlpha(code)) {
			effects.consume(code);
			return tagClose;
		}
		return nok(code);
	}
	function tagClose(code) {
		if (code === 45 || asciiAlphanumeric(code)) {
			effects.consume(code);
			return tagClose;
		}
		return tagCloseBetween(code);
	}
	function tagCloseBetween(code) {
		if (markdownLineEnding(code)) {
			returnState = tagCloseBetween;
			return lineEndingBefore(code);
		}
		if (markdownSpace(code)) {
			effects.consume(code);
			return tagCloseBetween;
		}
		return end(code);
	}
	function tagOpen(code) {
		if (code === 45 || asciiAlphanumeric(code)) {
			effects.consume(code);
			return tagOpen;
		}
		if (code === 47 || code === 62 || markdownLineEndingOrSpace(code)) return tagOpenBetween(code);
		return nok(code);
	}
	function tagOpenBetween(code) {
		if (code === 47) {
			effects.consume(code);
			return end;
		}
		if (code === 58 || code === 95 || asciiAlpha(code)) {
			effects.consume(code);
			return tagOpenAttributeName;
		}
		if (markdownLineEnding(code)) {
			returnState = tagOpenBetween;
			return lineEndingBefore(code);
		}
		if (markdownSpace(code)) {
			effects.consume(code);
			return tagOpenBetween;
		}
		return end(code);
	}
	function tagOpenAttributeName(code) {
		if (code === 45 || code === 46 || code === 58 || code === 95 || asciiAlphanumeric(code)) {
			effects.consume(code);
			return tagOpenAttributeName;
		}
		return tagOpenAttributeNameAfter(code);
	}
	function tagOpenAttributeNameAfter(code) {
		if (code === 61) {
			effects.consume(code);
			return tagOpenAttributeValueBefore;
		}
		if (markdownLineEnding(code)) {
			returnState = tagOpenAttributeNameAfter;
			return lineEndingBefore(code);
		}
		if (markdownSpace(code)) {
			effects.consume(code);
			return tagOpenAttributeNameAfter;
		}
		return tagOpenBetween(code);
	}
	function tagOpenAttributeValueBefore(code) {
		if (code === null || code === 60 || code === 61 || code === 62 || code === 96) return nok(code);
		if (code === 34 || code === 39) {
			effects.consume(code);
			marker = code;
			return tagOpenAttributeValueQuoted;
		}
		if (markdownLineEnding(code)) {
			returnState = tagOpenAttributeValueBefore;
			return lineEndingBefore(code);
		}
		if (markdownSpace(code)) {
			effects.consume(code);
			return tagOpenAttributeValueBefore;
		}
		effects.consume(code);
		return tagOpenAttributeValueUnquoted;
	}
	function tagOpenAttributeValueQuoted(code) {
		if (code === marker) {
			effects.consume(code);
			marker = void 0;
			return tagOpenAttributeValueQuotedAfter;
		}
		if (code === null) return nok(code);
		if (markdownLineEnding(code)) {
			returnState = tagOpenAttributeValueQuoted;
			return lineEndingBefore(code);
		}
		effects.consume(code);
		return tagOpenAttributeValueQuoted;
	}
	function tagOpenAttributeValueUnquoted(code) {
		if (code === null || code === 34 || code === 39 || code === 60 || code === 61 || code === 96) return nok(code);
		if (code === 47 || code === 62 || markdownLineEndingOrSpace(code)) return tagOpenBetween(code);
		effects.consume(code);
		return tagOpenAttributeValueUnquoted;
	}
	function tagOpenAttributeValueQuotedAfter(code) {
		if (code === 47 || code === 62 || markdownLineEndingOrSpace(code)) return tagOpenBetween(code);
		return nok(code);
	}
	function end(code) {
		if (code === 62) {
			effects.consume(code);
			effects.exit("htmlTextData");
			effects.exit("htmlText");
			return ok;
		}
		return nok(code);
	}
	function lineEndingBefore(code) {
		effects.exit("htmlTextData");
		effects.enter("lineEnding");
		effects.consume(code);
		effects.exit("lineEnding");
		return lineEndingAfter;
	}
	function lineEndingAfter(code) {
		return markdownSpace(code) ? factorySpace(effects, lineEndingAfterPrefix, "linePrefix", self.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(code) : lineEndingAfterPrefix(code);
	}
	function lineEndingAfterPrefix(code) {
		effects.enter("htmlTextData");
		return returnState(code);
	}
}
const labelEnd = {
	name: "labelEnd",
	resolveAll: resolveAllLabelEnd,
	resolveTo: resolveToLabelEnd,
	tokenize: tokenizeLabelEnd
};
const resourceConstruct = { tokenize: tokenizeResource };
const referenceFullConstruct = { tokenize: tokenizeReferenceFull };
const referenceCollapsedConstruct = { tokenize: tokenizeReferenceCollapsed };
function resolveAllLabelEnd(events) {
	let index = -1;
	const newEvents = [];
	while (++index < events.length) {
		const token = events[index][1];
		newEvents.push(events[index]);
		if (token.type === "labelImage" || token.type === "labelLink" || token.type === "labelEnd") {
			const offset = token.type === "labelImage" ? 4 : 2;
			token.type = "data";
			index += offset;
		}
	}
	if (events.length !== newEvents.length) splice(events, 0, events.length, newEvents);
	return events;
}
function resolveToLabelEnd(events, context) {
	let index = events.length;
	let offset = 0;
	let open;
	let close;
	let media;
	while (index--) {
		const token = events[index][1];
		if (open) {
			if (token.type === "link" || token.type === "labelLink" && token._inactive) break;
			if (events[index][0] === "enter" && token.type === "labelLink") token._inactive = true;
		} else if (close) {
			if (events[index][0] === "enter" && (token.type === "labelImage" || token.type === "labelLink") && !token._balanced) {
				open = index;
				if (token.type !== "labelLink") {
					offset = 2;
					break;
				}
			}
		} else if (token.type === "labelEnd") close = index;
	}
	const group = {
		type: events[open][1].type === "labelLink" ? "link" : "image",
		start: { ...events[open][1].start },
		end: { ...events[events.length - 1][1].end }
	};
	const label = {
		type: "label",
		start: { ...events[open][1].start },
		end: { ...events[close][1].end }
	};
	const text = {
		type: "labelText",
		start: { ...events[open + offset + 2][1].end },
		end: { ...events[close - 2][1].start }
	};
	media = [[
		"enter",
		group,
		context
	], [
		"enter",
		label,
		context
	]];
	media = push(media, events.slice(open + 1, open + offset + 3));
	media = push(media, [[
		"enter",
		text,
		context
	]]);
	media = push(media, resolveAll(context.parser.constructs.insideSpan.null, events.slice(open + offset + 4, close - 3), context));
	media = push(media, [
		[
			"exit",
			text,
			context
		],
		events[close - 2],
		events[close - 1],
		[
			"exit",
			label,
			context
		]
	]);
	media = push(media, events.slice(close + 1));
	media = push(media, [[
		"exit",
		group,
		context
	]]);
	splice(events, open, events.length, media);
	return events;
}
function tokenizeLabelEnd(effects, ok, nok) {
	const self = this;
	const labelStarts = self._labelStarts;
	let labelStart;
	let defined;
	if (labelStarts) {
		while (labelStarts.length > 0 && labelStarts[labelStarts.length - 1]._balanced) labelStarts.pop();
		labelStart = labelStarts[labelStarts.length - 1];
	}
	return start;
	function start(code) {
		if (!labelStart) return nok(code);
		if (labelStart._inactive) return labelEndNok(code);
		defined = self.parser.defined.includes(normalizeIdentifier(self.sliceSerialize({
			start: labelStart.end,
			end: self.now()
		})));
		effects.enter("labelEnd");
		effects.enter("labelMarker");
		effects.consume(code);
		effects.exit("labelMarker");
		effects.exit("labelEnd");
		return after;
	}
	function after(code) {
		if (code === 40) return effects.attempt(resourceConstruct, labelEndOk, defined ? labelEndOk : labelEndNok)(code);
		if (code === 91) return effects.attempt(referenceFullConstruct, labelEndOk, defined ? referenceNotFull : labelEndNok)(code);
		return defined ? labelEndOk(code) : labelEndNok(code);
	}
	function referenceNotFull(code) {
		return effects.attempt(referenceCollapsedConstruct, labelEndOk, labelEndNok)(code);
	}
	function labelEndOk(code) {
		labelStarts.pop();
		return ok(code);
	}
	function labelEndNok(code) {
		labelStart._balanced = true;
		return nok(code);
	}
}
function tokenizeResource(effects, ok, nok) {
	return resourceStart;
	function resourceStart(code) {
		effects.enter("resource");
		effects.enter("resourceMarker");
		effects.consume(code);
		effects.exit("resourceMarker");
		return resourceBefore;
	}
	function resourceBefore(code) {
		return markdownLineEndingOrSpace(code) ? factoryWhitespace(effects, resourceOpen)(code) : resourceOpen(code);
	}
	function resourceOpen(code) {
		if (code === 41) return resourceEnd(code);
		return factoryDestination(effects, resourceDestinationAfter, resourceDestinationMissing, "resourceDestination", "resourceDestinationLiteral", "resourceDestinationLiteralMarker", "resourceDestinationRaw", "resourceDestinationString", 32)(code);
	}
	function resourceDestinationAfter(code) {
		return markdownLineEndingOrSpace(code) ? factoryWhitespace(effects, resourceBetween)(code) : resourceEnd(code);
	}
	function resourceDestinationMissing(code) {
		return nok(code);
	}
	function resourceBetween(code) {
		if (code === 34 || code === 39 || code === 40) return factoryTitle(effects, resourceTitleAfter, nok, "resourceTitle", "resourceTitleMarker", "resourceTitleString")(code);
		return resourceEnd(code);
	}
	function resourceTitleAfter(code) {
		return markdownLineEndingOrSpace(code) ? factoryWhitespace(effects, resourceEnd)(code) : resourceEnd(code);
	}
	function resourceEnd(code) {
		if (code === 41) {
			effects.enter("resourceMarker");
			effects.consume(code);
			effects.exit("resourceMarker");
			effects.exit("resource");
			return ok;
		}
		return nok(code);
	}
}
function tokenizeReferenceFull(effects, ok, nok) {
	const self = this;
	return referenceFull;
	function referenceFull(code) {
		return factoryLabel.call(self, effects, referenceFullAfter, referenceFullMissing, "reference", "referenceMarker", "referenceString")(code);
	}
	function referenceFullAfter(code) {
		return self.parser.defined.includes(normalizeIdentifier(self.sliceSerialize(self.events[self.events.length - 1][1]).slice(1, -1))) ? ok(code) : nok(code);
	}
	function referenceFullMissing(code) {
		return nok(code);
	}
}
function tokenizeReferenceCollapsed(effects, ok, nok) {
	return referenceCollapsedStart;
	function referenceCollapsedStart(code) {
		effects.enter("reference");
		effects.enter("referenceMarker");
		effects.consume(code);
		effects.exit("referenceMarker");
		return referenceCollapsedOpen;
	}
	function referenceCollapsedOpen(code) {
		if (code === 93) {
			effects.enter("referenceMarker");
			effects.consume(code);
			effects.exit("referenceMarker");
			effects.exit("reference");
			return ok;
		}
		return nok(code);
	}
}
const labelStartImage = {
	name: "labelStartImage",
	resolveAll: labelEnd.resolveAll,
	tokenize: tokenizeLabelStartImage
};
function tokenizeLabelStartImage(effects, ok, nok) {
	const self = this;
	let labelImage;
	return start;
	function start(code) {
		effects.enter("labelImage");
		effects.enter("labelImageMarker");
		effects.consume(code);
		effects.exit("labelImageMarker");
		return open;
	}
	function open(code) {
		if (code === 91) {
			effects.enter("labelMarker");
			effects.consume(code);
			effects.exit("labelMarker");
			labelImage = effects.exit("labelImage");
			return after;
		}
		return nok(code);
	}
	function after(code) {
		if (code === 94 && "_hiddenFootnoteSupport" in self.parser.constructs) return nok(code);
		self._labelStarts = self._labelStarts || [];
		self._labelStarts.push(labelImage);
		return ok(code);
	}
}
const labelStartLink = {
	name: "labelStartLink",
	resolveAll: labelEnd.resolveAll,
	tokenize: tokenizeLabelStartLink
};
function tokenizeLabelStartLink(effects, ok, nok) {
	const self = this;
	let labelLink;
	return start;
	function start(code) {
		effects.enter("labelLink");
		effects.enter("labelMarker");
		effects.consume(code);
		effects.exit("labelMarker");
		labelLink = effects.exit("labelLink");
		return after;
	}
	function after(code) {
		if (code === 94 && "_hiddenFootnoteSupport" in self.parser.constructs) return nok(code);
		self._labelStarts = self._labelStarts || [];
		self._labelStarts.push(labelLink);
		return ok(code);
	}
}
const lineEnding = {
	name: "lineEnding",
	tokenize: tokenizeLineEnding
};
function tokenizeLineEnding(effects, ok) {
	return start;
	function start(code) {
		effects.enter("lineEnding");
		effects.consume(code);
		effects.exit("lineEnding");
		return factorySpace(effects, ok, "linePrefix");
	}
}
const thematicBreak = {
	name: "thematicBreak",
	tokenize: tokenizeThematicBreak
};
function tokenizeThematicBreak(effects, ok, nok) {
	let size = 0;
	let marker;
	return start;
	function start(code) {
		effects.enter("thematicBreak");
		return before(code);
	}
	function before(code) {
		marker = code;
		return atBreak(code);
	}
	function atBreak(code) {
		if (code === marker) {
			effects.enter("thematicBreakSequence");
			return sequence(code);
		}
		if (size >= 3 && (code === null || markdownLineEnding(code))) {
			effects.exit("thematicBreak");
			return ok(code);
		}
		return nok(code);
	}
	function sequence(code) {
		if (code === marker) {
			effects.consume(code);
			size++;
			return sequence;
		}
		effects.exit("thematicBreakSequence");
		return markdownSpace(code) ? factorySpace(effects, atBreak, "whitespace")(code) : atBreak(code);
	}
}
const list = {
	continuation: { tokenize: tokenizeListContinuation },
	exit: tokenizeListEnd,
	name: "list",
	tokenize: tokenizeListStart
};
const listItemPrefixWhitespaceConstruct = {
	partial: true,
	tokenize: tokenizeListItemPrefixWhitespace
};
const indentConstruct = {
	partial: true,
	tokenize: tokenizeIndent
};
function tokenizeListStart(effects, ok, nok) {
	const self = this;
	const tail = self.events[self.events.length - 1];
	let initialSize = tail && tail[1].type === "linePrefix" ? tail[2].sliceSerialize(tail[1], true).length : 0;
	let size = 0;
	return start;
	function start(code) {
		const kind = self.containerState.type || (code === 42 || code === 43 || code === 45 ? "listUnordered" : "listOrdered");
		if (kind === "listUnordered" ? !self.containerState.marker || code === self.containerState.marker : asciiDigit(code)) {
			if (!self.containerState.type) {
				self.containerState.type = kind;
				effects.enter(kind, { _container: true });
			}
			if (kind === "listUnordered") {
				effects.enter("listItemPrefix");
				return code === 42 || code === 45 ? effects.check(thematicBreak, nok, atMarker)(code) : atMarker(code);
			}
			if (!self.interrupt || code === 49) {
				effects.enter("listItemPrefix");
				effects.enter("listItemValue");
				return inside(code);
			}
		}
		return nok(code);
	}
	function inside(code) {
		if (asciiDigit(code) && ++size < 10) {
			effects.consume(code);
			return inside;
		}
		if ((!self.interrupt || size < 2) && (self.containerState.marker ? code === self.containerState.marker : code === 41 || code === 46)) {
			effects.exit("listItemValue");
			return atMarker(code);
		}
		return nok(code);
	}
	function atMarker(code) {
		effects.enter("listItemMarker");
		effects.consume(code);
		effects.exit("listItemMarker");
		self.containerState.marker = self.containerState.marker || code;
		return effects.check(blankLine, self.interrupt ? nok : onBlank, effects.attempt(listItemPrefixWhitespaceConstruct, endOfPrefix, otherPrefix));
	}
	function onBlank(code) {
		self.containerState.initialBlankLine = true;
		initialSize++;
		return endOfPrefix(code);
	}
	function otherPrefix(code) {
		if (markdownSpace(code)) {
			effects.enter("listItemPrefixWhitespace");
			effects.consume(code);
			effects.exit("listItemPrefixWhitespace");
			return endOfPrefix;
		}
		return nok(code);
	}
	function endOfPrefix(code) {
		self.containerState.size = initialSize + self.sliceSerialize(effects.exit("listItemPrefix"), true).length;
		return ok(code);
	}
}
function tokenizeListContinuation(effects, ok, nok) {
	const self = this;
	self.containerState._closeFlow = void 0;
	return effects.check(blankLine, onBlank, notBlank);
	function onBlank(code) {
		self.containerState.furtherBlankLines = self.containerState.furtherBlankLines || self.containerState.initialBlankLine;
		return factorySpace(effects, ok, "listItemIndent", self.containerState.size + 1)(code);
	}
	function notBlank(code) {
		if (self.containerState.furtherBlankLines || !markdownSpace(code)) {
			self.containerState.furtherBlankLines = void 0;
			self.containerState.initialBlankLine = void 0;
			return notInCurrentItem(code);
		}
		self.containerState.furtherBlankLines = void 0;
		self.containerState.initialBlankLine = void 0;
		return effects.attempt(indentConstruct, ok, notInCurrentItem)(code);
	}
	function notInCurrentItem(code) {
		self.containerState._closeFlow = true;
		self.interrupt = void 0;
		return factorySpace(effects, effects.attempt(list, ok, nok), "linePrefix", self.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(code);
	}
}
function tokenizeIndent(effects, ok, nok) {
	const self = this;
	return factorySpace(effects, afterPrefix, "listItemIndent", self.containerState.size + 1);
	function afterPrefix(code) {
		const tail = self.events[self.events.length - 1];
		return tail && tail[1].type === "listItemIndent" && tail[2].sliceSerialize(tail[1], true).length === self.containerState.size ? ok(code) : nok(code);
	}
}
function tokenizeListEnd(effects) {
	effects.exit(this.containerState.type);
}
function tokenizeListItemPrefixWhitespace(effects, ok, nok) {
	const self = this;
	return factorySpace(effects, afterPrefix, "listItemPrefixWhitespace", self.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 5);
	function afterPrefix(code) {
		const tail = self.events[self.events.length - 1];
		return !markdownSpace(code) && tail && tail[1].type === "listItemPrefixWhitespace" ? ok(code) : nok(code);
	}
}
const setextUnderline = {
	name: "setextUnderline",
	resolveTo: resolveToSetextUnderline,
	tokenize: tokenizeSetextUnderline
};
function resolveToSetextUnderline(events, context) {
	const editMap = new EditMap();
	let index = events.length;
	let content;
	let text;
	let definition;
	while (index--) if (events[index][0] === "enter") {
		if (events[index][1].type === "content") {
			content = index;
			break;
		}
		if (events[index][1].type === "paragraph") text = index;
	} else {
		if (events[index][1].type === "content") editMap.add(index, 1, []);
		if (!definition && events[index][1].type === "definition") definition = index;
	}
	const heading = {
		type: "setextHeading",
		start: { ...events[content][1].start },
		end: { ...events[events.length - 1][1].end }
	};
	events[text][1].type = "setextHeadingText";
	if (definition) {
		editMap.add(text, 0, [[
			"enter",
			heading,
			context
		]]);
		editMap.add(definition + 1, 0, [[
			"exit",
			events[content][1],
			context
		]]);
		events[content][1].end = { ...events[definition][1].end };
	} else events[content][1] = heading;
	editMap.add(events.length, 0, [[
		"exit",
		heading,
		context
	]]);
	editMap.consume(events);
	return events;
}
function tokenizeSetextUnderline(effects, ok, nok) {
	const self = this;
	let marker;
	return start;
	function start(code) {
		let index = self.events.length;
		let paragraph;
		while (index--) if (self.events[index][1].type !== "lineEnding" && self.events[index][1].type !== "linePrefix" && self.events[index][1].type !== "content") {
			paragraph = self.events[index][1].type === "paragraph";
			break;
		}
		if (!self.parser.lazy[self.now().line] && (self.interrupt || paragraph)) {
			effects.enter("setextHeadingLine");
			marker = code;
			return before(code);
		}
		return nok(code);
	}
	function before(code) {
		effects.enter("setextHeadingLineSequence");
		return inside(code);
	}
	function inside(code) {
		if (code === marker) {
			effects.consume(code);
			return inside;
		}
		effects.exit("setextHeadingLineSequence");
		return markdownSpace(code) ? factorySpace(effects, after, "lineSuffix")(code) : after(code);
	}
	function after(code) {
		if (code === null || markdownLineEnding(code)) {
			effects.exit("setextHeadingLine");
			return ok(code);
		}
		return nok(code);
	}
}
const flow$1 = { tokenize: initializeFlow };
function initializeFlow(effects) {
	const self = this;
	const initial = effects.attempt(blankLine, atBlankEnding, effects.attempt(this.parser.constructs.flowInitial, afterConstruct, factorySpace(effects, effects.attempt(this.parser.constructs.flow, afterConstruct, effects.attempt(content, afterConstruct)), "linePrefix")));
	return initial;
	function atBlankEnding(code) {
		if (code === null) {
			effects.consume(code);
			return;
		}
		effects.enter("lineEndingBlank");
		effects.consume(code);
		effects.exit("lineEndingBlank");
		self.currentConstruct = void 0;
		return initial;
	}
	function afterConstruct(code) {
		if (code === null) {
			effects.consume(code);
			return;
		}
		effects.enter("lineEnding");
		effects.consume(code);
		effects.exit("lineEnding");
		self.currentConstruct = void 0;
		return initial;
	}
}
const resolver = { resolveAll: createResolver() };
const string$1 = initializeFactory("string");
const text$1 = initializeFactory("text");
function initializeFactory(field) {
	return {
		resolveAll: createResolver(field === "text" ? resolveAllLineSuffixes : void 0),
		tokenize: initializeText
	};
	function initializeText(effects) {
		const self = this;
		const constructs = this.parser.constructs[field];
		const text = effects.attempt(constructs, start, notText);
		return start;
		function start(code) {
			return atBreak(code) ? text(code) : notText(code);
		}
		function notText(code) {
			if (code === null) {
				effects.consume(code);
				return;
			}
			effects.enter("data");
			effects.consume(code);
			return data;
		}
		function data(code) {
			if (atBreak(code)) {
				effects.exit("data");
				return text(code);
			}
			effects.consume(code);
			return data;
		}
		function atBreak(code) {
			if (code === null) return true;
			const list = constructs[code];
			let index = -1;
			if (list) while (++index < list.length) {
				const item = list[index];
				if (!item.previous || item.previous.call(self, self.previous)) return true;
			}
			return false;
		}
	}
}
function createResolver(extraResolver) {
	return resolveAllText;
	function resolveAllText(events, context) {
		let index = -1;
		let enter;
		while (++index <= events.length) if (enter === void 0) {
			if (events[index] && events[index][1].type === "data") {
				enter = index;
				index++;
			}
		} else if (!events[index] || events[index][1].type !== "data") {
			if (index !== enter + 2) {
				events[enter][1].end = events[index - 1][1].end;
				events.splice(enter + 2, index - enter - 2);
				index = enter + 2;
			}
			enter = void 0;
		}
		return extraResolver ? extraResolver(events, context) : events;
	}
}
function resolveAllLineSuffixes(events, context) {
	const editMap = new EditMap();
	let eventIndex = 0;
	while (++eventIndex <= events.length) if ((eventIndex === events.length || events[eventIndex][1].type === "lineEnding") && events[eventIndex - 1][1].type === "data") {
		const data = events[eventIndex - 1][1];
		const chunks = context.sliceStream(data);
		let index = chunks.length;
		let bufferIndex = -1;
		let size = 0;
		let tabs;
		while (index--) {
			const chunk = chunks[index];
			if (typeof chunk === "string") {
				bufferIndex = chunk.length;
				while (chunk.charCodeAt(bufferIndex - 1) === 32) {
					size++;
					bufferIndex--;
				}
				if (bufferIndex) break;
				bufferIndex = -1;
			} else if (chunk === -2) {
				tabs = true;
				size++;
			} else if (chunk === -1) {} else {
				index++;
				break;
			}
		}
		if (context._contentTypeTextTrailing && eventIndex === events.length) size = 0;
		if (size) {
			const token = {
				type: eventIndex === events.length || tabs || size < 2 ? "lineSuffix" : "hardBreakTrailing",
				start: {
					_bufferIndex: index ? bufferIndex : data.start._bufferIndex + bufferIndex,
					_index: data.start._index + index,
					line: data.end.line,
					column: data.end.column - size,
					offset: data.end.offset - size
				},
				end: { ...data.end }
			};
			data.end = { ...token.start };
			if (data.start.offset === data.end.offset) Object.assign(data, token);
			else editMap.add(eventIndex, 0, [[
				"enter",
				token,
				context
			], [
				"exit",
				token,
				context
			]]);
		}
		eventIndex++;
	}
	editMap.consume(events);
	return events;
}
var constructs_exports = __exportAll({
	attentionMarkers: () => attentionMarkers,
	contentInitial: () => contentInitial,
	disable: () => disable,
	document: () => document,
	flow: () => flow,
	flowInitial: () => flowInitial,
	insideSpan: () => insideSpan,
	string: () => string,
	text: () => text
});
const document = {
	[42]: list,
	[43]: list,
	[45]: list,
	[48]: list,
	[49]: list,
	[50]: list,
	[51]: list,
	[52]: list,
	[53]: list,
	[54]: list,
	[55]: list,
	[56]: list,
	[57]: list,
	[62]: blockQuote
};
const contentInitial = { [91]: definition };
const flowInitial = {
	[-2]: codeIndented,
	[-1]: codeIndented,
	[32]: codeIndented
};
const flow = {
	[35]: headingAtx,
	[42]: thematicBreak,
	[45]: [setextUnderline, thematicBreak],
	[60]: htmlFlow,
	[61]: setextUnderline,
	[95]: thematicBreak,
	[96]: codeFenced,
	[126]: codeFenced
};
const string = {
	[38]: characterReference,
	[92]: characterEscape
};
const text = {
	[-5]: lineEnding,
	[-4]: lineEnding,
	[-3]: lineEnding,
	[33]: labelStartImage,
	[38]: characterReference,
	[42]: attention,
	[60]: [autolink, htmlText],
	[91]: labelStartLink,
	[92]: [hardBreakEscape, characterEscape],
	[93]: labelEnd,
	[95]: attention,
	[96]: codeText
};
const insideSpan = { null: [attention, resolver] };
const attentionMarkers = { null: [42, 95] };
const disable = { null: [] };
function createTokenizer(parser, initialize, from) {
	let point = {
		_bufferIndex: -1,
		_index: 0,
		line: from && from.line || 1,
		column: from && from.column || 1,
		offset: from && from.offset || 0
	};
	const columnStart = {};
	const resolveAllConstructs = [];
	let chunks = [];
	let stack = [];
	const effects = {
		attempt: constructFactory(onsuccessfulconstruct),
		check: constructFactory(onsuccessfulcheck),
		consume,
		enter,
		exit,
		interrupt: constructFactory(onsuccessfulcheck, { interrupt: true })
	};
	const context = {
		code: null,
		containerState: {},
		defineSkip,
		events: [],
		now,
		parser,
		previous: null,
		sliceSerialize,
		sliceStream,
		write
	};
	let state = initialize.tokenize.call(context, effects);
	if (initialize.resolveAll) resolveAllConstructs.push(initialize);
	return context;
	function write(slice) {
		chunks = push(chunks, slice);
		main();
		if (chunks[chunks.length - 1] !== null) return [];
		addResult(initialize, 0);
		context.events = resolveAll(resolveAllConstructs, context.events, context);
		return context.events;
	}
	function sliceSerialize(token, expandTabs) {
		return serializeChunks(sliceStream(token), expandTabs);
	}
	function sliceStream(token) {
		return sliceChunks(chunks, token);
	}
	function now() {
		const { _bufferIndex, _index, line, column, offset } = point;
		return {
			_bufferIndex,
			_index,
			line,
			column,
			offset
		};
	}
	function defineSkip(value) {
		columnStart[value.line] = value.column;
		accountForPotentialSkip();
	}
	function main() {
		while (point._index < chunks.length) {
			const chunk = chunks[point._index];
			if (typeof chunk === "string") {
				const chunkIndex = point._index;
				if (point._bufferIndex < 0) point._bufferIndex = 0;
				while (point._index === chunkIndex && point._bufferIndex < chunk.length) go(chunk.charCodeAt(point._bufferIndex));
			} else go(chunk);
		}
	}
	function go(code) {
		state = state(code);
	}
	function consume(code) {
		if (markdownLineEnding(code)) {
			point.line++;
			point.column = 1;
			point.offset += code === -3 ? 2 : 1;
			accountForPotentialSkip();
		} else if (code !== -1) {
			point.column++;
			point.offset++;
		}
		if (point._bufferIndex < 0) point._index++;
		else {
			point._bufferIndex++;
			if (point._bufferIndex === chunks[point._index].length) {
				point._bufferIndex = -1;
				point._index++;
			}
		}
		context.previous = code;
	}
	function enter(type, fields) {
		const token = fields || {};
		token.type = type;
		token.start = now();
		context.events.push([
			"enter",
			token,
			context
		]);
		stack.push(token);
		return token;
	}
	function exit(type) {
		const token = stack.pop();
		token.end = now();
		context.events.push([
			"exit",
			token,
			context
		]);
		return token;
	}
	function onsuccessfulconstruct(construct, info) {
		addResult(construct, info.from);
	}
	function onsuccessfulcheck(_, info) {
		info.restore();
	}
	function constructFactory(onreturn, fields) {
		return hook;
		function hook(constructs, returnState, bogusState) {
			let listOfConstructs;
			let constructIndex;
			let currentConstruct;
			let info;
			return Array.isArray(constructs) ? handleListOfConstructs(constructs) : "tokenize" in constructs ? handleListOfConstructs([constructs]) : handleMapOfConstructs(constructs);
			function handleMapOfConstructs(map) {
				return start;
				function start(code) {
					const left = code !== null && map[code];
					const all = code !== null && map.null;
					return handleListOfConstructs([...Array.isArray(left) ? left : left ? [left] : [], ...Array.isArray(all) ? all : all ? [all] : []])(code);
				}
			}
			function handleListOfConstructs(list) {
				listOfConstructs = list;
				constructIndex = 0;
				if (list.length === 0) return bogusState;
				return handleConstruct(list[constructIndex]);
			}
			function handleConstruct(construct) {
				return start;
				function start(code) {
					info = store();
					currentConstruct = construct;
					if (!construct.partial) context.currentConstruct = construct;
					if (construct.name && context.parser.constructs.disable.null.includes(construct.name)) return nok(code);
					return construct.tokenize.call(fields ? Object.assign(Object.create(context), fields) : context, effects, ok, nok)(code);
				}
			}
			function ok(code) {
				onreturn(currentConstruct, info);
				return returnState;
			}
			function nok(code) {
				info.restore();
				if (++constructIndex < listOfConstructs.length) return handleConstruct(listOfConstructs[constructIndex]);
				return bogusState;
			}
		}
	}
	function addResult(construct, from) {
		if (construct.resolveAll && !resolveAllConstructs.includes(construct)) resolveAllConstructs.push(construct);
		if (construct.resolve) splice(context.events, from, context.events.length - from, construct.resolve(context.events.slice(from), context));
		if (construct.resolveTo) context.events = construct.resolveTo(context.events, context);
	}
	function store() {
		const startPoint = now();
		const startPrevious = context.previous;
		const startCurrentConstruct = context.currentConstruct;
		const startEventsIndex = context.events.length;
		const startStack = Array.from(stack);
		return {
			from: startEventsIndex,
			restore
		};
		function restore() {
			point = startPoint;
			context.previous = startPrevious;
			context.currentConstruct = startCurrentConstruct;
			context.events.length = startEventsIndex;
			stack = startStack;
			accountForPotentialSkip();
		}
	}
	function accountForPotentialSkip() {
		if (point.line in columnStart && point.column < 2) {
			point.column = columnStart[point.line];
			point.offset += columnStart[point.line] - 1;
		}
	}
}
function sliceChunks(chunks, token) {
	const startIndex = token.start._index;
	const startBufferIndex = token.start._bufferIndex;
	const endIndex = token.end._index;
	const endBufferIndex = token.end._bufferIndex;
	let view;
	if (startIndex === endIndex) view = [chunks[startIndex].slice(startBufferIndex, endBufferIndex)];
	else {
		view = chunks.slice(startIndex, endIndex);
		if (startBufferIndex > -1) {
			const head = view[0];
			if (typeof head === "string") view[0] = head.slice(startBufferIndex);
			else view.shift();
		}
		if (endBufferIndex > 0) view.push(chunks[endIndex].slice(0, endBufferIndex));
	}
	return view;
}
function serializeChunks(chunks, expandTabs) {
	let index = -1;
	const result = [];
	let atTab;
	while (++index < chunks.length) {
		const chunk = chunks[index];
		let value;
		if (typeof chunk === "string") value = chunk;
		else switch (chunk) {
			case -5:
				value = "\r";
				break;
			case -4:
				value = "\n";
				break;
			case -3:
				value = "\r\n";
				break;
			case -2:
				value = expandTabs ? " " : "	";
				break;
			case -1:
				if (!expandTabs && atTab) continue;
				value = " ";
				break;
			default: value = String.fromCharCode(chunk);
		}
		atTab = chunk === -2;
		result.push(value);
	}
	return result.join("");
}
function parse$3(options) {
	const parser = {
		constructs: combineExtensions([constructs_exports, ...(options || {}).extensions || []]),
		content: create(content$1),
		defined: [],
		document: create(document$1),
		flow: create(flow$1),
		lazy: {},
		string: create(string$1),
		text: create(text$1)
	};
	return parser;
	function create(initial) {
		return creator;
		function creator(from) {
			return createTokenizer(parser, initial, from);
		}
	}
}
function postprocess(events) {
	while (!subtokenize(events));
	return events;
}
const search = /[\0\t\n\r]/g;
function preprocess() {
	let column = 1;
	let buffer = "";
	let start = true;
	let atCarriageReturn;
	return preprocessor;
	function preprocessor(value, encoding, end) {
		value = buffer + (typeof value === "string" ? value.toString() : new TextDecoder(encoding || void 0).decode(value));
		const chunks = [];
		let startPosition = 0;
		buffer = "";
		if (start) {
			if (value.charCodeAt(0) === 65279) startPosition++;
			start = void 0;
		}
		while (startPosition < value.length) {
			search.lastIndex = startPosition;
			const match = search.exec(value);
			const endPosition = match && match.index !== void 0 ? match.index : value.length;
			const code = value.charCodeAt(endPosition);
			if (!match) {
				buffer = value.slice(startPosition);
				break;
			}
			if (code === 10 && startPosition === endPosition && atCarriageReturn) {
				chunks.push(-3);
				atCarriageReturn = void 0;
			} else {
				if (atCarriageReturn) {
					chunks.push(-5);
					atCarriageReturn = void 0;
				}
				if (startPosition < endPosition) {
					chunks.push(value.slice(startPosition, endPosition));
					column += endPosition - startPosition;
				}
				switch (code) {
					case 0:
						chunks.push(65533);
						column++;
						break;
					case 9: {
						const next = Math.ceil(column / 4) * 4;
						chunks.push(-2);
						while (column++ < next) chunks.push(-1);
						break;
					}
					case 10:
						chunks.push(-4);
						column = 1;
						break;
					default:
						atCarriageReturn = true;
						column = 1;
				}
			}
			startPosition = endPosition + 1;
		}
		if (end) {
			if (atCarriageReturn) chunks.push(-5);
			if (buffer) chunks.push(buffer);
			chunks.push(null);
		}
		return chunks;
	}
}
const characterEscapeOrReference = /\\([!-/:-@[-`{-~])|&(#(?:\d{1,7}|x[\da-f]{1,6})|[\da-z]{1,31});/gi;
function decodeString(value) {
	return value.replace(characterEscapeOrReference, decode);
}
function decode($0, $1, $2) {
	if ($1) return $1;
	if ($2.charCodeAt(0) === 35) {
		const head = $2.charCodeAt(1);
		const hex = head === 120 || head === 88;
		return decodeNumericCharacterReference($2.slice(hex ? 2 : 1), hex ? 16 : 10);
	}
	return decodeNamedCharacterReference($2) || $0;
}
function stringifyPosition(value) {
	if (!value || typeof value !== "object") return "";
	if ("position" in value || "type" in value) return position(value.position);
	if ("start" in value || "end" in value) return position(value);
	if ("line" in value || "column" in value) return point$1(value);
	return "";
}
function point$1(point) {
	return index(point && point.line) + ":" + index(point && point.column);
}
function position(pos) {
	return point$1(pos && pos.start) + "-" + point$1(pos && pos.end);
}
function index(value) {
	return value && typeof value === "number" ? value : 1;
}
const own$1 = {}.hasOwnProperty;
function fromMarkdown(value, encoding, options) {
	if (encoding && typeof encoding === "object") {
		options = encoding;
		encoding = void 0;
	}
	return compiler(options)(postprocess(parse$3(options).document().write(preprocess()(value, encoding, true))));
}
function compiler(options) {
	const config = {
		afterExit: [],
		beforeEnter: [],
		transforms: [],
		canContainEols: [
			"emphasis",
			"fragment",
			"heading",
			"paragraph",
			"strong"
		],
		enter: {
			autolink: opener(link),
			autolinkProtocol: onenterdata,
			autolinkEmail: onenterdata,
			atxHeading: opener(heading),
			blockQuote: opener(blockQuote),
			characterEscape: onenterdata,
			characterReference: onenterdata,
			codeFenced: opener(codeFlow),
			codeFencedFenceInfo: buffer,
			codeFencedFenceMeta: buffer,
			codeIndented: opener(codeFlow, buffer),
			codeText: opener(codeText, buffer),
			codeTextData: onenterdata,
			data: onenterdata,
			codeFlowValue: onenterdata,
			definition: opener(definition),
			definitionDestinationString: buffer,
			definitionLabelString: buffer,
			definitionTitleString: buffer,
			emphasis: opener(emphasis),
			hardBreakEscape: opener(hardBreak),
			hardBreakTrailing: opener(hardBreak),
			htmlFlow: opener(html, buffer),
			htmlFlowData: onenterdata,
			htmlText: opener(html, buffer),
			htmlTextData: onenterdata,
			image: opener(image),
			label: buffer,
			link: opener(link),
			listItem: opener(listItem),
			listItemValue: onenterlistitemvalue,
			listOrdered: opener(list, onenterlistordered),
			listUnordered: opener(list),
			paragraph: opener(paragraph),
			reference: onenterreference,
			referenceString: buffer,
			resourceDestinationString: buffer,
			resourceTitleString: buffer,
			setextHeading: opener(heading),
			strong: opener(strong),
			thematicBreak: opener(thematicBreak)
		},
		exit: {
			atxHeading: closer(),
			atxHeadingSequence: onexitatxheadingsequence,
			autolink: closer(),
			autolinkEmail: onexitautolinkemail,
			autolinkProtocol: onexitautolinkprotocol,
			blockQuote: closer(),
			characterEscapeValue: onexitdata,
			characterReferenceMarkerHexadecimal: onexitcharacterreferencemarker,
			characterReferenceMarkerNumeric: onexitcharacterreferencemarker,
			characterReferenceValue: onexitcharacterreferencevalue,
			characterReference: onexitcharacterreference,
			codeFenced: closer(onexitcodefenced),
			codeFencedFence: onexitcodefencedfence,
			codeFencedFenceInfo: onexitcodefencedfenceinfo,
			codeFencedFenceMeta: onexitcodefencedfencemeta,
			codeFlowValue: onexitdata,
			codeIndented: closer(onexitcodeindented),
			codeText: closer(onexitcodetext),
			codeTextData: onexitdata,
			data: onexitdata,
			definition: closer(),
			definitionDestinationString: onexitdefinitiondestinationstring,
			definitionLabelString: onexitdefinitionlabelstring,
			definitionTitleString: onexitdefinitiontitlestring,
			emphasis: closer(),
			hardBreakEscape: closer(onexithardbreak),
			hardBreakTrailing: closer(onexithardbreak),
			htmlFlow: closer(onexithtmlflow),
			htmlFlowData: onexitdata,
			htmlText: closer(onexithtmltext),
			htmlTextData: onexitdata,
			image: closer(onexitimage),
			label: onexitlabel,
			labelText: onexitlabeltext,
			lineEnding: onexitlineending,
			link: closer(onexitlink),
			listItem: closer(),
			listOrdered: closer(),
			listUnordered: closer(),
			paragraph: closer(),
			referenceString: onexitreferencestring,
			resourceDestinationString: onexitresourcedestinationstring,
			resourceTitleString: onexitresourcetitlestring,
			resource: onexitresource,
			setextHeading: closer(onexitsetextheading),
			setextHeadingLineSequence: onexitsetextheadinglinesequence,
			setextHeadingText: onexitsetextheadingtext,
			strong: closer(),
			thematicBreak: closer()
		}
	};
	configure(config, (options || {}).mdastExtensions || []);
	const data = {};
	return compile;
	function compile(events) {
		let tree = {
			type: "root",
			children: [],
			position: void 0
		};
		const context = {
			stack: [tree],
			tokenStack: [],
			config,
			enter,
			exit,
			buffer,
			resume,
			data
		};
		const listStack = [];
		const prepared = [];
		let index = -1;
		while (++index < events.length) {
			prepared.push(events[index]);
			if (events[index][1].type === "listOrdered" || events[index][1].type === "listUnordered") {
				if (events[index][0] === "enter") listStack.push(prepared.length - 1);
				else prepareList(prepared, listStack.pop());
			}
		}
		events = prepared;
		index = -1;
		while (++index < events.length) {
			const handler = config[events[index][0]];
			if (events[index][0] === "enter" && config.beforeEnter.length > 0) callListeners(config.beforeEnter, {
				...context,
				sliceSerialize: events[index][2].sliceSerialize
			}, events[index][1]);
			if (own$1.call(handler, events[index][1].type)) handler[events[index][1].type].call({
				...context,
				sliceSerialize: events[index][2].sliceSerialize
			}, events[index][1]);
			if (events[index][0] === "exit" && config.afterExit.length > 0) callListeners(config.afterExit, {
				...context,
				sliceSerialize: events[index][2].sliceSerialize
			}, events[index][1]);
		}
		if (context.tokenStack.length > 0) {
			const tail = context.tokenStack[context.tokenStack.length - 1];
			(tail[1] || defaultOnError).call(context, void 0, tail[0]);
		}
		tree.position = {
			start: point(events.length > 0 ? events[0][1].start : {
				line: 1,
				column: 1,
				offset: 0
			}),
			end: point(events.length > 0 ? events[events.length - 2][1].end : {
				line: 1,
				column: 1,
				offset: 0
			})
		};
		index = -1;
		while (++index < config.transforms.length) tree = config.transforms[index](tree) || tree;
		return tree;
	}
	function callListeners(listeners, context, token) {
		let index = -1;
		while (++index < listeners.length) listeners[index].call(context, token);
	}
	function prepareList(events, start) {
		const end = events.length - 1;
		let index = start - 1;
		let containerBalance = -1;
		let listSpread = false;
		let listItem;
		let lineIndex;
		let firstBlankLineIndex;
		let atMarker;
		const insertions = [];
		while (++index <= end) {
			const event = events[index];
			switch (event[1].type) {
				case "listUnordered":
				case "listOrdered":
				case "blockQuote":
					if (event[0] === "enter") containerBalance++;
					else containerBalance--;
					atMarker = void 0;
					break;
				case "lineEndingBlank":
					if (event[0] === "enter") {
						if (listItem && !atMarker && !containerBalance && !firstBlankLineIndex) firstBlankLineIndex = index;
						atMarker = void 0;
					}
					break;
				case "linePrefix":
				case "listItemValue":
				case "listItemMarker":
				case "listItemPrefix":
				case "listItemPrefixWhitespace": break;
				default: atMarker = void 0;
			}
			if (!containerBalance && event[0] === "enter" && event[1].type === "listItemPrefix" || containerBalance === -1 && event[0] === "exit" && (event[1].type === "listUnordered" || event[1].type === "listOrdered")) {
				if (listItem) {
					let tailIndex = index;
					lineIndex = void 0;
					while (tailIndex--) {
						const tailEvent = events[tailIndex];
						if (tailEvent[1].type === "lineEnding" || tailEvent[1].type === "lineEndingBlank") {
							if (tailEvent[0] === "exit") continue;
							if (lineIndex) {
								events[lineIndex][1].type = "lineEndingBlank";
								listSpread = true;
							}
							tailEvent[1].type = "lineEnding";
							lineIndex = tailIndex;
						} else if (tailEvent[1].type === "linePrefix" || tailEvent[1].type === "blockQuotePrefix" || tailEvent[1].type === "blockQuotePrefixWhitespace" || tailEvent[1].type === "blockQuoteMarker" || tailEvent[1].type === "listItemIndent") {} else break;
					}
					if (firstBlankLineIndex && (!lineIndex || firstBlankLineIndex < lineIndex)) listItem._spread = true;
					listItem.end = Object.assign({}, lineIndex ? events[lineIndex][1].start : event[1].end);
					insertions.push({
						at: lineIndex || index,
						event: [
							"exit",
							listItem,
							event[2]
						]
					});
				}
				if (event[1].type === "listItemPrefix") {
					const item = {
						type: "listItem",
						_spread: false,
						start: Object.assign({}, event[1].start),
						end: void 0
					};
					listItem = item;
					insertions.push({
						at: index,
						event: [
							"enter",
							item,
							event[2]
						]
					});
					firstBlankLineIndex = void 0;
					atMarker = true;
				}
			}
		}
		const listEvents = events.splice(start);
		let insertion = 0;
		index = -1;
		while (++index < listEvents.length) {
			while (insertion < insertions.length && insertions[insertion].at === start + index) events.push(insertions[insertion++].event);
			events.push(listEvents[index]);
		}
		events[start][1]._spread = listSpread;
	}
	function opener(create, and) {
		return open;
		function open(token) {
			enter.call(this, create(token), token);
			if (and) and.call(this, token);
		}
	}
	function buffer() {
		this.stack.push({
			type: "fragment",
			children: []
		});
	}
	function enter(node, token, errorHandler) {
		this.stack[this.stack.length - 1].children.push(node);
		this.stack.push(node);
		this.tokenStack.push([token, errorHandler || void 0]);
		node.position = {
			start: point(token.start),
			end: void 0
		};
	}
	function closer(and) {
		return close;
		function close(token) {
			if (and) and.call(this, token);
			exit.call(this, token);
		}
	}
	function exit(token, onExitError) {
		const node = this.stack.pop();
		const open = this.tokenStack.pop();
		if (!open) throw new Error("Cannot close `" + token.type + "` (" + stringifyPosition({
			start: token.start,
			end: token.end
		}) + "): it\u2019s not open");
		if (open[0].type !== token.type) {
			if (onExitError) onExitError.call(this, token, open[0]);
			else (open[1] || defaultOnError).call(this, token, open[0]);
		}
		node.position.end = point(token.end);
	}
	function resume() {
		return toString(this.stack.pop());
	}
	function onenterlistordered() {
		this.data.expectingFirstListItemValue = true;
	}
	function onenterlistitemvalue(token) {
		if (this.data.expectingFirstListItemValue) {
			const ancestor = this.stack[this.stack.length - 2];
			ancestor.start = Number.parseInt(this.sliceSerialize(token), 10);
			this.data.expectingFirstListItemValue = void 0;
		}
	}
	function onexitcodefencedfenceinfo() {
		const data = this.resume();
		const node = this.stack[this.stack.length - 1];
		node.lang = data;
	}
	function onexitcodefencedfencemeta() {
		const data = this.resume();
		const node = this.stack[this.stack.length - 1];
		node.meta = data;
	}
	function onexitcodefencedfence() {
		if (this.data.flowCodeInside) return;
		this.buffer();
		this.data.flowCodeInside = true;
	}
	function onexitcodefenced() {
		const data = this.resume();
		const node = this.stack[this.stack.length - 1];
		node.value = data.replace(/^(\r?\n|\r)|(\r?\n|\r)$/g, "");
		this.data.flowCodeInside = void 0;
	}
	function onexitcodeindented() {
		const data = this.resume();
		const node = this.stack[this.stack.length - 1];
		node.value = data.replace(/(\r?\n|\r)$/g, "");
	}
	function onexitdefinitionlabelstring(token) {
		const label = this.resume();
		const node = this.stack[this.stack.length - 1];
		node.label = label;
		node.identifier = normalizeIdentifier(this.sliceSerialize(token)).toLowerCase();
	}
	function onexitdefinitiontitlestring() {
		const data = this.resume();
		const node = this.stack[this.stack.length - 1];
		node.title = data;
	}
	function onexitdefinitiondestinationstring() {
		const data = this.resume();
		const node = this.stack[this.stack.length - 1];
		node.url = data;
	}
	function onexitatxheadingsequence(token) {
		const node = this.stack[this.stack.length - 1];
		if (!node.depth) node.depth = this.sliceSerialize(token).length;
	}
	function onexitsetextheadingtext() {
		this.data.setextHeadingSlurpLineEnding = true;
	}
	function onexitsetextheadinglinesequence(token) {
		const node = this.stack[this.stack.length - 1];
		node.depth = this.sliceSerialize(token).codePointAt(0) === 61 ? 1 : 2;
	}
	function onexitsetextheading() {
		this.data.setextHeadingSlurpLineEnding = void 0;
	}
	function onenterdata(token) {
		const siblings = this.stack[this.stack.length - 1].children;
		let tail = siblings[siblings.length - 1];
		if (!tail || tail.type !== "text") {
			tail = text();
			tail.position = {
				start: point(token.start),
				end: void 0
			};
			siblings.push(tail);
		}
		this.stack.push(tail);
	}
	function onexitdata(token) {
		const tail = this.stack.pop();
		tail.value += this.sliceSerialize(token);
		tail.position.end = point(token.end);
	}
	function onexitlineending(token) {
		const context = this.stack[this.stack.length - 1];
		if (this.data.atHardBreak) {
			const tail = context.children[context.children.length - 1];
			tail.position.end = point(token.end);
			this.data.atHardBreak = void 0;
			return;
		}
		if (!this.data.setextHeadingSlurpLineEnding && config.canContainEols.includes(context.type)) {
			onenterdata.call(this, token);
			onexitdata.call(this, token);
		}
	}
	function onexithardbreak() {
		this.data.atHardBreak = true;
	}
	function onexithtmlflow() {
		const data = this.resume();
		const node = this.stack[this.stack.length - 1];
		node.value = data;
	}
	function onexithtmltext() {
		const data = this.resume();
		const node = this.stack[this.stack.length - 1];
		node.value = data;
	}
	function onexitcodetext() {
		const data = this.resume();
		const node = this.stack[this.stack.length - 1];
		node.value = data;
	}
	function onexitlink() {
		const node = this.stack[this.stack.length - 1];
		if (this.data.inReference) {
			const referenceType = this.data.referenceType || "shortcut";
			node.type += "Reference";
			node.referenceType = referenceType;
			delete node.url;
			delete node.title;
		} else {
			delete node.identifier;
			delete node.label;
		}
		this.data.referenceType = void 0;
	}
	function onexitimage() {
		const node = this.stack[this.stack.length - 1];
		if (this.data.inReference) {
			const referenceType = this.data.referenceType || "shortcut";
			node.type += "Reference";
			node.referenceType = referenceType;
			delete node.url;
			delete node.title;
		} else {
			delete node.identifier;
			delete node.label;
		}
		this.data.referenceType = void 0;
	}
	function onexitlabeltext(token) {
		const string = this.sliceSerialize(token);
		const ancestor = this.stack[this.stack.length - 2];
		ancestor.label = decodeString(string);
		ancestor.identifier = normalizeIdentifier(string).toLowerCase();
	}
	function onexitlabel() {
		const fragment = this.stack[this.stack.length - 1];
		const value = this.resume();
		const node = this.stack[this.stack.length - 1];
		this.data.inReference = true;
		if (node.type === "link") node.children = fragment.children;
		else node.alt = value;
	}
	function onexitresourcedestinationstring() {
		const data = this.resume();
		const node = this.stack[this.stack.length - 1];
		node.url = data;
	}
	function onexitresourcetitlestring() {
		const data = this.resume();
		const node = this.stack[this.stack.length - 1];
		node.title = data;
	}
	function onexitresource() {
		this.data.inReference = void 0;
	}
	function onenterreference() {
		this.data.referenceType = "collapsed";
	}
	function onexitreferencestring(token) {
		const label = this.resume();
		const node = this.stack[this.stack.length - 1];
		node.label = label;
		node.identifier = normalizeIdentifier(this.sliceSerialize(token)).toLowerCase();
		this.data.referenceType = "full";
	}
	function onexitcharacterreferencemarker(token) {
		this.data.characterReferenceType = token.type;
	}
	function onexitcharacterreferencevalue(token) {
		const data = this.sliceSerialize(token);
		const type = this.data.characterReferenceType;
		let value;
		if (type) {
			value = decodeNumericCharacterReference(data, type === "characterReferenceMarkerNumeric" ? 10 : 16);
			this.data.characterReferenceType = void 0;
		} else value = decodeNamedCharacterReference(data);
		const tail = this.stack[this.stack.length - 1];
		tail.value += value;
	}
	function onexitcharacterreference(token) {
		const tail = this.stack.pop();
		tail.position.end = point(token.end);
	}
	function onexitautolinkprotocol(token) {
		onexitdata.call(this, token);
		const node = this.stack[this.stack.length - 1];
		node.url = this.sliceSerialize(token);
	}
	function onexitautolinkemail(token) {
		onexitdata.call(this, token);
		const node = this.stack[this.stack.length - 1];
		node.url = "mailto:" + this.sliceSerialize(token);
	}
	function blockQuote() {
		return {
			type: "blockquote",
			children: [],
			position: void 0
		};
	}
	function codeFlow() {
		return {
			type: "code",
			lang: null,
			meta: null,
			value: "",
			position: void 0
		};
	}
	function codeText() {
		return {
			type: "inlineCode",
			value: "",
			position: void 0
		};
	}
	function definition() {
		return {
			type: "definition",
			identifier: "",
			label: null,
			title: null,
			url: "",
			position: void 0
		};
	}
	function emphasis() {
		return {
			type: "emphasis",
			children: [],
			position: void 0
		};
	}
	function heading() {
		return {
			type: "heading",
			depth: 0,
			children: [],
			position: void 0
		};
	}
	function hardBreak() {
		return {
			type: "break",
			position: void 0
		};
	}
	function html() {
		return {
			type: "html",
			value: "",
			position: void 0
		};
	}
	function image() {
		return {
			type: "image",
			title: null,
			url: "",
			alt: null,
			position: void 0
		};
	}
	function link() {
		return {
			type: "link",
			title: null,
			url: "",
			children: [],
			position: void 0
		};
	}
	function list(token) {
		return {
			type: "list",
			ordered: token.type === "listOrdered",
			start: null,
			spread: token._spread,
			children: [],
			position: void 0
		};
	}
	function listItem(token) {
		return {
			type: "listItem",
			spread: token._spread,
			checked: null,
			children: [],
			position: void 0
		};
	}
	function paragraph() {
		return {
			type: "paragraph",
			children: [],
			position: void 0
		};
	}
	function strong() {
		return {
			type: "strong",
			children: [],
			position: void 0
		};
	}
	function text() {
		return {
			type: "text",
			value: "",
			position: void 0
		};
	}
	function thematicBreak() {
		return {
			type: "thematicBreak",
			position: void 0
		};
	}
}
function point(d) {
	return {
		line: d.line,
		column: d.column,
		offset: d.offset
	};
}
function configure(combined, extensions) {
	let index = -1;
	while (++index < extensions.length) {
		const value = extensions[index];
		if (Array.isArray(value)) configure(combined, value);
		else extension(combined, value);
	}
}
function extension(combined, extension) {
	let key;
	for (key in extension) if (own$1.call(extension, key)) switch (key) {
		case "canContainEols": {
			const right = extension[key];
			if (right) combined[key].push(...right);
			break;
		}
		case "transforms": {
			const right = extension[key];
			if (right) combined[key].push(...right);
			break;
		}
		case "afterExit":
		case "beforeEnter": {
			const right = extension[key];
			if (right) combined[key].push(right);
			break;
		}
		case "enter":
		case "exit": {
			const right = extension[key];
			if (right) Object.assign(combined[key], right);
			break;
		}
	}
}
function defaultOnError(left, right) {
	if (left) throw new Error("Cannot close `" + left.type + "` (" + stringifyPosition({
		start: left.start,
		end: left.end
	}) + "): a different token (`" + right.type + "`, " + stringifyPosition({
		start: right.start,
		end: right.end
	}) + ") is open");
	throw new Error("Cannot close document, a token (`" + right.type + "`, " + stringifyPosition({
		start: right.start,
		end: right.end
	}) + ") is still open");
}
var import_format = __toESM(__commonJSMin(((exports, module) => {
	(function() {
		var namespace;
		if (typeof module !== "undefined") namespace = module.exports = format;
		else namespace = function() {
			return this || (0, eval)("this");
		}();
		namespace.format = format;
		namespace.vsprintf = vsprintf;
		if (typeof console !== "undefined" && typeof console.log === "function") namespace.printf = printf;
		function printf() {
			console.log(format.apply(null, arguments));
		}
		function vsprintf(fmt, replacements) {
			return format.apply(null, [fmt].concat(replacements));
		}
		function format(fmt) {
			var argIndex = 1, args = [].slice.call(arguments), i = 0, n = fmt.length, result = "", c, escaped = false, arg, tmp, leadingZero = false, precision, nextArg = function() {
				return args[argIndex++];
			}, slurpNumber = function() {
				var digits = "";
				while (/\d/.test(fmt[i])) {
					digits += fmt[i++];
					c = fmt[i];
				}
				return digits.length > 0 ? parseInt(digits) : null;
			};
			for (; i < n; ++i) {
				c = fmt[i];
				if (escaped) {
					escaped = false;
					if (c == ".") {
						leadingZero = false;
						c = fmt[++i];
					} else if (c == "0" && fmt[i + 1] == ".") {
						leadingZero = true;
						i += 2;
						c = fmt[i];
					} else leadingZero = true;
					precision = slurpNumber();
					switch (c) {
						case "b":
							result += parseInt(nextArg(), 10).toString(2);
							break;
						case "c":
							arg = nextArg();
							if (typeof arg === "string" || arg instanceof String) result += arg;
							else result += String.fromCharCode(parseInt(arg, 10));
							break;
						case "d":
							result += parseInt(nextArg(), 10);
							break;
						case "f":
							tmp = String(parseFloat(nextArg()).toFixed(precision || 6));
							result += leadingZero ? tmp : tmp.replace(/^0/, "");
							break;
						case "j":
							result += JSON.stringify(nextArg());
							break;
						case "o":
							result += "0" + parseInt(nextArg(), 10).toString(8);
							break;
						case "s":
							result += nextArg();
							break;
						case "x":
							result += "0x" + parseInt(nextArg(), 10).toString(16);
							break;
						case "X":
							result += "0x" + parseInt(nextArg(), 10).toString(16).toUpperCase();
							break;
						default: result += c;
					}
				} else if (c === "%") escaped = true;
				else result += c;
			}
			return result;
		}
	})();
}))(), 1);
const fault = Object.assign(create(Error), {
	eval: create(EvalError),
	range: create(RangeError),
	reference: create(ReferenceError),
	syntax: create(SyntaxError),
	type: create(TypeError),
	uri: create(URIError)
});
function create(Constructor) {
	FormattedError.displayName = Constructor.displayName || Constructor.name;
	return FormattedError;
	function FormattedError(format, ...values) {
		return new Constructor(format ? (0, import_format.default)(format, ...values) : format);
	}
}
const own = {}.hasOwnProperty;
const markers = {
	yaml: "-",
	toml: "+"
};
function toMatters(options) {
	const result = [];
	let index = -1;
	const presetsOrMatters = Array.isArray(options) ? options : options ? [options] : ["yaml"];
	while (++index < presetsOrMatters.length) result[index] = matter(presetsOrMatters[index]);
	return result;
}
function matter(option) {
	let result = option;
	if (typeof result === "string") {
		if (!own.call(markers, result)) throw fault("Missing matter definition for `%s`", result);
		result = {
			type: result,
			marker: markers[result]
		};
	} else if (typeof result !== "object") throw fault("Expected matter to be an object, not `%j`", result);
	if (!own.call(result, "type")) throw fault("Missing `type` in matter `%j`", result);
	if (!own.call(result, "fence") && !own.call(result, "marker")) throw fault("Missing `marker` or `fence` in matter `%j`", result);
	return result;
}
function frontmatter(options) {
	const matters = toMatters(options);
	const flow = {};
	let index = -1;
	while (++index < matters.length) {
		const matter = matters[index];
		const code = fence(matter, "open").charCodeAt(0);
		const construct = createConstruct(matter);
		const existing = flow[code];
		if (Array.isArray(existing)) existing.push(construct);
		else flow[code] = [construct];
	}
	return { flow };
}
function createConstruct(matter) {
	const anywhere = matter.anywhere;
	const frontmatterType = matter.type;
	const fenceType = frontmatterType + "Fence";
	const sequenceType = fenceType + "Sequence";
	const valueType = frontmatterType + "Value";
	const closingFenceConstruct = {
		tokenize: tokenizeClosingFence,
		partial: true
	};
	let buffer;
	let bufferIndex = 0;
	return {
		tokenize: tokenizeFrontmatter,
		concrete: true
	};
	function tokenizeFrontmatter(effects, ok, nok) {
		const self = this;
		return start;
		function start(code) {
			const position = self.now();
			if (position.column === 1 && (position.line === 1 || anywhere)) {
				buffer = fence(matter, "open");
				bufferIndex = 0;
				if (code === buffer.charCodeAt(bufferIndex)) {
					effects.enter(frontmatterType);
					effects.enter(fenceType);
					effects.enter(sequenceType);
					return openSequence(code);
				}
			}
			return nok(code);
		}
		function openSequence(code) {
			if (bufferIndex === buffer.length) {
				effects.exit(sequenceType);
				if (markdownSpace(code)) {
					effects.enter("whitespace");
					return openSequenceWhitespace(code);
				}
				return openAfter(code);
			}
			if (code === buffer.charCodeAt(bufferIndex++)) {
				effects.consume(code);
				return openSequence;
			}
			return nok(code);
		}
		function openSequenceWhitespace(code) {
			if (markdownSpace(code)) {
				effects.consume(code);
				return openSequenceWhitespace;
			}
			effects.exit("whitespace");
			return openAfter(code);
		}
		function openAfter(code) {
			if (markdownLineEnding(code)) {
				effects.exit(fenceType);
				effects.enter("lineEnding");
				effects.consume(code);
				effects.exit("lineEnding");
				buffer = fence(matter, "close");
				bufferIndex = 0;
				return effects.attempt(closingFenceConstruct, after, contentStart);
			}
			return nok(code);
		}
		function contentStart(code) {
			if (code === null || markdownLineEnding(code)) return contentEnd(code);
			effects.enter(valueType);
			return contentInside(code);
		}
		function contentInside(code) {
			if (code === null || markdownLineEnding(code)) {
				effects.exit(valueType);
				return contentEnd(code);
			}
			effects.consume(code);
			return contentInside;
		}
		function contentEnd(code) {
			if (code === null) return nok(code);
			effects.enter("lineEnding");
			effects.consume(code);
			effects.exit("lineEnding");
			return effects.attempt(closingFenceConstruct, after, contentStart);
		}
		function after(code) {
			effects.exit(frontmatterType);
			return ok(code);
		}
	}
	function tokenizeClosingFence(effects, ok, nok) {
		let bufferIndex = 0;
		return closeStart;
		function closeStart(code) {
			if (code === buffer.charCodeAt(bufferIndex)) {
				effects.enter(fenceType);
				effects.enter(sequenceType);
				return closeSequence(code);
			}
			return nok(code);
		}
		function closeSequence(code) {
			if (bufferIndex === buffer.length) {
				effects.exit(sequenceType);
				if (markdownSpace(code)) {
					effects.enter("whitespace");
					return closeSequenceWhitespace(code);
				}
				return closeAfter(code);
			}
			if (code === buffer.charCodeAt(bufferIndex++)) {
				effects.consume(code);
				return closeSequence;
			}
			return nok(code);
		}
		function closeSequenceWhitespace(code) {
			if (markdownSpace(code)) {
				effects.consume(code);
				return closeSequenceWhitespace;
			}
			effects.exit("whitespace");
			return closeAfter(code);
		}
		function closeAfter(code) {
			if (code === null || markdownLineEnding(code)) {
				effects.exit(fenceType);
				return ok(code);
			}
			return nok(code);
		}
	}
}
function fence(matter, prop) {
	return matter.marker ? pick(matter.marker, prop).repeat(3) : pick(matter.fence, prop);
}
function pick(schema, prop) {
	return typeof schema === "string" ? schema : schema[prop];
}
function frontmatterFromMarkdown(options) {
	const matters = toMatters(options);
	const enter = {};
	const exit = {};
	let index = -1;
	while (++index < matters.length) {
		const matter = matters[index];
		enter[matter.type] = opener(matter);
		exit[matter.type] = close;
		exit[matter.type + "Value"] = value;
	}
	return {
		enter,
		exit
	};
}
function opener(matter) {
	return open;
	function open(token) {
		this.enter({
			type: matter.type,
			value: ""
		}, token);
		this.buffer();
	}
}
function close(token) {
	const data = this.resume();
	const node = this.stack[this.stack.length - 1];
	"value" in node;
	this.exit(token);
	node.value = data.replace(/^(\r?\n|\r)|(\r?\n|\r)$/g, "");
}
function value(token) {
	this.config.enter.data.call(this, token);
	this.config.exit.data.call(this, token);
}
const NEXT$3 = 1;
const START_INDEX$2 = 0;
const FOLDER_OFFSET$1 = 3;
const ARGUMENTS_PREFIX = "\n\nARGUMENTS: ";
const GENERATION_MARKER = "~g";
const SKILL_DIR = `\${CLAUDE_SKILL_DIR}`;
const PLUGIN_ROOT = `\${CLAUDE_PLUGIN_ROOT}`;
const BASE_PREFIX = "Base directory for this skill: ";
const stripTrailingSlashes = (value) => {
	let current = value;
	while (current.length > NEXT$3 && endsWith("/")(current)) current = slice(START_INDEX$2, current.length - NEXT$3)(current);
	return current;
};
const posixDirname = (filePath) => {
	const trimmed = stripTrailingSlashes(filePath);
	if (trimmed === "/") return "/";
	return pipe(lastIndexOf("/")(trimmed), map$1((slash) => {
		if (slash === START_INDEX$2) return "/";
		return stripTrailingSlashes(slice(START_INDEX$2, slash)(trimmed));
	}), getOrElse(() => "."));
};
const isDigits = (text) => isNonEmpty(text) && pipe(fromIterable(text), every$1((char) => char >= "0" && char <= "9"));
const stripGeneration = (folder) => pipe(lastIndexOf(GENERATION_MARKER)(folder), filter((index) => isDigits(slice(index + 2)(folder))), map$1((index) => slice(START_INDEX$2, index)(folder)), getOrElse(() => folder));
const yamlEndOffset = (file) => {
	const options = {
		extensions: [frontmatter(["yaml"])],
		mdastExtensions: [frontmatterFromMarkdown(["yaml"])]
	};
	const first = fromNullishOr(fromMarkdown(file, options).children.at(START_INDEX$2));
	if (isNone(first) || first.value.type !== "yaml") return none();
	return fromNullishOr(first.value.position).pipe(flatMap$1((position) => fromNullishOr(position.end.offset)));
};
const stripFrontmatter = (file) => match(yamlEndOffset(file), {
	onNone: () => file,
	onSome: (offset) => withoutLeadingNewline(slice(offset)(file))
});
const stripArgumentsLine = (body) => {
	const trimmed = trimEnd$1(body);
	return pipe(lastIndexOf(ARGUMENTS_PREFIX)(trimmed), filter((index) => !includes("\n")(slice(index + 13)(trimmed))), map$1((index) => slice(START_INDEX$2, index)(trimmed)), getOrElse(() => body));
};
const pluginRootOf = (dir) => {
	const parent = posixDirname(dir);
	if (baseName$4(parent) !== "skills") return none();
	const root = posixDirname(parent);
	return liftPredicate(root, (value) => isNonEmpty(value) && value !== "." && value !== "/");
};
const withRoot = (dir, replace) => (text) => pipe(pluginRootOf(dir), match({
	onNone: () => text,
	onSome: (root) => replace(root)(text)
}), trim);
const keyOf = (dir) => {
	const segments = split("/")(dir);
	for (let index = 0; index + FOLDER_OFFSET$1 < segments.length; index += NEXT$3) if (segments[index] === "plugins" && segments[index + NEXT$3] === "synced") {
		const folderIndex = index + FOLDER_OFFSET$1;
		const folder = get$1(segments, folderIndex);
		if (isSome(folder) && folderIndex + NEXT$3 < segments.length) {
			const stripped = stripGeneration(folder.value);
			if (stripped !== folder.value) return join([
				...segments.slice(START_INDEX$2, folderIndex),
				stripped,
				...segments.slice(folderIndex + NEXT$3)
			], "/");
		}
	}
	return dir;
};
const portable = (text, dir) => pipe(text, replaceAll(dir, SKILL_DIR), withRoot(dir, (root) => replaceAll(root, PLUGIN_ROOT)));
const rendered = (file, dir) => pipe(file, stripFrontmatter, replaceAll(SKILL_DIR, dir), withRoot(dir, (root) => replaceAll(PLUGIN_ROOT, root)));
const deliveredOf = (content) => {
	if (!startsWith("Base directory for this skill: ")(content)) return none();
	return pipe(indexOf("\n")(content), map$1((end) => ({
		dir: pipe(content, slice(31, end), trim),
		body: pipe(content, slice(end + NEXT$3), stripArgumentsLine, trim)
	})));
};
const ToolUse$1 = Struct({
	type: Literal("tool_use"),
	id: String$2,
	name: Literal("Skill"),
	input: Struct({ skill: String$2 })
});
const decodeToolUse$1 = decodeUnknownOption(ToolUse$1);
const AssistantLineSchema = Struct({
	type: Literal("assistant"),
	message: Struct({ content: ArraySchema(Unknown) })
});
const TextBlock = Struct({
	type: Literal("text"),
	text: String$2
});
const decodeTextBlock = decodeUnknownOption(TextBlock);
const MessageContent = Union([String$2, ArraySchema(Unknown)]);
const MetaLineSchema = Struct({
	type: Literal("user"),
	isMeta: Literal(true),
	uuid: String$2,
	sourceToolUseID: String$2,
	message: Struct({ content: MessageContent })
});
const Preserved = Struct({ uuids: ArraySchema(String$2) });
const CompactMetadata = Struct({ preservedMessages: optionalKey(Preserved) });
const BoundaryLineSchema = Struct({
	type: Literal("system"),
	subtype: Literal("compact_boundary"),
	compactMetadata: optionalKey(CompactMetadata)
});
const ReattachedSkillsSchema = Struct({
	type: Literal("invoked_skills"),
	skills: ArraySchema(Struct({
		name: String$2,
		content: String$2
	}))
});
const HookContextSchema = Struct({
	type: Literal("hook_additional_context"),
	content: ArraySchema(String$2)
});
const AttachmentLine = Struct({
	type: Literal("attachment"),
	uuid: String$2,
	attachment: Union([ReattachedSkillsSchema, HookContextSchema])
});
const TranscriptLine = Union([
	AssistantLineSchema,
	MetaLineSchema,
	BoundaryLineSchema,
	AttachmentLine
]);
const decodeLine$1 = decodeUnknownOption(fromJsonString(TranscriptLine));
const SHA_LENGTH$1 = 12;
const NEXT$2 = 1;
const WORTH_DECODING_MARKERS = [
	"\"Skill\"",
	"\"sourceToolUseID\"",
	"\"compact_boundary\"",
	"\"invoked_skills\"",
	"<skill-refresh "
];
const InvokedSkill = Struct({
	name: String$2,
	dir: String$2,
	delivered: optionalKey(String$2),
	asked: optionalKey(String$2),
	uuid: String$2,
	order: Finite
});
const InvokedSkills = Struct({
	offset: Finite,
	order: Finite,
	pending: Record(String$2, String$2),
	skills: Record(String$2, InvokedSkill)
});
const NO_SKILLS = {
	offset: 0,
	order: 0,
	pending: {},
	skills: {}
};
const shaOf = fn(function* shaOf(text) {
	const digest = yield* Digest;
	const bytes = new TextEncoder().encode(text);
	const hex = yield* digest.digestHex(sha256, bytes);
	return takeLeft(hex, SHA_LENGTH$1);
});
const shaOfDelivered = fn(function* shaOfDelivered({ dir, body }) {
	return yield* shaOf(portable(body, dir));
});
const askedBefore = (state, key) => pipe(get$2(state.skills, key), flatMap$1((before) => fromUndefinedOr(before.asked)), match({
	onNone: () => ({}),
	onSome: (asked) => ({ asked })
}));
const deliver = (state, delivery) => {
	const { dir, sha } = delivery;
	const key = keyOf(dir);
	const order = state.order + NEXT$2;
	const entry = {
		name: delivery.name,
		dir,
		delivered: sha,
		...askedBefore(state, key),
		uuid: delivery.uuid,
		order
	};
	return {
		...state,
		order,
		skills: set(state.skills, key, entry)
	};
};
const deliverAll = (state, deliveries) => reduce(deliveries, state, deliver);
const textOfContent = (content) => {
	if (isString(content)) return content;
	return pipe(content, map$2((block) => decodeTextBlock(block)), getSomes, map$2((block) => block.text), join("\n"));
};
const called = (state, line) => {
	const calls = pipe(line.message.content, map$2((item) => decodeToolUse$1(item)), getSomes);
	const pending = reduce(calls, state.pending, (before, call) => set(before, call.id, call.input.skill));
	return {
		...state,
		pending
	};
};
const loaded = fn(function* loaded(state, line) {
	const delivered = deliveredOf(textOfContent(line.message.content));
	if (isNone(delivered)) return state;
	const name = pipe(get$2(state.pending, line.sourceToolUseID), getOrElse(() => baseName$4(delivered.value.dir)));
	const rest = {
		...state,
		pending: remove(state.pending, line.sourceToolUseID)
	};
	const sha = yield* shaOfDelivered(delivered.value);
	return deliver(rest, {
		name,
		dir: delivered.value.dir,
		sha,
		uuid: line.uuid
	});
});
const preservedOf = (line) => pipe(fromUndefinedOr(line.compactMetadata), flatMap$1((metadata) => fromUndefinedOr(metadata.preservedMessages)), match({
	onNone: () => new Set(),
	onSome: (preserved) => new Set(preserved.uuids)
}));
const dropped = (entry) => {
	const { delivered: _gone, ...rest } = entry;
	return rest;
};
const compacted = (state, line) => {
	const kept = preservedOf(line);
	const skills = pipe(state.skills, map$3((entry) => {
		if (kept.has(entry.uuid)) return entry;
		return dropped(entry);
	}));
	return {
		...state,
		skills
	};
};
const reattachedDelivery = fn(function* reattachedDelivery(uuid, skill) {
	const delivered = deliveredOf(skill.content);
	if (isNone(delivered)) return none();
	const sha = yield* shaOfDelivered(delivered.value);
	return some({
		name: skill.name,
		dir: delivered.value.dir,
		sha,
		uuid
	});
});
const reattached = fn(function* reattached(state, uuid, attachment) {
	const found = yield* forEach(attachment.skills, (skill) => reattachedDelivery(uuid, skill), { concurrency: 1 });
	return deliverAll(state, getSomes(found));
});
const isElement = (node) => "tagName" in node && "childNodes" in node;
const deliveryFromRefresh = (element, uuid) => {
	const name = attributeOf("name")(element);
	const sha = attributeOf("sha")(element);
	const delivered = deliveredOf(trimStart(textOf$2(element)));
	if (isSome(name) && isSome(sha) && isSome(delivered)) return some({
		name: name.value,
		dir: delivered.value.dir,
		sha: sha.value,
		uuid
	});
	return none();
};
const markersIn = (text, uuid) => {
	if (!includes("<skill-refresh")(text)) return [];
	const fragment = parseFragment(text);
	const deliveries = [];
	const visit = (parent) => {
		for (const child of parent.childNodes) if (isElement(child)) {
			if (child.tagName === "skill-refresh") {
				const delivery = deliveryFromRefresh(child, uuid);
				if (isSome(delivery)) deliveries.push(delivery.value);
			}
			visit(child);
		}
	};
	visit(fragment);
	return deliveries;
};
const markerDeliveries = (uuid, attachment) => pipe(attachment.content, flatMap$2((text) => markersIn(text, uuid)));
const applyLine = fn(function* applyLine(state, line) {
	if (line.type === "assistant") return called(state, line);
	if (line.type === "user") return yield* loaded(state, line);
	if (line.type === "system") return compacted(state, line);
	const { attachment } = line;
	if (attachment.type === "invoked_skills") return yield* reattached(state, line.uuid, attachment);
	return deliverAll(state, markerDeliveries(line.uuid, attachment));
});
const worthDecoding = (line) => pipe(WORTH_DECODING_MARKERS, some$1((marker) => includes(marker)(line)));
const scanLines = fn(function* scanLines(state, text) {
	const lines = pipe(split("\n")(text), filter$1(worthDecoding));
	return yield* reduce$1(lines, () => state, (before, raw) => match(decodeLine$1(raw), {
		onNone: () => succeed(before),
		onSome: (line) => applyLine(before, line)
	}));
});
const FIRST_GENERATION = 1;
const NEXT$1 = 1;
const CONTEXT_LIMIT = 9e3;
const ManifestPlugin = Struct({
	name: String$2,
	generation: optionalKey(Finite)
});
const Manifest = Struct({ plugins: ArraySchema(ManifestPlugin) });
const decodeManifest$1 = decodeUnknownEffect(fromJsonString(Manifest));
const folderOf = (plugin, generation) => {
	if (generation > FIRST_GENERATION) return `${plugin}~g${generation}`;
	return plugin;
};
const START_INDEX$1 = 0;
const STEP$1 = 1;
const SYNCED_OFFSET = 1;
const ACCOUNT_OFFSET = 2;
const FOLDER_OFFSET = 3;
const REST_OFFSET = 4;
const syncedPathAt = (segments, index) => {
	if (segments[index] !== "plugins" || segments[index + SYNCED_OFFSET] !== "synced") return none();
	const accountSegment = filter(get$1(segments, index + ACCOUNT_OFFSET), isNonEmpty);
	const folder = filter(get$1(segments, index + FOLDER_OFFSET), isNonEmpty);
	if (isNone(accountSegment) || isNone(folder)) return none();
	const account = join(segments.slice(START_INDEX$1, index + FOLDER_OFFSET), "/");
	const rest = join(segments.slice(index + REST_OFFSET), "/");
	return liftPredicate({
		account,
		plugin: stripGeneration(folder.value),
		rest
	}, () => isNonEmpty(account) && isNonEmpty(rest));
};
const syncedPath = (dir) => {
	const segments = split("/")(dir);
	for (let index = STEP$1; index + REST_OFFSET < segments.length; index += STEP$1) {
		const matched = syncedPathAt(segments, index);
		if (isSome(matched)) return matched;
	}
	return none();
};
const generationOf = fn(function* generationOf(synced) {
	const fs = yield* FileSystem;
	const path = yield* Path;
	const manifest = yield* fs.readFileString(path.join(synced.account, "manifest.json")).pipe(flatMap(decodeManifest$1), option);
	return pipe(manifest, flatMap$1(({ plugins }) => findFirst(plugins, (entry) => entry.name === synced.plugin)), map$1((entry) => entry.generation ?? FIRST_GENERATION));
});
const currentDir = fn(function* currentDir(dir) {
	const path = yield* Path;
	const synced = syncedPath(dir);
	if (isNone(synced)) return dir;
	const generation = yield* generationOf(synced.value);
	return match(generation, {
		onNone: () => dir,
		onSome: (found) => path.join(synced.value.account, folderOf(synced.value.plugin, found), synced.value.rest)
	});
});
const currentOf = fn(function* currentOf(key, entry) {
	const fs = yield* FileSystem;
	const path = yield* Path;
	const dir = yield* currentDir(entry.dir);
	const file = yield* fs.readFileString(path.join(dir, "SKILL.md")).pipe(option);
	if (isNone(file)) return none();
	const text = rendered(file.value, dir);
	const sha = yield* shaOf(portable(text, dir));
	return some({
		key,
		name: entry.name,
		dir,
		text,
		sha
	});
});
const byRecent = mapInput(flip(Number$1), ([, entry]) => entry.order);
const isStale = (state, skill) => exists(get$2(state.skills, skill.key), (entry) => entry.delivered !== skill.sha && entry.asked !== skill.sha);
const staleSkills = fn(function* staleSkills(state) {
	const entries = sortWith(toEntries(state.skills), (entry) => entry, byRecent);
	const found = yield* forEach(entries, ([key, entry]) => currentOf(key, entry), { concurrency: 1 });
	return filter$1(getSomes(found), (skill) => isStale(state, skill));
});
const blockOf = (skill) => `<skill-refresh name="${skill.name}" sha="${skill.sha}">\n${BASE_PREFIX}${skill.dir}\n\n${skill.text}\n</skill-refresh>`;
const reasonOf = (state, skill) => {
	const delivered = pipe(get$2(state.skills, skill.key), flatMap$1((entry) => fromUndefinedOr(entry.delivered)));
	if (isNone(delivered)) return "compact";
	return "update";
};
const planned = (state, limit) => (before, skill) => {
	const size = blockOf(skill).length;
	const reason = reasonOf(state, skill);
	if (size > limit) return {
		room: before.room,
		steps: [...before.steps, {
			kind: "ask",
			reason,
			skill
		}]
	};
	if (size > before.room) return before;
	return {
		room: before.room - size,
		steps: [...before.steps, {
			kind: "inject",
			reason,
			skill
		}]
	};
};
const planSteps = (state, stale, limit) => {
	return reduce(stale, {
		room: limit,
		steps: []
	}, planned(state, limit)).steps;
};
const afterStep = (state, step) => pipe(get$2(state.skills, step.skill.key), match({
	onNone: () => state,
	onSome: (entry) => {
		if (step.kind === "ask") return {
			...state,
			skills: set(state.skills, step.skill.key, {
				...entry,
				asked: step.skill.sha
			})
		};
		const order = state.order + NEXT$1;
		const next = {
			...entry,
			dir: step.skill.dir,
			delivered: step.skill.sha,
			order
		};
		return {
			...state,
			order,
			skills: set(state.skills, step.skill.key, next)
		};
	}
}));
const afterSteps = (state, steps) => reduce(steps, state, afterStep);
const PREFACE = "\u3053\u306E\u30BB\u30C3\u30B7\u30E7\u30F3\u3067\u547C\u3073\u51FA\u3057\u305F skill \u306E\u6700\u65B0\u306E\u672C\u6587\u3092\u8F09\u305B\u308B\uFF08compact \u3067\u4F1A\u8A71\u304B\u3089\u6D88\u3048\u305F\u304B\u3001\u547C\u3073\u51FA\u3057\u5F8C\u306B\u66F4\u65B0\u3055\u308C\u305F\u5206\uFF09\u3002\u4EE5\u524D\u306E\u8A18\u61B6\u3068\u98DF\u3044\u9055\u3046\u7B87\u6240\u306F\u3053\u3061\u3089\u306B\u5F93\u3046\u3053\u3068\u3002";
const askLine = (names) => {
	return `\u6B21\u306E skill \u306F\u66F4\u65B0\u5F8C\u306E\u672C\u6587\u304C\u9577\u3059\u304E\u3066\u3053\u3053\u306B\u5165\u3089\u306A\u3044\u305F\u3081\u3001Skill \u30C4\u30FC\u30EB\u3067\u547C\u3073\u76F4\u3057\u3066\u6700\u65B0\u306E\u672C\u6587\u3092\u8AAD\u3080\u3053\u3068: ${pipe(names, map$2((name) => `\`${name}\``), join(", "))}`;
};
const injectedPart = (steps) => {
	const blocks = pipe(steps, filter$1((step) => step.kind === "inject"), map$2((step) => blockOf(step.skill)));
	if (isReadonlyArrayEmpty(blocks)) return [];
	return [PREFACE, ...blocks];
};
const askedPart = (steps) => {
	const names = pipe(steps, filter$1((step) => step.kind === "ask"), map$2((step) => step.skill.name));
	if (isReadonlyArrayEmpty(names)) return [];
	return [askLine(names)];
};
const contextOf = (steps) => liftPredicate(join([...injectedPart(steps), ...askedPart(steps)], "\n\n"), isNonEmpty);
const TERMINAL_TOOLS = "CLAUDE_CODE_TERMINAL_MCP_TOOLS";
const START_THREAD = "mcp__hearthbot__start_thread";
const OPERATIONS_SKILL = "project-operations";
const OPERATIONS_INSTRUCTION = `mstyle:${OPERATIONS_SKILL} \u30B9\u30AD\u30EB\u3082\u8AAD\u3093\u3067\u5F93\u3046\u3053\u3068\u3002`;
const startsThreads = (terminalTools) => pipe(split(",")(terminalTools), map$2(trim), contains(START_THREAD));
const isCoordinator = fn(function* isCoordinator() {
	const tools = yield* String$3(TERMINAL_TOOLS).pipe(withDefault(""));
	return startsThreads(tools);
});
const GIT_COMMANDS_WITH_NO_VERIFY = [
	"commit",
	"push",
	"merge",
	"cherry-pick",
	"rebase",
	"am"
];
var InputTooLongError = class extends Error {
	constructor() {
		super("command text is too long to check");
		this.name = "InputTooLongError";
	}
};
const MAX_INPUT_LENGTH = 1e5;
const ASSIGNMENT_NAME$1 = /(?:^|[\s;&|(])([A-Za-z_][A-Za-z0-9_]*)=/g;
const REFERENCE_NAME = /\$\{?([A-Za-z_][A-Za-z0-9_]*)/g;
const MAX_REPLACE_WORK = MAX_INPUT_LENGTH * 50;
const DOUBLE_QUOTED_VALUE = /^"([^"]*)"/;
const SINGLE_QUOTED_VALUE = /^'([^']*)'/;
const BARE_VALUE = /^[A-Za-z0-9_./:-]*/;
const IDENTIFIER_CHAR = /[A-Za-z0-9_]/;
function readAssignedValue(rest) {
	const doubleQuoted = DOUBLE_QUOTED_VALUE.exec(rest);
	if (doubleQuoted !== null) return doubleQuoted[1];
	const singleQuoted = SINGLE_QUOTED_VALUE.exec(rest);
	if (singleQuoted !== null) return singleQuoted[1];
	const bare = BARE_VALUE.exec(rest);
	if (bare === null) return "";
	return bare[0];
}
function referencedNames(text) {
	return new Set(Array.from(text.matchAll(REFERENCE_NAME), (match) => match[1]));
}
function replaceVariableRefs(text, name, value) {
	const bare = `$${name}`;
	const [first, ...rest] = text.split(`\${${name}}`).join(value).split(bare);
	let result = first;
	for (const part of rest) {
		const kept = IDENTIFIER_CHAR.test(part.charAt(0));
		result += (kept ? bare : value) + part;
	}
	return result;
}
function expandSimpleVariableRefs(input) {
	let result = input;
	let names = referencedNames(input);
	let work = 0;
	ASSIGNMENT_NAME$1.lastIndex = 0;
	let match = ASSIGNMENT_NAME$1.exec(input);
	while (match !== null) {
		const name = match[1];
		const value = names.has(name) ? readAssignedValue(input.slice(match.index + match[0].length)) : "";
		if (value.length > 0) {
			result = replaceVariableRefs(result, name, value);
			work += result.length;
			if (result.length > 1e5 || work > MAX_REPLACE_WORK) throw new InputTooLongError();
			names = referencedNames(result);
		}
		match = ASSIGNMENT_NAME$1.exec(input);
	}
	return result;
}
var require_quote = __commonJSMin(((exports, module) => {
	var OPS = [
		"||",
		"&&",
		";;&",
		";;",
		";&",
		"|&",
		"<(",
		">(",
		"<<<",
		"<<-",
		"<<",
		">>",
		">&",
		">|",
		"&>>",
		"&>",
		"<&",
		"<>",
		"&",
		";",
		"(",
		")",
		"|",
		"<",
		">"
	];
	var LINE_TERMINATORS = /[\n\r\u2028\u2029]/;
	var GLOB_SHELL_SPECIAL = /[\s#!"$&'():;<=>@\\^`|~]/g;
	module.exports = function quote(xs) {
		var sawComment = false;
		return xs.map(function(s) {
			if (sawComment && typeof s === "string" && LINE_TERMINATORS.test(s)) throw new TypeError("a token after a `comment` must not contain line terminators");
			if (s === "") return "''";
			if (s && typeof s === "object") {
				if ("op" in s && s.op === "glob") {
					if (typeof s.pattern !== "string") throw new TypeError("glob token requires a string `pattern`");
					if (LINE_TERMINATORS.test(s.pattern)) throw new TypeError("glob `pattern` must not contain line terminators");
					if (s.pattern === "") return "''";
					return s.pattern.replace(GLOB_SHELL_SPECIAL, "\\$&");
				}
				if ("op" in s && typeof s.op === "string") {
					if (OPS.indexOf(s.op) < 0) throw new TypeError("invalid `op` value: " + JSON.stringify(s.op));
					return s.op.replace(/[\s\S]/g, "\\$&");
				}
				if ("comment" in s && typeof s.comment === "string") {
					if (LINE_TERMINATORS.test(s.comment)) throw new TypeError("`comment` must not contain line terminators");
					sawComment = true;
					return "#" + s.comment;
				}
				throw new TypeError("unrecognized object token shape");
			}
			if (/'/.test(s) && /!/.test(s)) return "'" + s.replace(/'/g, "'\"'\"'") + "'";
			if (/["\s\\]/.test(s) && !/'/.test(s)) return "'" + s + "'";
			if (/["'\s]/.test(s)) return "\"" + s.replace(/(["\\$`])/g, "\\$1") + "\"";
			return String(s).replace(/([A-Za-z]:)?([#!"$&'()*,:;<=>?@[\\\]^`{|}~])/g, "$1\\$2");
		}).join(" ");
	};
}));
var require_parse = __commonJSMin(((exports, module) => {
	var CONTROL = "(?:" + [
		"\\|\\|",
		"\\&(?:\\&|>>?)",
		";;\\&?",
		"[;|]\\&",
		"\\<\\(",
		"\\<\\<\\<",
		"\\<\\<-",
		"\\<\\<(?!\\()",
		">>",
		">[&|(]",
		"<[&>]",
		"[&;()|<>]"
	].join("|") + ")";
	var controlRE = new RegExp("^" + CONTROL + "$");
	var META = "|&;()<> \\t";
	var SINGLE_QUOTE = "'([^']*?)'";
	var ANSI_C_BODY = "(?:\\\\[\\s\\S]|[^\\\\'])*?";
	var ANSI_C_QUOTE = "\\$'" + ANSI_C_BODY + "'";
	var ansiCAt = new RegExp("\\$'" + ANSI_C_BODY + "(?:(')|\\\\?$)", "g");
	var ANSI_C_LETTERS = "abeEfnrtv";
	var ANSI_C_CHARS = "\x07\b\x1B\x1B\f\n\r	\v";
	var hash = /^#$/;
	var SQ = "'";
	var DQ = "\"";
	var DS = "$";
	var TOKEN = "";
	var mult = 4294967296;
	for (var i = 0; i < 4; i++) TOKEN += (mult * Math.random()).toString(16);
	var startsWithToken = new RegExp("^" + TOKEN);
	function matchAll(s, r) {
		var origIndex = r.lastIndex;
		var matches = [];
		var matchObj;
		while (matchObj = r.exec(s)) {
			matches[matches.length] = matchObj;
			if (r.lastIndex === matchObj.index) r.lastIndex += 1;
		}
		r.lastIndex = origIndex;
		return matches;
	}
	function getVar(env, pre, key) {
		var r = typeof env === "function" ? env(key) : env[key];
		if (typeof r === "undefined" && key != "") r = "";
		else if (typeof r === "undefined") r = "$";
		if (typeof r === "object") return pre + TOKEN + JSON.stringify(r) + TOKEN;
		return pre + r;
	}
	var ansiCEscape = /\\([0-7]{1,3}|x[\dA-Fa-f]{1,2}|u[\dA-Fa-f]{1,4}|U[\dA-Fa-f]{1,8}|c(?:\\\\|[\s\S])|[abeEfnrtv\\'"?])/g;
	function expandAnsiCEscape(m, escape) {
		var kind = escape.charAt(0);
		if (kind === "c") {
			var ctrl = escape.charAt(1);
			return ctrl === "?" ? "" : String.fromCharCode(ctrl.charCodeAt(0) & 31);
		}
		if (kind === "x" || kind === "u" || kind === "U") {
			var cp = parseInt(escape.slice(1), 16);
			if (cp > 1114111) return m;
			return String.fromCharCode.apply(null, cp > 65535 ? [55232 + (cp >> 10), 56320 + (cp & 1023)] : [cp]);
		}
		if (kind >= "0" && kind <= "7") return String.fromCharCode(parseInt(escape, 8) & 255);
		var letter = ANSI_C_LETTERS.indexOf(escape);
		return letter < 0 ? escape : ANSI_C_CHARS.charAt(letter);
	}
	function expandAnsiC(body) {
		return body.replace(ansiCEscape, expandAnsiCEscape).split("\0")[0];
	}
	function closesAnsiC(s, i) {
		ansiCAt.lastIndex = i;
		return !!ansiCAt.exec(s)[1];
	}
	function parseInternal(string, env, opts) {
		if (!opts) opts = {};
		var BS = opts.escape || "\\";
		var ifs = opts.splitUnquoted === true ? " 	\n" : typeof opts.splitUnquoted === "string" ? opts.splitUnquoted : "";
		var BAREWORD = "(\\" + BS + "['\"$\\" + BS + META + "]|\\$\\$|\\$(?!" + ANSI_C_QUOTE.slice(2) + ")|[^\\s'\"$" + META + "])+";
		var DOUBLE_QUOTE = "\"(?:\\" + BS + "[\\s\\S]|[^\"\\" + BS + "])*\"";
		var matches = matchAll(string, new RegExp(["(" + CONTROL + ")", "(" + ANSI_C_QUOTE + "|" + BAREWORD + "|" + DOUBLE_QUOTE + "|" + SINGLE_QUOTE + ")+"].join("|"), "g"));
		if (matches.length === 0) return [];
		if (!env) env = {};
		var commented = false;
		return matches.map(function(match) {
			var s = match[0];
			if (!s || commented) return;
			if (controlRE.test(s)) return { op: s };
			var quote = false;
			var esc = false;
			var out = "";
			var words = [];
			var sawQuote = false;
			var pendingNw = null;
			var isGlob = false;
			var i;
			function parseEnvVar() {
				i += 1;
				var varend;
				var varname;
				var char = s.charAt(i);
				if (char === "{") {
					i += 1;
					if (s.charAt(i) === "}") throw new Error("Bad substitution: " + s.slice(i - 2, i + 1));
					var depth = 1;
					varend = i;
					while (depth > 0 && varend < s.length) {
						if (s.charAt(varend) === "{" && s.charAt(varend - 1) === "$") depth += 1;
						else if (s.charAt(varend) === "}") depth -= 1;
						varend += 1;
					}
					if (depth !== 0) throw new Error("Bad substitution: " + s.slice(i));
					varend -= 1;
					varname = s.slice(i, varend);
					i = varend;
				} else if (/[*@#?$!-]/.test(char)) varname = char;
				else {
					var slicedFromI = s.slice(i);
					varend = slicedFromI.match(/[^\w\d_]/);
					if (!varend) {
						varname = slicedFromI;
						i = s.length;
					} else {
						varname = slicedFromI.slice(0, varend.index);
						i += varend.index - 1;
					}
				}
				return getVar(env, "", varname);
			}
			function flushRun() {
				if (pendingNw === null) return;
				if (pendingNw === 0) {
					if (out !== "") {
						words[words.length] = out;
						out = "";
					}
				} else {
					words[words.length] = out;
					out = "";
					for (var fe = 1; fe < pendingNw; fe += 1) words[words.length] = "";
				}
				pendingNw = null;
			}
			for (i = 0; i < s.length; i++) {
				var c = s.charAt(i);
				if (ifs && c !== DS) flushRun();
				isGlob = isGlob || !quote && (c === "*" || c === "?");
				if (esc) {
					out += c;
					esc = false;
				} else if (quote) {
					if (c === quote) quote = false;
					else if (quote == SQ) out += c;
					else if (c === BS) {
						i += 1;
						c = s.charAt(i);
						if (c === DQ || c === BS || c === DS) out += c;
						else out += BS + c;
					} else if (c === DS) out += parseEnvVar();
					else out += c;
				} else if (c === DQ || c === SQ) {
					quote = c;
					sawQuote = true;
				} else if (controlRE.test(c)) return { op: s };
				else if (hash.test(c)) {
					commented = true;
					var commentObj = { comment: string.slice(match.index + i + 1) };
					if (out.length) return [out, commentObj];
					return [commentObj];
				} else if (c === BS) esc = true;
				else if (c === DS && s.charAt(i + 1) === SQ && closesAnsiC(s, i)) {
					flushRun();
					sawQuote = true;
					out += expandAnsiC(s.slice(i + 2, ansiCAt.lastIndex - 1));
					i = ansiCAt.lastIndex - 1;
				} else if (c === DS) {
					var value = parseEnvVar();
					if (!ifs) out += value;
					else for (var vi = 0; vi < value.length; vi += 1) {
						var vc = value.charAt(vi);
						if (ifs.indexOf(vc) < 0) {
							flushRun();
							out += vc;
						} else if (pendingNw === null) pendingNw = vc === " " || vc === "	" || vc === "\n" ? 0 : 1;
						else if (vc !== " " && vc !== "	" && vc !== "\n") pendingNw += 1;
					}
				} else out += c;
			}
			if (isGlob) return {
				op: "glob",
				pattern: out
			};
			if (ifs) {
				if (pendingNw !== null && pendingNw > 0) {
					words[words.length] = out;
					out = "";
					for (var te = 1; te < pendingNw; te += 1) words[words.length] = "";
				}
				if (out !== "" || sawQuote && words.length === 0) words[words.length] = out;
				return words;
			}
			return out;
		}).reduce(function(prev, arg) {
			if (typeof arg === "undefined") return prev;
			[].concat(arg).forEach(function(entry) {
				prev[prev.length] = entry;
			});
			return prev;
		}, []);
	}
	module.exports = function parse(s, env, opts) {
		var mapped = parseInternal(s, env, opts);
		if (typeof env !== "function") return mapped;
		return mapped.reduce(function(acc, s) {
			if (typeof s === "object") {
				acc[acc.length] = s;
				return acc;
			}
			var xs = s.split(RegExp("(" + TOKEN + ".*?" + TOKEN + ")", "g"));
			if (xs.length === 1) {
				acc[acc.length] = xs[0];
				return acc;
			}
			xs.filter(Boolean).forEach(function(x) {
				acc[acc.length] = startsWithToken.test(x) ? JSON.parse(x.split(TOKEN)[1]) : x;
			});
			return acc;
		}, []);
	};
}));
var import_shell_quote = __commonJSMin(((exports) => {
	exports.quote = require_quote();
	exports.parse = require_parse();
}))();
function scanHashes(input) {
	const comments = [];
	const wordHashes = [];
	let quote = null;
	let wordStart = true;
	for (let i = 0; i < input.length; i++) {
		const char = input.charAt(i);
		if (quote === "'") {
			if (char === "'") quote = null;
			continue;
		}
		if (char === "\\" && i + 1 < input.length) {
			i += 1;
			wordStart = false;
			continue;
		}
		if (quote === "\"") {
			if (char === "\"") quote = null;
			continue;
		}
		if (char === "'" || char === "\"") {
			quote = char;
			wordStart = false;
			continue;
		}
		if (char === "#") {
			if (wordStart) {
				const newline = input.indexOf("\n", i);
				const end = newline === -1 ? input.length : newline;
				comments.push([i, end]);
				if (newline === -1) break;
				i = newline;
				wordStart = true;
				continue;
			}
			if (input.charAt(i - 1) !== "$") wordHashes.push(i);
		}
		wordStart = /[\s;&|()<>]/.test(char);
	}
	return {
		comments,
		wordHashes
	};
}
let lastInput;
let lastComments = [];
function isInComment(input, idx) {
	if (input !== lastInput) {
		lastComments = scanHashes(input).comments;
		lastInput = input;
	}
	return lastComments.some(([start, end]) => idx >= start && idx < end);
}
const STATEMENT_SEPARATOR = /[\n;&|]/g;
const SCAN_SEPARATOR = /[;|]/g;
let searchedInput;
const searches = new Map();
function firstIndex(input, key, from, search) {
	if (input !== searchedInput) {
		searches.clear();
		searchedInput = input;
	}
	const found = searches.get(key);
	if (found !== void 0 && found.from <= from && (found.at === -1 || found.at >= from)) return found.at;
	const at = search(from);
	searches.set(key, {
		from,
		at
	});
	return at;
}
function nextSeparator(input, start, separator) {
	return firstIndex(input, separator.source, start, (from) => {
		separator.lastIndex = from;
		const match = separator.exec(input);
		return match === null ? input.length : match.index;
	});
}
function findSubCommandByScan(input, searchStart) {
	for (const cmd of GIT_COMMANDS_WITH_NO_VERIFY) {
		const cmdIdx = firstIndex(input, cmd, searchStart, (from) => input.indexOf(cmd, from));
		if (cmdIdx === -1) continue;
		const before = cmdIdx > 0 ? input[cmdIdx - 1] : " ";
		const after = input[cmdIdx + cmd.length] || " ";
		if (!/\s/.test(before)) continue;
		if (!/[\s;&#|>)\]}"']/.test(after) && after !== "") continue;
		if (cmdIdx > nextSeparator(input, searchStart, SCAN_SEPARATOR)) continue;
		if (isInComment(input, cmdIdx)) continue;
		return cmd;
	}
	return null;
}
function findStatementEnd(input, start) {
	return nextSeparator(input, start, STATEMENT_SEPARATOR);
}
function findSubCommandTokenized(input, searchStart, chargeParse) {
	const statementEnd = findStatementEnd(input, searchStart);
	if (chargeParse !== void 0) chargeParse(statementEnd - searchStart);
	const tokens = (0, import_shell_quote.parse)(input.slice(searchStart, statementEnd)).filter((token) => typeof token === "string");
	for (const cmd of GIT_COMMANDS_WITH_NO_VERIFY) if (tokens.includes(cmd)) return cmd;
	return null;
}
function findSubCommand(input, searchStart, chargeParse) {
	const scanned = findSubCommandByScan(input, searchStart);
	if (scanned !== null) return scanned;
	return findSubCommandTokenized(input, searchStart, chargeParse);
}
const PATTERN_REMOVAL_START = /\$\{([A-Za-z_][A-Za-z0-9_]*|[0-9]+|[@*])(%%|%|##|\\#\\#|\\##|#\\#|\\?#)/y;
const UNSAFE_WORD_CHARS = new Set([
	"$",
	"`",
	"{",
	"\n",
	"'"
]);
const NEEDS_DROP = /[\s;&|()<>=`"']/;
function findWordEnd(text, start) {
	let inDouble = false;
	for (let i = start; i < text.length; i++) {
		const char = text.charAt(i);
		if (UNSAFE_WORD_CHARS.has(char)) return -1;
		if (char === "\\") {
			if (UNSAFE_WORD_CHARS.has(text.charAt(i + 1))) return -1;
			i += 1;
		} else if (char === "\"") inDouble = !inDouble;
		else if (char === "}" && !inDouble) return i;
	}
	return -1;
}
function dropPatternRemovalWords(text) {
	let result = "";
	let inSingle = false;
	for (let i = 0; i < text.length; i++) {
		const char = text.charAt(i);
		if (inSingle) {
			if (char === "'") inSingle = false;
		} else if (char === "\\") {
			result += text.slice(i, i + 2);
			i += 1;
			continue;
		} else if (char === "'") inSingle = true;
		else if (char === "$") {
			PATTERN_REMOVAL_START.lastIndex = i;
			const match = PATTERN_REMOVAL_START.exec(text);
			const end = match === null ? -1 : findWordEnd(text, i + match[0].length);
			if (match !== null && end !== -1 && NEEDS_DROP.test(text.slice(i + match[0].length, end))) {
				result += `\${${match[1]}}`;
				i = end;
				continue;
			}
		}
		result += char;
	}
	return result;
}
const NEUTRAL = "";
function escapedPair(next) {
	return next === "$" || next === "`" ? `\\${NEUTRAL}` : `\\${next}`;
}
function neutralizeLiteralSubstitutions(input) {
	const stack = [];
	let result = "";
	for (let i = 0; i < input.length; i++) {
		const char = input.charAt(i);
		const next = input.charAt(i + 1);
		const frame = stack.at(-1);
		if (frame?.kind === "single") {
			if (char === "'") stack.pop();
			result += char === "`" || char === "$" && next === "(" ? NEUTRAL : char;
			continue;
		}
		if (frame?.kind === "double") {
			if (char === "\\" && next !== "") {
				result += escapedPair(next);
				i += 1;
				continue;
			}
			if (char === "\"") stack.pop();
			if (char === "`") stack.push({
				kind: "backtick",
				depth: 0
			});
			if (char === "$" && next === "(") {
				stack.push({
					kind: "subst",
					depth: 1
				});
				result += "$(";
				i += 1;
				continue;
			}
			result += char;
			continue;
		}
		if (frame?.kind === "backtick") {
			if (char === "\\" && next !== "") {
				result += `${char}${next}`;
				i += 1;
				continue;
			}
			if (char === "`") stack.pop();
			result += char;
			continue;
		}
		if (char === "\\" && next !== "") {
			result += escapedPair(next);
			i += 1;
			continue;
		}
		if (char === "$" && next === "(") {
			stack.push({
				kind: "subst",
				depth: 1
			});
			result += "$(";
			i += 1;
			continue;
		}
		if (char === "'") stack.push({
			kind: "single",
			depth: 0
		});
		if (char === "\"") stack.push({
			kind: "double",
			depth: 0
		});
		if (char === "`") stack.push({
			kind: "backtick",
			depth: 0
		});
		if (frame !== void 0 && char === "(") frame.depth += 1;
		if (frame !== void 0 && char === ")") {
			frame.depth -= 1;
			if (frame.depth === 0) stack.pop();
		}
		result += char;
	}
	return result;
}
const PRINTERS$2 = new Set([
	"echo",
	"printf",
	"cat"
]);
function isSingleDataStatement(text) {
	if (text.includes("\n")) return false;
	try {
		const tokens = (0, import_shell_quote.parse)(text);
		const [program] = tokens;
		return tokens.every((token) => typeof token === "string") && typeof program === "string" && PRINTERS$2.has(program);
	} catch {
		return false;
	}
}
function normalizeShellQuoting(input) {
	let result = "";
	let state = "outside";
	let sawAnsiCQuoting = false;
	for (let i = 0; i < input.length; i++) {
		const char = input.charAt(i);
		const next = input.charAt(i + 1);
		if (state === "single") {
			if (char === "'") state = "outside";
			result += char;
			continue;
		}
		if (char === "\\" && next === "\n") {
			i += 1;
			continue;
		}
		if (state === "double") {
			if (char === "\\" && i + 1 < input.length) {
				result += char + next;
				i += 1;
				continue;
			}
			if (char === "\"") state = "outside";
			result += char;
			continue;
		}
		if (char === "$" && (next === "'" || next === "\"")) {
			sawAnsiCQuoting = true;
			continue;
		}
		if (char === "'") {
			state = "single";
			result += char;
			continue;
		}
		if (char === "\"") {
			state = "double";
			result += char;
			continue;
		}
		result += char;
	}
	return !sawAnsiCQuoting && isSingleDataStatement(result) ? neutralizeLiteralSubstitutions(result) : result;
}
const BARE_REDIRECTION = /^\d*(<<<|<<-?|<|>>?|>\|)$/;
const ATTACHED_REDIRECTION = /^\d*[<>]/;
function commandWords(segment) {
	const result = [];
	let skipNext = false;
	for (const word of segment.trim().split(/\s+/)) {
		if (word === "") continue;
		if (skipNext) skipNext = false;
		else if (BARE_REDIRECTION.test(word)) skipNext = true;
		else if (!ATTACHED_REDIRECTION.test(word)) result.push(word);
	}
	return result;
}
const HEREDOC_START$1 = /(?<!<)<<(-?)\s*([^\s<>|&;()]+)/g;
const SHELLS$2 = new Set("sh bash zsh dash ksh ash mksh yash posh".split(" "));
const ASSIGNMENT$2 = /^[A-Za-z_]\w*=/;
function runsHeredocAsShell(segment) {
	const words = commandWords(segment);
	const program = words.find((word) => !ASSIGNMENT$2.test(word));
	if (program === void 0) return false;
	const base = program.slice(program.lastIndexOf("/") + 1);
	if (!SHELLS$2.has(base)) return false;
	return !words.some((word) => /^-[a-zA-Z]*c[a-zA-Z]*$/.test(word));
}
function feedsShell(prefix) {
	return prefix.split(/[|;&]/).some(runsHeredocAsShell);
}
function keepsBodyLine(keep, line) {
	if (keep === "all") return true;
	return keep === "expansions" && hasLiveExpansion(line);
}
function hasLiveExpansion(line) {
	for (let i = 0; i < line.length; i++) {
		const char = line.charAt(i);
		if (char === "\\") i += 1;
		else if (char === "`" || char === "$" && line.charAt(i + 1) === "(") return true;
	}
	return false;
}
const PLAIN_CAT_HEREDOC = /^\s*cat\s+<<-?\s*\\?['"]?\w+['"]?\s*$/;
function keepMode(line, shell, quoted, standalone) {
	if (shell) return "all";
	if (!quoted) return "expansions";
	return standalone && PLAIN_CAT_HEREDOC.test(line) ? "none" : "all";
}
function isStandaloneInput(input) {
	return !/\$\(|`|<\(|>\(|[|;&<>()]/.test(input.replace(/<<-?/g, ""));
}
function stripHeredocBodies(input) {
	const lines = input.split("\n");
	const result = [];
	const queue = [];
	const standalone = isStandaloneInput(input);
	for (const line of lines) {
		if (queue.length > 0) {
			const head = queue[0];
			const isTerminator = (head.stripTabs ? line.replace(/^\t+/, "") : line) === head.delimiter;
			if (isTerminator || keepsBodyLine(head.keep, line)) result.push(line);
			if (isTerminator) queue.shift();
			continue;
		}
		result.push(line);
		let shell;
		for (const match of line.matchAll(HEREDOC_START$1)) {
			const word = match[2];
			const quoted = /['"\\]/.test(word);
			shell = shell === void 0 ? feedsShell(line) : shell;
			queue.push({
				delimiter: word.replace(/\\(.)|['"]/g, "$1"),
				stripTabs: match[1] === "-",
				keep: keepMode(line, shell, quoted, standalone)
			});
		}
	}
	return result.join("\n");
}
function stripShellComments(input) {
	const { comments, wordHashes } = scanHashes(input);
	const cuts = [...comments.map(([start, end]) => ({
		start,
		end,
		text: ""
	})), ...wordHashes.map((idx) => ({
		start: idx,
		end: idx + 1,
		text: "\\#"
	}))].sort((a, b) => a.start - b.start);
	let result = "";
	let last = 0;
	for (const cut of cuts) {
		result += input.slice(last, cut.start) + cut.text;
		last = cut.end;
	}
	return result + input.slice(last);
}
function preprocessCommand(input) {
	return expandSimpleVariableRefs(normalizeShellQuoting(dropPatternRemovalWords(stripShellComments(stripHeredocBodies(input)))));
}
function tokenizeCommand(input) {
	return (0, import_shell_quote.parse)(preprocessCommand(input));
}
const GIT_EXECUTABLE_NAMES = ["git", "git.exe"];
function findInStatement(words) {
	const gitIdx = words.findIndex((word) => GIT_EXECUTABLE_NAMES.includes(word.toLowerCase()));
	if (gitIdx === -1) return null;
	const rest = words.slice(gitIdx + 1);
	for (const cmd of GIT_COMMANDS_WITH_NO_VERIFY) if (rest.includes(cmd)) return cmd;
	return null;
}
function findUnquotedGitCommand(input) {
	let words = [];
	for (const token of tokenizeCommand(input)) {
		if (typeof token === "string") {
			words.push(token);
			continue;
		}
		if ("op" in token && token.op === "glob") {
			words.push("");
			continue;
		}
		const found = findInStatement(words);
		if (found !== null) return found;
		words = [];
	}
	return findInStatement(words);
}
const VALID_BEFORE_GIT = " 	\n\r;&|$`(<{!\"']/.~\\";
const MAX_PARSE_WORK = MAX_INPUT_LENGTH * 20;
function findGit(input, start) {
	let pos = start;
	while (pos < input.length) {
		const idx = input.indexOf("git", pos);
		if (idx === -1) return null;
		const len = input.slice(idx + 3, idx + 7).toLowerCase() === ".exe" ? 7 : 3;
		const after = input[idx + len] || " ";
		if (!/[\s"']/.test(after)) {
			pos = idx + 1;
			continue;
		}
		const before = idx > 0 ? input[idx - 1] : " ";
		if (VALID_BEFORE_GIT.includes(before)) return {
			idx,
			len
		};
		pos = idx + 1;
	}
	return null;
}
function detectGitCommand(input) {
	const expanded = expandSimpleVariableRefs(input);
	let parsed = 0;
	const chargeParse = (length) => {
		parsed += length;
		if (parsed > MAX_PARSE_WORK) throw new InputTooLongError();
	};
	let start = 0;
	while (start < expanded.length) {
		const git = findGit(expanded, start);
		if (!git) break;
		if (isInComment(expanded, git.idx)) {
			start = git.idx + git.len;
			continue;
		}
		const searchStart = git.idx + git.len;
		const cmd = findSubCommand(expanded, searchStart, chargeParse);
		if (cmd) return cmd;
		start = searchStart;
	}
	return findUnquotedGitCommand(input);
}
function findClosingParen(text, open) {
	let depth = 0;
	let quote = null;
	for (let i = open; i < text.length; i++) {
		const char = text.charAt(i);
		if (quote === "'") {
			if (char === "'") quote = null;
			continue;
		}
		if (char === "\\") {
			i += 1;
			continue;
		}
		if (char === "'" && quote === null) quote = "'";
		else if (char === "\"") quote = quote === "\"" ? null : "\"";
		else if (char === "(") depth += 1;
		else if (char === ")") {
			depth -= 1;
			if (depth === 0) return i;
		}
	}
	return -1;
}
function findClosingBacktick(text, start) {
	for (let i = start; i < text.length; i++) {
		const char = text.charAt(i);
		if (char === "\\") i += 1;
		else if (char === "`") return i;
	}
	return -1;
}
function unescapeBacktick(text) {
	return text.replace(/\\([`\\$])/g, "$1");
}
function findLiveSubstitutions(text) {
	const found = [];
	let quote = null;
	let i = 0;
	while (i < text.length) {
		const char = text.charAt(i);
		if (quote === "'") {
			if (char === "'") quote = null;
			i += 1;
			continue;
		}
		if (char === "\\") {
			i += 2;
			continue;
		}
		if (char === "'" && quote === null) quote = "'";
		else if (char === "\"") quote = quote === "\"" ? null : "\"";
		else if ((char === "$" || char === "<" || char === ">") && text.charAt(i + 1) === "(") {
			const close = findClosingParen(text, i + 1);
			if (close === -1) break;
			const inner = text.slice(i + 2, close);
			found.push(inner, ...findLiveSubstitutions(inner));
			i = close;
		} else if (char === "`") {
			const close = findClosingBacktick(text, i + 1);
			if (close === -1) break;
			const inner = unescapeBacktick(text.slice(i + 1, close));
			found.push(inner, ...findLiveSubstitutions(inner));
			i = close;
		}
		i += 1;
	}
	return found;
}
const CONTROL_OPERATORS$6 = new Set([
	";",
	"&&",
	"||",
	"|",
	"|&",
	"&"
]);
function splitStatements(tokens) {
	const statements = [[]];
	for (const token of tokens) {
		if (typeof token === "string") {
			statements[statements.length - 1].push(token);
			continue;
		}
		if ("op" in token && CONTROL_OPERATORS$6.has(token.op)) statements.push([]);
	}
	return statements;
}
function findMatchingParen(text, openIndex) {
	let depth = 0;
	for (let i = openIndex; i < text.length; i++) {
		const char = text.charAt(i);
		if (char === "(") depth += 1;
		else if (char === ")") {
			depth -= 1;
			if (depth === 0) return i;
		}
	}
	return -1;
}
function extractCommandSubstitutions(token) {
	const inner = [];
	let i = 0;
	while (i < token.length) {
		const char = token.charAt(i);
		if (char === "$" && token.charAt(i + 1) === "(") {
			const close = findMatchingParen(token, i + 1);
			if (close === -1) break;
			inner.push(token.slice(i + 2, close));
			i = close + 1;
			continue;
		}
		if (char === "`") {
			const close = token.indexOf("`", i + 1);
			if (close === -1) break;
			inner.push(token.slice(i + 1, close));
			i = close + 1;
			continue;
		}
		i += 1;
	}
	return inner;
}
function extractNestedStatements(tokens) {
	const nested = [];
	for (const token of tokens) {
		if (typeof token !== "string") continue;
		for (const substitution of extractCommandSubstitutions(token)) {
			const substitutionTokens = tokenizeCommand(substitution);
			nested.push(...splitStatements(substitutionTokens));
			nested.push(...extractNestedStatements(substitutionTokens));
		}
	}
	return nested;
}
const COMMIT_SHORT_VALUE_OPTIONS = {
	required: new Set([
		"m",
		"F",
		"C",
		"c",
		"t"
	]),
	optionalInline: new Set(["u", "S"])
};
function readCommitShortBundle(token) {
	if (!/^-[a-zA-Z]+$/.test(token)) return null;
	const letters = Array.from(token.slice(1));
	for (const [index, letter] of letters.entries()) {
		if (letter === "n") return {
			enablesNoVerify: true,
			takesNextToken: false
		};
		if (COMMIT_SHORT_VALUE_OPTIONS.required.has(letter)) return {
			enablesNoVerify: false,
			takesNextToken: index === letters.length - 1
		};
		if (COMMIT_SHORT_VALUE_OPTIONS.optionalInline.has(letter)) return {
			enablesNoVerify: false,
			takesNextToken: false
		};
	}
	return {
		enablesNoVerify: false,
		takesNextToken: false
	};
}
const REDIRECT_OPERATOR = /[<>]/;
const HERE_STRING_OPERATOR = "<<<";
function dropRedirectTargets(tokens) {
	const kept = [];
	let skipNext = false;
	for (const token of tokens) {
		if (skipNext) {
			skipNext = false;
			if (typeof token === "string") continue;
		}
		kept.push(token);
		if (typeof token !== "string" && "op" in token && REDIRECT_OPERATOR.test(token.op) && token.op !== HERE_STRING_OPERATOR) skipNext = true;
	}
	return kept;
}
const VALUE_OPTIONS$3 = new Map([
	["commit", new Set([
		"-m",
		"--message",
		"-F",
		"--file",
		"-C",
		"--reuse-message",
		"-c",
		"--reedit-message",
		"-t",
		"--template",
		"--fixup",
		"--squash"
	])],
	["merge", new Set([
		"-m",
		"--message",
		"-F",
		"--file"
	])],
	["cherry-pick", new Set(["-m"])],
	["rebase", new Set(["-C"])],
	["am", new Set(["-C"])]
]);
const NO_VALUE_OPTIONS = new Set();
function subcommandValueOptions(command) {
	const options = VALUE_OPTIONS$3.get(command);
	return options === void 0 ? NO_VALUE_OPTIONS : options;
}
function isGitToken(token) {
	const base = token.slice(Math.max(token.lastIndexOf("/"), token.lastIndexOf("\\")) + 1);
	return base === "git" || base.toLowerCase() === "git.exe";
}
function isNoVerifyAbbreviation(token) {
	return "--no-verify".startsWith(token) && token.startsWith("--no-veri");
}
function statementHasNoVerifyFlag(statement, command, valueOptions) {
	let skipNext = false;
	for (const [index, token] of statement.entries()) {
		if (skipNext) {
			skipNext = false;
			continue;
		}
		if (valueOptions.has(token)) {
			skipNext = true;
			continue;
		}
		if (isNoVerifyAbbreviation(token)) return true;
		if (command !== "commit") continue;
		const bundle = readCommitShortBundle(token);
		if (bundle === null) continue;
		if (bundle.enablesNoVerify) return true;
		skipNext = bundle.takesNextToken;
	}
	return false;
}
function anyReadingHasNoVerifyFlag(statement, commands) {
	return commands.some((command) => statementHasNoVerifyFlag(statement, command, subcommandValueOptions(command)) || statementHasNoVerifyFlag(statement, command, subcommandValueOptions("commit")));
}
function statementCommands(statement) {
	if (!statement.some(isGitToken)) return [];
	return GIT_COMMANDS_WITH_NO_VERIFY.filter((cmd) => statement.includes(cmd));
}
function gitArgv(statement) {
	const argv = statement.slice(statement.findIndex(isGitToken));
	return argv.some((word) => word === "" || word.startsWith("$") || word.startsWith("`")) ? statement : argv;
}
function hasNoVerifyFlag(input, command) {
	const tokens = tokenizeCommand(input);
	const substitutions = findLiveSubstitutions(preprocessCommand(input));
	const statements = [
		...splitStatements(dropRedirectTargets(tokens)),
		...extractNestedStatements(tokens),
		...substitutions.flatMap((text) => splitStatements(tokenizeCommand(text)))
	];
	let anyGitStatement = false;
	for (const statement of statements) {
		const commands = statementCommands(statement);
		if (commands.length === 0) continue;
		anyGitStatement = true;
		if (anyReadingHasNoVerifyFlag(gitArgv(statement), commands)) return true;
	}
	if (anyGitStatement) return false;
	return statements.some((statement) => anyReadingHasNoVerifyFlag(statement, [command]));
}
const DIR_WORDS = /(?:^|\s)["']?-C|(?:^|[\s;&|(])["']?cd["']?(?=[\s;&|)]|$)/g;
const LEADING_CD = /^\s*cd\s+(?:"(\/[\w@%+=:,./-]*)"|'(\/[\w@%+=:,./-]*)'|(\/[\w@%+=:,./-]*))\s*&&\s/;
const GIT_DASH_C = /^\s*git\s+-C\s+(?:"(\/[\w@%+=:,./-]*)"|'(\/[\w@%+=:,./-]*)'|(\/[\w@%+=:,./-]*))\s/;
function captured(match) {
	return match.slice(1).join("");
}
function literalDir(dir) {
	return dir.split("/").some((part) => part === "." || part === "..") ? "unsafe" : { dir };
}
function hookSettingsTarget(input) {
	const found = input.match(DIR_WORDS);
	if (found === null) return {};
	if (found.length > 1) return "unsafe";
	const cd = LEADING_CD.exec(input);
	if (cd !== null) return literalDir(captured(cd));
	const naming = input.split(/[;&|()\n]/).filter((part) => /core\.hookspath/i.test(part));
	const dashC = naming.length === 1 ? GIT_DASH_C.exec(naming[0]) : null;
	return dashC === null ? "unsafe" : literalDir(captured(dashC));
}
const REPO_HOOK_FOLDERS = new Set([
	".githooks",
	".husky",
	".husky/_"
]);
const OTHER_SCOPE = /(?:^|\s)(?:--global|--system|--worktree|--file|-f)(?=[\s=]|$)/;
const REPO_REDIRECT = /--git-dir|--work-tree|GIT_DIR=|GIT_WORK_TREE=|(?:^|[\s;&|(])(?:pushd|popd)\s/;
const DASH_C = /(?:^|[\s'"(;&|])-c\s+(["']?)core\.hookspath=(["']?)(?<value>[^\s"';&|()`]*)\2\1/gi;
const CONFIG = /\bconfig\s(?:--local\s)?(["']?)core\.hookspath\1\s(["']?)(?<value>[^\s"';&|()`]*)\2(?=[\s"';&|()]|$)/gi;
function toRepoHookFolder(value) {
	const withoutDot = value.startsWith("./") ? value.slice(2) : value;
	const folder = withoutDot.endsWith("/") ? withoutDot.slice(0, -1) : withoutDot;
	return REPO_HOOK_FOLDERS.has(folder) ? folder : void 0;
}
function allowedHookFolderSettings(input) {
	if (OTHER_SCOPE.test(input) || REPO_REDIRECT.test(input)) return void 0;
	const target = hookSettingsTarget(input);
	if (target === "unsafe") return void 0;
	const settingCount = [...input.matchAll(/core\.hookspath/gi)].length;
	const folders = [];
	for (const match of [...input.matchAll(DASH_C), ...input.matchAll(CONFIG)]) {
		const value = match.groups?.value;
		const folder = value === void 0 ? void 0 : toRepoHookFolder(value);
		if (folder === void 0) return void 0;
		folders.push(folder);
	}
	const redirected = target.dir !== void 0 && folders.length !== 1;
	return folders.length > 0 && folders.length === settingCount && !redirected ? folders : void 0;
}
function hasUnquotedNewline(input) {
	let quote = null;
	for (let i = 0; i < input.length; i++) {
		const char = input.charAt(i);
		if (quote === "'") {
			if (char === "'") quote = null;
		} else if (char === "\\") i++;
		else if (quote === "\"") {
			if (char === "\"") quote = null;
		} else if (char === "\"" || char === "'") quote = char;
		else if (char === "\n") return true;
	}
	return false;
}
function canMaskMessageValues(input) {
	return !input.includes("<<") && !input.includes("#") && !input.includes("$'") && !input.includes("$\"") && !/alias/i.test(input) && !hasUnquotedNewline(input);
}
const DATA_PROGRAMS = new Set([
	"echo",
	"printf",
	"cat",
	"tee",
	"grep",
	"egrep",
	"fgrep"
]);
const ASSIGNMENT$1 = /^[A-Za-z_]\w*\+?=/;
function isDataStatement(words) {
	const head = words.find((word) => !ASSIGNMENT$1.test(word));
	if (head === void 0) return true;
	return DATA_PROGRAMS.has(head.slice(head.lastIndexOf("/") + 1));
}
const NON_HOOK_SUBCOMMANDS = new Set([
	"status",
	"log",
	"diff",
	"show",
	"rev-parse",
	"ls-files",
	"branch",
	"config"
]);
const PERSIST_PROGRAMS = new Set([
	"export",
	"declare",
	"typeset",
	"readonly",
	"local",
	"set",
	"alias",
	"eval",
	"source",
	"."
]);
const PERSISTS = /\b(?:export|declare|typeset|readonly|local|eval|source|set|alias|function|trap|shopt|allexport)\b|(?:^|[;&|\s])\.\s/;
function hasEnvOverride(text) {
	if (/GIT_CONFIG_COUNT=0*[1-9]/.test(text) && /GIT_CONFIG_KEY_\d+=core\.hookspath/i.test(text)) return true;
	if (/--config-env[= ]core\.hookspath/i.test(text)) return true;
	return text.split("GIT_CONFIG_PARAMETERS=").slice(1).some((rest) => /(?:^|[\s'"=])'?core\.hookspath/i.test(rest));
}
function setsOverride(words) {
	return hasEnvOverride(words.join(" ")) || words.some((word) => /^GIT_CONFIG_\w+\+?=/.test(word));
}
function programOf$1(words) {
	return words.find((word) => !ASSIGNMENT$1.test(word));
}
function runsHookGit(text) {
	return detectGitCommand(text.toLowerCase()) !== null;
}
function hasEnvOverrideThatRuns(input) {
	const tokens = tokenizeCommand(input);
	const statements = [...splitStatements(tokens), ...extractNestedStatements(tokens)];
	const hookPossible = runsHookGit(input) || statements.some((words) => !isDataStatement(words) && words.some((w) => w.slice(w.lastIndexOf("/") + 1) === "git") && !words.some((w) => NON_HOOK_SUBCOMMANDS.has(w)));
	for (const words of statements) {
		if (!setsOverride(words)) continue;
		const program = programOf$1(words);
		if (program === void 0) {
			if (hookPossible) return true;
			continue;
		}
		if (isDataStatement(words)) continue;
		if (PERSIST_PROGRAMS.has(program)) {
			if (hookPossible) return true;
			continue;
		}
		if (program.slice(program.lastIndexOf("/") + 1) === "git" && !runsHookGit(words.join(" "))) continue;
		return true;
	}
	return hookPossible && PERSISTS.test(input) && setsOverride([input]);
}
function hookSettingsDirectory(input) {
	const target = hookSettingsTarget(input);
	return target === "unsafe" ? void 0 : target.dir;
}
function isHookFolderTracked(folder, cwd) {
	try {
		if (execFileSync("git", ["rev-parse", "--is-inside-work-tree"], {
			encoding: "utf8",
			timeout: 2e3,
			cwd,
			stdio: [
				"ignore",
				"pipe",
				"ignore"
			]
		}).trim() !== "true") return cwd === void 0;
		return execFileSync("git", [
			"ls-tree",
			"-r",
			"--name-only",
			"--full-tree",
			"HEAD"
		], {
			encoding: "utf8",
			timeout: 2e3,
			cwd,
			stdio: [
				"ignore",
				"pipe",
				"ignore"
			]
		}).split("\n").some((path) => path.startsWith(`${folder}/`));
	} catch {
		return false;
	}
}
const ENV_ASSIGNMENT$1 = /^[A-Za-z_][A-Za-z0-9_]*=/;
function isMessageProgram(token) {
	const base = token.slice(Math.max(token.lastIndexOf("/"), token.lastIndexOf("\\")) + 1).toLowerCase().replace(/\.exe$/, "");
	return base === "git" || base === "gh";
}
const SAFE_GLOBAL_WITH_VALUE = new Set([
	"-C",
	"--git-dir",
	"--work-tree"
]);
const READ_ACTIONS = new Set("--get --get-all --get-regexp --get-urlmatch --list -l".split(" "));
const READ_FLAGS = new Set(["--global --system --local --worktree --show-origin --show-scope", "--name-only --null -z --includes --no-includes"].join(" ").split(" "));
const GET_FLAGS = new Set(["--all", "--regexp"]);
const RESERVED = /^(?:[{}!]|if|then|elif|else|fi|for|while|until|do|done|case|esac|select|function)$/;
const READ_FLAGS_WITH_VALUE = new Set([
	"--file",
	"-f",
	"--blob",
	"--type"
]);
const TEXT_PROGRAMS = new Set("echo printf cat grep egrep fgrep rg find head tail wc".split(" "));
const RUNS_OR_WRITES = new Set("-exec -execdir -ok -okdir -fprint -fprint0 -fprintf -fls -delete --pre".split(" "));
function baseName$3(word) {
	const start = Math.max(word.lastIndexOf("/"), word.lastIndexOf("\\")) + 1;
	return word.slice(start).toLowerCase().replace(/\.exe$/, "");
}
function programOf(words) {
	const head = words.findIndex((word) => !ENV_ASSIGNMENT$1.test(word));
	if (head === -1) return void 0;
	const [program, ...args] = words.slice(head);
	return {
		name: baseName$3(program),
		args
	};
}
function isText({ name, args }) {
	if (!TEXT_PROGRAMS.has(name)) return false;
	if (name === "printf" && args.some((word) => word.startsWith("-v"))) return false;
	return !args.some((word) => baseName$3(word) === "git" || /`|\$\(/.test(word) || RUNS_OR_WRITES.has(word) || word.startsWith("--pre="));
}
function configArgs({ name, args }) {
	if (name !== "git") return void 0;
	let skipNext = false;
	for (const [offset, word] of args.entries()) if (skipNext) skipNext = false;
	else if (SAFE_GLOBAL_WITH_VALUE.has(word)) skipNext = true;
	else if (word === "config") return args.slice(offset + 1);
	else if (/^(?:--git-dir|--work-tree)=/.test(word)) continue;
	else if (word !== "--no-pager" && word !== "-P") return void 0;
}
function isConfigRead(args) {
	const [first] = args;
	const verb = first === "get" || first === "list" ? first : void 0;
	let action = verb;
	let skipNext = false;
	const names = [];
	for (const word of verb === void 0 ? args : args.slice(1)) if (names.length > 0) names.push(word);
	else if (skipNext) skipNext = false;
	else if (READ_FLAGS_WITH_VALUE.has(word)) skipNext = true;
	else if (READ_ACTIONS.has(word) && action === void 0) action = word;
	else if (!word.startsWith("-")) names.push(word);
	else if (verb === "get" && GET_FLAGS.has(word)) continue;
	else if (!READ_FLAGS.has(word) && !/^--(?:file|blob|type)=/.test(word)) return false;
	if (names.some((name) => name.includes("="))) return false;
	if (action === void 0) return names.length === 1;
	if (action === "list" || action === "--list" || action === "-l") return names.length === 0;
	return names.length >= 1 && names.length <= 2;
}
function keyStatementKind(words) {
	const program = programOf(words);
	if (program === void 0) return "other";
	if (RESERVED.test(program.name)) return "compound";
	if (isText(program)) return "text";
	const args = configArgs(program);
	return args !== void 0 && isConfigRead(args) ? "read" : "other";
}
const MESSAGE_OPTIONS = new Set([
	"-m",
	"--message",
	"--title",
	"--body",
	"--notes"
]);
const CONTROL_OPERATORS$5 = new Set([
	";",
	"&&",
	"||",
	"|",
	"|&",
	"&"
]);
const REDIRECTS = new Set([
	">",
	">>",
	"<",
	">&",
	"<&",
	"&>",
	">|"
]);
const HOOKS_PATH = /core\.hookspath/i;
const namesKey = (word) => HOOKS_PATH.test(word) || /[{}*?[]/.test(word) && /hook/i.test(word);
function readStatements(tokens) {
	let current = {
		words: [],
		writesFile: false,
		pipesOut: false
	};
	const statements = [current];
	let redirect;
	for (const token of tokens) {
		const isGlob = typeof token !== "string" && "op" in token && token.op === "glob";
		const word = typeof token === "string" ? token : isGlob ? token.pattern : void 0;
		if (word !== void 0) {
			if (redirect === void 0) current.words.push(word);
			else {
				const toFd = redirect === ">&" && /^[12]$/.test(word);
				if (redirect.includes(">") && word !== "/dev/null" && !toFd) current.writesFile = true;
				redirect = void 0;
			}
		} else if (typeof token === "string" || !("op" in token)) return void 0;
		else if (CONTROL_OPERATORS$5.has(token.op)) {
			current.pipesOut = token.op === "|" || token.op === "|&";
			current = {
				words: [],
				writesFile: false,
				pipesOut: false
			};
			statements.push(current);
		} else if (REDIRECTS.has(token.op)) redirect = token.op;
		else return;
	}
	return statements;
}
function dropMessageValues(words) {
	const program = words.find((word) => !ENV_ASSIGNMENT$1.test(word));
	if (program === void 0 || !isMessageProgram(program) || words.includes("config")) return words;
	const kept = [];
	let previous = "";
	for (const word of words) {
		const [option] = word.split("=");
		if (!MESSAGE_OPTIONS.has(previous) && !MESSAGE_OPTIONS.has(option)) kept.push(word);
		previous = word;
	}
	return kept;
}
function keyStaysText(statements) {
	let nextKeepsText = true;
	for (const statement of [...statements].reverse()) {
		const kind = keyStatementKind(statement.words);
		if (kind === "compound") return false;
		const keepsText = !statement.writesFile && (!statement.pipesOut || nextKeepsText);
		if (statement.words.some(namesKey)) {
			if (kind === "other" || !keepsText) return false;
		}
		nextKeepsText = kind === "text" && keepsText;
	}
	return true;
}
function namesHooksPathAsTextOnly(input) {
	if (!canMaskMessageValues(input)) return false;
	let statements;
	let nested;
	try {
		const tokens = tokenizeCommand(input);
		statements = readStatements(tokens);
		nested = extractNestedStatements(tokens);
	} catch {
		return false;
	}
	if (statements === void 0) return false;
	if (nested.some((words) => words.some(namesKey))) return false;
	if (!statements.some((statement) => statement.words.some(namesKey))) return false;
	return keyStaysText(statements.map((statement) => ({
		...statement,
		words: dropMessageValues(statement.words)
	})));
}
function onlyEnablesRepoHooks(input) {
	const folders = allowedHookFolderSettings(input);
	if (folders === void 0) return false;
	const runsLocally = input.split(/[;&|()\n]/).some((part) => /core\.hookspath/i.test(part) && !/^\s*ssh\s/.test(part));
	const dir = hookSettingsDirectory(input);
	return !runsLocally || folders.every((folder) => isHookFolderTracked(folder, dir));
}
function hasHooksPathOverride(input, rawInput) {
	if (/GIT_CONFIG_COUNT=\d/.test(input) && /GIT_CONFIG_KEY_\d+=core\.hookspath/i.test(input)) return true;
	if (input.includes("GIT_CONFIG_PARAMETERS=") && /core\.hookspath/i.test(input)) return true;
	const raw = rawInput === void 0 ? input : rawInput;
	const setsWithDashC = /-c\s[^;&|()]*?["']?core\.hookspath["']?\s*=/i.test(input);
	const namesKeyWithConfig = /\bconfig\b/.test(input) && /core\.hookspath/i.test(input);
	if ((canMaskMessageValues(raw) ? (setsWithDashC || namesKeyWithConfig) && !namesHooksPathAsTextOnly(raw) : setsWithDashC || namesKeyWithConfig && (/core\.hookspath["']?\s*[= ]\s*\S/i.test(input) || /(?:--unset(?:-all)?|\bunset)\s+["']?core\.hookspath/i.test(input))) && !onlyEnablesRepoHooks(input)) return true;
	return hasEnvOverrideThatRuns(input);
}
function hasHuskySkip(input) {
	return /(?:^|[\s;&|(])HUSKY=(?:"0"|'0'|0)(?=$|[\s;&|)])/.test(input) || /(?:^|[\s;&|(])HUSKY_SKIP_HOOKS=\S/.test(input);
}
function hasLefthookSkip(input) {
	const disabled = /(?:^|[\s;&|(])LEFTHOOK=(?:"0"|'0'|0|"false"|'false'|false)(?=$|[\s;&|)])/.test(input);
	const excluded = /(?:^|[\s;&|(])LEFTHOOK_EXCLUDE=(?:"[^"]+"|'[^']+'|[^\s;&|)"'][^\s;&|)]*)(?=$|[\s;&|)])/.test(input);
	return disabled || excluded;
}
function hasOvercommitSkip(input) {
	return /(?:^|[\s;&|(])OVERCOMMIT_DISABLE=(?:"1"|'1'|1)(?=$|[\s;&|)])/.test(input);
}
function hasPreCommitSkip(input) {
	return /(?:^|[\s;&|(])SKIP=(?:"[^"\s]+"|'[^'\s]+'|[^\s;&|]+)(?=$|[\s;&|)])/.test(input);
}
const managers = [
	{
		name: "husky",
		detect: hasHuskySkip,
		reason: (gitCommand) => `Setting HUSKY=0 or HUSKY_SKIP_HOOKS disables husky git hooks for git ${gitCommand}. Git hooks must not be bypassed.`
	},
	{
		name: "lefthook",
		detect: hasLefthookSkip,
		reason: (gitCommand) => `Setting LEFTHOOK=0 (or LEFTHOOK=false / LEFTHOOK_EXCLUDE) disables or skips lefthook git hooks for git ${gitCommand}. Git hooks must not be bypassed.`
	},
	{
		name: "overcommit",
		detect: hasOvercommitSkip,
		reason: (gitCommand) => `Setting OVERCOMMIT_DISABLE=1 disables overcommit git hooks for git ${gitCommand}. Git hooks must not be bypassed.`
	},
	{
		name: "pre-commit",
		detect: hasPreCommitSkip,
		reason: (gitCommand) => `Setting SKIP= disables pre-commit framework hooks for git ${gitCommand}. Git hooks must not be bypassed.`
	}
];
function detectManagerBypass(input, gitCommand) {
	for (const manager of managers) if (manager.detect(input)) return manager.reason(gitCommand);
	return null;
}
const BLOCKED_GITHUB_MCP_TOOLS = [
	"mcp__github__create_or_update_file",
	"mcp__github__delete_file",
	"mcp__github__push_files",
	"mcp__github__merge_pull_request",
	"mcp__github__update_pull_request_branch"
];
function detectBlockedGithubMcpTool(toolName) {
	if (toolName === void 0 || toolName === null) return null;
	const trimmed = toolName.trim();
	if (trimmed === "") return null;
	for (const blocked of BLOCKED_GITHUB_MCP_TOOLS) if (trimmed === blocked) return blocked;
	return null;
}
const MASK = "_";
function hasCommandSubstitution(value) {
	return value.includes("$(") || value.includes("`");
}
function maskToken(token, previous) {
	if (hasCommandSubstitution(token)) return token;
	if (previous !== void 0 && MESSAGE_OPTIONS.has(previous)) return MASK;
	const eq = token.indexOf("=");
	if (token.startsWith("--") && eq > 0 && MESSAGE_OPTIONS.has(token.slice(0, eq))) return `${token.slice(0, eq + 1)}${MASK}`;
	return token;
}
function keepLiteral(word) {
	return word.includes("$") ? word.replace(/[\\$`]/g, "\\$&") : word;
}
function maskMessageValues(input) {
	if (!canMaskMessageValues(input)) return input;
	let tokens;
	try {
		tokens = tokenizeCommand(input);
	} catch {
		return input;
	}
	const words = [];
	let previous;
	let program;
	for (const token of tokens) if (typeof token === "string") {
		const isProgramWord = program === void 0 && !ENV_ASSIGNMENT$1.test(token);
		if (isProgramWord) program = token;
		const masks = !isProgramWord && program !== void 0 && isMessageProgram(program);
		words.push(keepLiteral(masks ? maskToken(token, previous) : token));
		previous = token;
	} else if ("op" in token) {
		words.push(token.op === "glob" ? token.pattern : token.op);
		previous = void 0;
		program = void 0;
	}
	return words.join(" ");
}
const CONTROL_OPERATORS$4 = new Set([
	";",
	"&&",
	"||",
	"|",
	"|&",
	"&",
	"(",
	")"
]);
const GLOBAL_OPTIONS_WITH_VALUE = new Set([
	"-c",
	"-C",
	"--git-dir",
	"--work-tree",
	"--namespace",
	"--config-env"
]);
function isGit(word) {
	const base = word.slice(Math.max(word.lastIndexOf("/"), word.lastIndexOf("\\")) + 1).toLowerCase();
	return base === "git" || base === "git.exe";
}
function readInvocation(words) {
	const start = words.findIndex(isGit);
	if (start === -1) return null;
	let skipNext = false;
	for (const [offset, word] of words.slice(start + 1).entries()) if (skipNext) skipNext = false;
	else if (GLOBAL_OPTIONS_WITH_VALUE.has(word)) skipNext = true;
	else if (!word.startsWith("-")) return {
		subcommand: word,
		args: words.slice(start + offset + 2)
	};
	return null;
}
function findGitInvocations(input) {
	const statements = [[]];
	for (const token of tokenizeCommand(input)) if (typeof token === "string") statements[statements.length - 1].push(token);
	else if ("op" in token && CONTROL_OPERATORS$4.has(token.op)) statements.push([]);
	return statements.map(readInvocation).filter((call) => call !== null);
}
const ALIAS_ASSIGNMENT = /^alias\.([^=\s]+)=([\s\S]*)$/i;
const ALIAS_KEY = /^alias\.([^=\s]+)$/i;
function findAliasDefinitions(input) {
	const aliases = new Map();
	let previous;
	let afterConfig = false;
	let pendingName;
	for (const word of tokenizeCommand(input)) {
		if (typeof word !== "string") continue;
		const assignment = ALIAS_ASSIGNMENT.exec(word);
		const key = ALIAS_KEY.exec(word);
		if (pendingName !== void 0) {
			aliases.set(pendingName, word);
			pendingName = void 0;
		} else if (word === "config") afterConfig = true;
		else if (previous === "-c" && assignment !== null) aliases.set(assignment[1].toLowerCase(), assignment[2]);
		else if (afterConfig && key !== null) pendingName = key[1].toLowerCase();
		previous = word;
	}
	return aliases;
}
function expandAlias(value, args) {
	const base = value.startsWith("!") ? value.slice(1) : `git ${value}`;
	return args.length === 0 ? base : `${base} ${(0, import_shell_quote.quote)(args)}`;
}
function findAliasCommands(input) {
	const aliases = findAliasDefinitions(input);
	if (aliases.size === 0) return [];
	const commands = [...aliases.values()].map((value) => expandAlias(value, []));
	for (const call of findGitInvocations(input)) {
		const value = aliases.get(call.subcommand.toLowerCase());
		if (value !== void 0) commands.push(expandAlias(value, call.args));
	}
	return commands;
}
const CLOSERS = new Map([
	["(", ")"],
	["[", "]"],
	["{", "}"],
	["<", ">"]
]);
const QUOTE_OPERATOR = /(?:(?:qq|qx|qw|q)\s*([^\w\s=,;)\]}>])|%[qQxwWiI]([^\w\s=,;)\]}>])|%([([{<]))/y;
function readQuoted(code, start, open) {
	const closer = CLOSERS.get(open);
	const close = closer === void 0 ? open : closer;
	let depth = 0;
	let body = "";
	let i = start;
	for (; i < code.length; i++) {
		const char = code.charAt(i);
		if (char === "\\") {
			i++;
			body += code.charAt(i);
			continue;
		}
		if (char === close && depth === 0) return {
			body,
			end: i + 1,
			closed: true
		};
		if (char === close) depth--;
		else if (char === open && close !== open) depth++;
		body += char;
	}
	return {
		body,
		end: i,
		closed: false
	};
}
function readOperator(code, i, unclosed) {
	if (i > 0 && /[\w$@%&]/.test(code.charAt(i - 1))) return null;
	QUOTE_OPERATOR.lastIndex = i;
	const operator = QUOTE_OPERATOR.exec(code);
	if (operator === null) return null;
	const open = operator.slice(1).join("");
	if (unclosed.has(open)) return null;
	const quoted = readQuoted(code, i + operator[0].length, open);
	if (!quoted.closed) unclosed.add(open);
	return quoted.closed ? quoted : null;
}
function stringLiterals(code, quoteOperators) {
	const literals = [];
	const unclosed = new Set();
	let i = 0;
	while (i < code.length) {
		const char = code.charAt(i);
		const quoted = quoteOperators && (char === "q" || char === "%") ? readOperator(code, i, unclosed) : null;
		if (quoted !== null) {
			literals.push(quoted.body, ...stringLiterals(quoted.body, false));
			i = quoted.end;
		} else if (char === "\"" || char === "'" || char === "`") {
			const plain = readQuoted(code, i + 1, char);
			literals.push(plain.body);
			i = plain.end;
		} else i++;
	}
	return literals;
}
const CONTROL_OPERATORS$3 = new Set([
	";",
	"&&",
	"||",
	"|",
	"|&",
	"&",
	"(",
	")"
]);
const AWK = /^[gmn]?awk$/;
const VALUE_OPTIONS$2 = new Set([
	"-F",
	"-v",
	"-f",
	"-E",
	"-i",
	"-l",
	"-W"
]);
const LONG_VALUE_OPTIONS = [
	"--field-separator",
	"--assign",
	"--file",
	"--exec",
	"--include",
	"--load"
];
const PROGRAM_OPTIONS = new Set(["-e", "--source"]);
function longOption(word) {
	const eq = word.indexOf("=");
	const name = eq === -1 ? word : word.slice(0, eq);
	const matches = [...LONG_VALUE_OPTIONS, "--source"].filter((option) => option.startsWith(name));
	return name.length > 2 && matches.length === 1 ? matches[0] : null;
}
function findAwkPrograms(input) {
	const literals = [];
	const addProgram = (program) => {
		const found = stringLiterals(program, false);
		literals.push(...found);
		if (found.length > 1) literals.push(found.join(" "));
	};
	let afterAwk = false;
	let next = null;
	for (const token of tokenizeCommand(input)) {
		if (typeof token !== "string") {
			if ("op" in token && CONTROL_OPERATORS$3.has(token.op)) {
				afterAwk = false;
				next = null;
			}
			continue;
		}
		if (next === "program") addProgram(token);
		if (next !== null) next = null;
		else if (AWK.test(token.slice(token.lastIndexOf("/") + 1))) afterAwk = true;
		else if (!afterAwk) continue;
		else if (VALUE_OPTIONS$2.has(token)) next = "value";
		else if (PROGRAM_OPTIONS.has(token)) next = "program";
		else if (token.startsWith("-e")) addProgram(token.slice(2));
		else if (token.startsWith("--")) {
			const option = longOption(token);
			const eq = token.indexOf("=");
			const isSource = option !== null && PROGRAM_OPTIONS.has(option);
			if (isSource && eq !== -1) addProgram(token.slice(eq + 1));
			else if (isSource) next = "program";
			else if (option !== null && eq === -1) next = "value";
		} else if (!token.startsWith("-")) {
			addProgram(token);
			afterAwk = false;
		}
	}
	return literals;
}
const POWERSHELL = /^(?:pwsh(?:-preview)?|powershell)(?:\.exe)?$/i;
const SWITCH_LEAD = /^(?:([-\u2013\u2014\u2015])\1?|\/)/;
const CONTROL_OPERATORS$2 = new Set([
	";",
	"&&",
	"||",
	"|",
	"|&",
	"&",
	"(",
	")"
]);
const ENCODED_COMMAND = "encodedcommand";
function isEncodedOption(word) {
	const trimmed = word.replace(/^[\s\u0085]+|[\s\u0085]+$/g, "");
	const lead = SWITCH_LEAD.exec(trimmed);
	if (lead === null) return false;
	const name = trimmed.slice(lead[0].length).toLowerCase();
	return name === "ec" || name !== "" && ENCODED_COMMAND.startsWith(name);
}
function baseName$2(word) {
	return word.slice(Math.max(word.lastIndexOf("/"), word.lastIndexOf("\\")) + 1);
}
function findEncodedCommands(input) {
	const commands = [];
	let afterHost = false;
	let valueIsNext = false;
	for (const token of tokenizeCommand(input)) {
		if (typeof token !== "string") {
			if ("op" in token && CONTROL_OPERATORS$2.has(token.op)) {
				afterHost = false;
				valueIsNext = false;
			}
			continue;
		}
		if (valueIsNext) {
			commands.push(Buffer.from(token, "base64").toString("utf16le"));
			valueIsNext = false;
		} else if (POWERSHELL.test(baseName$2(token))) afterHost = true;
		else if (afterHost && isEncodedOption(token)) valueIsNext = true;
	}
	return commands;
}
const QUOTE_OPERATOR_LANGUAGES = new Set(["perl", "ruby"]);
function codeLiterals(code, interpreter) {
	const found = stringLiterals(code, QUOTE_OPERATOR_LANGUAGES.has(interpreter));
	return found.length > 1 ? [...found, found.join(" ")] : found;
}
const VALUE_OPTIONS$1 = new Set([
	"-a",
	"-d",
	"-E",
	"-L",
	"-n",
	"-P",
	"-s",
	"--arg-file",
	"--delimiter",
	"--eof",
	"--max-args",
	"--max-chars",
	"--max-lines",
	"--max-procs"
]);
const SHORT_REPLACE = /^-[Ii](.*)$/;
const LONG_REPLACE = /^--replace=(.*)$/;
const DEFAULT_REPLACE = "{}";
function readReplaceOption(word) {
	if (word === "--replace") return DEFAULT_REPLACE;
	const short = SHORT_REPLACE.exec(word);
	const match = short === null ? LONG_REPLACE.exec(word) : short;
	if (match === null) return null;
	return match[1] === "" ? DEFAULT_REPLACE : match[1];
}
function parseXargsOptions(args) {
	const options = {
		replace: void 0,
		nullDelimited: false,
		command: []
	};
	let rest = args;
	while (rest.length > 0) {
		const [word, value = ""] = rest;
		if (word === "-I") {
			options.replace = value;
			rest = rest.slice(2);
			continue;
		}
		if (VALUE_OPTIONS$1.has(word)) {
			rest = rest.slice(2);
			continue;
		}
		const replace = readReplaceOption(word);
		if (replace === null && !word.startsWith("-")) break;
		if (replace !== null) options.replace = replace;
		if (word === "-0" || word === "--null") options.nullDelimited = true;
		rest = rest.slice(1);
	}
	options.command = rest;
	return options;
}
function findXargsCommands(args, input) {
	const { replace, nullDelimited, command } = parseXargsOptions(args);
	if (command.length === 0) return [];
	if (replace !== void 0) return input.split(/\r?\n/).filter((line) => line !== "").map((item) => (0, import_shell_quote.quote)(command.map((word) => word.split(replace).join(item))));
	const items = nullDelimited ? [input.replace(/\n$/, "")] : input.split(/\s+/).filter((word) => word !== "");
	return [(0, import_shell_quote.quote)([...command, ...items])];
}
const INTERPRETER = /^(?:python[\d.]*|perl|ruby|node|nodejs|bun|deno|php|lua|osascript)$/;
function isInterpreter(name) {
	return INTERPRETER.test(name);
}
const CODE_OPTION = /^-[A-Za-z]*[cemnpE]/;
const LONG_CODE_OPTION = /^--(?:eval|print|module)\b/;
const VALUE_OPTIONS = new Set([
	"-W",
	"-X",
	"-r",
	"--require"
]);
const RUN = new Set(["run"]);
function stdinIsCode(args) {
	let skipValue = false;
	for (const arg of args) {
		if (skipValue) {
			skipValue = false;
			continue;
		}
		if (VALUE_OPTIONS.has(arg)) skipValue = true;
		else if (arg === "-") return true;
		else if (CODE_OPTION.test(arg) || LONG_CODE_OPTION.test(arg)) return false;
		else if (!arg.startsWith("-") && !RUN.has(arg)) return false;
	}
	return true;
}
const SHELLS$1 = new Set("sh bash zsh dash ksh ash mksh yash posh fish".split(" "));
const HERE_STRING = new Set(["<<<"]);
const PIPES = new Set(["|", "|&"]);
const PRINTERS$1 = new Set(["echo", "printf"]);
const PASS_THROUGH = new Set([
	"cat",
	"tee",
	"head",
	"tail"
]);
const WRAPPERS = new Set("sudo doas env command nice nohup time timeout exec".split(" "));
const WRAPPER_VALUE_OPTIONS = new Map([
	["sudo", new Set([
		"-u",
		"-g",
		"-C",
		"-h",
		"-p",
		"-U",
		"--user",
		"--group"
	])],
	["doas", new Set(["-u", "-C"])],
	["timeout", new Set([
		"-s",
		"-k",
		"--signal",
		"--kill-after"
	])],
	["nice", new Set(["-n", "--adjustment"])],
	["env", new Set([
		"-u",
		"-C",
		"--unset",
		"--chdir"
	])]
]);
function baseName$1(word) {
	return word.slice(word.lastIndexOf("/") + 1);
}
function programIndex(words) {
	let valueOptions;
	let skipNext = false;
	for (const [index, word] of words.entries()) if (skipNext) skipNext = false;
	else if (valueOptions?.has(word) === true) skipNext = true;
	else if (WRAPPERS.has(baseName$1(word))) valueOptions = WRAPPER_VALUE_OPTIONS.get(baseName$1(word));
	else if (!/^[-\d]/.test(word) && !/^[A-Za-z_]\w*=/.test(word)) return index;
	return -1;
}
function findFedScripts(input) {
	const scripts = [];
	let words = [];
	let fed = null;
	let hereString = null;
	let hereStringIsNext = false;
	const endStage = () => {
		const index = programIndex(words);
		const program = index === -1 ? "" : baseName$1(words.slice(index)[0]);
		const stdin = hereString !== null ? hereString : fed;
		if (stdin !== null && SHELLS$1.has(program)) scripts.push(stdin.join(" "));
		if (hereString !== null && program === "read") scripts.push(hereString.join(" "));
		const args = words.slice(index + 1).filter((word) => word !== hereString?.[0]);
		if (stdin !== null && isInterpreter(program) && stdinIsCode(args)) scripts.push(...codeLiterals(stdin.join(" "), program));
		if (stdin !== null && program === "xargs") scripts.push(...findXargsCommands(args, stdin.join(" ")));
		words = words.slice(index + 1);
		hereString = null;
		if (PRINTERS$1.has(program)) return words;
		return PASS_THROUGH.has(program) ? stdin : null;
	};
	for (const token of tokenizeCommand(input)) if (typeof token === "string") {
		if (hereStringIsNext) hereString = [token];
		hereStringIsNext = false;
		words.push(token);
	} else if ("op" in token && HERE_STRING.has(token.op)) hereStringIsNext = true;
	else if ("op" in token) {
		const output = endStage();
		fed = PIPES.has(token.op) ? output : null;
		words = [];
	}
	endStage();
	return scripts;
}
const HEREDOC_START = /(?<!<)<<(-?)\s*([^\s<>|&;()]+)/g;
const ASSIGNMENT = /^[A-Za-z_]\w*=/;
function lineInterpreter(line) {
	for (const segment of line.split(/[|;&]/)) {
		const words = commandWords(segment).filter((word) => !ASSIGNMENT.test(word));
		if (words.length === 0) continue;
		const program = words[0];
		const base = program.slice(program.lastIndexOf("/") + 1);
		if (isInterpreter(base)) return base;
	}
	return null;
}
function findHeredocInterpreterCode(input) {
	const found = [];
	const lines = input.split("\n");
	let open = null;
	for (const line of lines) {
		if (open !== null) {
			if ((open.stripTabs ? line.replace(/^\t+/, "") : line) === open.delimiter) {
				found.push(...codeLiterals(open.body.join("\n"), open.interpreter));
				open = null;
			} else open.body.push(line);
			continue;
		}
		const matches = [...line.matchAll(HEREDOC_START)];
		if (matches.length === 0) continue;
		const match = matches[0];
		const interpreter = lineInterpreter(line);
		if (interpreter === null) continue;
		open = {
			delimiter: match[2].replace(/\\(.)|['"]/g, "$1"),
			stripTabs: match[1] === "-",
			interpreter,
			body: []
		};
	}
	if (open !== null) found.push(...codeLiterals(open.body.join("\n"), open.interpreter));
	return found;
}
const PRINTERS = new Set([
	"echo",
	"printf",
	"cat"
]);
function findPrintedSubstitutions(input) {
	const printed = [];
	for (const text of findLiveSubstitutions(preprocessCommand(input))) for (const statement of splitStatements(tokenizeCommand(text))) {
		const [program, ...args] = statement;
		if (PRINTERS.has(program)) printed.push(args.join(" "));
	}
	return printed;
}
const CONTROL_OPERATORS$1 = new Set([
	";",
	"&&",
	"||",
	"|",
	"|&",
	"&",
	"(",
	")"
]);
const LONG_CODE_OPTIONS = new Set(["--eval", "--print"]);
const SHORT_CODE_OPTION = /^-[A-Za-z]*[ceEp]$/;
const ATTACHED_CODE = /^-[A-Za-z]*?[ceE]([\s\S]+)$/;
const PHP_CODE_OPTION = new Set(["-r"]);
const DENO_EVAL = new Set(["eval"]);
function findInterpreterStrings(input) {
	const literals = [];
	const addCode = (code) => {
		literals.push(...codeLiterals(code, interpreter));
	};
	let afterInterpreter = false;
	let codeIsNext = false;
	let interpreter = "";
	for (const token of tokenizeCommand(input)) {
		if (typeof token !== "string") {
			if ("op" in token && CONTROL_OPERATORS$1.has(token.op)) {
				afterInterpreter = false;
				codeIsNext = false;
			}
			continue;
		}
		const eq = token.indexOf("=");
		const attached = afterInterpreter && /[^A-Za-z]/.test(token.slice(1)) ? ATTACHED_CODE.exec(token) : null;
		if (codeIsNext) {
			addCode(token);
			codeIsNext = false;
			afterInterpreter = false;
		} else if (isInterpreter(token.slice(token.lastIndexOf("/") + 1))) {
			afterInterpreter = true;
			interpreter = token.slice(token.lastIndexOf("/") + 1);
		} else if (!afterInterpreter) continue;
		else if (LONG_CODE_OPTIONS.has(token) || SHORT_CODE_OPTION.test(token)) codeIsNext = true;
		else if (interpreter === "php" && PHP_CODE_OPTION.has(token)) codeIsNext = true;
		else if (DENO_EVAL.has(token)) codeIsNext = true;
		else if (eq > 0 && LONG_CODE_OPTIONS.has(token.slice(0, eq))) {
			addCode(token.slice(eq + 1));
			afterInterpreter = false;
		} else if (attached !== null) {
			addCode(attached[1]);
			afterInterpreter = false;
		}
	}
	return literals;
}
const SHORT_SPLIT_STRING = /^-[a-zA-Z]*S([\s\S]*)$/;
const LONG_SPLIT_STRING = "--split-string";
const LONG_SPLIT_STRING_WORD = new Set([LONG_SPLIT_STRING]);
function readSplitStringOption(token) {
	if (LONG_SPLIT_STRING_WORD.has(token)) return void 0;
	if (token.startsWith(`${LONG_SPLIT_STRING}=`)) return token.slice(15);
	const short = SHORT_SPLIT_STRING.exec(token);
	if (short === null) return null;
	return short[1] === "" ? void 0 : short[1];
}
const SHELLS = new Set("sh bash zsh dash ksh ash mksh fish csh tcsh yash posh rc nu elvish xonsh pwsh powershell su".split(" "));
const EVAL = new Set(["eval"]);
const TRAP = new Set(["trap"]);
const ENV = new Set(["env"]);
const CONTROL_OPERATORS = new Set([
	";",
	"&&",
	"||",
	"|",
	"|&",
	"&",
	"(",
	")"
]);
const C_OPTION = /^-[a-z]*c[a-z]*$/;
const COMMAND_OPTION = /^--?commands?$/i;
const COMMAND_OPTION_VALUE = /^--?commands?=([\s\S]*)$/i;
const ENV_ASSIGNMENT = /^[A-Za-z_]\w*=/;
function baseName(word) {
	return word.slice(word.lastIndexOf("/") + 1);
}
function envCommand(value) {
	const words = value.replace(/\\_/g, " ").trim().split(/\s+/);
	const start = words.findIndex((word) => !word.startsWith("-") && !ENV_ASSIGNMENT.test(word));
	return start === -1 ? "" : words.slice(start).join(" ");
}
function findShellScripts(input) {
	const scripts = [];
	let after = null;
	let next = null;
	let evalWords = null;
	const endStatement = () => {
		if (evalWords !== null && evalWords.length > 0) scripts.push(evalWords.join(" "));
		evalWords = null;
		after = null;
		next = null;
	};
	for (const token of tokenizeCommand(input)) {
		if (typeof token !== "string") {
			if ("op" in token && CONTROL_OPERATORS.has(token.op)) endStatement();
			continue;
		}
		const splitString = after === "env" ? readSplitStringOption(token) : null;
		if (evalWords !== null) evalWords.push(token);
		else if (next === "shell" && /^[-+]/.test(token)) continue;
		else if (next !== null) {
			scripts.push(next === "env" ? envCommand(token) : token);
			next = null;
			after = null;
		} else if (EVAL.has(token)) evalWords = [];
		else if (TRAP.has(baseName(token))) next = "shell";
		else if (SHELLS.has(baseName(token))) after = "shell";
		else if (ENV.has(baseName(token))) after = "env";
		else if (after === "shell" && (C_OPTION.test(token) || COMMAND_OPTION.test(token))) next = "shell";
		else if (after === "shell" && COMMAND_OPTION_VALUE.test(token)) {
			scripts.push(token.slice(token.indexOf("=") + 1));
			after = null;
		} else if (splitString === void 0) next = "env";
		else if (splitString !== null) {
			scripts.push(envCommand(splitString));
			after = null;
		}
	}
	endStatement();
	return scripts;
}
function findDerivedCommands(input) {
	return [
		...findShellScripts(input),
		...findFedScripts(input),
		...findInterpreterStrings(input),
		...findHeredocInterpreterCode(input),
		...findPrintedSubstitutions(input),
		...findLiveSubstitutions(preprocessCommand(input)),
		...findAwkPrograms(input),
		...findEncodedCommands(input)
	];
}
const GIT_BUILTINS = new Set("add am annotate apply archive backfill bisect blame branch bugreport bundle cat-file check-attr check-ignore check-mailmap check-ref-format checkout checkout--worker checkout-index cherry cherry-pick clean clone column commit commit-graph commit-tree config count-objects credential credential-cache credential-cache--daemon credential-store describe diagnose diff diff-files diff-index diff-pairs diff-tree difftool fast-export fast-import fetch fetch-pack fmt-merge-msg for-each-ref for-each-repo format-patch fsck fsck-objects fsmonitor--daemon gc get-tar-commit-id grep hash-object help hook index-pack init init-db interpret-trailers log ls-files ls-remote ls-tree mailinfo mailsplit maintenance merge merge-base merge-file merge-index merge-ours merge-recursive merge-recursive-ours merge-recursive-theirs merge-subtree merge-tree mktag mktree multi-pack-index mv name-rev notes pack-objects pack-redundant pack-refs patch-id pickaxe prune prune-packed pull push range-diff read-tree rebase receive-pack reflog refs remote remote-ext remote-fd repack replace replay rerere reset restore rev-list rev-parse revert rm send-pack shortlog show show-branch show-index show-ref sparse-checkout stage stash status stripspace submodule--helper switch symbolic-ref tag unpack-file unpack-objects update-index update-ref update-server-info upload-archive upload-archive--writer upload-pack var verify-commit verify-pack verify-tag version whatchanged worktree write-tree".split(" "));
function findUnknownSubcommandBypass(input) {
	for (const call of findGitInvocations(input)) {
		if (GIT_BUILTINS.has(call.subcommand)) continue;
		const end = call.args.indexOf("--");
		const options = end === -1 ? call.args : call.args.slice(0, end);
		if (hasNoVerifyFlag(`git push ${(0, import_shell_quote.quote)(options)}`, "push")) return call.subcommand;
	}
	return null;
}
function isUnresolvedProgram(word) {
	return word === "" || word.startsWith("$") || word.startsWith("`");
}
function findUnresolvedProgramBypass(input) {
	for (const statement of splitStatements(tokenizeCommand(input))) {
		const program = statement.findIndex((word) => !ENV_ASSIGNMENT$1.test(word));
		const word = program === -1 ? void 0 : statement.at(program);
		if (word === void 0 || !isUnresolvedProgram(word)) continue;
		const rest = statement.slice(program + 1);
		const found = GIT_COMMANDS_WITH_NO_VERIFY.find((command) => rest.includes(command) && hasNoVerifyFlag(`git ${(0, import_shell_quote.quote)(rest)}`, command));
		if (found !== void 0) return found;
	}
	return null;
}
function checkUnresolvedProgram(input, note) {
	const command = findUnresolvedProgramBypass(input);
	if (command === null) return null;
	return {
		blocked: true,
		reason: `BLOCKED: --no-verify is not allowed with ${command} after a program name the hook cannot resolve, which may be git. Git hooks must not be bypassed. ${note}`,
		gitCommand: command
	};
}
const ISSUES_NEW_URL = "https://github.com/tupe12334/block-no-verify/issues/new";
function issuesUrl() {
	return ISSUES_NEW_URL;
}
const FALSE_POSITIVE_NOTE = `If you believe this is a false positive, open an issue at ${issuesUrl()} describing the command that was blocked.`;
function checkNestedCommands(input, options, checkNested) {
	for (const aliasCommand of findAliasCommands(input)) {
		const aliasResult = checkNested(aliasCommand, options);
		if (aliasResult.blocked) return {
			blocked: true,
			reason: `BLOCKED: A git alias defined in this command runs a hook bypass. ${aliasResult.reason === void 0 ? "" : aliasResult.reason}`,
			gitCommand: aliasResult.gitCommand
		};
	}
	for (const script of findDerivedCommands(input)) {
		const scriptResult = checkNested(script, options);
		if (scriptResult.blocked) return {
			blocked: true,
			reason: `BLOCKED: A shell -c command string in this command runs a hook bypass. ${scriptResult.reason === void 0 ? "" : scriptResult.reason}`,
			gitCommand: scriptResult.gitCommand
		};
	}
	return null;
}
function checkCommandText(input, options, checkNested) {
	const blockedMcpTool = detectBlockedGithubMcpTool(options === void 0 ? void 0 : options.toolName);
	if (blockedMcpTool !== null) return {
		blocked: true,
		reason: `BLOCKED: ${blockedMcpTool} bypasses local git hooks by writing through the GitHub API. Use local git commands so hooks can run. ${FALSE_POSITIVE_NOTE}`
	};
	const detectedGitCommand = detectGitCommand(input);
	const gitCommand = detectedGitCommand === null ? void 0 : detectedGitCommand;
	const scanText = maskMessageValues(input);
	if (hasHooksPathOverride(scanText, input)) return {
		blocked: true,
		reason: `BLOCKED: Overriding core.hooksPath is not allowed${gitCommand === void 0 ? "" : ` with git ${gitCommand}`}. Git hooks must not be bypassed. ${FALSE_POSITIVE_NOTE}`,
		gitCommand
	};
	const nestedResult = checkNestedCommands(input, options, checkNested);
	if (nestedResult !== null) return nestedResult;
	const unknownSubcommand = findUnknownSubcommandBypass(input);
	if (unknownSubcommand !== null) return {
		blocked: true,
		reason: `BLOCKED: --no-verify is not allowed with git ${unknownSubcommand}, which may be an alias for a guarded command. Git hooks must not be bypassed. ${FALSE_POSITIVE_NOTE}`
	};
	const unresolved = checkUnresolvedProgram(input, FALSE_POSITIVE_NOTE);
	if (unresolved !== null) return unresolved;
	if (!gitCommand) return { blocked: false };
	if (hasNoVerifyFlag(input, gitCommand)) return {
		blocked: true,
		reason: `BLOCKED: --no-verify flag is not allowed with git ${gitCommand}. Git hooks must not be bypassed. ${FALSE_POSITIVE_NOTE}`,
		gitCommand
	};
	const managerReason = detectManagerBypass(scanText, gitCommand);
	if (managerReason !== null) return {
		blocked: true,
		reason: `BLOCKED: ${managerReason} ${FALSE_POSITIVE_NOTE}`,
		gitCommand
	};
	return {
		blocked: false,
		gitCommand
	};
}
const PARAMETER_WORD = /\$\{[A-Za-z_][A-Za-z0-9_]*:?[-=+]([^{}]*)\}/g;
const PLAIN_WORD$1 = /^[\w./:@%+,=-]+$/;
function literalPositions(text) {
	const literal = new Set();
	let state = "outside";
	for (let i = 0; i < text.length; i++) {
		const char = text.charAt(i);
		if (state === "single") {
			literal.add(i);
			if (char === "'") state = "outside";
			continue;
		}
		if (char === "\\" && i + 1 < text.length) {
			literal.add(i);
			literal.add(i + 1);
			i += 1;
			continue;
		}
		if (state === "double") {
			if (char === "\"") state = "outside";
		} else if (char === "'") {
			state = "single";
			literal.add(i);
		} else if (char === "\"") state = "double";
	}
	return literal;
}
function expandParameterWords(text) {
	let result = text;
	let previous = "";
	while (result !== previous) {
		previous = result;
		const literal = literalPositions(result);
		result = result.replace(PARAMETER_WORD, (match, word, offset) => literal.has(offset) || !PLAIN_WORD$1.test(word) ? match : word);
	}
	return result;
}
const OPERATORS = ";&|()<>";
function readShellWord(input, start) {
	if (OPERATORS.includes(input.charAt(start))) return {
		end: start + 1,
		value: "",
		quoteStart: -1,
		quoteEnd: -1,
		quotes: 0,
		operator: true
	};
	let value = "";
	let quoteStart = -1;
	let quoteEnd = -1;
	let quotes = 0;
	let i = start;
	while (i < input.length) {
		const char = input.charAt(i);
		if (/\s/.test(char) || OPERATORS.includes(char)) break;
		if (char === "\"" || char === "'") {
			quotes++;
			quoteStart = i;
			i++;
			while (i < input.length && input.charAt(i) !== char) {
				if (char === "\"" && input.charAt(i) === "\\") i++;
				value += input.charAt(i);
				i++;
			}
			if (i >= input.length) return null;
			quoteEnd = i;
			i++;
			continue;
		}
		if (char === "\\") i++;
		value += input.charAt(i);
		i++;
	}
	return {
		end: i,
		value,
		quoteStart,
		quoteEnd,
		quotes,
		operator: false
	};
}
const MESSAGE_VALUE_OPTIONS = new Map([
	["git commit", ["-m", "--message"]],
	["git tag", ["-m", "--message"]],
	["git merge", ["-m"]],
	["git notes add", ["-m"]],
	["git notes append", ["-m"]],
	["git stash push", ["-m", "--message"]],
	["git stash save", ["-m", "--message"]],
	["gh pr create", [
		"-t",
		"--title",
		"-b",
		"--body"
	]],
	["gh pr edit", [
		"-t",
		"--title",
		"-b",
		"--body"
	]],
	["gh pr comment", ["-b", "--body"]],
	["gh pr review", ["-b", "--body"]],
	["gh issue create", [
		"-t",
		"--title",
		"-b",
		"--body"
	]],
	["gh issue edit", [
		"-t",
		"--title",
		"-b",
		"--body"
	]],
	["gh issue comment", ["-b", "--body"]],
	["gh release create", ["--notes", "--title"]],
	["gh release edit", ["--notes", "--title"]]
]);
function takesMessageValue(words, option) {
	for (const length of [2, 3]) if (MESSAGE_VALUE_OPTIONS.get(words.slice(0, length).join(" "))?.includes(option) === true) return true;
	return false;
}
const NESTED_COMMAND = /`|\$\(|<\(|>\(|\beval\b/;
function valueSpan(input, start, word, words) {
	if (!(word.quotes === 1 && word.quoteStart === start && word.quoteEnd === word.end - 1)) return null;
	const option = words.at(-1);
	if (option === void 0 || !takesMessageValue(words, option)) return null;
	const span = {
		start: start + 1,
		end: word.end - 1
	};
	const text = input.slice(span.start, span.end);
	if (text.includes("$") || text.includes("`")) return null;
	return span;
}
function findMessageValueSpans(input) {
	if (NESTED_COMMAND.test(input) || !canMaskMessageValues(input)) return [];
	const spans = [];
	let words = [];
	let i = 0;
	while (i < input.length) {
		if (/\s/.test(input.charAt(i))) {
			i++;
			continue;
		}
		const word = readShellWord(input, i);
		if (word === null) return spans;
		const raw = input.slice(i, word.end);
		if (word.operator && /[<>]/.test(raw)) words.push(raw);
		else if (word.operator || raw === "{") words = [];
		else if (words.length > 0 || !ENV_ASSIGNMENT$1.test(raw)) {
			const span = valueSpan(input, i, word, words);
			if (span !== null) spans.push(span);
			words.push(raw);
		}
		i = word.end;
	}
	return spans;
}
const SIGNALS = [
	/no-?veri/i,
	/hooks?path/i,
	/alias/i,
	/husky|lefthook|overcommit/i,
	/skip\w*=/i,
	/(?:^|[\s;&|(=])-[a-z]*n/i
];
const WORD_BREAK = /[\s;&|()<>=]+/;
const QUOTE_SPLIT = /[\w.-]["'\\]+[\w.-]/;
const HIDDEN_NAME = /git|\bgh\b|commit|push|merge|cherry|rebase|\bam\b|verify|hook|alias/i;
function hasHookSkipSignal(text) {
	if (SIGNALS.some((signal) => signal.test(text))) return true;
	for (const word of text.split(WORD_BREAK)) if (QUOTE_SPLIT.test(word) && HIDDEN_NAME.test(word.replace(/["'\\]/g, ""))) return true;
	return false;
}
const SHORT_N_CLUSTER = /^-[A-Za-z]*n[A-Za-z]*$/;
const NO_VERIFY_FORM = /^--no-?ver/;
function hasSkipFlagWord(text) {
	let tokens;
	try {
		tokens = tokenizeCommand(text);
	} catch {
		return true;
	}
	return tokens.some((token) => typeof token === "string" && (SHORT_N_CLUSTER.test(token) || NO_VERIFY_FORM.test(token)));
}
const ASSIGNMENT_NAME = /(?:^|[\s;&|(])[A-Za-z_][A-Za-z0-9_]*=/g;
const WORD_END = /[\s;&|()<>]/;
const DOUBLE_QUOTE_ESCAPES = "$`\"\\\n";
const PLAIN_VALUE = /^[A-Za-z0-9_./:-]*$/;
function readDoubleQuoted(text, start) {
	let value = "";
	let i = start + 1;
	while (i < text.length) {
		const char = text.charAt(i);
		if (char === "\"") return {
			end: i + 1,
			value
		};
		if (char === "$" || char === "`") return {
			end: i,
			value: null
		};
		if (char === "\\" && i + 1 < text.length) {
			const next = text.charAt(i + 1);
			if (!DOUBLE_QUOTE_ESCAPES.includes(next)) value += char;
			if (next !== "\n") value += next;
			i += 2;
		} else {
			value += char;
			i += 1;
		}
	}
	return {
		end: i,
		value: null
	};
}
function readValueWord(text, start) {
	let value = "";
	let i = start;
	while (i < text.length && !WORD_END.test(text.charAt(i))) {
		const char = text.charAt(i);
		let part;
		if (char === "$" || char === "`") part = {
			end: i,
			value: null
		};
		else if (char === "\\") {
			const next = text.charAt(i + 1);
			const escaped = next !== "" && next !== "\n";
			part = {
				end: i + 2,
				value: escaped ? next : null
			};
		} else if (char === "'") {
			const close = text.indexOf("'", i + 1);
			part = close === -1 ? {
				end: text.length,
				value: null
			} : {
				end: close + 1,
				value: text.slice(i + 1, close)
			};
		} else if (char === "\"") part = readDoubleQuoted(text, i);
		else part = {
			end: i + 1,
			value: char
		};
		if (part.value === null) return part;
		value += part.value;
		i = part.end;
	}
	return {
		end: i,
		value
	};
}
function resolveAssignmentEscapes(input) {
	let result = "";
	let copied = 0;
	ASSIGNMENT_NAME.lastIndex = 0;
	let match = ASSIGNMENT_NAME.exec(input);
	while (match !== null) {
		const start = match.index + match[0].length;
		const word = readValueWord(input, start);
		if (word.value !== null && !word.value.includes("'")) {
			const written = input.slice(start, word.end);
			const rewritten = `'${word.value}'`;
			if (!(PLAIN_VALUE.test(written) || written === rewritten || written === `"${word.value}"`)) {
				result += input.slice(copied, start) + rewritten;
				copied = word.end;
			}
		}
		ASSIGNMENT_NAME.lastIndex = Math.max(ASSIGNMENT_NAME.lastIndex, word.end);
		match = ASSIGNMENT_NAME.exec(input);
	}
	return result + input.slice(copied);
}
const PLACEHOLDER = "x";
function maskValueText(text) {
	const spans = findMessageValueSpans(text);
	if (spans.length === 0) return null;
	let masked = "";
	let end = 0;
	for (const span of spans) {
		masked += text.slice(end, span.start) + PLACEHOLDER;
		end = span.end;
	}
	return masked + text.slice(end);
}
function hasBypassForAnyCommand(masked) {
	return [masked, resolveAssignmentEscapes(masked)].some((text) => {
		if (hasSkipFlagWord(text)) return true;
		const scanText = maskMessageValues(text);
		return GIT_COMMANDS_WITH_NO_VERIFY.some((command) => hasNoVerifyFlag(text, command) || detectManagerBypass(scanText, command) !== null);
	});
}
function checkMaskedMessageValues(text, check) {
	if (hasHookSkipSignal(text)) return null;
	const masked = maskValueText(text);
	if (masked === null || masked === text) return null;
	try {
		const result = check(masked);
		if (!result.blocked && hasBypassForAnyCommand(masked)) return null;
		return result;
	} catch (error) {
		if (error instanceof InputTooLongError) return null;
		throw error;
	}
}
const MAX_NESTING = 50;
const MAX_SCAN_WORK = 2e5;
const CANNOT_CHECK = {
	blocked: true,
	reason: `BLOCKED: block-no-verify could not check this command (it is longer than ${String(MAX_INPUT_LENGTH)} characters, or its command substitutions nest more than ${String(MAX_NESTING)} levels deep or hold too much text), so it cannot confirm that git hooks are not bypassed. Rewrite the command shorter or with less nesting.`
};
function backtickLevel(text, index) {
	let slashes = 0;
	while (text.charAt(index - slashes - 1) === "\\") slashes += 1;
	return Math.floor(Math.log2(slashes + 1)) + 1;
}
function substitutionDepth(text) {
	let depth = 0;
	let deepest = 0;
	let backticks = 0;
	for (let i = 0; i < text.length; i++) {
		const char = text.charAt(i);
		if (char === "(" && (depth > 0 || /[$<>]/.test(text.charAt(i - 1)))) {
			depth += 1;
			deepest = Math.max(deepest, depth);
		} else if (char === ")" && depth > 0) depth -= 1;
		else if (char === "`") backticks = Math.max(backticks, backtickLevel(text, i));
	}
	return deepest + backticks;
}
let nesting = 0;
let checked = new Map();
let budget = MAX_SCAN_WORK;
function scan(text, depth, options) {
	budget -= text.length * (depth + 1);
	if (budget < 0) return CANNOT_CHECK;
	try {
		return checkCommandText(text, options, checkCommand);
	} catch (error) {
		if (!(error instanceof InputTooLongError)) throw error;
	}
	const masked = checkMaskedMessageValues(text, (maskedText) => checkVariants(maskedText, depth, options));
	return masked === null ? CANNOT_CHECK : masked;
}
function checkVariants(input, depth, options) {
	let result = scan(input, depth, options);
	for (const variant of [expandParameterWords(input), resolveAssignmentEscapes(input)]) {
		if (result.blocked) return result;
		if (variant !== input) result = scan(variant, depth, options);
	}
	return result;
}
function checkCommand(input, options) {
	if (nesting === 0) {
		checked = new Map();
		budget = MAX_SCAN_WORK;
	}
	if (input.length > 1e5) return CANNOT_CHECK;
	const known = checked.get(input);
	if (known !== void 0) return known;
	const depth = substitutionDepth(input);
	if (depth > MAX_NESTING) return CANNOT_CHECK;
	nesting += 1;
	let result;
	try {
		result = checkVariants(input, depth, options);
	} finally {
		nesting -= 1;
	}
	checked.set(input, result);
	return result;
}
const REASON_HEAD = "git \u30D5\u30C3\u30AF\u306E\u8FC2\u56DE\u306F\u7981\u6B62\u3055\u308C\u3066\u3044\u308B\u3002pre-commit \u3084 pre-push \u306E verify \u304C\u843D\u3061\u305F\u3089\u3001\u8FC2\u56DE\u305B\u305A\u306B\u843D\u3061\u305F\u539F\u56E0\u3092\u76F4\u3057\u3066\u6B63\u898F\u306B\u901A\u3059\u3053\u3068\u3002\u30CD\u30C3\u30C8\u30EF\u30FC\u30AF\u306E\u8A31\u53EF\u3084\u30E1\u30E2\u30EA\u306A\u3069\u74B0\u5883\u306E\u90FD\u5408\u3067\u843D\u3061\u308B\u3068\u304D\u3082\u3001\u305D\u306E\u74B0\u5883\u3092\u76F4\u3059\u3002";
const RUNTIME_REASON = "git \u304C\u5B9F\u884C\u3059\u308B\u30D5\u30C3\u30AF\u306E\u5B9F\u4F53\uFF08.git/hooks\u3001.vite-hooks/_\u3001.husky/_\u3001hooks-init.sh\uFF09\u306F\u66F8\u304D\u63DB\u3048\u306A\u3044\u3002Vite+ \u304C vp config \u3067\u751F\u6210\u3059\u308B\u3002";
const VITE_PLUS_SKIPS = new Set(["VP_GIT_HOOKS=0", "VITE_GIT_HOOKS=0"]);
const VARIABLE_SETTERS = new Set([
	"export",
	"declare",
	"typeset",
	"readonly",
	"local"
]);
const TEXT_SEARCHERS = new Set([
	"grep",
	"egrep",
	"fgrep"
]);
const INTERPRETERS = new Set([
	"python",
	"python3",
	"node",
	"perl",
	"ruby",
	"bun",
	"deno",
	"php"
]);
const PLAIN_WORD = /^[\w@%+=:,./-]+$/u;
const ASSIGNED_NAME = /^\w+$/u;
const GITHUB_GIT_RESOURCES = new Set([
	"refs",
	"commits",
	"trees",
	"blobs",
	"tags"
]);
const GH_WRITE_FLAGS = new Set([
	"-f",
	"-F",
	"--field",
	"--raw-field",
	"--input"
]);
const CURL_EXACT_DATA_FLAGS = new Set([
	"-d",
	"--json",
	"-T",
	"--upload-file"
]);
const METHOD_FLAGS = new Set(["-X", "--method"]);
const GITHUB_API_HOST = "api.github.com";
const GET = "GET";
const DELETE = "DELETE";
const POST = "POST";
const NEXT = 1;
const GITHUB_MCP_WRITE_SUFFIXES = [
	"__create_or_update_file",
	"__delete_file",
	"__push_files"
];
const FILE_TOOLS$1 = new Set([
	"Write",
	"Edit",
	"MultiEdit",
	"NotebookEdit"
]);
const resolvedSegments = (segments) => {
	const resolved = [];
	for (const segment of segments) if (segment === ".." && exists(last(resolved), (last) => last !== "..")) resolved.pop();
	else if (segment !== ".") resolved.push(segment);
	return resolved;
};
const pathSegments = (file) => pipe(file, replaceAll("\\", "/"), split("/"), filter$1(isNonEmpty), resolvedSegments);
const TAIL_SEGMENTS = 2;
const SECOND_LAST = -2;
const LAST = -1;
const RESOURCE_OFFSET = 3;
const SUB_RESOURCE_OFFSET = 4;
const HEADS_OFFSET = 5;
const hasConsecutiveSegments = (segments, first, second) => {
	for (let index = 0; index + NEXT < segments.length; index += NEXT) if (segments[index] === first && segments[index + NEXT] === second) return true;
	return false;
};
const endsWithSegments = (segments, first, second) => segments.length >= TAIL_SEGMENTS && segments.at(SECOND_LAST) === first && segments.at(LAST) === second;
const isHookFile = (file) => {
	const segments = pathSegments(file);
	return hasConsecutiveSegments(segments, ".git", "hooks") || contains(segments, ".vite-hooks") || contains(segments, ".husky") || endsWithSegments(segments, "vite-plus", "hooks-init.sh") || endsWithSegments(segments, "husky", "init.sh");
};
const isHookRuntimeFile = (file) => {
	const segments = pathSegments(file);
	return hasConsecutiveSegments(segments, ".git", "hooks") || hasConsecutiveSegments(segments, ".vite-hooks", "_") || hasConsecutiveSegments(segments, ".husky", "_") || endsWithSegments(segments, "vite-plus", "hooks-init.sh") || endsWithSegments(segments, "husky", "init.sh");
};
const apiPathnameSegments = (arg) => {
	if (URL.canParse(arg)) return pathSegments(new URL(arg).pathname);
	return pipe(arg, split("?"), head, getOrElse(() => arg), pathSegments);
};
const isGithubWritePath = (arg) => {
	const segments = apiPathnameSegments(arg);
	for (let index = 0; index + RESOURCE_OFFSET < segments.length; index += NEXT) if (segments[index] === "repos") {
		const resource = segments[index + RESOURCE_OFFSET];
		if (resource === "contents") return true;
		if (resource === "git" && exists(get$1(segments, index + SUB_RESOURCE_OFFSET), (subResource) => GITHUB_GIT_RESOURCES.has(subResource))) return true;
	}
	return false;
};
const isBranchRef = (arg) => {
	const segments = apiPathnameSegments(arg);
	for (let index = 0; index + HEADS_OFFSET < segments.length; index += NEXT) if (segments[index] === "repos" && segments[index + RESOURCE_OFFSET] === "git" && segments[index + SUB_RESOURCE_OFFSET] === "refs" && segments[index + HEADS_OFFSET] === "heads") return true;
	return false;
};
const isCurlDataFlag = (arg) => CURL_EXACT_DATA_FLAGS.has(arg) || startsWith("--data")(arg);
const isGithubMcpWrite = (toolName) => {
	const lower = toLowerCase(toolName);
	return startsWith("mcp__")(lower) && includes("github")(lower) && pipe(GITHUB_MCP_WRITE_SUFFIXES, some$1((suffix) => endsWith(suffix)(lower)));
};
const anyMatches = (values, test) => pipe(values, some$1(test));
const assignmentsOf = ({ program, args, words }) => {
	if (isEmpty(program)) return words;
	if (VARIABLE_SETTERS.has(program)) return args;
	return take(words, words.length - args.length - NEXT);
};
const setsVitePlusSkip = (launch) => anyMatches(assignmentsOf(launch), (word) => VITE_PLUS_SKIPS.has(word));
const writes = (isProtected) => ({ written }) => anyMatches(written, isProtected);
const separateMethod = (args) => pipe(findFirstIndex(args, (arg) => METHOD_FLAGS.has(arg)), flatMap$1((at) => get$1(args, at + NEXT)));
const joinedMethod = (args) => pipe(args, findFirst((arg) => {
	if (startsWith("-X")(arg) && arg.length > 2) return some(slice(2)(arg));
	if (startsWith("--method=")(arg) && arg.length > 9) return some(slice(9)(arg));
	return none();
}));
const methodOf = (args, sendsData) => pipe(separateMethod(args), orElse$2(() => joinedMethod(args)), map$1(toUpperCase), getOrElse(() => {
	if (sendsData) return POST;
	return GET;
}));
const writesUnverifiedContent = (method) => (arg) => isGithubWritePath(arg) && !(method === DELETE && isBranchRef(arg));
const ghWrites = (args) => {
	const rest = drop(args, NEXT);
	const method = methodOf(rest, anyMatches(rest, (arg) => GH_WRITE_FLAGS.has(arg)));
	return method !== GET && anyMatches(rest, writesUnverifiedContent(method));
};
const curlWrites = (args) => {
	const method = methodOf(args, anyMatches(args, isCurlDataFlag));
	return method !== GET && anyMatches(args, (arg) => includes(GITHUB_API_HOST)(arg) && writesUnverifiedContent(method)(arg));
};
const writesGithubContents = ({ program, args }) => {
	if (program === "gh" && contains$1(head(args), "api")) return ghWrites(args);
	return program === "curl" && curlWrites(args);
};
const SHELL_RULES = [
	[setsVitePlusSkip, "VP_GIT_HOOKS=0 \u3068 VITE_GIT_HOOKS=0 \u306F Vite+ \u306E git \u30D5\u30C3\u30AF\u3092\u6B62\u3081\u308B\u3002"],
	[writes(isHookRuntimeFile), RUNTIME_REASON],
	[writes(isHookFile), "git \u30D5\u30C3\u30AF\u306E\u30D5\u30A1\u30A4\u30EB\uFF08.vite-hooks\u3001.git/hooks\u3001.husky\u3001hooks-init.sh\uFF09\u3092\u30B7\u30A7\u30EB\u3067\u6D88\u3057\u305F\u308A\u66F8\u304D\u63DB\u3048\u305F\u308A\u3059\u308B\u3068\u3001\u30D5\u30C3\u30AF\u304C\u52D5\u304B\u306A\u304F\u306A\u308B\u3002\u30D5\u30C3\u30AF\u306E\u4E2D\u8EAB\u3092\u5909\u3048\u308B\u306A\u3089 Edit \u304B Write \u3067\u5909\u3048\u3001\u30B3\u30DF\u30C3\u30C8\u306B\u542B\u3081\u308B\u3002"],
	[writesGithubContents, "GitHub API \u3067\u30D5\u30A1\u30A4\u30EB\u3084 ref \u3092\u76F4\u63A5\u66F8\u304D\u8FBC\u3080\u3068\u3001\u30ED\u30FC\u30AB\u30EB\u306E pre-commit \u3068 pre-push \u3092\u901A\u3089\u306A\u3044\u3002git \u3067\u30B3\u30DF\u30C3\u30C8\u3057\u3066 push \u3059\u308B\u3053\u3068\u3002"]
];
const commandOf = ({ toolName, toolInput }) => pipe(get$2(toolInput, "command"), filter(isString), filter(() => toolName === "Bash"));
const quoted = (text) => {
	if (PLAIN_WORD.test(text)) return text;
	return `'${replaceAll("'", `'\\''`)(text)}'`;
};
const shellWord = (word) => {
	const [name, ...value] = split("=")(word);
	if (ASSIGNED_NAME.test(name) && isReadonlyArrayNonEmpty(value)) return `${name}=${quoted(join(value, "="))}`;
	return quoted(word);
};
const beforeSubstitution = (word) => headNonEmpty(split("$(")(word));
const shellLine = ({ words }) => pipe(words, map$2((word) => shellWord(beforeSubstitution(word))), join(" "));
const readsProgramFromStdin = ({ program, args }) => INTERPRETERS.has(program) && pipe(args, every$1(startsWith("-")));
const checkedTexts = (command) => {
	const launches = launchesIn(command);
	const lines = pipe(launches, filter$1(({ program }) => !TEXT_SEARCHERS.has(program)), map$2(shellLine));
	if (pipe(launches, some$1(readsProgramFromStdin))) return [...lines, command];
	return lines;
};
const checkedBypass = (text) => checkCommand(replaceAll("$", "")(text));
const bypassFlags = (call) => pipe(commandOf(call), flatMap$1((command) => pipe(checkedTexts(command), map$2(checkedBypass), findFirst((result) => result.blocked))), map$1((result) => getOrElse(fromNullishOr(result.reason), () => "git \u30D5\u30C3\u30AF\u3092\u8FC2\u56DE\u3059\u308B\u30B3\u30DE\u30F3\u30C9\u3067\u3042\u308B\u3002")));
const brokenRule = (launches) => pipe(findFirst(SHELL_RULES, ([test]) => pipe(launches, some$1((launch) => test(launch)))), map$1(([, reason]) => reason));
const shellRules = (call) => pipe(commandOf(call), map$1(launchesIn), flatMap$1(brokenRule));
const filePathOf = (toolInput) => pipe(get$2(toolInput, "file_path"), orElse$2(() => get$2(toolInput, "notebook_path")), filter(isString));
const hookRuntimeWrite = ({ toolName, toolInput }) => liftPredicate(RUNTIME_REASON, () => FILE_TOOLS$1.has(toolName) && exists(filePathOf(toolInput), isHookRuntimeFile));
const githubMcpWrite = ({ toolName }) => liftPredicate("GitHub \u306E MCP \u30C4\u30FC\u30EB\u3067\u30D5\u30A1\u30A4\u30EB\u3092\u76F4\u63A5\u66F8\u304D\u8FBC\u3080\u3068\u3001\u30ED\u30FC\u30AB\u30EB\u306E pre-commit \u3068 pre-push \u3092\u901A\u3089\u306A\u3044\u3002git \u3067\u30B3\u30DF\u30C3\u30C8\u3057\u3066 push \u3059\u308B\u3053\u3068\u3002", () => isGithubMcpWrite(toolName));
const RULES = [
	bypassFlags,
	shellRules,
	hookRuntimeWrite,
	githubMcpWrite
];
const findBypass = (call) => pipe(RULES, findFirst((rule) => rule(call)));
const hookBypassGuard = (call) => pipe(findBypass(call), map$1((detail) => deny(`${REASON_HEAD}\n${detail}`)));
const nowIso = now.pipe(map((now) => formatIso(now)));
const quietly = (effect) => effect.pipe(tapError((failure) => error(`mstyle telemetry: ${String(failure)}`)), ignore);
const NOTHING$2 = 0;
const CursorSchema = Struct({
	offset: Finite,
	sequence: Finite
});
const Row = Struct({
	id: Finite,
	line: String$2
});
const SessionRequest = Struct({ session: String$2 });
const encodeJson = encodeEffect(fromJsonString(Unknown));
const EMPTY = {
	text: "",
	last: NOTHING$2
};
const stored$1 = localStore({
	owner: "mstyle",
	name: "telemetry"
});
const spool = SqlClient.pipe(tap((sql) => sql`CREATE TABLE IF NOT EXISTS spool (id INTEGER PRIMARY KEY, session TEXT NOT NULL, line TEXT NOT NULL)`));
const cursors = KeyValueStore.pipe(map((store) => toSchemaStore(store, CursorSchema)));
const START = {
	offset: NOTHING$2,
	sequence: NOTHING$2
};
const cursorKey = (session) => `cursor\u0000${session}`;
const append = fn(function* append(session, line) {
	const text = yield* encodeJson(line);
	const sql = yield* spool;
	yield* sql`INSERT INTO spool ${sql.insert({
		session,
		line: text
	})}`;
}, provide([stored$1]));
const spooledOf = (rows) => ({
	text: pipe(rows, map$2(({ line }) => `${line}\n`), join("")),
	last: pipe(last(rows), map$1(({ id }) => id), getOrElse(() => NOTHING$2))
});
const readSpool = fn(function* readSpool(session) {
	const sql = yield* spool;
	const rows = yield* findAll({
		Request: SessionRequest,
		Result: Row,
		execute: (request) => sql`SELECT id, line FROM spool WHERE session = ${request.session} ORDER BY id`
	})({ session });
	return spooledOf(rows);
}, provide([stored$1]), orElseSucceed(() => EMPTY));
const dropSent = fn(function* dropSent(session, sent) {
	yield* (yield* spool)`DELETE FROM spool WHERE session = ${session} AND id <= ${sent.last}`;
}, provide([stored$1]));
const readCursor = (session) => cursors.pipe(flatMap((kept) => kept.get(cursorKey(session))), provide([stored$1]), map(getOrElse(() => START)), orElseSucceed(() => START));
const writeCursor = fn(function* writeCursor(session, cursor) {
	yield* (yield* cursors).set(cursorKey(session), cursor);
}, provide([stored$1]));
const recordInjected = fn(function* recordInjected(session, injection) {
	const to = yield* destination();
	if (isNone(to) || isEmpty(session)) return;
	const at = yield* nowIso;
	yield* append(session, {
		at,
		kind: "injected",
		...injection
	});
});
const KIB = 1024;
const MAX_BYTES = 32 * KIB * KIB;
const NOTHING$1 = 0;
const readFrom = fn(function* readFrom(file, offset) {
	const handle = yield* (yield* FileSystem).open(file, { flag: "r" });
	const info = yield* handle.stat;
	const length = clamp(Number(info.size) - offset, {
		minimum: NOTHING$1,
		maximum: MAX_BYTES
	});
	const bytes = yield* handle.readAlloc(length, { position: BigInt(offset) });
	return getOrElse(bytes, () => new Uint8Array());
}, scoped, orElseSucceed(() => new Uint8Array()));
const NOTHING = 0;
const invoked = localStore({
	owner: "mstyle",
	name: "invoked-skills"
});
const caughtUp = (state, transcript) => flatMap(readFrom(transcript, state.offset), (bytes) => {
	const { text, consumed } = completeLines(bytes);
	if (consumed === NOTHING) return succeed(state);
	return flatMap(scanLines(state, text), (scanned) => caughtUp({
		...scanned,
		offset: state.offset + consumed
	}, transcript));
});
const withInvokedSkills = (session, transcript, change) => gen(function* holding() {
	const sql = yield* SqlClient;
	const kvs = yield* KeyValueStore;
	const store = toSchemaStore(kvs, InvokedSkills);
	return yield* sql.withTransaction(gen(function* changing() {
		const before = yield* store.get(session);
		const [value, after] = yield* change(yield* caughtUp(getOrElse(before, () => NO_SKILLS), transcript));
		yield* store.set(session, after);
		return some(value);
	}));
}).pipe(provide([invoked]), catchTag("SqlError", () => succeed(none())));
const PLUGINS_DIR$1 = "plugins";
const PLUGINS_MANIFEST = "plugins.json";
const GEMINI_CONFIG = "config.json";
const AGENTS_DIR = ".agents";
const TILDE = "~";
const TILDE_SLASH = "~/";
const TILDE_BACKSLASH = "~\\";
const TILDE_PREFIX_LENGTH = 2;
const PLUGIN_MANIFEST_PATHS = [
	[".antigravity-plugin", "plugin.json"],
	[".gemini-plugin", "plugin.json"],
	["plugin.json"]
];
const OptionalStringList = ArraySchema(String$2).pipe(optionalKey);
const PluginEntry = Struct({
	path: String$2,
	include_only: OptionalStringList,
	exclude: OptionalStringList
});
const OptionalEntryList = ArraySchema(PluginEntry).pipe(optionalKey);
const PluginsManifest = Struct({
	entries: OptionalEntryList,
	inherits: OptionalEntryList,
	exclude: OptionalStringList
});
const AntigravityPluginManifest = Struct({
	name: String$2.pipe(optionalKey),
	disabled: Boolean$1.pipe(optionalKey)
});
const GeminiPluginToggle = Struct({ enabled: Boolean$1.pipe(optionalKey) });
const GeminiPluginsRecord = Record(String$2, GeminiPluginToggle).pipe(optionalKey);
const GeminiConfigSchema = Struct({ plugins: GeminiPluginsRecord });
const decodePluginsManifest = decodeUnknownOption(PluginsManifest);
const decodeAntigravityPlugin = decodeUnknownOption(AntigravityPluginManifest);
const decodeGeminiConfig = decodeUnknownOption(GeminiConfigSchema);
const decodeJson = decodeUnknownEffect(fromJsonString(Unknown));
const nonEmptyText = (value) => pipe(value, map$1(trim), filter(isNonEmpty));
const readJsonFile = fn(function* readJsonFile(file) {
	return yield* (yield* FileSystem).readFileString(file).pipe(flatMap(decodeJson), option);
});
const expandHome = (raw, homeDir, path) => {
	if (raw === TILDE) return homeDir;
	if (startsWith(TILDE_SLASH)(raw) || startsWith(TILDE_BACKSLASH)(raw)) return path.join(homeDir, slice(TILDE_PREFIX_LENGTH)(raw));
	return raw;
};
const resolveEntryPath = fn(function* resolveEntryPath(raw, baseDir, homeDir) {
	const path = yield* Path;
	return path.resolve(baseDir, expandHome(raw, homeDir, path));
});
const manifestBaseDir = (file, path) => {
	const dir = path.dirname(file);
	if (path.basename(dir) === AGENTS_DIR) return path.dirname(dir);
	return dir;
};
const inspectPluginDir = fn(function* inspectPluginDir(dir) {
	const path = yield* Path;
	for (const segments of PLUGIN_MANIFEST_PATHS) {
		const raw = yield* readJsonFile(path.join(dir, ...segments));
		const parsed = pipe(raw, flatMap$1(decodeAntigravityPlugin));
		if (isSome(parsed)) {
			const name = fromUndefinedOr(parsed.value.name).pipe(nonEmptyText, getOrElse(() => path.basename(dir)));
			return some({
				name,
				disabled: parsed.value.disabled === true
			});
		}
	}
	return none();
});
const geminiUserToggle = fn(function* geminiUserToggle(geminiConfigDir, pluginName) {
	const path = yield* Path;
	const raw = yield* readJsonFile(path.join(geminiConfigDir, GEMINI_CONFIG));
	return pipe(raw, flatMap$1(decodeGeminiConfig), flatMap$1((config) => fromUndefinedOr(config.plugins)), flatMap$1((plugins) => get$2(plugins, pluginName)), flatMap$1((plugin) => fromUndefinedOr(plugin.enabled)));
});
const listHas = (items, target) => exists(items, (list) => contains(list, target));
const entryAllowsItem = (item, pluginName, entry) => {
	const excluded = fromUndefinedOr(entry.exclude);
	if (listHas(excluded, item) || listHas(excluded, pluginName)) return false;
	return match(fromUndefinedOr(entry.include_only), {
		onNone: () => true,
		onSome: (list) => contains(list, item) || contains(list, pluginName)
	});
};
const inheritAllowsPlugin = (entry, pluginName, path) => {
	if (listHas(fromUndefinedOr(entry.exclude), pluginName)) return false;
	return match(fromUndefinedOr(entry.include_only), {
		onNone: () => true,
		onSome: (list) => pipe(list, some$1((item) => item === pluginName || path.basename(item) === pluginName))
	});
};
const pluginMatches = (plugin, pluginName, allowDisabled) => plugin.name === pluginName && (!plugin.disabled || allowDisabled);
const dirMatchesPlugin = fn(function* dirMatchesPlugin(dir, item, options) {
	const found = yield* inspectPluginDir(dir);
	return exists(found, (plugin) => pluginMatches(plugin, options.pluginName, options.allowDisabled) && entryAllowsItem(item, plugin.name, options.entry));
});
const folderHasPlugin = fn(function* folderHasPlugin(dir, pluginName, allowDisabled) {
	const fs = yield* FileSystem;
	const path = yield* Path;
	const children = yield* fs.readDirectory(dir).pipe(orElseSucceed(() => []));
	for (const child of children) {
		const found = yield* inspectPluginDir(path.join(dir, child));
		if (exists(found, (plugin) => pluginMatches(plugin, pluginName, allowDisabled))) return true;
	}
	return false;
});
const includedItemsMatch = fn(function* includedItemsMatch(resolved, items, options) {
	const path = yield* Path;
	for (const item of items) if (yield* dirMatchesPlugin(path.resolve(resolved, item), item, options)) return true;
	return false;
});
const childDirsMatch = fn(function* childDirsMatch(resolved, options) {
	const fs = yield* FileSystem;
	const path = yield* Path;
	const children = yield* fs.readDirectory(resolved).pipe(orElseSucceed(() => []));
	for (const child of children) if (yield* dirMatchesPlugin(path.join(resolved, child), child, options)) return true;
	return false;
});
const entryHasPlugin = fn(function* entryHasPlugin(entry, context) {
	const path = yield* Path;
	const resolved = yield* resolveEntryPath(entry.path, context.baseDir, context.homeDir);
	const direct = yield* inspectPluginDir(resolved);
	if (isSome(direct)) return pluginMatches(direct.value, context.pluginName, context.allowDisabled) && entryAllowsItem(path.basename(resolved), direct.value.name, entry);
	const options = {
		pluginName: context.pluginName,
		entry,
		allowDisabled: context.allowDisabled
	};
	return yield* match(fromUndefinedOr(entry.include_only), {
		onNone: () => childDirsMatch(resolved, options),
		onSome: (items) => includedItemsMatch(resolved, items, options)
	});
});
const readManifest = fn(function* readManifest(file) {
	const raw = yield* readJsonFile(file);
	return pipe(raw, flatMap$1(decodePluginsManifest));
});
const collectManifest = (source, state) => gen(function* collectOne() {
	const path = yield* Path;
	const file = path.resolve(source.file);
	if (state.visited.has(file)) return [];
	const parsed = yield* readManifest(file);
	if (isNone(parsed)) return [];
	const nextVisited = new Set(state.visited).add(file);
	const nested = yield* forEach(fromUndefinedOr(parsed.value.inherits).pipe(getOrElse(() => [])), (entry) => gen(function* loadOne() {
		const nextFile = yield* resolveEntryPath(entry.path, source.baseDir, state.homeDir);
		return yield* collectManifest({
			file: nextFile,
			baseDir: manifestBaseDir(nextFile, path)
		}, {
			...state,
			visited: nextVisited,
			allowed: state.allowed && inheritAllowsPlugin(entry, state.pluginName, path)
		});
	}), { concurrency: 1 });
	return [{
		baseDir: source.baseDir,
		manifest: parsed.value,
		allowed: state.allowed
	}, ...flatten(nested)];
});
const standardFoldersHavePlugin = fn(function* standardFoldersHavePlugin(dirs, pluginName, allowDisabled) {
	const path = yield* Path;
	const folders = [path.join(dirs.geminiConfigDir, PLUGINS_DIR$1), path.join(dirs.projectDir, AGENTS_DIR, PLUGINS_DIR$1)];
	for (const dir of folders) if (yield* folderHasPlugin(dir, pluginName, allowDisabled)) return true;
	return false;
});
const anyManifestHasPlugin = fn(function* anyManifestHasPlugin(manifests, context) {
	const allowedManifests = pipe(manifests, filter$1((item) => item.allowed));
	for (const { baseDir, manifest } of allowedManifests) {
		const entries = getOrElse(fromUndefinedOr(manifest.entries), () => []);
		for (const entry of entries) if (yield* entryHasPlugin(entry, {
			...context,
			baseDir
		})) return true;
	}
	return false;
});
const collectAllManifests = fn(function* collectAllManifests(dirs, pluginName) {
	const path = yield* Path;
	const sources = [{
		file: path.join(dirs.geminiConfigDir, PLUGINS_MANIFEST),
		baseDir: dirs.geminiConfigDir
	}, {
		file: path.join(dirs.projectDir, AGENTS_DIR, PLUGINS_MANIFEST),
		baseDir: dirs.projectDir
	}];
	const groups = yield* forEach(sources, (source) => collectManifest(source, {
		pluginName,
		homeDir: dirs.homeDir,
		visited: new Set(),
		allowed: true
	}), { concurrency: 1 });
	return flatten(groups);
});
const isGloballyExcluded = (manifests, pluginName) => pipe(manifests, some$1(({ manifest }) => listHas(fromUndefinedOr(manifest.exclude), pluginName)));
const antigravityPluginPresent = fn(function* antigravityPluginPresent(pluginName, dirs) {
	const toggle = yield* geminiUserToggle(dirs.geminiConfigDir, pluginName);
	if (exists(toggle, (enabled) => !enabled)) return false;
	const manifests = yield* collectAllManifests(dirs, pluginName);
	if (isGloballyExcluded(manifests, pluginName)) return false;
	const allowDisabled = exists(toggle, (enabled) => enabled);
	if (yield* standardFoldersHavePlugin(dirs, pluginName, allowDisabled)) return true;
	return yield* anyManifestHasPlugin(manifests, {
		pluginName,
		homeDir: dirs.homeDir,
		allowDisabled
	});
});
const PRINCIPLES_PLUGIN = "mstyle-principles";
const MISSING = `${PRINCIPLES_PLUGIN} \u30D7\u30E9\u30B0\u30A4\u30F3\u304C\u6709\u52B9\u306B\u306A\u3063\u3066\u3044\u306A\u3044\u3002\u539F\u5247\u306A\u3057\u3067\u4F5C\u696D\u3057\u3066\u306F\u306A\u3089\u306A\u3044\u3002\u4F5C\u696D\u3092\u59CB\u3081\u305A\u3001\u6301\u3061\u4E3B\u306B\u300C${`/plugin install ${PRINCIPLES_PLUGIN}@masseater`} \u3067 ${PRINCIPLES_PLUGIN} \u3092\u5165\u308C\u3066\u6709\u52B9\u306B\u3057\u3066\u307B\u3057\u3044\u300D\u3068\u4F1D\u3048\u3066\u6B62\u307E\u308B\u3053\u3068\u3002\u30D5\u30A1\u30A4\u30EB\u306E\u5909\u66F4\u3068\u30B3\u30DE\u30F3\u30C9\u306F\u3001${PRINCIPLES_PLUGIN} \u3092\u5165\u308C\u308B\u3082\u306E\u4EE5\u5916\u3059\u3079\u3066\u6B62\u3081\u308B\u3002`;
const PREFIX = `${PRINCIPLES_PLUGIN}@`;
const MANAGED_SETTINGS = "/etc/claude-code/managed-settings.json";
const CLAUDE_DIR = ".claude";
const GEMINI_DIR = ".gemini";
const CONFIG_SEGMENT = "config";
const PLUGINS_DIR = "plugins";
const SettingsLayer = Struct({ enabledPlugins: Record(String$2, Unknown) });
const decodeLayer = decodeUnknownOption(SettingsLayer);
const switchesIn = (layer) => pipe(decodeLayer(layer), map$1((settings) => pipe(toEntries(settings.enabledPlugins), filter$1(([key]) => startsWith(PREFIX)(key)), map$2(([, value]) => value), filter$1(isBoolean))), getOrElse(() => []));
const principlesSwitch = (layers) => pipe(layers, flatMap$2(switchesIn), last);
const SyncedManifest = Struct({ plugins: ArraySchema(Struct({ name: String$2 })) });
const decodeManifest = decodeUnknownOption(SyncedManifest);
const syncedNames = (manifest) => pipe(decodeManifest(manifest), map$1(({ plugins }) => pipe(plugins, map$2(({ name }) => name))), getOrElse(() => []));
const principlesSynced = (manifests) => pipe(manifests, flatMap$2(syncedNames), some$1((name) => name === PRINCIPLES_PLUGIN));
const envString = (name) => option$1(String$3(name)).pipe(map$4(nonEmptyText));
const settingsFiles = fn(function* settingsFiles(dirs) {
	const path = yield* Path;
	return [
		path.join(dirs.configDir, "settings.json"),
		path.join(dirs.projectDir, CLAUDE_DIR, "settings.json"),
		path.join(dirs.projectDir, CLAUDE_DIR, "settings.local.json"),
		MANAGED_SETTINGS
	];
});
const fallbackProjectDir = (cwd) => fromUndefinedOr(cwd).pipe(nonEmptyText, getOrElse(() => process.cwd()));
const readHomeDir = fn(function* readHomeDir() {
	const envHome = yield* envString("HOME");
	return getOrElse(envHome, () => homedir());
});
const resolvedDirs = fn(function* resolvedDirs(cwd) {
	const path = yield* Path;
	const homeDir = yield* readHomeDir();
	const claudeConfig = yield* envString("CLAUDE_CONFIG_DIR");
	const claudeProject = yield* envString("CLAUDE_PROJECT_DIR");
	const geminiHome = yield* envString("GEMINI_HOME");
	return {
		configDir: getOrElse(claudeConfig, () => path.join(homeDir, CLAUDE_DIR)),
		projectDir: getOrElse(claudeProject, () => fallbackProjectDir(cwd)),
		geminiConfigDir: path.join(getOrElse(geminiHome, () => path.join(homeDir, GEMINI_DIR)), CONFIG_SEGMENT),
		homeDir,
		claudeProjectSet: isSome(claudeProject)
	};
});
const readLayer = fn(function* readLayer(file) {
	const found = yield* readJsonFile(file);
	return getOrElse(found, () => ({}));
});
const syncedManifests = fn(function* syncedManifests(configDir) {
	const fs = yield* FileSystem;
	const path = yield* Path;
	const root = path.join(configDir, PLUGINS_DIR, "synced");
	const accounts = yield* fs.readDirectory(root).pipe(orElseSucceed(() => []));
	const manifests = pipe(accounts, map$2((account) => path.join(root, account, "manifest.json")));
	return yield* forEach(manifests, readLayer, { concurrency: 1 });
});
const principlesPresent = fn(function* principlesPresent(cwd) {
	const dirs = yield* resolvedDirs(cwd);
	if (!dirs.claudeProjectSet) {
		if (yield* antigravityPluginPresent("mstyle-principles", {
			geminiConfigDir: dirs.geminiConfigDir,
			projectDir: dirs.projectDir,
			homeDir: dirs.homeDir
		})) return true;
	}
	const files = yield* settingsFiles({
		configDir: dirs.configDir,
		projectDir: dirs.projectDir
	});
	const layers = yield* forEach(files, readLayer, { concurrency: 1 });
	const manifests = yield* syncedManifests(dirs.configDir);
	return getOrElse(principlesSwitch(layers), () => principlesSynced(manifests));
});
const FILE_TOOLS = new Set([
	"Write",
	"Edit",
	"MultiEdit",
	"NotebookEdit"
]);
const blocksWithoutPrinciples = (call) => {
	if (FILE_TOOLS.has(call.toolName)) return true;
	const { command } = call.toolInput;
	return call.toolName === "Bash" && !(isString(command) && includes("mstyle-principles")(command));
};
const ReadsSchema = Struct({
	style: Boolean$1,
	usecase: Boolean$1
});
const NOTHING_READ = {
	style: false,
	usecase: false
};
const mergeReads = (before, now) => ({
	style: before.style || now.style,
	usecase: before.usecase || now.usecase
});
const readsChanged = (before, after) => before.style !== after.style || before.usecase !== after.usecase;
const stored = localStore({
	owner: "mstyle",
	name: "reads"
});
const ofSessions = KeyValueStore.pipe(map((store) => toSchemaStore(store, ReadsSchema)));
const loadReads = (session) => ofSessions.pipe(flatMap((sessions) => sessions.get(session)), provide([stored]), map(getOrElse(() => NOTHING_READ)), orElseSucceed(() => NOTHING_READ));
const saveReads = fn(function* saveReads(session, reads) {
	yield* (yield* ofSessions).set(session, reads);
}, provide([stored]));
const STYLE_SKILL = "mstyle";
const decodeFields = decodeUnknownOption(Record(String$2, Unknown));
const fieldsOf = (value) => getOrElse(decodeFields(value), () => ({}));
const toolCallOf = (input) => ({
	toolName: input.tool_name,
	toolInput: fieldsOf(input.tool_input)
});
const STYLE_REASON = `${STYLE_SKILL} \u30B9\u30AD\u30EB\u3092\u8AAD\u3080\u3053\u3068\u3002`;
const SKILL_TOOLS = new Set([
	"Skill",
	"lookup_skill",
	"lookup_skills"
]);
const REPLY_TOOLS = "mcp__hearthbot__";
const QUALIFIED_SUFFIX = `:${STYLE_SKILL}`;
const SkillList = ArraySchema(String$2);
const decodeSkillList = decodeUnknownOption(SkillList);
const START_INDEX = 0;
const singleSkill = (value) => toArray(liftPredicate(value, isString));
const manySkills = (value) => getOrElse(decodeSkillList(value), () => []);
const skillNamesIn = (toolInput) => {
	const fields = fieldsOf(toolInput);
	return [
		...singleSkill(fields["skill"]),
		...singleSkill(fields["skill_name"]),
		...manySkills(fields["skills"]),
		...manySkills(fields["skill_names"])
	];
};
const isStyleSkill = (skill) => {
	if (skill === "mstyle") return true;
	if (!endsWith(QUALIFIED_SUFFIX)(skill)) return false;
	const namespace = slice(START_INDEX, -QUALIFIED_SUFFIX.length)(skill);
	return isNonEmpty(namespace) && !includes(":")(namespace) && !includes(" ")(namespace);
};
const readsStyleNow = (toolName, toolInput) => SKILL_TOOLS.has(toolName) && some$1(skillNamesIn(toolInput), isStyleSkill);
const passesUnread = (toolName) => SKILL_TOOLS.has(toolName) || startsWith(REPLY_TOOLS)(toolName);
const styleRequirement = (toolName, read) => liftPredicate(STYLE_REASON, () => !passesUnread(toolName) && !read);
const USECASE_REASON = `\u4F5C\u696D\u306B\u5408\u3046 ${STYLE_SKILL} \u306E usecases \u3092\u8AAD\u3080\u3053\u3068\u3002`;
const CHANGES = new Set([
	"Edit",
	"MultiEdit",
	"Write",
	"NotebookEdit"
]);
const USECASE_SEGMENTS = [
	"skills",
	STYLE_SKILL,
	"usecases"
];
const STEP = 1;
const MARKDOWN_EXTENSION = ".md";
const ReadCall = Struct({
	type: Literal("tool_use"),
	name: Literal("Read"),
	input: Struct({ file_path: String$2 })
});
const BashCall = Struct({
	type: Literal("tool_use"),
	name: Literal("Bash"),
	input: Struct({ command: String$2 })
});
const decodeRead = decodeUnknownOption(ReadCall);
const decodeBash = decodeUnknownOption(BashCall);
const isMarkdownFile = (file) => endsWith(MARKDOWN_EXTENSION)(file) && file.length > 3;
const matchesUsecaseAt = (parts, index) => pipe(USECASE_SEGMENTS, every$1((segment, offset) => exists(get$1(parts, index + offset), (part) => part === segment))) && exists(get$1(parts, index + USECASE_SEGMENTS.length), isMarkdownFile);
const isUsecasePath = (filePath) => {
	const parts = pipe(filePath, replaceAll("\\", "/"), split("/"), filter$1(isNonEmpty));
	for (let index = 0; index + USECASE_SEGMENTS.length < parts.length; index += STEP) if (matchesUsecaseAt(parts, index)) return true;
	return false;
};
const bashReadsUsecase = (command) => pipe(launchesIn(command), flatMap$2(({ words, redirects }) => [...words, ...redirects]), some$1(isUsecasePath));
const readsUsecase = (block) => exists(decodeRead(block), (call) => isUsecasePath(call.input.file_path)) || exists(decodeBash(block), (call) => bashReadsUsecase(call.input.command));
const readsUsecaseNow = (toolName, toolInput) => readsUsecase({
	type: "tool_use",
	name: toolName,
	input: toolInput
});
const usecaseRequirement = (toolName, read) => liftPredicate(USECASE_REASON, () => CHANGES.has(toolName) && !read);
const SHA_LENGTH = 12;
const INSTRUCTION = `${STYLE_SKILL} \u30B9\u30AD\u30EB\u3092\u8AAD\u3080\u3053\u3068\u3002`;
const entrySkillFile = fn(function* entrySkillFile() {
	return (yield* Path).join(import.meta.dirname, "..", "..", "skills", STYLE_SKILL, "SKILL.md");
});
const readEntry = fn(function* readEntry(file) {
	const fs = yield* FileSystem;
	const digest = yield* Digest;
	const skill = yield* fs.readFile(file);
	const hex = yield* digest.digestHex(sha256, skill);
	return {
		context: INSTRUCTION,
		sha: takeLeft(hex, SHA_LENGTH)
	};
});
const startOutput = (principles, entry) => {
	if (!principles) return {
		systemMessage: MISSING,
		hookSpecificOutput: {
			hookEventName: "SessionStart",
			additionalContext: MISSING
		}
	};
	return { hookSpecificOutput: {
		hookEventName: "SessionStart",
		additionalContext: entry.context
	} };
};
const ToolUse = Struct({
	type: Literal("tool_use"),
	name: String$2,
	input: Unknown
});
const AssistantLine = Struct({
	type: Literal("assistant"),
	message: Struct({ content: ArraySchema(Unknown) })
});
const decodeLine = decodeUnknownOption(fromJsonString(AssistantLine));
const decodeToolUse = decodeUnknownOption(ToolUse);
const callsOf = (raw) => pipe(decodeLine(raw), map$1((line) => pipe(line.message.content, map$2((block) => decodeToolUse(block)), getSomes)), getOrElse(() => []));
const readsInTranscript = (text) => {
	const calls = pipe(split("\n")(text), filter$1(includes("\"tool_use\"")), flatMap$2(callsOf));
	return {
		style: pipe(calls, some$1((call) => readsStyleNow(call.name, call.input))),
		usecase: pipe(calls, some$1((call) => readsUsecaseNow(call.name, call.input)))
	};
};
const readTranscriptReads = fn(function* readTranscriptReads(transcript) {
	const text = yield* (yield* FileSystem).readFileString(transcript);
	return readsInTranscript(text);
}, orElseSucceed(() => NOTHING_READ));
export { make as $, OPERATIONS_INSTRUCTION as A, targetIn as B, dropSent as C, nowIso as D, writeCursor as E, contextOf as F, launchesIn as G, completeLines as H, planSteps as I, deny as J, addContext as K, staleSkills as L, isCoordinator as M, CONTEXT_LIMIT as N, quietly as O, afterSteps as P, get as Q, keyOf as R, append as S, readSpool as T, destination as U, batchUrl as V, toolEvent as W, runHook as X, installedPlugins as Y, runHookWithServices as Z, blocksWithoutPrinciples as _, readsUsecaseNow as a, readFrom as b, styleRequirement as c, STYLE_SKILL as d, layerWebCrypto as et, loadReads as f, MISSING as g, saveReads as h, startOutput as i, OPERATIONS_SKILL as j, hookBypassGuard as k, fieldsOf as l, readsChanged as m, entrySkillFile as n, usecaseRequirement as o, mergeReads as p, defineHook as q, readEntry as r, readsStyleNow as s, readTranscriptReads as t, toolCallOf as u, principlesPresent as v, readCursor as w, recordInjected as x, withInvokedSkills as y, batchEvents as z };
