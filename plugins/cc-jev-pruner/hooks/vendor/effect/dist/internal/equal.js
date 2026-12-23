const errorSiteKeys = [
	"line",
	"column",
	"sourceURL",
	"originalLine",
	"originalColumn"
];
const ownKeys = (obj) => {
	const names = Object.getOwnPropertyNames(obj);
	const syms = Object.getOwnPropertySymbols(obj);
	return syms.length > 0 ? [...names, ...syms] : names;
};
/** @internal */
const getAllObjectKeys = (obj) => {
	const own = ownKeys(obj);
	const proto = Object.getPrototypeOf(obj);
	if (proto === Object.prototype || proto === null) return own;
	const keys = new Set(own);
	if (obj instanceof Error) {
		keys.delete("stack");
		for (const key of errorSiteKeys) if (!Object.prototype.propertyIsEnumerable.call(obj, key)) keys.delete(key);
	}
	let current = proto;
	while (current !== null && current !== Object.prototype && !(typeof current === "function" && Object.getOwnPropertyDescriptor(current, "caller")?.get)) {
		for (const key of ownKeys(current)) keys.add(key);
		current = Object.getPrototypeOf(current);
	}
	if (typeof obj.constructor === "function" && proto === obj.constructor.prototype) keys.delete("constructor");
	return keys;
};
/** @internal */
const byReferenceInstances = /*#__PURE__*/ new WeakSet();
const iteratorPrototype = /*#__PURE__*/ Object.getPrototypeOf(/*#__PURE__*/ Object.getPrototypeOf(/*#__PURE__*/ [][Symbol.iterator]()));
const asyncIteratorPrototype = /*#__PURE__*/ Object.getPrototypeOf(/*#__PURE__*/ Object.getPrototypeOf(async function* () {}.prototype));
/**
* Returns the key an object compares and hashes by when a property walk can't
* see its state, or `undefined` to walk its properties:
*
* - the object itself for DOM nodes and ranges (walking them traverses the
*   document and can throw), `Headers`, `FormData`, and iterators that
*   inherit from `Iterator.prototype` or `AsyncIterator.prototype` (single-use
*   cursors whose position usually lives in internal slots or closures);
* - the serialized string for `URLSearchParams`.
*
* Only own prototype descriptors are read, so no getter runs and no web global
* is needed. `Node.prototype` owns `DOCUMENT_NODE` and `nodeType` in every
* realm. Browsers tag `AbstractRange.prototype`; happy-dom's
* `Range.prototype` instead owns `compareBoundaryPoints` and `startOffset`.
*
* @internal
*/
const opaqueKey = (u) => {
	for (let p = Object.getPrototypeOf(u); p !== null; p = Object.getPrototypeOf(p)) {
		const tag = Object.getOwnPropertyDescriptor(p, Symbol.toStringTag)?.value;
		const serialize = tag === "URLSearchParams" && Object.getOwnPropertyDescriptor(p, "toString")?.value;
		if (typeof serialize === "function") return "" + serialize.call(u);
		if (p === iteratorPrototype || p === asyncIteratorPrototype || tag === "AbstractRange" || tag === "Headers" || tag === "FormData" || Object.hasOwn(p, "DOCUMENT_NODE") && Object.hasOwn(p, "nodeType") || Object.hasOwn(p, "compareBoundaryPoints") && Object.hasOwn(p, "startOffset")) return u;
	}
};
/** @internal */
const objectKind = (u) => Array.isArray(u) ? 5 : ArrayBuffer.isView(u) ? u instanceof DataView ? 7 : 6 : Object.getPrototypeOf(u) === Object.prototype ? 0 : u instanceof Date ? 1 : u instanceof RegExp ? 2 : u instanceof Map ? 3 : u instanceof Set ? 4 : u instanceof ArrayBuffer ? 8 : typeof SharedArrayBuffer !== "undefined" && u instanceof SharedArrayBuffer ? 9 : 0;
/**
* Returns `undefined` for detached buffers, which can no longer be read.
*
* @internal
*/
const toBytes = (u, kind) => {
	try {
		return kind === 7 ? new Uint8Array(u.buffer, u.byteOffset, u.byteLength) : new Uint8Array(u);
	} catch {
		return;
	}
};
/**
* Back-edge count used to avoid caching entry-point-dependent hashes and
* comparisons.
*
* @internal
*/
let backEdges = 0;
/** @internal */
const addBackEdge = () => {
	backEdges++;
};
/** @internal */
const hashCache = /*#__PURE__*/ new WeakMap();
/** @internal */
const mix = (h) => {
	h ^= h >>> 16;
	h = Math.imul(h, 0x85ebca6b);
	h ^= h >>> 13;
	h = Math.imul(h, 0xc2b2ae35);
	return h ^ h >>> 16;
};
/**
* Data-first `Hash.combine` used by `Hash.ts` and runtime data types so
* hashing does not pull in `Function.dual`.
*
* @internal
*/
const combine = (self, b) => mix(Math.imul(self, 0x9e3779b1) + Math.imul(b, 0x85ebca6b));
export { addBackEdge, backEdges, byReferenceInstances, combine, getAllObjectKeys, hashCache, mix, objectKind, opaqueKey, toBytes };
