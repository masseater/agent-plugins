import { B as defineHook, C as nowIso, I as destination, L as toolEvent, U as runHook, _ as fieldsOf, l as append, w as quietly } from "./lib.js";
import { $t as void_, G as gen, To as match, bo as isNone, u as as } from "./PlatformError.js";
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
