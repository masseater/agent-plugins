import { D as defineHook, O as runHook, b as nowIso, g as withoutImages, m as keepPending, t as sessionKind } from "./lib.js";
import { $ as logError, Ds as isReadonlyObject, L as fn, Ut as tapError, bo as liftPredicate, bs as isNotUndefined, go as getOrElse, q as ignore, u as as } from "./PlatformError.js";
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
