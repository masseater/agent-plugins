import { A as quietly, B as defineHook, D as destination, O as toolEvent, U as runHook, i as fieldsOf, k as nowIso, y as append } from "./lib.js";
import { Do as match, L as fn, So as isNone, en as void_, u as as } from "./PlatformError.js";
const telemetryTool = defineHook({
	entry: import.meta.url,
	command: ["hooks/generated/telemetry-tool.js"],
	on: { PostToolUse: { matcher: "^(Read|Write|Edit|MultiEdit|NotebookEdit|Bash|Glob|Grep|Skill)$" } },
	run: fn(function* run(input) {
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
	}, (effect) => quietly(effect), as({}))
});
if (import.meta.main) runHook(telemetryTool, "mstyle");
export { telemetryTool };
