import { D as nowIso, O as quietly, S as append, U as destination, W as toolEvent, X as runHook, l as fieldsOf, q as defineHook } from "./lib.js";
import { K as gen, So as match, _o as isNone, en as void_, u as as } from "./PlatformError.js";
const telemetryTool = defineHook({
	entry: import.meta.url,
	command: ["hooks/generated/telemetry-tool.js"],
	on: { PostToolUse: { matcher: "^(Read|Write|Edit|MultiEdit|NotebookEdit|Bash|Glob|Grep|Skill)$" } },
	run: (input) => gen(function* recording() {
		const to = yield* destination();
		if (isNone(to)) return;
		const at = yield* nowIso;
		const event = yield* toolEvent({
			tool_name: input.tool_name,
			tool_input: fieldsOf(input.tool_input),
			cwd: input.cwd
		}, at);
		yield* match(event, {
			onNone: () => void_,
			onSome: (found) => append(input.session_id, found)
		});
	}).pipe(quietly, as({}))
});
if (import.meta.main) runHook(telemetryTool, "mstyle");
export { telemetryTool };
