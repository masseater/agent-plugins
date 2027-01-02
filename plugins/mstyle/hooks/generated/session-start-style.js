import { A as quietly, B as defineHook, I as OPERATIONS_INSTRUCTION, L as OPERATIONS_SKILL, R as isCoordinator, W as runHookWithServices, _ as recordInjected, c as keyOf, d as readEntry, f as startOutput, g as principlesPresent, p as STYLE_SKILL, q as layerWebCrypto, s as withInvokedSkills, u as entrySkillFile } from "./lib.js";
import { Oo as match, Q as logDebug, R as fn, Rt as succeed, To as liftPredicate, Wt as tapError, _t as orElseSucceed, aa as getSomes, ha as join, pa as isReadonlyArrayEmpty, sc as pipe, xo as getOrElse } from "./PlatformError.js";
import { i as Path } from "./NodePath.js";
import { U as has } from "./ChildProcess.js";
const NONE_CALLED = {
	style: false,
	operations: false
};
const calledBefore = fn(function* calledBefore(input, file) {
	if (input.source !== "compact") return NONE_CALLED;
	const path = yield* Path;
	const skills = path.dirname(path.dirname(file));
	const styleKey = keyOf(path.join(skills, STYLE_SKILL));
	const operationsKey = keyOf(path.join(skills, OPERATIONS_SKILL));
	const found = yield* withInvokedSkills(input.session_id, input.transcript_path, (state) => succeed([{
		style: has(state.skills, styleKey),
		operations: has(state.skills, operationsKey)
	}, state]));
	return getOrElse(found, () => NONE_CALLED);
});
const instructions = (entry, coordinator, called) => pipe([liftPredicate(entry, () => !called.style), liftPredicate(OPERATIONS_INSTRUCTION, () => coordinator && !called.operations)], getSomes);
const sourceOf = (input, coordinator) => match(liftPredicate(input.source, () => coordinator), {
	onNone: () => input.source,
	onSome: (source) => `${source}:coordinator`
});
const plannedLines = fn(function* plannedLines(input, file, entry) {
	const coordinator = yield* isCoordinator().pipe(orElseSucceed(() => false));
	const called = yield* calledBefore(input, file).pipe(tapError(logDebug), orElseSucceed(() => NONE_CALLED));
	return {
		coordinator,
		lines: instructions(entry, coordinator, called)
	};
});
const sessionStartStyle = defineHook({
	entry: import.meta.url,
	command: ["hooks/generated/session-start-style.js"],
	on: { SessionStart: {} },
	run: fn(function* run(input) {
		const principles = yield* principlesPresent(input.cwd);
		const file = yield* entrySkillFile();
		const entry = yield* readEntry(file);
		if (!principles) return startOutput(principles, entry);
		const { coordinator, lines } = yield* plannedLines(input, file, entry.context);
		if (isReadonlyArrayEmpty(lines)) return {};
		yield* quietly(recordInjected(input.session_id, {
			name: STYLE_SKILL,
			sha: entry.sha,
			source: sourceOf(input, coordinator)
		}));
		return startOutput(principles, {
			...entry,
			context: join(lines, "\n")
		});
	})
});
if (import.meta.main) runHookWithServices(sessionStartStyle, {
	serviceName: "mstyle",
	services: layerWebCrypto
});
export { sessionStartStyle };
