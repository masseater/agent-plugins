import { G as launchesIn, J as deny, X as runHook, _ as blocksWithoutPrinciples, g as MISSING, k as hookBypassGuard, q as defineHook, u as toolCallOf, v as principlesPresent } from "./lib.js";
import { Es as isString, Ji as filter$1, L as fn, Qi as flatMap, Sa as some, Yi as findFirst, _o as none, ac as pipe, do as isNone, fo as isSome, ho as map, ia as head, lo as getOrElse, po as liftPredicate, ro as filter, tt as map$1 } from "./PlatformError.js";
import { Gt as slice, Kt as split, Rt as includes, Vt as isNonEmpty, zt as indexOf } from "./KeyValueStore.js";
const AI_RUN = "/ai/run";
const GATEWAY_HEADER = "cf-aig-gateway-id";
const REASON = `Workers AI \u306E REST \`${AI_RUN}\` \u3092 ${GATEWAY_HEADER} \u306A\u3057\u3067\u547C\u3076\u3068 AI Gateway \u3092\u901A\u3089\u305A\u3001\u652F\u51FA\u306E\u4E0A\u9650\u304C\u639B\u304B\u3089\u306A\u3044\u3002headers \u306B \`${GATEWAY_HEADER}: default\` \u3068 \`cf-aig-metadata\`\uFF08\u547C\u3073\u51FA\u3057\u5143\u306E\u540D\u524D\uFF09\u3092\u4ED8\u3051\u3066\u304B\u3089\u5B9F\u884C\u3059\u308B\u3053\u3068\u3002`;
const SHELL_CLIENTS = new Set([
	"curl",
	"wget",
	"http",
	"https",
	"xh"
]);
const CODE_CLIENT_MARKERS = [
	"fetch(",
	"fetch (",
	"axios(",
	"axios.",
	"got(",
	"ky(",
	"HttpClientRequest."
];
const commandOf = ({ toolName, toolInput: { command } }) => pipe(liftPredicate(command, isString), filter(() => toolName === "Bash"), getOrElse(() => ""));
const STEP = 1;
const ACCOUNT_OFFSET = 1;
const AI_OFFSET = 2;
const RUN_OFFSET = 3;
const hasRestEndpointPath = (pathname) => {
	const parts = pipe(pathname, split("/"), filter$1(isNonEmpty));
	for (let index = 0; index + RUN_OFFSET < parts.length; index += STEP) if (parts[index] === "accounts" && isNonEmpty(parts[index + ACCOUNT_OFFSET] ?? "") && parts[index + AI_OFFSET] === "ai" && parts[index + RUN_OFFSET] === "run") return true;
	return false;
};
const tokenHasRestEndpoint = (token) => {
	if (!includes("accounts/")(token) || !includes("/ai/run")(token)) return false;
	if (URL.canParse(token)) return hasRestEndpointPath(new URL(token).pathname);
	const index = indexOf("accounts/")(token);
	if (isNone(index)) return false;
	const tail = slice(index.value)(token);
	const pathPart = pipe(split("?")(tail), head, map((part) => head(split("#")(part)).pipe(getOrElse(() => part))), getOrElse(() => tail));
	return hasRestEndpointPath(pathPart);
};
const hasRestEndpoint = (command) => {
	if (!includes("accounts/")(command) || !includes("/ai/run")(command)) return false;
	const words = pipe(launchesIn(command), flatMap(({ words: launched }) => launched));
	return pipe(words, some((word) => pipe(word, split(/\s+/u), some(tokenHasRestEndpoint))));
};
const invokesShellClient = (command) => pipe(launchesIn(command), some(({ program }) => SHELL_CLIENTS.has(program)));
const invokesCodeClient = (command) => pipe(CODE_CLIENT_MARKERS, some((marker) => includes(marker)(command)));
const callsWithoutGateway = (call) => {
	const command = commandOf(call);
	return hasRestEndpoint(command) && !includes("cf-aig-gateway-id")(command) && (invokesShellClient(command) || invokesCodeClient(command));
};
const gatewayGuard = (call) => liftPredicate(deny(REASON), () => callsWithoutGateway(call));
const principlesGuard = fn(function* principlesGuard(call, cwd) {
	if (!blocksWithoutPrinciples(call)) return none();
	const present = yield* principlesPresent(cwd);
	return liftPredicate(deny(MISSING), () => !present);
});
const decided = fn(function* decided(call, cwd) {
	const pure = pipe([hookBypassGuard, gatewayGuard], findFirst((guard) => guard(call)));
	if (isSome(pure)) return pure;
	return yield* principlesGuard(call, cwd);
});
const preToolGuard = defineHook({
	entry: import.meta.url,
	command: ["hooks/generated/pre-tool-guard.js"],
	onFailure: "block",
	on: { PreToolUse: { matcher: String.raw`^(Bash|Write|Edit|MultiEdit|NotebookEdit)$|^mcp__.*github.*__(create_or_update_file|delete_file|push_files)$` } },
	run: (input) => decided(toolCallOf(input), input.cwd).pipe(map$1(getOrElse(() => ({}))))
});
if (import.meta.main) runHook(preToolGuard, "mstyle");
export { preToolGuard };
