import { empty, filter, flatMap, flatten, get, groupBy, groupWith, headNonEmpty, isReadonlyArrayNonEmpty, join, map, mapAccum, sortWith } from "../../../effect/dist/Array.js";
import { Order } from "../../../effect/dist/Boolean.js";
import { fail, succeed } from "../../../effect/dist/Effect.js";
import { Order as Order$1, sumAll } from "../../../effect/dist/Number.js";
import { filter as filter$1, fromUndefinedOr, getOrElse, liftPredicate, map as map$1, match, toArray } from "../../../effect/dist/Option.js";
import { isString, isUndefined } from "../../../effect/dist/Predicate.js";
import { toEntries } from "../../../effect/dist/Record.js";
import { Finite, TaggedError } from "../../../effect/dist/Schema.js";
import { isEmpty, isNonEmpty, length, match as match$1, replaceAll, slice, takeLeft, takeRight, trim } from "../../../effect/dist/String.js";
import { pipe } from "../../../effect/dist/Function.js";
import { toJson } from "../../quinvaro/dist/index.js";
// ../../node_modules/.pnpm/@r_masseater+agent-effect-plugins@0.22.0_@anthropic-ai+claude-agent-sdk@0.3.353_@anthro_2aca7ac421500f4358f43c16f3d50e5e/node_modules/@r_masseater/agent-effect-plugins/dist/history.mjs
const FIRST$1 = 0;
const ONE$1 = 1;
const isPinned = (messages, recent) => (index) => index === FIRST$1 || index >= messages.length - recent;
const finishesIn = (messages) => new Map(pipe(messages, flatMap(({ toolResults = [] }, resultIndex) => pipe(toolResults, map(({ tool_use_id, text, isError }) => [tool_use_id, {
	resultIndex,
	resultChars: length(text),
	isError
}])))));
const finishedCalls = (messages, recent) => {
	const finishes = finishesIn(messages);
	const pinned = isPinned(messages, recent);
	return pipe(messages, flatMap(({ toolUses }, callIndex) => pipe(toolUses, flatMap((use) => pipe(fromUndefinedOr(finishes.get(use.tool_use_id)), map$1((finish) => ({
		use,
		callIndex,
		finish
	})), toArray)))), map(({ use, callIndex, finish }, index) => ({
		id: `t${String(index + ONE$1)}`,
		tool_use_id: use.tool_use_id,
		tool: use.tool,
		input: use.input,
		callIndex,
		resultIndex: finish.resultIndex,
		resultChars: finish.resultChars,
		isError: finish.isError,
		pinned: pinned(callIndex) || pinned(finish.resultIndex)
	})));
};
const NONE = 0;
const TENTHS = 10;
const DIGIT_TENTHS = 5;
const SYMBOL_TENTHS = 9;
const WORD = /[A-Za-z]+/gu;
const WORD_OVERFLOW = /[A-Za-z]{6}(?=[A-Za-z])/gu;
const DIGIT = /[0-9]/gu;
const SYMBOL = /[^A-Za-z0-9\s]/gu;
const countOf = (pattern, text) => match(match$1(pattern)(text), {
	onNone: () => NONE,
	onSome: (found) => found.length
});
const estimateTokens = (text) => {
	const words = countOf(WORD, text) + countOf(WORD_OVERFLOW, text);
	const digits = countOf(DIGIT, text) * DIGIT_TENTHS;
	const symbols = countOf(SYMBOL, text) * SYMBOL_TENTHS;
	return Math.ceil(words + (digits + symbols) / TENTHS);
};
const SEPARATOR_TOKENS = 1;
const sized = (entry) => ({
	entry,
	tokens: estimateTokens(toJson(entry)) + SEPARATOR_TOKENS
});
const totalOf = (entries) => sumAll(pipe(entries, map(({ tokens }) => tokens)));
const shrunk = (entries, { change, maxTokens, pinned }) => {
	const [, changed] = pipe(entries, sortWith(({ entry }) => pinned(entry.index), Order), mapAccum(totalOf(entries), (total, own) => {
		if (total <= maxTokens) return [total, [own]];
		const next = match(change(own.entry), {
			onNone: () => [own],
			onSome: map(sized)
		});
		return [total - own.tokens + totalOf(next), next];
	}));
	return pipe(flatten(changed), sortWith(({ entry }) => entry.index, Order$1));
};
const FIRST = 0;
const ELLIPSIS = "\u2026";
const VALUE_CHARS = 200;
const LINE_INPUT_CHARS = 60;
const SPACES = /\s+/gu;
const truncated = (text, limit) => {
	if (length(text) <= limit) return text;
	return `${slice(FIRST, limit - 1)(text)}${ELLIPSIS}`;
};
const outcomeOf = ({ isError }) => {
	if (isError) return "error";
	return "ok";
};
const valueText = ([key, value]) => {
	const text = pipe(liftPredicate(value, isString), getOrElse(() => truncated(toJson(value), VALUE_CHARS)));
	return `${key}=${replaceAll(SPACES, " ")(text)}`;
};
const noted = (inputChars) => (call) => ({
	id: call.id,
	tool: call.tool,
	input: truncated(toJson(call.input), inputChars),
	result: `${outcomeOf(call)}, ${String(call.resultChars)} chars (omitted)`
});
const lineOf = (call) => {
	const input = pipe(toEntries(call.input), map(valueText), join(" "));
	return `${call.id} ${call.tool} ${truncated(input, LINE_INPUT_CHARS)} \u2192 ${outcomeOf(call)} ${String(call.resultChars)}ch`;
};
const FULL_INPUT_CHARS = 1e3;
const SHORT_INPUT_CHARS = 200;
const SHORTEST_INPUT_CHARS = 60;
const TEXT_HEAD = 400;
const TEXT_TAIL = 150;
const ABRIDGE_MARGIN = 40;
const ONE = 1;
const omission = (chars) => `[\u2026 ${String(chars)} chars omitted \u2026]`;
const written = ({ messages, callsAt }, inputChars) => () => pipe(messages, flatMap(({ role, text }, index) => {
	const calls = pipe(callsAt(index), map(noted(inputChars)));
	if (isReadonlyArrayNonEmpty(calls)) return [{
		index,
		role,
		text,
		tool_calls: calls
	}];
	if (isEmpty(trim(text))) return [];
	return [{
		index,
		role,
		text
	}];
}), map(sized));
const changed = ({ maxTokens, pinned }, change) => (entries) => shrunk(entries, {
	change,
	maxTokens,
	pinned
});
const abridged = (entry) => {
	const omitted = length(entry.text) - TEXT_HEAD - TEXT_TAIL;
	const text = `${takeLeft(TEXT_HEAD)(entry.text)}\n${omission(omitted)}\n${takeRight(TEXT_TAIL)(entry.text)}`;
	return liftPredicate([{
		...entry,
		text
	}], () => omitted > ABRIDGE_MARGIN);
};
const collapsed = ({ messages, pinned }) => (entry) => pipe(get(messages, entry.index), filter$1(() => !pinned(entry.index) && isNonEmpty(entry.text)), map$1(({ text }) => [{
	...entry,
	text: omission(length(text))
}]));
const inLines = ({ callsAt, pinned }) => (entry) => pipe(callsAt(entry.index), liftPredicate((calls) => !pinned(entry.index) && isReadonlyArrayNonEmpty(calls)), map$1((calls) => [{
	...entry,
	tool_calls: pipe(calls, map(lineOf))
}]));
const leftOut = ({ pinned }) => (entry) => liftPredicate(empty(), () => !pinned(entry.index) && isUndefined(entry.tool_calls));
const linesIn = ({ tool_calls: calls = [] }) => pipe(calls, filter(isString));
const mergedRun = (run) => {
	const first = headNonEmpty(run);
	if (run.length === ONE) return first;
	const lines = pipe(run, flatMap(({ entry }) => linesIn(entry)));
	return sized({
		...first.entry,
		tool_calls: lines
	});
};
const merged = ({ pinned }) => {
	const foldable = ({ entry }) => !pinned(entry.index) && isEmpty(entry.text) && isReadonlyArrayNonEmpty(linesIn(entry));
	return (entries) => pipe(liftPredicate(entries, isReadonlyArrayNonEmpty), map$1((present) => groupWith(present, (left, right) => foldable(left) && foldable(right) && left.entry.role === right.entry.role)), match({
		onNone: () => [],
		onSome: map(mergedRun)
	}));
};
const conversationOf = (messages, { maxTokens, recent }) => {
	const byMessage = groupBy(finishedCalls(messages, recent), ({ callIndex }) => String(callIndex));
	return {
		messages,
		maxTokens,
		pinned: isPinned(messages, recent),
		callsAt: (index) => byMessage[String(index)] ?? []
	};
};
const stagesOf = (messages, limits) => {
	const conversation = conversationOf(messages, limits);
	return [
		["full", written(conversation, FULL_INPUT_CHARS)],
		[`inputs<=${String(SHORT_INPUT_CHARS)}`, written(conversation, SHORT_INPUT_CHARS)],
		[`inputs<=${String(SHORTEST_INPUT_CHARS)}`, written(conversation, SHORTEST_INPUT_CHARS)],
		["texts abridged", changed(conversation, abridged)],
		["old messages collapsed", changed(conversation, collapsed(conversation))],
		["old calls compacted", changed(conversation, inLines(conversation))],
		["old messages left out", changed(conversation, leftOut(conversation))],
		["old calls merged", merged(conversation)]
	];
};
const taggedError = TaggedError;
var HistoryTooLarge = class extends taggedError()("HistoryTooLarge", {
	tokens: Finite,
	maxTokens: Finite
}) {};
const fitHistory = (messages, limits) => {
	let entries = [];
	for (const [stage, shrink] of stagesOf(messages, limits)) {
		entries = shrink(entries);
		const tokens = totalOf(entries);
		if (tokens <= limits.maxTokens) {
			const history = pipe(entries, map(({ entry }) => entry));
			return succeed({
				history,
				tokens,
				stage
			});
		}
	}
	return fail(HistoryTooLarge.make({
		tokens: totalOf(entries),
		maxTokens: limits.maxTokens
	}));
};
export { estimateTokens, finishedCalls, fitHistory };
