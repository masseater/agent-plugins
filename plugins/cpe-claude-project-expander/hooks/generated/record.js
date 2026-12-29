import { b as defineHook, c as keepPending, f as nowIso, t as sessionKind, v as withoutImages, x as runHook } from "./lib.js";
import { $ as logError, J as ignore, R as fn, Ss as isReadonlyObject, Ut as tapError, do as getOrElse, ho as liftPredicate, hs as isNotUndefined, u as as } from "./PlatformError.js";
const PLUGIN = "cpe-claude-project-expander";
const ON = { PostToolUse: {} };
const inputOf = (input) => getOrElse(liftPredicate(input, isReadonlyObject), () => ({}));
const recorded = fn(function* recorded(input) {
	if ((yield* sessionKind()) !== "coordinator" || isNotUndefined(input.agent_id)) return;
	const at = yield* nowIso;
	yield* keepPending(input.session_id, input.tool_use_id, {
		_tag: "Tool",
		at,
		name: input.tool_name,
		input: inputOf(input.tool_input),
		result: withoutImages(input.tool_response),
		failed: false
	});
});
const recordHook = defineHook({
	entry: import.meta.url,
	command: ["hooks/generated/record.js"],
	async: true,
	on: ON,
	run: (input) => recorded(input).pipe(tapError((failure) => logError(`${PLUGIN} record: ${String(failure)}`)), ignore, as({}))
});
if (import.meta.main) runHook(recordHook, PLUGIN);
export { recordHook };
