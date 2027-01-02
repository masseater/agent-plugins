import { C as readStorage, D as defineHook, E as addContext, O as runHook, S as readSession, T as writeSession, _ as UNSURE_FILE, a as readIncoming, b as nowIso, c as repeatedFailure, d as keepPending, f as putTurn, h as changedInstructions, i as tellOnce, k as match, l as discard, m as addressOf, n as syncNow, o as othersIndex, p as CHAT, r as INSTRUCTIONS, s as takenBy, t as sessionKind, u as gatherPending, v as WAITING_FILE, w as readText, x as readHome, y as inHome } from "./lib.js";
import { Co as none, Eo as toArray, Ht as tapError, L as fn, Q as logError, So as match$1, To as some, Zi as filter$1, _o as isNone, co as exists, do as flatMap, fa as isReadonlyArrayNonEmpty, ga as map, gt as orElseSucceed, ho as getOrElse, ia as getSomes, ic as pipe, lo as filter, oa as head, oo as as, pa as join, vo as isSome, wo as orElse, xo as map$1, yo as liftPredicate, ys as isNotUndefined } from "./PlatformError.js";
import { $ as decodeUnknownOption, H as String$1, k as ArraySchema, mt as isEmpty, nt as fromJsonString, xt as slice } from "./KeyValueStore.js";
const TAG = "cpe-claude-project-expander";
const identity = ({ project, repository }, others) => `<${TAG} project="${project}" repository="${repository}">\u3053\u306E\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u306E\u30E1\u30E2\u30EA\u3001\u30D5\u30A1\u30A4\u30EB\u3001\u4F1A\u8A71\u3001\u30C4\u30FC\u30EB\u30B3\u30FC\u30EB\u306F\u3001\u30BF\u30FC\u30F3\u306E\u7D42\u308F\u308A\u306B private \u30EA\u30DD\u30B8\u30C8\u30EA\u3078\u6B8B\u308B\u3002\u5916\u306E\u3057\u304F\u307F\u3078\u81EA\u5206\u3092\u540D\u4E57\u308B\u3068\u304D\u306F\u3001\u3053\u306E project \u306E\u5024\u3092\u4F7F\u3046\u3002${match$1(others, {
	onNone: () => "",
	onSome: (index) => `\u540C\u3058\u4ED5\u4E8B\u3092\u3001\u5225\u306E\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u3082\u9032\u3081\u3066\u3044\u308B\u3002\u30B9\u30EC\u30C3\u30C9\u306E\u4E00\u89A7\u306F ${index} \u306B\u3042\u308B\u3002\u4F5C\u696D\u3092\u59CB\u3081\u308B\u524D\u306B\u8AAD\u307F\u3001\u540C\u3058\u4ED5\u4E8B\u304C\u9032\u3093\u3067\u3044\u308C\u3070\u4F1A\u8A71\u3092\u8AAD\u3093\u3067\u3001\u6E08\u3093\u3067\u3044\u306A\u3044\u3053\u3068\u3060\u3051\u3092\u3059\u308B\u3002`
})}</${TAG}>`;
const pageLine = ({ key, file, gone }) => {
	const page = slice(6)(key);
	if (gone) return `- ${page}: \u6D88\u3055\u308C\u305F\u3002memory_read \u3067\u898B\u3066\u3001\u3053\u3061\u3089\u3067\u8DB3\u3057\u305F\u5185\u5BB9\u304C\u7121\u3051\u308C\u3070 memory_delete \u3067\u6D88\u3059\u3002\u3042\u308C\u3070\u6B8B\u3059\u5185\u5BB9\u3060\u3051\u3092 memory_write \u3067\u66F8\u304F\u3002`;
	return `- ${page}: \u65B0\u3057\u3044\u5185\u5BB9\u306F ${file}\u3002memory_read \u3067\u4ECA\u306E\u5185\u5BB9\u3092\u898B\u3066\u3001\u3053\u3061\u3089\u3060\u3051\u306B\u3042\u308B\u5185\u5BB9\u3092\u6B8B\u3057\u306A\u304C\u3089\u5408\u308F\u305B\u305F\u5168\u6587\u3092 memory_write \u3067\u66F8\u304F\u3002`;
};
const fileLine = ({ key, file }) => `- /mnt/project-files/${slice(6)(key)}: \u4E21\u65B9\u3067\u5909\u308F\u3063\u305F\u3002\u76F8\u624B\u306E\u7248\u306F ${file}\u3002\u5408\u308F\u305B\u305F\u5185\u5BB9\u3092\u5143\u306E\u5834\u6240\u3078\u66F8\u304F\u3002\u4ECA\u306E\u307E\u307E\u3067\u3088\u3051\u308C\u3070 touch \u3059\u308B\u3002`;
const arrived = (arrivals) => {
	const lines = pipe(arrivals, map((arrival) => match(arrival.kind === "page", {
		onTrue: () => pageLine(arrival),
		onFalse: () => fileLine(arrival)
	})), join("\n"));
	return `<${TAG}>\u540C\u3058\u4ED5\u4E8B\u3092\u3059\u308B\u5225\u306E\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u3067\u5909\u308F\u3063\u305F\u3082\u306E\u3092\u3001\u4F9D\u983C\u306B\u53D6\u308A\u304B\u304B\u308B\u524D\u306B\u53D6\u308A\u8FBC\u3080\u3002\u6301\u3061\u4E3B\u306B\u306F\u4F1D\u3048\u306A\u3044\u3002\n${lines}\n</${TAG}>`;
};
const readSettings = `<${TAG}>\u6307\u793A\u6B04\u306E\u5199\u3057\u304C\u7121\u3044\u304B\u3001\u53E4\u3044\u3002get_project_settings \u3092 1 \u56DE\u547C\u3076\uFF08\u8FD4\u308A\u5024\u306F\u30D5\u30C3\u30AF\u304C\u6B8B\u3059\uFF09\u3002</${TAG}>`;
const newInstructions = ({ file, known }) => {
	if (!known) return readSettings;
	return `<${TAG}>\u540C\u3058\u4ED5\u4E8B\u3092\u3059\u308B\u5225\u306E\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u3067\u3001\u6307\u793A\u6B04\u304C\u5909\u308F\u3063\u305F\u3002\u6301\u3061\u4E3B\u306F\u6307\u793A\u6B04\u3082\u305D\u308D\u3048\u308B\u3068\u6C7A\u3081\u3066\u3053\u306E\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u3092\u3064\u306A\u3044\u3067\u3044\u308B\u3002get_project_settings \u3067\u4ECA\u306E\u6307\u793A\u6B04\u3092\u898B\u3066\u3001${file} \u306E\u5168\u6587\u306B\u3001\u3053\u3061\u3089\u3060\u3051\u306B\u3042\u308B\u6307\u793A\u3092\u5408\u308F\u305B\u3001update_project_settings \u3067\u66F8\u304F\u3002</${TAG}>`;
};
const listAgain = `<${TAG}>\u4FDD\u5B58\u5148\u306E\u4E00\u89A7\u306B\u3001\u7D9A\u3044\u3066\u3044\u308B\u306E\u304B\u30A2\u30FC\u30AB\u30A4\u30D6\u6E08\u307F\u306A\u306E\u304B\u3092 1 \u65E5\u4EE5\u4E0A\u78BA\u304B\u3081\u3066\u3044\u306A\u3044\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u304C\u3042\u308B\u3002list_projects \u3092 1 \u56DE\u547C\u3076\uFF08\u8FD4\u308A\u5024\u304B\u3089\u30D5\u30C3\u30AF\u304C\u898B\u5206\u3051\u308B\uFF09\u3002\u6301\u3061\u4E3B\u306B\u306F\u4F1D\u3048\u306A\u3044\u3002</${TAG}>`;
const continuedBy = ({ by, log }) => `<${TAG}>\u3053\u306E\u30B9\u30EC\u30C3\u30C9\u306E\u4ED5\u4E8B\u306F\u3001\u540C\u3058\u4ED5\u4E8B\u3092\u3059\u308B\u5225\u306E\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u306E\u30B9\u30EC\u30C3\u30C9 ${by} \u304C\u7D9A\u3051\u305F\u3002${log} \u3092\u8AAD\u307F\u3001\u6E08\u3093\u3067\u3044\u306A\u3044\u3053\u3068\u3060\u3051\u3092\u9032\u3081\u308B\u3002</${TAG}>`;
const permission = (storage) => match$1(storage, {
	onNone: () => "\u4FDD\u5B58\u5148\u3082\u307E\u3060\u6C7A\u307E\u3063\u3066\u3044\u306A\u3044\u306E\u3067\u3001\u305D\u306E\u30B9\u30AD\u30EB\u306E\u624B\u9806\u3067\u6C7A\u3081\u308B\u3002",
	onSome: (repository) => `\u4FDD\u5B58\u5148\u306F\u6301\u3061\u4E3B\u304C\u6C7A\u3081\u305F ${repository} \u306A\u306E\u3067\u3001\u65B0\u3057\u304F\u4F5C\u3089\u305A\u3001\u540D\u524D\u3082\u805E\u304B\u306A\u3044\u3002\u3053\u306E\u30EA\u30DD\u30B8\u30C8\u30EA\u3092\u3053\u306E\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u306B\u8DB3\u3059\u8A31\u53EF\u3092\u3001\u6301\u3061\u4E3B\u306B 1 \u56DE\u3060\u3051\u6C42\u3081\u308B\u3053\u3068\u306B\u306A\u308B\u3002`
});
const unregistered = (storage) => `<${TAG}>\u3053\u306E\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u306F\u3001\u307E\u3060\u4FDD\u5B58\u3055\u308C\u3066\u3044\u306A\u3044\u3002\u4F9D\u983C\u306B\u53D6\u308A\u304B\u304B\u3063\u305F\u5F8C\u3001\u30B9\u30AD\u30EB cpe-claude-project-expander:register-project \u3092\u547C\u3076\u3002${permission(storage)}\u4FDD\u5B58\u5148\u306B\u540C\u3058\u4ED5\u4E8B\u3092\u3059\u308B\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u304C\u3042\u308C\u3070\u3001\u4EE3\u308F\u308A\u306B cpe-claude-project-expander:join-project \u3092\u547C\u3076\u3002</${TAG}>`;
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
	return pipe(text, flatMap((found) => decodePaths(found)), filter(isReadonlyArrayNonEmpty), map$1(reread), toArray);
});
const memoryNews = fn(function* memoryNews() {
	const arrivals = yield* readIncoming();
	const due = yield* tellOnce(pipe(arrivals, filter$1(({ key }) => key !== INSTRUCTIONS)));
	return pipe(liftPredicate(due, isReadonlyArrayNonEmpty), map$1(arrived));
});
const continuedNews = fn(function* continuedNews(prompt) {
	const address = addressOf(prompt);
	const thread = pipe(address, flatMap((found) => found.thread));
	if (isNone(thread)) return none();
	const taken = yield* takenBy(thread.value);
	const news = pipe(taken, map$1((one) => ({
		...one,
		key: `threads/${thread.value}`,
		version: one.by
	})), toArray);
	const due = yield* tellOnce(news);
	return pipe(head(due), map$1(continuedBy));
});
const threadNews = fn(function* threadNews(home, prompt) {
	yield* syncNow(home);
	const continued = yield* continuedNews(prompt);
	const memory = yield* memoryNews();
	return getSomes([continued, memory]);
});
const instructionNews = fn(function* instructionNews(prompt) {
	if (changedInstructions(prompt)) return some(readSettings);
	const arrivals = yield* readIncoming();
	const due = yield* tellOnce(pipe(arrivals, filter$1(({ key }) => key === INSTRUCTIONS), map((arrival) => match(arrival.known, {
		onTrue: () => arrival,
		onFalse: () => ({
			...arrival,
			key: `unread/${arrival.key}`
		})
	}))));
	return pipe(head(due), map$1(newInstructions));
});
const unsureNews = fn(function* unsureNews() {
	const file = yield* inHome(UNSURE_FILE);
	const text = yield* readText(file);
	yield* discard([file]);
	return pipe(text, as(listAgain));
});
const coordinatorNews = fn(function* coordinatorNews(prompt) {
	const instructions = yield* instructionNews(prompt);
	const unsure = yield* unsureNews();
	return getSomes([instructions, unsure]);
});
const registered = fn(function* registered(home, { coordinates, told, prompt }) {
	const arrivals = yield* match(coordinates, {
		onTrue: () => coordinatorNews(prompt),
		onFalse: () => threadNews(home, prompt)
	});
	const stale = yield* staleMemory();
	const failure = yield* repeatedFailure();
	const others = yield* othersIndex();
	const news = [
		...arrivals,
		...stale,
		...pipe(failure, map$1(failing), toArray)
	];
	return match(told, {
		onTrue: () => news,
		onFalse: () => [identity(home, others), ...news]
	});
});
const sessionAt = (prompt, before) => pipe(addressOf(prompt), map$1(({ project, thread }) => ({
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
	if (isSome(home)) return yield* registered(home.value, {
		coordinates,
		told,
		prompt
	});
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
	const others = yield* othersIndex();
	return pipe(home, filter(() => source === "compact" || source === "clear"), map$1((known) => identity(known, others)), toArray);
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
