import { die } from "../../Effect.js";
import { compile, compileField } from "./interpreter.js";
import { missing, sameExit, succeed } from "./parser.js";
// ../../node_modules/.pnpm/effect@4.2.1_patch_hash=8b91b41a21f5924112a1e0e430bf7240bd2dede8e6f647ea8b2668ed00e094a1/node_modules/effect/dist/internal/schema/compilerRegistry.js
/** @internal */
const invalid = /*#__PURE__*/ Symbol();
const cache = /*#__PURE__*/ new WeakMap();
/** @internal */
let compilerAdaptersEnabled = false;
const decodeChild = (ast) => resolve(ast).parser;
const makeChild = (ast) => resolve(ast).makeEffect;
const makeField = (ast) => compileField(ast, makeChild);
var InterpretedEntry = class {
	ast;
	constructor(ast) {
		this.ast = ast;
	}
	get decodeEffect() {
		return this.cachedDecodeEffect ??= compile(this.ast, decodeChild);
	}
	get parser() {
		return this.decodeEffect;
	}
	get makeEffect() {
		return this.cachedMakeEffect ??= compile(this.ast, makeChild, makeField);
	}
};
/** @internal */
function withDecode(fastDecode, decodeEffect) {
	let detailed;
	return (input, options) => {
		if (input !== missing) try {
			const value = fastDecode(input, options);
			if (value !== invalid) return value === input ? sameExit : succeed(value);
		} catch (error) {
			return die(error);
		}
		return (detailed ??= decodeEffect())(input, options);
	};
}
/** @internal */
function lazyParser(resolve, ast, operation) {
	const entry = resolve(ast);
	if (entry.compiled === void 0 || Object.hasOwn(entry, operation)) return entry[operation];
	let parser;
	return (input, options) => (parser ??= entry[operation])(input, options);
}
/** @internal */
function resolve(ast) {
	const cached = cache.get(ast);
	if (cached !== void 0) return cached;
	const entry = new InterpretedEntry(ast);
	cache.set(ast, entry);
	return entry;
}
export { compilerAdaptersEnabled, invalid, lazyParser, resolve, withDecode };
