import { J as deny, X as runHook, a as readsUsecaseNow, c as styleRequirement, f as loadReads, h as saveReads, m as readsChanged, o as usecaseRequirement, p as mergeReads, q as defineHook, s as readsStyleNow, t as readTranscriptReads } from "./lib.js";
import { It as succeed, K as gen, L as fn, do as isNone, go as match, tn as when, vo as orElse } from "./PlatformError.js";
import { Bt as isEmpty } from "./KeyValueStore.js";
const requirement = (toolName, reads) => orElse(styleRequirement(toolName, reads.style), () => usecaseRequirement(toolName, reads.usecase));
const withTranscript = fn(function* withTranscript(input, reads) {
	if (isNone(requirement(input.tool_name, reads))) return reads;
	const found = yield* readTranscriptReads(input.transcript_path);
	return mergeReads(reads, found);
});
const readsAfter = fn(function* readsAfter(input) {
	const before = yield* loadReads(input.session_id);
	const now = mergeReads(before, {
		style: readsStyleNow(input.tool_name, input.tool_input),
		usecase: readsUsecaseNow(input.tool_name, input.tool_input)
	});
	const after = yield* withTranscript(input, now);
	yield* when(saveReads(input.session_id, after), succeed(readsChanged(before, after)));
	return after;
});
const denied = (reason) => match(reason, {
	onNone: () => ({}),
	onSome: deny
});
const requireStyle = defineHook({
	entry: import.meta.url,
	command: ["hooks/generated/require-style.js"],
	on: { PreToolUse: {} },
	run: (input) => gen(function* requiring() {
		if (isEmpty(input.session_id)) return {};
		const reads = yield* readsAfter(input);
		return denied(requirement(input.tool_name, reads));
	})
});
if (import.meta.main) runHook(requireStyle, "mstyle");
export { requireStyle };
