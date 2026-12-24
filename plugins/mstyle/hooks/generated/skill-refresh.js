import { F as contextOf, I as planSteps, K as addContext, L as staleSkills, N as CONTEXT_LIMIT, O as quietly, P as afterSteps, Z as runHookWithServices, et as layerWebCrypto, q as defineHook, x as recordInjected, y as withInvokedSkills } from "./lib.js";
import { Ht as tapError, L as fn, Q as logError, go as none, ho as match, ht as orElseSucceed, tt as map, uo as isNone, vs as isNotUndefined, z as forEach } from "./PlatformError.js";
import { Rt as isEmpty } from "./KeyValueStore.js";
const plan = fn(function* plan(state) {
	const stale = yield* staleSkills(state);
	const steps = planSteps(state, stale, CONTEXT_LIMIT);
	return [steps, afterSteps(state, steps)];
});
const sourceOf = (step) => {
	if (step.kind === "inject") return `refresh:${step.reason}`;
	return `ask:${step.reason}`;
};
const recorded = fn(function* recorded(session, steps) {
	yield* forEach(steps, (step) => recordInjected(session, {
		name: step.skill.name,
		sha: step.skill.sha,
		source: sourceOf(step)
	}), {
		concurrency: 1,
		discard: true
	});
});
const refreshed = fn(function* refreshed(input) {
	if (isEmpty(input.session_id) || isNotUndefined(input.agent_id)) return none();
	const steps = yield* withInvokedSkills(input.session_id, input.transcript_path, plan);
	if (isNone(steps)) return none();
	yield* quietly(recorded(input.session_id, steps.value));
	return contextOf(steps.value);
});
const skillRefresh = defineHook({
	entry: import.meta.url,
	command: ["hooks/generated/skill-refresh.js"],
	on: {
		PreToolUse: {},
		UserPromptSubmit: {}
	},
	run: (input) => refreshed(input).pipe(map((text) => match(text, {
		onNone: () => ({}),
		onSome: (context) => addContext(input.hook_event_name, context)
	})), tapError((failure) => logError(`mstyle skill-refresh: ${String(failure)}`)), orElseSucceed(() => ({})))
});
if (import.meta.main) runHookWithServices(skillRefresh, {
	serviceName: "mstyle",
	services: layerWebCrypto
});
export { skillRefresh };
