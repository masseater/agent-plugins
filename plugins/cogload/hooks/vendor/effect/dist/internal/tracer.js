import { getStackTraceLimit, setStackTraceLimit } from "./stackTraceLimit.js";
/** @internal */
const addSpanStackTrace = (options) => {
	if (options?.captureStackTrace === false) return options;
	else if (options?.captureStackTrace !== void 0 && typeof options.captureStackTrace !== "boolean") return options;
	const limit = getStackTraceLimit();
	if (limit === 0 && options?.captureStackTrace !== true) return {
		...options,
		captureStackTrace: false
	};
	let traceError;
	setStackTraceLimit(3);
	try {
		traceError = /* @__PURE__ */ new Error();
	} finally {
		setStackTraceLimit(limit);
	}
	return {
		...options,
		captureStackTrace: spanCleaner(() => traceError.stack)
	};
};
const errorHeader = /^Error(?:: )?(?:\r?\n|$)/;
/** Select a one-based frame from a message-free Error, preserving indentation for Atom labels. @internal */
const stackLine = (stack, line) => {
	return stack.split(/\r?\n/, line + 1)[errorHeader.test(stack) ? line : line - 1];
};
/** @internal */
const makeStackCleaner = (line) => (stack) => {
	let cache;
	return () => {
		if (cache !== void 0) return cache;
		const trace = stack();
		if (!trace) return void 0;
		cache = stackLine(trace, line)?.trim();
		return cache;
	};
};
const spanCleaner = /*#__PURE__*/ makeStackCleaner(3);
export { addSpanStackTrace, makeStackCleaner, stackLine };
