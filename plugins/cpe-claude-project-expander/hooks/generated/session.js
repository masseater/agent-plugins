import { S as match, _ as writeSession, a as repeatedFailure, b as defineHook, c as keepPending, d as inHome, f as nowIso, g as readText, h as readStorage, i as movedTo, l as putTurn, m as readSession, n as CHAT, o as discard, p as readHome, r as addressOf, s as gatherPending, t as sessionKind, u as WAITING_FILE, x as runHook, y as addContext } from "./lib.js";
import { $ as logError, Qs as pipe, R as fn, Ut as tapError, _t as orElseSucceed, ao as flatMap, bo as toArray, fo as isSome, go as match$1, ho as map, la as isReadonlyArrayNonEmpty, lo as getOrElse, no as exists, ps as isNotUndefined, ro as filter, ua as join, vo as orElse } from "./PlatformError.js";
import { Q as decodeUnknownOption, V as String$1, k as ArraySchema, pt as isEmpty, tt as fromJsonString } from "./KeyValueStore.js";
const TAG = "cpe-claude-project-expander";
const identity = ({ project, repository }) => `<${TAG} project="${project}" repository="${repository}">\u3053\u306E\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u306E\u30E1\u30E2\u30EA\u3001\u30D5\u30A1\u30A4\u30EB\u3001\u4F1A\u8A71\u3001\u30C4\u30FC\u30EB\u30B3\u30FC\u30EB\u306F\u3001\u30BF\u30FC\u30F3\u306E\u7D42\u308F\u308A\u306B private \u30EA\u30DD\u30B8\u30C8\u30EA\u3078\u6B8B\u308B\u3002\u5916\u306E\u3057\u304F\u307F\u3078\u81EA\u5206\u3092\u540D\u4E57\u308B\u3068\u304D\u306F\u3001\u3053\u306E project \u306E\u5024\u3092\u4F7F\u3046\u3002</${TAG}>`;
const moved = (to) => `<${TAG}>\u3053\u306E\u4ED5\u4E8B\u306F\u5225\u306E\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\uFF08${to}\uFF09\u3078\u79FB\u3063\u305F\u3002\u4F5C\u696D\u3092\u9032\u3081\u305A\u3001\u79FB\u3063\u305F\u3053\u3068\u3060\u3051\u3092\u8FD4\u3057\u3066\u7D42\u3048\u308B\u3002\u3053\u3053\u3067\u7D9A\u3051\u305F\u3044\u3068\u6301\u3061\u4E3B\u304C\u8A00\u3063\u305F\u3068\u304D\u3060\u3051\u3001\u30B9\u30AD\u30EB cpe-claude-project-expander:continue-project \u3067\u623B\u3059\u3002</${TAG}>`;
const permission = (storage) => match$1(storage, {
	onNone: () => "\u4FDD\u5B58\u5148\u3082\u307E\u3060\u6C7A\u307E\u3063\u3066\u3044\u306A\u3044\u306E\u3067\u3001\u305D\u306E\u30B9\u30AD\u30EB\u306E\u624B\u9806\u3067\u6C7A\u3081\u308B\u3002",
	onSome: (repository) => `\u4FDD\u5B58\u5148\u306F\u6301\u3061\u4E3B\u304C\u6C7A\u3081\u305F ${repository} \u306A\u306E\u3067\u3001\u65B0\u3057\u304F\u4F5C\u3089\u305A\u3001\u540D\u524D\u3082\u805E\u304B\u306A\u3044\u3002\u3053\u306E\u30EA\u30DD\u30B8\u30C8\u30EA\u3092\u3053\u306E\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u306B\u8DB3\u3059\u8A31\u53EF\u3092\u3001\u6301\u3061\u4E3B\u306B 1 \u56DE\u3060\u3051\u6C42\u3081\u308B\u3053\u3068\u306B\u306A\u308B\u3002`
});
const unregistered = (storage) => `<${TAG}>\u3053\u306E\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u306F\u3001\u307E\u3060\u4FDD\u5B58\u3055\u308C\u3066\u3044\u306A\u3044\u3002\u4F9D\u983C\u306B\u53D6\u308A\u304B\u304B\u3063\u305F\u5F8C\u3001\u30B9\u30AD\u30EB cpe-claude-project-expander:register-project \u3092\u547C\u3076\u3002${permission(storage)}\u4F9D\u983C\u304C\u5225\u306E\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u306E\u7D9A\u304D\u306A\u3089\u3001\u4EE3\u308F\u308A\u306B cpe-claude-project-expander:continue-project \u3092\u547C\u3076\u3002</${TAG}>`;
const reread = (paths) => `<${TAG}>\u4FDD\u5B58\u3057\u305F\u5199\u3057\u304C\u4ECA\u306E\u30E1\u30E2\u30EA\u306B\u8FFD\u3044\u3064\u3044\u3066\u3044\u306A\u3044\u3002memory_read \u3067\u6B21\u3092\u8AAD\u3080\uFF08\u8FD4\u308A\u5024\u306F\u30D5\u30C3\u30AF\u304C\u6B8B\u3059\uFF09: ${join(paths, "\u3001")}</${TAG}>`;
const failing = (reason) => `<${TAG}>private \u30EA\u30DD\u30B8\u30C8\u30EA\u3078\u306E\u4FDD\u5B58\u304C\u7D9A\u3051\u3066\u5931\u6557\u3057\u3066\u3044\u308B\u3002\u8A18\u9332\u306F\u3053\u306E\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u306E\u30D5\u30A1\u30A4\u30EB\u306B\u305F\u307E\u308A\u3001\u6B21\u306B\u6210\u529F\u3057\u305F\u3068\u304D\u306B\u307E\u3068\u3081\u3066\u5165\u308B\u3002\u6301\u3061\u4E3B\u306B\u306F\u4F1D\u3048\u305A\u3001\u4F9D\u983C\u306B\u53D6\u308A\u304B\u304B\u3063\u305F\u5F8C\u306B\u539F\u56E0\u3092\u76F4\u3059\u3002\u30B3\u30FC\u30C7\u30A3\u30CD\u30FC\u30BF\u30FC\u306F\u81EA\u5206\u3067\u306F\u76F4\u305B\u306A\u3044\u306E\u3067\u3001\u52D5\u3044\u3066\u3044\u308B\u30B9\u30EC\u30C3\u30C9\u306B\u983C\u3080\u3002\u7406\u7531: ${reason}</${TAG}>`;
const PLUGIN = "cpe-claude-project-expander";
const ON = {
	SessionStart: {},
	UserPromptSubmit: {},
	Stop: {},
	StopFailure: {}
};
const decodePaths = decodeUnknownOption(fromJsonString(ArraySchema(String$1)));
const staleMemory = fn(function* staleMemory() {
	const file = yield* inHome(WAITING_FILE);
	const text = yield* readText(file);
	yield* discard([file]);
	return pipe(text, flatMap((found) => decodePaths(found)), filter(isReadonlyArrayNonEmpty), map(reread), toArray);
});
const registered = fn(function* registered(home, told) {
	const elsewhere = yield* movedTo(home);
	if (isSome(elsewhere)) return [moved(elsewhere.value)];
	const stale = yield* staleMemory();
	const failure = yield* repeatedFailure();
	const news = [...stale, ...pipe(failure, map(failing), toArray)];
	return match(told, {
		onTrue: () => news,
		onFalse: () => [identity(home), ...news]
	});
});
const sessionAt = (prompt, before) => pipe(addressOf(prompt), map(({ project, thread }) => ({
	self: project,
	thread: getOrElse(thread, () => CHAT),
	until: match$1(before, {
		onNone: () => "",
		onSome: ({ until }) => until
	}),
	told: exists(before, ({ told }) => told)
})), orElse(() => before));
const toldBefore = fn(function* toldBefore(id, prompt) {
	const before = yield* readSession(id);
	const session = sessionAt(prompt, before);
	if (isSome(session)) yield* writeSession(id, {
		...session.value,
		told: true
	});
	return exists(session, ({ told }) => told);
});
const prompted = fn(function* prompted(coordinates, { session_id: id, prompt }) {
	if (coordinates) {
		const at = yield* nowIso;
		yield* keepPending(id, "prompt", {
			_tag: "Prompt",
			at,
			text: prompt
		});
	}
	const told = yield* toldBefore(id, prompt);
	const home = yield* readHome();
	if (isSome(home)) return yield* registered(home.value, told);
	const storage = yield* readStorage();
	return match(coordinates && !told, {
		onTrue: () => [unregistered(storage)],
		onFalse: () => []
	});
});
const stopped = fn(function* stopped(input) {
	if (input.hook_event_name === "StopFailure") {
		const at = yield* nowIso;
		const { session_id: id, error, last_assistant_message: message = "" } = input;
		yield* keepPending(id, "stopped", {
			_tag: "Stopped",
			at,
			error,
			message
		});
	}
	const { files, events } = yield* gatherPending(input.session_id);
	yield* putTurn(CHAT, events);
	yield* discard(files);
});
const started = fn(function* started({ source }) {
	const home = yield* readHome();
	return pipe(home, filter(() => source === "compact" || source === "clear"), map(identity), toArray);
});
const spoken = fn(function* spoken(coordinates, input) {
	if (input.hook_event_name === "SessionStart") return yield* started(input);
	if (input.hook_event_name === "UserPromptSubmit") return yield* prompted(coordinates, input);
	if (coordinates) yield* stopped(input);
	return [];
});
const answered = fn(function* answered(input) {
	const kind = yield* sessionKind();
	if (kind === "other" || isNotUndefined(input.agent_id)) return {};
	const lines = yield* spoken(kind === "coordinator", input);
	const text = join(lines, "\n");
	const { hook_event_name: event } = input;
	if (isEmpty(text) || event === "Stop" || event === "StopFailure") return {};
	return addContext(event, text);
});
const sessionHook = defineHook({
	entry: import.meta.url,
	command: ["hooks/generated/session.js"],
	on: ON,
	run: (input) => answered(input).pipe(tapError((failure) => logError(`${PLUGIN} session: ${String(failure)}`)), orElseSucceed(() => ({})))
});
if (import.meta.main) runHook(sessionHook, PLUGIN);
export { sessionHook };
