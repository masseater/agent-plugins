const dual = function(arity, body) {
	switch (arity) {
		case 0:
		case 1: throw new RangeError(`Invalid arity ${arity}`);
		case 2: return function(a, b) {
			if (arguments.length >= 2) return body(a, b);
			return function(self) {
				return body(self, a);
			};
		};
		case 3: return function(a, b, c) {
			if (arguments.length >= 3) return body(a, b, c);
			return function(self) {
				return body(self, a, b);
			};
		};
	}
	return function() {
		if (typeof arity === "function" ? arity(arguments) : arguments.length >= arity) return body.apply(this, arguments);
		const args = Array.prototype.slice.call(arguments);
		return (self) => body(self, ...args);
	};
};
const identity = (a) => a;
const constant = (value) => () => value;
const constTrue = constant(true);
const constFalse = constant(false);
const constUndefined = constant(void 0);
const constVoid = constUndefined;
function pipe(a, ...args) {
	let ret = a;
	for (let i = 0; i < args.length; i++) ret = args[i](ret);
	return ret;
}
function flow(ab, bc, cd, de, ef, fg, gh, hi, ij) {
	switch (arguments.length) {
		case 1: return ab;
		case 2: return function() {
			return bc(ab.apply(this, arguments));
		};
		case 3: return function() {
			return cd(bc(ab.apply(this, arguments)));
		};
		case 4: return function() {
			return de(cd(bc(ab.apply(this, arguments))));
		};
		case 5: return function() {
			return ef(de(cd(bc(ab.apply(this, arguments)))));
		};
		case 6: return function() {
			return fg(ef(de(cd(bc(ab.apply(this, arguments))))));
		};
		case 7: return function() {
			return gh(fg(ef(de(cd(bc(ab.apply(this, arguments)))))));
		};
		case 8: return function() {
			return hi(gh(fg(ef(de(cd(bc(ab.apply(this, arguments))))))));
		};
		case 9: return function() {
			return ij(hi(gh(fg(ef(de(cd(bc(ab.apply(this, arguments)))))))));
		};
	}
}
function memoize(f) {
	const cache = new WeakMap();
	return (a) => {
		const cached = cache.get(a);
		if (cached !== void 0) return cached;
		const result = f(a);
		cache.set(a, result);
		return result;
	};
}
function memoizeIdempotent(f) {
	const cache = new WeakMap();
	return (a) => {
		const cached = cache.get(a);
		if (cached !== void 0) return cached;
		const result = f(a);
		cache.set(a, result);
		if (result !== a) cache.set(result, result);
		return result;
	};
}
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
const byReferenceInstances = new WeakSet();
const iteratorPrototype = Object.getPrototypeOf(Object.getPrototypeOf([][Symbol.iterator]()));
const asyncIteratorPrototype = Object.getPrototypeOf(Object.getPrototypeOf(async function* () {}.prototype));
const opaqueKey = (u) => {
	for (let p = Object.getPrototypeOf(u); p !== null; p = Object.getPrototypeOf(p)) {
		const tag = Object.getOwnPropertyDescriptor(p, Symbol.toStringTag)?.value;
		const serialize = tag === "URLSearchParams" && Object.getOwnPropertyDescriptor(p, "toString")?.value;
		if (typeof serialize === "function") return "" + serialize.call(u);
		if (p === iteratorPrototype || p === asyncIteratorPrototype || tag === "AbstractRange" || tag === "Headers" || tag === "FormData" || Object.hasOwn(p, "DOCUMENT_NODE") && Object.hasOwn(p, "nodeType") || Object.hasOwn(p, "compareBoundaryPoints") && Object.hasOwn(p, "startOffset")) return u;
	}
};
const objectKind = (u) => Array.isArray(u) ? 5 : ArrayBuffer.isView(u) ? u instanceof DataView ? 7 : 6 : Object.getPrototypeOf(u) === Object.prototype ? 0 : u instanceof Date ? 1 : u instanceof RegExp ? 2 : u instanceof Map ? 3 : u instanceof Set ? 4 : u instanceof ArrayBuffer ? 8 : typeof SharedArrayBuffer !== "undefined" && u instanceof SharedArrayBuffer ? 9 : 0;
const toBytes = (u, kind) => {
	try {
		return kind === 7 ? new Uint8Array(u.buffer, u.byteOffset, u.byteLength) : new Uint8Array(u);
	} catch {
		return;
	}
};
let backEdges = 0;
const addBackEdge = () => {
	backEdges++;
};
const hashCache = new WeakMap();
const mix = (h) => {
	h ^= h >>> 16;
	h = Math.imul(h, 0x85ebca6b);
	h ^= h >>> 13;
	h = Math.imul(h, 0xc2b2ae35);
	return h ^ h >>> 16;
};
const combine$2 = (self, b) => mix(Math.imul(self, 0x9e3779b1) + Math.imul(b, 0x85ebca6b));
const hasProperty$1 = (self, property) => (typeof self === "object" && self !== null || typeof self === "function") && property in self;
const symbol$1 = "~effect/Hash";
const hash = (self) => {
	switch (typeof self) {
		case "number": return number(self);
		case "bigint": return string(self.toString(10));
		case "string": return string(self);
		case "function":
		case "object": {
			if (self === null) break;
			const kind = objectKind(self);
			if (kind === 1) {
				if (Number.isNaN(self.getTime())) return string("Invalid Date");
				return string(self.toISOString());
			} else if (kind === 2) return string(self.toString());
			else {
				if (byReferenceInstances.has(self)) return random$1(self);
				const cached = hashCache.get(self);
				if (cached !== void 0) return cached;
				if (visitedObjects.has(self)) {
					addBackEdge();
					return string("[Circular]");
				}
				visitedObjects.add(self);
				const seen = backEdges;
				let h;
				try {
					if (isHash(self)) h = self[symbol$1]();
					else if (typeof self === "function") h = random$1(self);
					else if (kind >= 7) {
						const bytes = toBytes(self, kind);
						h = bytes === void 0 ? random$1(self) : hashIndexed(bytes);
					} else if (kind >= 5) h = hashIndexed(self);
					else if (kind === 3) h = hashUnordered(mapSeed, self, hashMapEntry);
					else if (kind === 4) h = hashUnordered(setSeed, self, hashSetElement);
					else {
						const key = opaqueKey(self);
						h = typeof key === "string" ? string(key) : key ? random$1(self) : structure(self);
					}
				} finally {
					visitedObjects.delete(self);
				}
				if (seen === backEdges) hashCache.set(self, h);
				return h;
			}
		}
	}
	return optimize(mix(string(String(self))));
};
const random$1 = (self) => {
	let h = randomHashCache.get(self);
	if (h === void 0) randomHashCache.set(self, h = optimize(Math.random() * 4294967296 | 0));
	return h;
};
const combine$1 = dual(2, combine$2);
const optimize = (n) => n & 0xbfffffff | n >>> 1 & 0x40000000;
const isHash = (u) => hasProperty$1(u, "~effect/Hash") && typeof u["~effect/Hash"] === "function";
const float64 = new DataView(new ArrayBuffer(8));
const number = (n) => {
	const h = n | 0;
	if (h === n) return optimize(h);
	float64.setFloat64(0, n !== n ? NaN : n);
	return optimize(combine$2(float64.getInt32(0), float64.getInt32(4)));
};
const string = (str) => {
	let h = 5381, i = str.length;
	while (i) h = h * 33 ^ str.charCodeAt(--i);
	return optimize(h);
};
const structureKeys = (o, keys) => hashUnordered(12289, keys, (key) => combine$2(hash(key), hash(o[key])));
const structure = (o) => structureKeys(o, getAllObjectKeys(o));
const hashUnordered = (seed, iter, f) => {
	let h = seed;
	for (const element of iter) h ^= f(element);
	return optimize(h);
};
const array = (arr) => {
	let h = 6151;
	for (const element of arr) h = combine$2(h, hash(element));
	return optimize(h);
};
const hashIndexed = (arr) => {
	let h = 6151;
	for (let i = 0; i < arr.length; i++) h = combine$2(h, hash(arr[i]));
	return optimize(h);
};
const mapSeed = string("Map");
const setSeed = string("Set");
const hashMapEntry = ([k, v]) => combine$2(hash(k), hash(v));
const hashSetElement = (element) => combine$2(setSeed, hash(element));
const randomHashCache = new WeakMap();
const visitedObjects = new WeakSet();
const symbol = "~effect/Equal";
function equals$1() {
	if (arguments.length === 1) return (self) => compareBoth(self, arguments[0]);
	return compareBoth(arguments[0], arguments[1]);
}
function compareBoth(self, that) {
	if (self == null || that == null) return self === that;
	const selfType = typeof self;
	if (selfType !== "object" && selfType !== "function") return self === that || self !== self && that !== that;
	if (self === that) {
		if (pathLeft.length > 0 && !hashCache.has(self)) hash(self);
		return true;
	}
	if (selfType !== typeof that || byReferenceInstances.has(self) || byReferenceInstances.has(that)) return false;
	return compareObjects(self, that);
}
function compareObjects(self, that) {
	const depth = pathLeft.length;
	const prev = seen.get(self);
	if (prev === that) return true;
	let known;
	if (!depth || prev !== void 0) {
		known = results.get(self);
		const cached = known?.get(that);
		if (cached !== void 0) return cached;
	}
	let revisited = false;
	for (let i = depth; i-- > 0;) {
		const sameLeft = pathLeft[i] === self;
		if (sameLeft || pathRight[i] === that) {
			addBackEdge();
			if (sameLeft && pathRight[i] === that) return true;
			revisited = true;
		}
	}
	if (revisited && hash(self) !== hash(that)) return false;
	const seenBack = backEdges;
	pathLeft.push(self);
	pathRight.push(that);
	let result;
	try {
		result = compareStructure(self, that);
	} finally {
		pathLeft.pop();
		pathRight.pop();
		if (!depth) seen.clear();
	}
	if (seenBack !== backEdges) return result && hash(self) === hash(that);
	if (depth && prev === void 0) {
		if (result) seen.set(self, that);
	} else {
		if (!known) results.set(self, known = new WeakMap());
		known.set(that, result);
	}
	return result;
}
const pathLeft = [];
const pathRight = [];
const seen = new Map();
const results = new WeakMap();
function compareStructure(self, that) {
	const selfHash = hashCache.get(self);
	if (selfHash !== void 0 && selfHash !== (hashCache.get(that) ?? selfHash)) return false;
	const kind = objectKind(self);
	if (kind === 1 || kind === 2) {
		if (objectKind(that) !== kind) return false;
		if (kind === 2) return self.toString() === that.toString();
		if (hash(self) !== hash(that)) return false;
		const a = self.getTime();
		const b = that.getTime();
		return a === b || a !== a && b !== b;
	}
	const bothEquals = isEqual(self);
	if (bothEquals !== isEqual(that) || typeof self === "function" && !bothEquals) return false;
	if ((bothEquals || isHash(self) || isHash(that)) && hash(self) !== hash(that)) return false;
	if (bothEquals) return self[symbol](that);
	if (kind !== objectKind(that)) return false;
	if (kind >= 7) {
		const selfBytes = toBytes(self, kind);
		const thatBytes = toBytes(that, kind);
		return selfBytes !== void 0 && thatBytes !== void 0 && compareTypedArrays(selfBytes, thatBytes);
	} else if (kind === 5) return compareArrays(self, that);
	else if (kind === 6) return self.byteLength === that.byteLength && compareTypedArrays(self, that);
	else if (kind === 3) return self.size === that.size && compareHashed(self, that, entryHash, equalEntries);
	else if (kind === 4) return self.size === that.size && compareHashed(self, that, hash, compareBoth);
	const key = opaqueKey(self);
	return key === opaqueKey(that) && (key !== void 0 || compareRecords(self, that));
}
function compareArrays(self, that) {
	if (self.length !== that.length) return false;
	for (let i = 0; i < self.length; i++) if (i in self !== i in that || !compareBoth(self[i], that[i])) return false;
	return true;
}
function compareTypedArrays(self, that) {
	if (self.length !== that.length) return false;
	for (let i = 0; i < self.length; i++) if (self[i] !== that[i]) return false;
	return true;
}
function compareRecords(self, that) {
	const selfKeys = getAllObjectKeys(self);
	const thatKeys = getAllObjectKeys(that);
	const thatIsSet = thatKeys instanceof Set;
	if ((selfKeys instanceof Set ? selfKeys.size : selfKeys.length) !== (thatIsSet ? thatKeys.size : thatKeys.length)) return false;
	for (const key of selfKeys) if (!(thatIsSet ? thatKeys.has(key) : Object.hasOwn(that, key)) || !compareBoth(self[key], that[key])) return false;
	return true;
}
function compareHashed(self, that, hashOf, equivalent) {
	const groups = new Map();
	let remaining = 0;
	for (const item of that) {
		const h = hashOf(item);
		const group = groups.get(h);
		if (group) group.push(item);
		else groups.set(h, [item]);
		remaining++;
	}
	outer: for (const item of self) {
		const group = groups.get(hashOf(item));
		if (group) {
			for (let i = 0; i < group.length; i++) if (equivalent(item, group[i])) {
				group[i] = group[group.length - 1];
				group.pop();
				remaining--;
				continue outer;
			}
		}
		return false;
	}
	return remaining === 0;
}
const entryHash = (entry) => hash(entry[0]);
const equalEntries = (self, that) => compareBoth(self[0], that[0]) && compareBoth(self[1], that[1]);
const isEqual = (u) => hasProperty$1(u, "~effect/Equal") && typeof u["~effect/Equal"] === "function";
const asEquivalence = () => equals$1;
const pipeArguments = (self, args) => {
	let ret = self;
	for (let i = 0; i < args.length; i++) ret = args[i](ret);
	return ret;
};
const Prototype$1 = { pipe() {
	return pipeArguments(this, arguments);
} };
const Class$2 = class {
	pipe() {
		return pipeArguments(this, arguments);
	}
};
function ownEnumerableKeys(self) {
	const keys = Object.keys(self);
	for (const key of Object.getOwnPropertySymbols(self)) if (Object.prototype.propertyIsEnumerable.call(self, key)) keys.push(key);
	return keys;
}
function assignProperty(self, key, value) {
	if (key === "__proto__") Object.defineProperty(self, key, {
		value,
		writable: true,
		enumerable: true,
		configurable: true
	});
	else self[key] = value;
}
function assignProperties(self, source) {
	if (!Object.hasOwn(source, "__proto__")) {
		Object.assign(self, source);
		return;
	}
	for (const key of ownEnumerableKeys(source)) assignProperty(self, key, source[key]);
}
function isTruthy(input) {
	return !!input;
}
function isString(input) {
	return typeof input === "string";
}
function isNumber(input) {
	return typeof input === "number";
}
function isBoolean(input) {
	return typeof input === "boolean";
}
function isBigInt(input) {
	return typeof input === "bigint";
}
function isSymbol(input) {
	return typeof input === "symbol";
}
function isPropertyKey(u) {
	return isString(u) || isNumber(u) || isSymbol(u);
}
function isFunction(input) {
	return typeof input === "function";
}
function isUndefined(input) {
	return input === void 0;
}
function isNotUndefined(input) {
	return input !== void 0;
}
function isNull(input) {
	return input === null;
}
function isNotNull(input) {
	return input !== null;
}
function isNullish(input) {
	return input === null || input === void 0;
}
function isNotNullish(input) {
	return input != null;
}
function isNever(_) {
	return false;
}
function isUnknown(_) {
	return true;
}
function isObject(input) {
	return typeof input === "object" && input !== null && !Array.isArray(input);
}
function isObjectKeyword(input) {
	return typeof input === "object" && input !== null || isFunction(input);
}
const hasProperty = dual(2, hasProperty$1);
const isTagged = dual(2, (self, tag) => hasProperty(self, "_tag") && self["_tag"] === tag);
function isError(input) {
	return input instanceof Error;
}
function isIterable(input) {
	return hasProperty(input, Symbol.iterator) || isString(input);
}
function not(self) {
	return (a) => !self(a);
}
const or = dual(2, (self, that) => (a) => self(a) || that(a));
const symbolRedactable = Symbol.for("~effect/Redactable");
const isRedactable = (u) => hasProperty(u, symbolRedactable);
function redact(u) {
	if (isRedactable(u)) return getRedacted(u);
	return u;
}
function getRedacted(redactable) {
	return redactable[symbolRedactable](globalThis["~effect/Fiber/currentFiber"]?.context ?? emptyContext$1);
}
const currentFiberTypeId = "~effect/Fiber/currentFiber";
const emptyMap = new Map();
const emptyContext$1 = {
	"~effect/Context": {},
	base: emptyMap,
	depth: 0,
	mapUnsafe: emptyMap,
	pipe() {
		return pipeArguments(this, arguments);
	}
};
function format$1(input, options) {
	if (activeDiagnostic) return activeDiagnostic(input, options?.ignoreToString === true);
	const space = options?.space ?? 0;
	const ancestors = new WeakSet();
	const gap = !space ? "" : typeof space === "number" ? " ".repeat(space) : space;
	const ind = (d) => gap.repeat(d);
	const wrap = (v, body) => {
		const ctor = v?.constructor;
		return ctor && ctor !== Object.prototype.constructor && ctor.name ? `${ctor.name}(${body})` : body;
	};
	const ownKeys = (o) => {
		try {
			return Reflect.ownKeys(o);
		} catch {
			return ["[ownKeys threw]"];
		}
	};
	function recur(v, d = 0) {
		try {
			return recurUnsafe(v, d);
		} catch {
			if (typeof v === "object" && v !== null || typeof v === "function") ancestors.delete(v);
			return "[inspection threw]";
		}
	}
	function recurUnsafe(v, d = 0) {
		if (typeof v === "string") return JSON.stringify(v);
		if (typeof v === "number" || v == null || typeof v === "boolean" || typeof v === "symbol") return Object.is(v, -0) ? "-0" : String(v);
		if (typeof v === "bigint") return String(v) + "n";
		if (typeof v === "object" || typeof v === "function") {
			if (ancestors.has(v)) return CIRCULAR;
			ancestors.add(v);
			let output;
			if (symbolRedactable in v) output = recur(getRedacted(v), d);
			else if (Array.isArray(v)) output = !gap || v.length <= 1 ? `[${v.map((x) => recur(x, d)).join(",")}]` : `[\n${ind(d + 1)}${v.map((x) => recur(x, d + 1)).join(",\n" + ind(d + 1))}\n${ind(d)}]`;
			else if (v instanceof Date) output = formatDate(v);
			else if (!options?.ignoreToString && hasProperty$1(v, "toString") && typeof v["toString"] === "function" && v["toString"] !== Object.prototype.toString && v["toString"] !== Array.prototype.toString) {
				const s = safeToString(v);
				output = v instanceof Error && v.cause !== void 0 ? `${s} (cause: ${recur(v.cause, d)})` : s;
			} else if (Symbol.iterator in v) output = `${v.constructor.name}(${recur(Array.from(v), d)})`;
			else {
				const keys = ownKeys(v);
				if (!gap || keys.length <= 1) {
					const body = `{${keys.map((k) => `${formatPropertyKey(k)}:${recur(safeGet(v, k), d)}`).join(",")}}`;
					output = wrap(v, body);
				} else {
					const body = `{\n${keys.map((k) => `${ind(d + 1)}${formatPropertyKey(k)}: ${recur(safeGet(v, k), d + 1)}`).join(",\n")}\n${ind(d)}}`;
					output = wrap(v, body);
				}
			}
			ancestors.delete(v);
			return output;
		}
		return String(v);
	}
	return recur(input, 0);
}
let activeDiagnostic;
const CIRCULAR = "[Circular]";
function formatPropertyKey(name) {
	return typeof name === "string" ? JSON.stringify(name) : String(name);
}
function formatPath(path) {
	return path.map((key) => `[${formatPropertyKey(key)}]`).join("");
}
function formatDate(date) {
	try {
		return date.toISOString();
	} catch {
		return "Invalid Date";
	}
}
function safeToString(input) {
	try {
		const s = input.toString();
		return typeof s === "string" ? s : String(s);
	} catch {
		return "[toString threw]";
	}
}
function safeGet(input, key) {
	try {
		return input[key];
	} catch {
		return "[property access threw]";
	}
}
function formatJson(input, options) {
	const ancestors = [];
	let sources;
	return JSON.stringify(input, function(key, value) {
		const original = Object.getOwnPropertyDescriptor(sources?.get(this) ?? this, key)?.value;
		const redacted = hasProperty$1(original, symbolRedactable) ? redact(original) : redact(value);
		if (typeof redacted === "bigint") return format$1(redacted);
		if (typeof redacted !== "object" || redacted === null) return redacted;
		const current = redacted instanceof Error && !hasProperty$1(redacted, "toJSON") ? {
			...redacted,
			name: redacted.name,
			message: redacted.message
		} : redacted;
		while (ancestors.length > 0 && ancestors[ancestors.length - 1] !== this) ancestors.pop();
		if (ancestors.includes(redacted)) return;
		ancestors.push(redacted);
		if (current !== redacted) ancestors.push(current);
		if (!hasGetter(current) || isJsonPrimitiveWrapper(current)) return current;
		const view = redactingView(current);
		(sources ??= new WeakMap()).set(view, current);
		ancestors.push(view);
		return view;
	}, options?.space) ?? "null";
}
const lookupGetter = Object.prototype.__lookupGetter__;
function hasGetter(object) {
	const keys = Object.getOwnPropertyNames(object);
	for (let i = 0; i < keys.length; i++) if ((lookupGetter !== void 0 ? lookupGetter.call(object, keys[i]) : Object.getOwnPropertyDescriptor(object, keys[i])?.get) !== void 0) return true;
	return false;
}
function redactingView(object) {
	const view = Array.isArray(object) ? [] : {};
	const keys = Array.isArray(object) ? Array.from({ length: object.length }, (_, i) => String(i)) : Object.keys(object);
	for (const key of keys) Object.defineProperty(view, key, {
		enumerable: true,
		get: () => {
			const value = Reflect.get(object, key);
			return Object.getOwnPropertyDescriptor(object, key)?.get !== void 0 ? redact(value) : value;
		}
	});
	return view;
}
function isJsonPrimitiveWrapper(object) {
	for (const valueOf of [
		Number.prototype.valueOf,
		Boolean.prototype.valueOf,
		String.prototype.valueOf
	]) try {
		Reflect.apply(valueOf, object, []);
		return true;
	} catch {}
	return false;
}
const NodeInspectSymbol = Symbol.for("nodejs.util.inspect.custom");
const toJson = (input) => {
	try {
		input = redact(input);
		if (hasProperty(input, "toJSON") && isFunction(input["toJSON"]) && input["toJSON"].length === 0) return input.toJSON();
		else if (Array.isArray(input)) return input.map(toJson);
		return input;
	} catch {
		return "[toJSON threw]";
	}
};
const toStringUnknown = (u, whitespace = 2) => {
	if (typeof u === "string") return u;
	try {
		return typeof u === "object" ? formatJson(u, { space: whitespace }) : format$1(u, { space: whitespace });
	} catch {
		return String(u);
	}
};
const BaseProto = {
	toJSON() {
		return toJson(this);
	},
	[NodeInspectSymbol]() {
		return this.toJSON();
	},
	toString() {
		return format$1(this.toJSON());
	}
};
var Class$1 = class {
	[NodeInspectSymbol]() {
		return this.toJSON();
	}
	toString() {
		return format$1(this.toJSON());
	}
};
const isStackTraceLimitWritable = () => {
	const desc = Object.getOwnPropertyDescriptor(Error, "stackTraceLimit");
	if (desc === void 0) return Object.isExtensible(Error);
	return Object.hasOwn(desc, "writable") ? desc.writable === true : desc.set !== void 0;
};
let canWriteStackTraceLimit = isStackTraceLimitWritable();
const getStackTraceLimit = () => Error.stackTraceLimit;
const setStackTraceLimit = (value) => {
	if (canWriteStackTraceLimit) try {
		Error.stackTraceLimit = value;
	} catch {
		canWriteStackTraceLimit = false;
	}
};
var SingleShotGen = class {
	constructor(self) {
		this.value = self;
		this.done = false;
	}
	next(a) {
		if (this.done) {
			this.value = a;
			return this;
		}
		this.done = true;
		return {
			value: this.value,
			done: false
		};
	}
};
const pickInternalCall = () => {
	const InternalTypeId = "~effect/Utils/internal";
	const standard = { [InternalTypeId]: (body) => {
		return body();
	} };
	const forced = { [InternalTypeId]: (body) => {
		try {
			return body();
		} finally {}
	} };
	const limit = getStackTraceLimit();
	if (limit === 0) return forced[InternalTypeId];
	let error;
	setStackTraceLimit(2);
	try {
		error = standard[InternalTypeId](() => new Error());
	} finally {
		setStackTraceLimit(limit);
	}
	return error.stack?.includes(InternalTypeId) === true ? standard[InternalTypeId] : forced[InternalTypeId];
};
const internalCall = pickInternalCall();
const EffectTypeId = `~effect/Effect`;
const ExitTypeId = `~effect/Exit`;
const effectVariance = {
	_A: identity,
	_E: identity,
	_R: identity
};
const identifier = `${EffectTypeId}/identifier`;
const args = `${EffectTypeId}/args`;
const evaluate = `${EffectTypeId}/evaluate`;
const contA = `${EffectTypeId}/successCont`;
const contE = `${EffectTypeId}/failureCont`;
const contAll = `${EffectTypeId}/ensureCont`;
const Yield = Symbol.for("effect/Effect/Yield");
const PipeInspectableProto = {
	pipe() {
		return pipeArguments(this, arguments);
	},
	toJSON() {
		return { ...this };
	},
	toString() {
		return format$1(this.toJSON(), {
			ignoreToString: true,
			space: 2
		});
	},
	[NodeInspectSymbol]() {
		return this.toJSON();
	}
};
const EffectProto = {
	[EffectTypeId]: effectVariance,
	...PipeInspectableProto,
	[Symbol.iterator]() {
		return new SingleShotGen(this);
	}
};
const isEffect$1 = (u) => hasProperty$1(u, EffectTypeId);
const isExit$1 = (u) => hasProperty$1(u, ExitTypeId);
const CauseTypeId = "~effect/Cause";
const CauseReasonTypeId = "~effect/Cause/Reason";
const isCause$1 = (self) => hasProperty$1(self, CauseTypeId);
const isCauseReason = (self) => hasProperty$1(self, CauseReasonTypeId);
var CauseImpl = class {
	constructor(failures) {
		this[CauseTypeId] = CauseTypeId;
		this.reasons = failures;
	}
	pipe() {
		return pipeArguments(this, arguments);
	}
	toJSON() {
		return {
			_id: "Cause",
			reasons: this.reasons.map((f) => f.toJSON())
		};
	}
	toString() {
		return `Cause(${format$1(this.reasons)})`;
	}
	[NodeInspectSymbol]() {
		return this.toJSON();
	}
	[symbol](that) {
		return isCause$1(that) && this.reasons.length === that.reasons.length && this.reasons.every((e, i) => equals$1(e, that.reasons[i]));
	}
	[symbol$1]() {
		return array(this.reasons);
	}
};
const annotationsMap = new WeakMap();
const annotateReasonMap = (reason, annotations, options) => {
	if (annotations.size === 0) return reason;
	const overwrite = options?.overwrite === true;
	const newAnnotations = new Map(reason.annotations);
	for (const [key, value] of annotations) if (overwrite || !newAnnotations.has(key)) newAnnotations.set(key, value);
	if (!overwrite && newAnnotations.size === reason.annotations.size) return reason;
	const self = Object.assign(Object.create(Object.getPrototypeOf(reason)), reason);
	self.annotations = newAnnotations;
	return self;
};
var ReasonBase = class {
	constructor(_tag, annotations, originalError) {
		if (annotations !== constEmptyAnnotations && typeof originalError === "object" && originalError !== null && annotations.size > 0) {
			const prevAnnotations = annotationsMap.get(originalError);
			if (prevAnnotations) annotations = new Map([...prevAnnotations, ...annotations]);
			annotationsMap.set(originalError, annotations);
		}
		this[CauseReasonTypeId] = CauseReasonTypeId;
		this.annotations = annotations;
		this._tag = _tag;
	}
	annotate(annotations, options) {
		return annotateReasonMap(this, annotations.mapUnsafe, options);
	}
	pipe() {
		return pipeArguments(this, arguments);
	}
	[NodeInspectSymbol]() {
		return this.toString();
	}
};
const constEmptyAnnotations = new Map();
var Fail = class extends ReasonBase {
	constructor(error, annotations = constEmptyAnnotations) {
		super("Fail", annotations, error);
		this.error = error;
	}
	toString() {
		return `Fail(${format$1(this.error)})`;
	}
	toJSON() {
		return {
			_tag: "Fail",
			error: this.error
		};
	}
	[symbol](that) {
		return isFailReason$1(that) && equals$1(this.error, that.error) && equals$1(this.annotations, that.annotations);
	}
	[symbol$1]() {
		const error = hash(this.error);
		return combine$2(combine$2(hash(this.annotations), error), string(this._tag));
	}
};
const causeFromReasons = (reasons) => new CauseImpl(reasons);
const dedupeReasons = (self, that) => {
	const buckets = new Map();
	const out = [];
	for (const reason of self.concat(that)) {
		const hash$2 = hash(reason);
		const bucket = buckets.get(hash$2);
		if (bucket === void 0) buckets.set(hash$2, [reason]);
		else if (bucket.some((previous) => equals$1(previous, reason))) continue;
		else bucket.push(reason);
		out.push(reason);
	}
	return out;
};
const causeCombine = dual(2, (self, that) => {
	if (self.reasons.length === 0) return that;
	else if (that.reasons.length === 0) return self;
	const reasons = dedupeReasons(self.reasons, that.reasons);
	return reasons.length === self.reasons.length && reasons.every((reason, i) => reason === self.reasons[i]) ? self : new CauseImpl(reasons);
});
const causeAddInterrupts = (self, interrupts) => {
	const reasons = self.reasons.slice();
	for (const reason of interrupts.reasons) if (isInterruptReason$1(reason) && !reasons.some((r) => isInterruptReason$1(r) && r.fiberId === reason.fiberId && r.annotations === reason.annotations)) reasons.push(reason);
	return reasons.length === self.reasons.length ? self : new CauseImpl(reasons);
};
const causeEmpty = new CauseImpl([]);
const causeFail = (error) => new CauseImpl([new Fail(error)]);
var Die = class extends ReasonBase {
	constructor(defect, annotations = constEmptyAnnotations) {
		super("Die", annotations, defect);
		this.defect = defect;
	}
	toString() {
		return `Die(${format$1(this.defect)})`;
	}
	toJSON() {
		return {
			_tag: "Die",
			defect: this.defect
		};
	}
	[symbol](that) {
		return isDieReason$1(that) && equals$1(this.defect, that.defect) && equals$1(this.annotations, that.annotations);
	}
	[symbol$1]() {
		const defect = hash(this.defect);
		return combine$2(combine$2(hash(this.annotations), defect), string(this._tag));
	}
};
const causeDie = (defect) => new CauseImpl([new Die(defect)]);
const causeAnnotateMap = (self, annotations, options) => {
	if (annotations.size === 0) return self;
	return new CauseImpl(self.reasons.map((f) => annotateReasonMap(f, annotations, options)));
};
const isFailReason$1 = (self) => self._tag === "Fail";
const isDieReason$1 = (self) => self._tag === "Die";
const isInterruptReason$1 = (self) => self._tag === "Interrupt";
function defaultEvaluate(_fiber) {
	return exitDie(`Effect.evaluate: Not implemented`);
}
const makePrimitiveProto = (options) => ({
	...EffectProto,
	toJSON() {
		return {
			_id: "Effect",
			op: this[identifier],
			..."~effect/Effect/args" in this ? { args: this[args] } : void 0
		};
	},
	[identifier]: options.op,
	[evaluate]: options["~effect/Effect/evaluate"] ?? defaultEvaluate,
	[contA]: options[contA],
	[contE]: options[contE],
	[contAll]: options[contAll]
});
const makePrimitive = (options) => {
	const Proto = makePrimitiveProto(options);
	const PrimitiveImpl = function(value) {
		this[args] = value;
	};
	PrimitiveImpl.prototype = Proto;
	return function(value) {
		return new PrimitiveImpl(value);
	};
};
const makeExit = (options) => {
	const opHash = string(options.op);
	const Proto = {
		[ExitTypeId]: ExitTypeId,
		_tag: options.op,
		get [options.prop]() {
			return this[args];
		},
		...EffectProto,
		[identifier]: options.op,
		[evaluate]: options[evaluate],
		toString() {
			return `${options.op}(${format$1(this[args])})`;
		},
		toJSON() {
			return {
				_id: "Exit",
				_tag: options.op,
				[options.prop]: this[args]
			};
		},
		[symbol](that) {
			return isExit$1(that) && that._tag === this._tag && equals$1(this["~effect/Effect/args"], that["~effect/Effect/args"]);
		},
		[symbol$1]() {
			return combine$2(opHash, hash(this[args]));
		}
	};
	const ExitPrimitive = function(value) {
		this[args] = value;
	};
	ExitPrimitive.prototype = Proto;
	return function(value) {
		return new ExitPrimitive(value);
	};
};
const exitSucceed = makeExit({
	op: "Success",
	prop: "value",
	[evaluate](fiber) {
		const cont = fiber.getCont(contA);
		return cont ? cont[contA](this[args], fiber, this) : fiber.yieldWith(this);
	}
});
const StackTraceKey = "effect/Cause/StackTrace";
const InterruptorStackTrace = { key: "effect/Cause/InterruptorStackTrace" };
const needsStackFrame = (cause) => {
	for (let i = 0; i < cause.reasons.length; i++) if (!cause.reasons[i].annotations.has("effect/Cause/StackTrace")) return true;
	return false;
};
const exitFailCause = makeExit({
	op: "Failure",
	prop: "cause",
	[evaluate](fiber) {
		let cause = this[args];
		let annotated = false;
		if (fiber.cache.stackFrame && needsStackFrame(cause)) {
			cause = causeAnnotateMap(cause, new Map([[StackTraceKey, fiber.cache.stackFrame]]));
			annotated = true;
		}
		let cont = fiber.getCont(contE);
		const interruptedCause = fiber._interruptedCause;
		if (interruptedCause && fiber.interruptible) {
			let skippedHandler = false;
			while (cont && fiber.interruptible) {
				skippedHandler ||= identifier in cont;
				cont = fiber.getCont(contE);
			}
			if (skippedHandler) cause = causeFromReasons(cause.reasons.filter((reason) => reason._tag !== "Fail"));
			cause = causeAddInterrupts(cause, interruptedCause);
			annotated = true;
		}
		return cont ? cont[contE](cause, fiber, annotated ? void 0 : this) : fiber.yieldWith(annotated ? exitFailCause(cause) : this);
	}
});
const exitFail = (e) => exitFailCause(causeFail(e));
const exitDie = (defect) => exitFailCause(causeDie(defect));
const withFiber$1 = makePrimitive({
	op: "WithFiber",
	[evaluate](fiber) {
		return this[args](fiber);
	}
});
const withFiberSucceed = makePrimitive({
	op: "WithFiberSucceed",
	[evaluate](fiber) {
		const value = this[args](fiber);
		const cont = fiber.getCont(contA);
		return cont ? cont[contA](value, fiber) : fiber.yieldWith(exitSucceed(value));
	}
});
const YieldableError = function() {
	class YieldableError extends globalThis.Error {}
	const proto = makePrimitiveProto({
		op: "YieldableError",
		[evaluate]() {
			return exitFail(this);
		}
	});
	delete proto.toString;
	Object.assign(YieldableError.prototype, proto);
	return YieldableError;
}();
const Error$2 = function() {
	const plainArgsSymbol = Symbol.for("effect/Data/Error/plainArgs");
	return class Base extends YieldableError {
		constructor(args) {
			super(args?.message, args?.cause ? { cause: args.cause } : void 0);
			if (args) {
				assignProperties(this, args);
				Object.defineProperty(this, plainArgsSymbol, {
					value: args,
					enumerable: false
				});
			}
		}
		toJSON() {
			return {
				...this[plainArgsSymbol],
				...this
			};
		}
	};
}();
const TaggedError$1 = (tag) => {
	class Base extends Error$2 {
		_tag = tag;
	}
	Base.prototype.name = tag;
	return Base;
};
const NoSuchElementErrorTypeId = "~effect/Cause/NoSuchElementError";
var NoSuchElementError = class extends TaggedError$1("NoSuchElementError") {
	[NoSuchElementErrorTypeId] = NoSuchElementErrorTypeId;
	constructor(message) {
		super({ message });
	}
};
const DoneTypeId = "~effect/Cause/Done";
const isDone$1 = (u) => hasProperty$1(u, DoneTypeId);
const DoneVoid = {
	[DoneTypeId]: DoneTypeId,
	_tag: "Done",
	value: void 0
};
const Done$1 = (value) => {
	if (value === void 0) return DoneVoid;
	return {
		[DoneTypeId]: DoneTypeId,
		_tag: "Done",
		value
	};
};
const doneVoid = exitFail(DoneVoid);
const done$2 = (value) => {
	if (value === void 0) return doneVoid;
	return exitFail(Done$1(value));
};
const Prototype = (options) => makePrimitiveProto({
	op: options.label,
	[evaluate]: options.evaluate
});
const SchedulerKey = "effect/Scheduler";
const MaxOpsBeforeYieldKey = "effect/Scheduler/MaxOpsBeforeYield";
const PreventSchedulerYieldKey = "effect/Scheduler/PreventSchedulerYield";
const TracerKey$1 = "effect/Tracer";
const ParentSpanKey$1 = "effect/Tracer/ParentSpan";
const TracerEnabledKey = "effect/References/TracerEnabled";
const CurrentStackFrameKey = "effect/References/CurrentStackFrame";
const CurrentLogLevelKey = "effect/References/CurrentLogLevel";
const MinimumLogLevelKey = "effect/References/MinimumLogLevel";
const FiberRuntimeMetricsKey = "effect/Metric/FiberRuntimeMetrics";
const SupervisorKey = "effect/Supervisor";
const defaultMinimumLogLevel = "Info";
const fiberCachedKeys = new Set([
	SchedulerKey,
	TracerKey$1,
	TracerEnabledKey,
	ParentSpanKey$1,
	CurrentLogLevelKey,
	MinimumLogLevelKey,
	CurrentStackFrameKey,
	FiberRuntimeMetricsKey,
	SupervisorKey,
	MaxOpsBeforeYieldKey,
	PreventSchedulerYieldKey
]);
const make$6 = (isEquivalent) => (self, that) => self === that || isEquivalent(self, that);
const isStrictEquivalent = (x, y) => x === y;
const strictEqual = () => isStrictEquivalent;
function Tuple(elements) {
	return make$6((self, that) => {
		if (self.length !== that.length) return false;
		for (let i = 0; i < self.length; i++) if (!elements[i](self[i], that[i])) return false;
		return true;
	});
}
function Array_(item) {
	return make$6((self, that) => {
		if (self.length !== that.length) return false;
		for (let i = 0; i < self.length; i++) if (!item(self[i], that[i])) return false;
		return true;
	});
}
const TypeId$7 = "~effect/Option";
const CommonProto$1 = {
	[TypeId$7]: { _A: (_) => _ },
	...PipeInspectableProto,
	[Symbol.iterator]() {
		return new SingleShotGen(this);
	}
};
const SomeProto = Object.defineProperty(Object.assign(Object.create(CommonProto$1), {
	_tag: "Some",
	_op: "Some",
	[symbol](that) {
		return isOption$1(that) && isSome$1(that) && equals$1(this.value, that.value);
	},
	[symbol$1]() {
		return combine$1(hash(this._tag))(hash(this.value));
	},
	toString() {
		return `some(${format$1(this.value)})`;
	},
	toJSON() {
		return {
			_id: "Option",
			_tag: this._tag,
			value: toJson(this.value)
		};
	}
}), "valueOrUndefined", { get() {
	return this.value;
} });
const NoneHash = hash("None");
const NoneProto = Object.assign(Object.create(CommonProto$1), {
	_tag: "None",
	_op: "None",
	valueOrUndefined: void 0,
	[symbol](that) {
		return isOption$1(that) && isNone$1(that);
	},
	[symbol$1]() {
		return NoneHash;
	},
	toString() {
		return `none()`;
	},
	toJSON() {
		return {
			_id: "Option",
			_tag: this._tag
		};
	}
});
const isOption$1 = (input) => hasProperty(input, TypeId$7);
const isNone$1 = (fa) => fa._tag === "None";
const isSome$1 = (fa) => fa._tag === "Some";
const none$1 = Object.create(NoneProto);
const SomeImpl = function(value) {
	this.value = value;
};
SomeImpl.prototype = SomeProto;
const some$2 = (value) => new SomeImpl(value);
const TypeId$6 = "~effect/Result";
const CommonProto = {
	[TypeId$6]: {
		_A: (_) => _,
		_E: (_) => _
	},
	...PipeInspectableProto,
	[Symbol.iterator]() {
		return new SingleShotGen(this);
	}
};
const SuccessProto = Object.assign(Object.create(CommonProto), {
	_tag: "Success",
	_op: "Success",
	[symbol](that) {
		return isResult$1(that) && isSuccess$2(that) && equals$1(this.success, that.success);
	},
	[symbol$1]() {
		return combine$1(hash(this._tag))(hash(this.success));
	},
	toString() {
		return `success(${format$1(this.success)})`;
	},
	toJSON() {
		return {
			_id: "Result",
			_tag: this._tag,
			success: toJson(this.success)
		};
	}
});
const FailureProto = Object.assign(Object.create(CommonProto), {
	_tag: "Failure",
	_op: "Failure",
	[symbol](that) {
		return isResult$1(that) && isFailure$2(that) && equals$1(this.failure, that.failure);
	},
	[symbol$1]() {
		return combine$1(hash(this._tag))(hash(this.failure));
	},
	toString() {
		return `failure(${format$1(this.failure)})`;
	},
	toJSON() {
		return {
			_id: "Result",
			_tag: this._tag,
			failure: toJson(this.failure)
		};
	}
});
const isResult$1 = (input) => hasProperty(input, TypeId$6);
const isFailure$2 = (result) => result._tag === "Failure";
const isSuccess$2 = (result) => result._tag === "Success";
const FailureImpl = function(failure) {
	this.failure = failure;
};
FailureImpl.prototype = FailureProto;
const fail$6 = (failure) => new FailureImpl(failure);
const SuccessImpl = function(success) {
	this.success = success;
};
SuccessImpl.prototype = SuccessProto;
const succeed$6 = (success) => new SuccessImpl(success);
const getSuccess$1 = (self) => isFailure$2(self) ? none$1 : some$2(self.success);
function make$5(compare) {
	return (self, that) => self === that ? 0 : compare(self, that);
}
const String$1 = make$5((self, that) => self < that ? -1 : 1);
const Number$1 = make$5((self, that) => {
	if (globalThis.Number.isNaN(self) && globalThis.Number.isNaN(that)) return 0;
	if (globalThis.Number.isNaN(self)) return -1;
	if (globalThis.Number.isNaN(that)) return 1;
	return self < that ? -1 : 1;
});
const BigInt$1 = make$5((self, that) => self < that ? -1 : 1);
function flip(O) {
	return make$5((self, that) => O(that, self));
}
function combineAll(collection) {
	const orders = Array.from(collection);
	return make$5((a1, a2) => {
		let out = 0;
		for (const O of orders) {
			out = O(a1, a2);
			if (out !== 0) return out;
		}
		return out;
	});
}
const mapInput = dual(2, (self, f) => make$5((b1, b2) => self(f(b1), f(b2))));
const Date$1 = mapInput(Number$1, (date) => date.getTime());
const isLessThan = (O) => dual(2, (self, that) => O(self, that) === -1);
const isGreaterThan = (O) => dual(2, (self, that) => O(self, that) === 1);
const isLessThanOrEqualTo = (O) => dual(2, (self, that) => O(self, that) !== 1);
const isGreaterThanOrEqualTo = (O) => dual(2, (self, that) => O(self, that) !== -1);
const min$2 = (O) => dual(2, (self, that) => self === that || O(self, that) < 1 ? self : that);
const max$1 = (O) => dual(2, (self, that) => self === that || O(self, that) > -1 ? self : that);
const none = () => none$1;
const some$1 = some$2;
const isOption = isOption$1;
const isNone = isNone$1;
const isSome = isSome$1;
const match$6 = dual(2, (self, { onNone, onSome }) => isNone(self) ? onNone() : onSome(self.value));
const getOrElse = dual(2, (self, onNone) => isNone(self) ? onNone() : self.value);
const orElse = dual(2, (self, that) => isNone(self) ? that() : self);
const firstSomeOf = (collection) => {
	let out = none();
	for (out of collection) if (isSome(out)) return out;
	return out;
};
const fromNullishOr$2 = (a) => a == null ? none() : some$1(a);
const fromUndefinedOr = (a) => a === void 0 ? none() : some$1(a);
const fromNullOr = (a) => a === null ? none() : some$1(a);
const getOrUndefined$1 = getOrElse(constUndefined);
const liftThrowable = (f) => (...a) => {
	try {
		return some$1(f(...a));
	} catch {
		return none();
	}
};
const map$5 = dual(2, (self, f) => isNone(self) ? none() : some$1(f(self.value)));
const flatMap$5 = dual(2, (self, f) => isNone(self) ? none() : f(self.value));
const flatMapNullishOr = dual(2, (self, f) => isNone(self) ? none() : fromNullishOr$2(f(self.value)));
const flatten$2 = flatMap$5(identity);
const all$3 = (input) => {
	if (Symbol.iterator in input) {
		const out = [];
		for (const o of input) {
			if (isNone(o)) return none();
			out.push(o.value);
		}
		return some$1(out);
	}
	const fields = input;
	const out = {};
	for (const key of ownEnumerableKeys(fields)) {
		const o = fields[key];
		if (isNone(o)) return none();
		assignProperty(out, key, o.value);
	}
	return some$1(out);
};
const toArray = (self) => isNone(self) ? [] : [self.value];
const filter$3 = dual(2, (self, predicate) => isNone(self) ? none() : predicate(self.value) ? some$1(self.value) : none());
const liftPredicate = dual(2, (b, predicate) => predicate(b) ? some$1(b) : none());
const containsWith$1 = (isEquivalent) => dual(2, (self, a) => isNone(self) ? false : isEquivalent(self.value, a));
const contains$1 = containsWith$1(asEquivalence());
const exists = dual(2, (self, refinement) => isNone(self) ? false : refinement(self.value));
const ServiceTypeId = "~effect/Context/Service";
const Service = function() {
	function KeyClass() {}
	const self = KeyClass;
	Object.setPrototypeOf(self, ServiceProto);
	const init = (key, options) => {
		self.key = key;
		if (options?.defaultValue) {
			self[ReferenceTypeId] = ReferenceTypeId;
			self.defaultValue = options.defaultValue;
		}
		if (options?.make) self.make = options.make;
		if (options?.fiberCached) fiberCachedKeys.add(key);
		return self;
	};
	return arguments.length > 0 ? init(arguments[0], arguments[1]) : init;
};
const ServiceProto = Object.assign({ [ServiceTypeId]: ServiceTypeId }, Prototype({
	label: "Service",
	evaluate(fiber) {
		return exitSucceed(get$1(fiber.context, this));
	}
}), {
	toJSON() {
		return {
			_id: "Service",
			key: this.key
		};
	},
	of(self) {
		return self;
	},
	context(self) {
		return make$4(this, self);
	},
	use(f) {
		return withFiber$1((fiber) => f(get$1(fiber.context, this)));
	},
	useSync(f) {
		return withFiber$1((fiber) => exitSucceed(f(get$1(fiber.context, this))));
	}
});
const ReferenceTypeId = "~effect/Context/Reference";
const TypeId$5 = "~effect/Context";
const FlattenAfterBaseHits = 8;
const makeFlat = (cacheRoot, base, maxDepth) => {
	const self = Object.create(Proto);
	self.cacheRoot = cacheRoot ?? {};
	self.base = base;
	self.depth = 0;
	self.maxDepth = maxDepth;
	return self;
};
const makeOverlay = (cacheRoot, base, overlay, depth, maxDepth) => {
	const self = Object.create(OverlayProto);
	self.cacheRoot = cacheRoot ?? {};
	self.base = base;
	self.overlay = overlay;
	self.depth = depth;
	self._flat = void 0;
	self.baseHits = 0;
	self.maxDepth = maxDepth;
	return self;
};
const applyOverlays = (map, overlay) => {
	if (!overlay) return;
	applyOverlays(map, overlay.parent);
	map.set(overlay.key, overlay.value);
};
const replaceOverlay = (overlay, key, value) => {
	let target = overlay;
	while (target !== void 0 && target.key !== key) target = target.parent;
	if (target === void 0) return void 0;
	const replaced = {
		key,
		value,
		parent: target.parent
	};
	let head;
	let tail;
	for (let node = overlay; node !== target; node = node.parent) {
		const copy = {
			key: node.key,
			value: node.value,
			parent: replaced
		};
		if (tail === void 0) head = copy;
		else tail.parent = copy;
		tail = copy;
	}
	return head ?? replaced;
};
const flatten$1 = (self) => {
	if (self._flat) return self._flat;
	if (!self.overlay) return self._flat = self.base;
	const map = new Map(self.base);
	applyOverlays(map, self.overlay);
	return self._flat = map;
};
const copyMap = (self) => {
	const map = new Map(self._flat ?? self.base);
	if (!self._flat) applyOverlays(map, self.overlay);
	return map;
};
const withFlat = (self, f) => {
	const map = copyMap(self);
	f(map);
	return makeFlat(void 0, map, self.maxDepth);
};
const notFound = Symbol();
const lookup = (self, key) => {
	const impl = self;
	if (impl.overlay !== void 0) return overlayLookup(impl, key);
	const value = impl.base.get(key);
	return value === void 0 && !impl.base.has(key) ? notFound : value;
};
const overlayLookup = (self, key) => {
	for (let overlay = self.overlay; overlay; overlay = overlay.parent) if (overlay.key === key) return overlay.value;
	const value = self.base.get(key);
	if (value === void 0 && !self.base.has(key)) return notFound;
	if (++self.baseHits >= self.base.size && self.baseHits >= FlattenAfterBaseHits) {
		self.base = self.mapUnsafe;
		self.overlay = void 0;
		self.depth = 0;
	}
	return value;
};
const makeUnsafe$2 = (mapUnsafe, options) => {
	const maxDepth = options?.maxDepth;
	return makeFlat(void 0, mapUnsafe, Number.isInteger(maxDepth) && maxDepth >= 0 ? maxDepth : 8);
};
const Proto = {
	get mapUnsafe() {
		return this.base;
	},
	...PipeInspectableProto,
	[TypeId$5]: { _Services: identity },
	toJSON() {
		return {
			_id: "Context",
			services: Array.from(this.mapUnsafe, ([key, value]) => ({
				key,
				value
			}))
		};
	},
	[symbol](that) {
		if (!isContext(that)) return false;
		const self = this.mapUnsafe;
		const other = that.mapUnsafe;
		if (self.size !== other.size) return false;
		for (const [key, value] of self) if (!other.has(key) || !equals$1(value, other.get(key))) return false;
		return true;
	},
	[symbol$1]() {
		return number(this.mapUnsafe.size);
	}
};
const OverlayProto = Object.create(Proto, { mapUnsafe: {
	get() {
		return flatten$1(this);
	},
	enumerable: true,
	configurable: true
} });
const hasSameCache = (self, that) => self.cacheRoot === that.cacheRoot;
const isContext = (u) => hasProperty$1(u, TypeId$5);
const isReference = (u) => !!u[ReferenceTypeId];
const empty$1 = () => emptyContext;
const emptyContext = makeUnsafe$2(new Map());
const make$4 = (key, service) => makeUnsafe$2(new Map().set(key.key, service));
const add = dual(3, (self, key, service) => addUnsafe(self, key.key, service));
const addUnsafe = (self, key, service) => {
	const impl = self;
	const cacheRoot = fiberCachedKeys.has(key) ? void 0 : impl.cacheRoot;
	const overlay = replaceOverlay(impl.overlay, key, service);
	if (overlay !== void 0) return makeOverlay(cacheRoot, impl.base, overlay, impl.depth, impl.maxDepth);
	if (impl.depth >= impl.maxDepth) {
		const map = copyMap(impl);
		map.set(key, service);
		return makeFlat(cacheRoot, map, impl.maxDepth);
	}
	return makeOverlay(cacheRoot, impl.base, {
		key,
		value: service,
		parent: impl.overlay
	}, impl.depth + 1, impl.maxDepth);
};
const getOrUndefined = dual(2, (self, key) => getOrUndefinedUnsafe(self, key.key));
const getOrUndefinedUnsafe = (self, key) => {
	const value = lookup(self, key);
	return value === notFound ? void 0 : value;
};
const getUnsafe$1 = dual(2, (self, service) => {
	const value = lookup(self, service.key);
	if (value === notFound) {
		if (isReference(service)) return getDefaultValue(service);
		throw serviceNotFoundError(service);
	}
	return value;
});
const get$1 = getUnsafe$1;
const defaultValueCacheKey = "~effect/Context/defaultValue";
const getDefaultValue = (ref) => {
	if (defaultValueCacheKey in ref) return ref[defaultValueCacheKey];
	return ref[defaultValueCacheKey] = ref.defaultValue();
};
const getReferenceUnsafe = (self, ref) => {
	const value = lookup(self, ref.key);
	return value === notFound ? getDefaultValue(ref) : value;
};
const ServiceNotFoundErrorTypeId = "~effect/Context/ServiceNotFoundError";
const serviceNotFoundError = (service) => {
	const error = Object.assign(new Error(`Service not found${service.key ? `: ${service.key}` : ""}`), { key: service.key });
	Object.defineProperty(error, ServiceNotFoundErrorTypeId, { value: ServiceNotFoundErrorTypeId });
	if (error.stack) {
		const lines = error.stack.split("\n");
		lines.splice(1, 3);
		error.stack = lines.join("\n");
	}
	return error;
};
const getOption = dual(2, (self, service) => {
	const value = lookup(self, service.key);
	if (value !== notFound) return some$1(value);
	return isReference(service) ? some$1(getDefaultValue(service)) : none();
});
const merge$1 = dual(2, (self, that) => {
	const impl = self;
	if (impl.overlay === void 0 && impl.base.size === 0) return that;
	const right = that.mapUnsafe;
	if (right.size === 0) return self;
	let cacheRoot = isContext(impl.cacheRoot) ? void 0 : impl.cacheRoot;
	if (right.size <= impl.maxDepth) {
		let overlay = impl.overlay;
		let depth = impl.depth;
		for (const [key, value] of right) {
			if (fiberCachedKeys.has(key)) cacheRoot = void 0;
			if (impl.base.has(key)) {
				overlay = void 0;
				break;
			}
			const replaced = replaceOverlay(overlay, key, value);
			if (replaced) overlay = replaced;
			else if (depth < impl.maxDepth) {
				overlay = {
					key,
					value,
					parent: overlay
				};
				depth++;
			} else {
				overlay = void 0;
				break;
			}
		}
		if (overlay) return makeOverlay(cacheRoot, impl.base, overlay, depth, impl.maxDepth);
	}
	const map = copyMap(impl);
	right.forEach((value, key) => {
		if (fiberCachedKeys.has(key)) cacheRoot = void 0;
		map.set(key, value);
	});
	return makeFlat(cacheRoot, map, impl.maxDepth);
});
const mergeAll$1 = (...ctxs) => {
	const map = new Map();
	for (let i = 0; i < ctxs.length; i++) ctxs[i].mapUnsafe.forEach((value, key) => {
		map.set(key, value);
	});
	return makeUnsafe$2(map);
};
const omit = (...keys) => (self) => withFlat(self, (map) => {
	for (let i = 0; i < keys.length; i++) map.delete(keys[i].key);
});
const Reference = Service;
const isArrayNonEmpty$1 = (self) => self.length > 0;
const normalize = (n) => n > 0 ? Math.floor(n) : 0;
const normalizeNonEmpty = (n) => Math.max(1, normalize(n));
const succeed$5 = succeed$6;
const fail$5 = fail$6;
const try_$2 = (evaluate) => {
	if (isFunction(evaluate)) try {
		return succeed$5(evaluate());
	} catch (e) {
		return fail$5(e);
	}
	else try {
		return succeed$5(evaluate.try());
	} catch (e) {
		return fail$5(evaluate.catch(e));
	}
};
const isResult = isResult$1;
const isFailure$1 = isFailure$2;
const isSuccess$1 = isSuccess$2;
const getSuccess = getSuccess$1;
const map$4 = dual(2, (self, f) => isSuccess$1(self) ? succeed$5(f(self.success)) : self);
const match$5 = dual(2, (self, { onFailure, onSuccess }) => isFailure$1(self) ? onFailure(self.failure) : onSuccess(self.success));
const merge = match$5({
	onFailure: identity,
	onSuccess: identity
});
const getOrThrow = dual(2, (self, onFailure) => {
	if (isSuccess$1(self)) return self.success;
	throw onFailure(self.failure);
})(identity);
const flatMap$4 = dual(2, (self, f) => isFailure$1(self) ? fail$5(self.failure) : f(self.success));
const all$2 = (input) => {
	if (Symbol.iterator in input) {
		const out = [];
		for (const e of input) {
			if (isFailure$1(e)) return e;
			out.push(e.success);
		}
		return succeed$5(out);
	}
	const fields = input;
	const out = {};
	for (const key of ownEnumerableKeys(fields)) {
		const e = fields[key];
		if (isFailure$1(e)) return e;
		assignProperty(out, key, e.success);
	}
	return succeed$5(out);
};
const make$3 = (...elements) => elements;
const makeEquivalence$1 = Tuple;
const findFirst$1 = dual(2, (self, f) => {
	let i = 0;
	for (const a of self) {
		const o = f(a, i);
		if (isBoolean(o)) {
			if (o) return some$1(a);
		} else if (isSome(o)) return o;
		i++;
	}
	return none();
});
const Array$1 = globalThis.Array;
const fromIterable = (collection) => Array$1.isArray(collection) ? collection : Array$1.from(collection);
const ensure = (self) => Array$1.isArray(self) ? self : [self];
const match$4 = dual(2, (self, { onEmpty, onNonEmpty }) => isReadonlyArrayNonEmpty(self) ? onNonEmpty(self) : onEmpty());
const matchLeft = dual(2, (self, { onEmpty, onNonEmpty }) => isReadonlyArrayNonEmpty(self) ? onNonEmpty(headNonEmpty(self), tailNonEmpty(self)) : onEmpty());
const prepend = dual(2, (self, head) => [head, ...self]);
const append = dual(2, (self, last) => [...self, last]);
const scan = dual(3, (self, b, f) => {
	const out = [b];
	let i = 0;
	for (const a of self) {
		out[i + 1] = f(out[i], a);
		i++;
	}
	return out;
});
const isArray = Array$1.isArray;
const isArrayEmpty = (self) => self.length === 0;
const isReadonlyArrayEmpty = isArrayEmpty;
const isArrayNonEmpty = isArrayNonEmpty$1;
const isReadonlyArrayNonEmpty = isArrayNonEmpty$1;
function isCanonicalArrayIndex(key) {
	const index = Number(key);
	return String(index) === key && Number.isInteger(index) && index >= 0 && index < 2 ** 32 - 1;
}
function isOutOfBounds(i, as) {
	return !Number.isFinite(i) || i < 0 || i >= as.length;
}
const get = dual(2, (self, index) => {
	const i = Math.floor(index);
	return isOutOfBounds(i, self) ? none() : some$1(self[i]);
});
const getUnsafe = dual(2, (self, index) => {
	const i = Math.floor(index);
	if (isOutOfBounds(i, self)) throw new Error(`Index out of bounds: ${i}`);
	return self[i];
});
const head = get(0);
const headNonEmpty = getUnsafe(0);
const last = (self) => isReadonlyArrayNonEmpty(self) ? some$1(lastNonEmpty(self)) : none();
const lastNonEmpty = (self) => self[self.length - 1];
const tailNonEmpty = (self) => self.slice(1);
const clampCount = (n, length) => Math.min(normalize(n), length);
const take = dual(2, (self, n) => {
	const input = fromIterable(self);
	return input.slice(0, clampCount(n, input.length));
});
const drop = dual(2, (self, n) => {
	const input = fromIterable(self);
	return input.slice(clampCount(n, input.length), input.length);
});
const findFirstIndex = dual(2, (self, predicate) => {
	let i = 0;
	for (const a of self) {
		if (predicate(a, i)) return some$1(i);
		i++;
	}
	return none();
});
const findFirst = findFirst$1;
const findLast = dual(2, (self, f) => {
	const input = fromIterable(self);
	for (let i = input.length - 1; i >= 0; i--) {
		const a = input[i];
		const o = f(a, i);
		if (typeof o === "boolean") {
			if (o) return some$1(a);
		} else if (isSome(o)) return o;
	}
	return none();
});
const sort = dual(2, (self, O) => {
	const out = Array$1.from(self);
	return out.includes(void 0) ? sortWith(out, identity, O) : out.sort(O);
});
const sortWith = dual(3, (self, f, order) => Array$1.from(self).map((a) => [a, f(a)]).sort(([, a], [, b]) => order(a, b)).map(([_]) => _));
const sortBy = (...orders) => {
	const sortByAll = sort(combineAll(orders));
	return (self) => {
		const input = fromIterable(self);
		if (isReadonlyArrayNonEmpty(input)) return sortByAll(input);
		return [];
	};
};
const zip = dual(2, (self, that) => zipWith$2(self, that, make$3));
const zipWith$2 = dual(3, (self, that, f) => {
	const as = fromIterable(self);
	const bs = fromIterable(that);
	if (isReadonlyArrayNonEmpty(as) && isReadonlyArrayNonEmpty(bs)) {
		const out = [f(headNonEmpty(as), headNonEmpty(bs))];
		const len = Math.min(as.length, bs.length);
		for (let i = 1; i < len; i++) out[i] = f(as[i], bs[i]);
		return out;
	}
	return [];
});
const containsWith = (isEquivalent) => dual(2, (self, a) => {
	for (const i of self) if (isEquivalent(a, i)) return true;
	return false;
});
const contains = containsWith(asEquivalence());
const groupBy = dual(2, (self, f) => {
	const out = {};
	for (const a of self) {
		const k = f(a);
		if (Object.hasOwn(out, k)) out[k].push(a);
		else assignProperty(out, k, [a]);
	}
	return out;
});
const hashBucketsAdd = (buckets, value) => {
	const hash$1 = hash(value);
	const bucket = buckets.get(hash$1);
	if (bucket === void 0) {
		buckets.set(hash$1, [value]);
		return true;
	}
	for (const previous of bucket) if (equals$1(previous, value)) return false;
	bucket.push(value);
	return true;
};
const empty = () => [];
const of = (a) => [a];
const map$3 = dual(2, (self, f) => self.map(f));
const flatMap$3 = dual(2, (self, f) => {
	if (isReadonlyArrayEmpty(self)) return [];
	const out = [];
	for (let i = 0; i < self.length; i++) {
		const inner = f(self[i], i);
		for (let j = 0; j < inner.length; j++) out.push(inner[j]);
	}
	return out;
});
const flatten = flatMap$3(identity);
const getSomes = (self) => {
	const out = [];
	for (const a of self) if (isSome(a)) out.push(a.value);
	return out;
};
const filter$2 = dual(2, (self, predicate) => {
	const as = fromIterable(self);
	const out = [];
	for (let i = 0; i < as.length; i++) if (predicate(as[i], i)) out.push(as[i]);
	return out;
});
const reduce = dual(3, (self, b, f) => fromIterable(self).reduce((b, a, i) => f(b, a, i), b));
const every = dual(2, (self, refinement) => self.every(refinement));
const some = dual(2, (self, predicate) => self.some(predicate));
const makeEquivalence = Array_;
const dedupeWith = dual(2, (self, isEquivalent) => {
	const out = [];
	next: for (const r of fromIterable(self)) {
		for (let i = 0; i < out.length; i++) if (isEquivalent(r, out[i])) continue next;
		out.push(r);
	}
	return out;
});
const dedupe = (self) => {
	const input = fromIterable(self);
	if (input.length < 2) return [...input];
	const buckets = new Map();
	const out = [];
	for (const value of input) if (hashBucketsAdd(buckets, value)) out.push(value);
	return out;
};
const join = dual(2, (self, sep) => fromIterable(self).join(sep));
const TypeId$4 = "~effect/Duration";
const bigint0$1 = BigInt(0);
const bigint1 = BigInt(1);
const bigint2 = BigInt(2);
const bigint10 = BigInt(10);
const bigint24 = BigInt(24);
const bigint60 = BigInt(60);
const bigint1e3 = BigInt(1e3);
const bigint1e6 = BigInt(1e6);
const bigint1e9 = BigInt(1e9);
const bigintNanosPerMinute = BigInt(6e10);
const bigintNanosPerHour = BigInt(36e11);
const bigintNanosPerDay = BigInt(864e11);
const bigintNanosPerWeek = BigInt(6048e11);
const roundTiesAwayFromZero = (input) => BigInt(Math.sign(input) * Math.round(Math.abs(input)));
const roundMillisToNanos = (millis) => Number.isInteger(millis) ? BigInt(millis) * bigint1e6 : roundTiesAwayFromZero(millis * 1e6);
const fromNanosNumber = (nanos) => make$2(Number.isFinite(nanos) ? roundTiesAwayFromZero(nanos) : nanos);
const nanosToUnit = (nanos, divisor) => {
	const value = Number(nanos);
	if (Number.isFinite(value)) return value / divisor;
	const scale = BigInt(divisor);
	return Number(nanos / scale) + Number(nanos % scale) / divisor;
};
const parseNanos = (input, scale) => {
	const decimalIndex = input.indexOf(".");
	if (decimalIndex === -1) return BigInt(input) * scale;
	const isNegative = input[0] === "-";
	const fractional = input.slice(decimalIndex + 1);
	const fractionalScale = bigint10 ** BigInt(fractional.length);
	const scaled = (BigInt(input.slice(isNegative ? 1 : 0, decimalIndex)) * fractionalScale + BigInt(fractional)) * scale;
	return divideTiesAwayFromZero(isNegative ? -scaled : scaled, fractionalScale);
};
const divideTiesAwayFromZero = (numerator, denominator) => {
	const absolute = numerator < bigint0$1 ? -numerator : numerator;
	const rounded = absolute / denominator + (absolute % denominator * bigint2 >= denominator ? bigint1 : bigint0$1);
	return numerator < bigint0$1 ? -rounded : rounded;
};
const toDyadic = (input) => {
	let denominator = bigint1;
	while (!Number.isInteger(input)) {
		input *= 2;
		denominator *= bigint2;
	}
	return [BigInt(input), denominator];
};
const divideNanos = (nanos, by) => {
	if (Number.isInteger(by)) return make$2(nanos / BigInt(by));
	const [numerator, denominator] = toDyadic(by);
	return make$2(numerator < bigint0$1 ? divideTiesAwayFromZero(-nanos * denominator, -numerator) : divideTiesAwayFromZero(nanos * denominator, numerator));
};
const fromMillisString = (input, scale) => {
	const millis = Number(input) * scale;
	if (!Number.isFinite(millis)) return make$2(millis);
	const nanos = parseNanos(input, BigInt(scale) * bigint1e6);
	return make$2(Number.isInteger(millis) && BigInt(millis) * bigint1e6 === nanos ? millis : nanos);
};
const DURATION_REGEXP = /^(-?\d+(?:\.\d+)?)\s+(nanos?|micros?|millis?|seconds?|minutes?|hours?|days?|weeks?)$/;
const fromInputUnsafe = (input) => {
	switch (typeof input) {
		case "number": return millis(input);
		case "bigint": return nanos(input);
		case "string": {
			if (input === "Infinity") return infinity;
			if (input === "-Infinity") return negativeInfinity;
			const match = DURATION_REGEXP.exec(input);
			if (!match) break;
			const [_, valueStr, unit] = match;
			if (unit === "nano" || unit === "nanos") return nanos(parseNanos(valueStr, bigint1));
			if (unit === "micro" || unit === "micros") return nanos(parseNanos(valueStr, bigint1e3));
			switch (unit) {
				case "milli":
				case "millis": return fromMillisString(valueStr, 1);
				case "second":
				case "seconds": return fromMillisString(valueStr, 1e3);
				case "minute":
				case "minutes": return fromMillisString(valueStr, 6e4);
				case "hour":
				case "hours": return fromMillisString(valueStr, 36e5);
				case "day":
				case "days": return fromMillisString(valueStr, 864e5);
				case "week":
				case "weeks": return fromMillisString(valueStr, 6048e5);
			}
			break;
		}
		case "object": {
			if (input === null) break;
			if (TypeId$4 in input) return input;
			if (Array.isArray(input)) {
				if (input.length !== 2 || !input.every(isNumber)) return invalid(input);
				if (Number.isNaN(input[0]) || Number.isNaN(input[1])) return zero;
				if (input[0] === -1e400 || input[1] === -1e400) return negativeInfinity;
				if (input[0] === 1e400 || input[1] === 1e400) return infinity;
				const nanos = input[0] * 1e9 + input[1];
				return Number.isFinite(nanos) && Number.isInteger(input[0]) && Number.isInteger(input[1]) ? make$2(BigInt(input[0]) * bigint1e9 + BigInt(input[1])) : fromNanosNumber(nanos);
			}
			const obj = input;
			let millis = 0;
			if (obj.weeks) millis += obj.weeks * 6048e5;
			if (obj.days) millis += obj.days * 864e5;
			if (obj.hours) millis += obj.hours * 36e5;
			if (obj.minutes) millis += obj.minutes * 6e4;
			if (obj.seconds) millis += obj.seconds * 1e3;
			if (obj.milliseconds) millis += obj.milliseconds;
			if (!obj.microseconds && !obj.nanoseconds) {
				if (!Number.isFinite(millis)) return make$2(millis);
				const exact = sumObjectNanos(obj);
				return exact === void 0 || BigInt(millis) * bigint1e6 === exact ? make$2(millis) : make$2(exact);
			}
			const nanos = millis * 1e6 + (obj.microseconds ?? 0) * 1e3 + (obj.nanoseconds ?? 0);
			const exact = Number.isFinite(nanos) ? sumObjectNanos(obj) : void 0;
			return exact === void 0 ? fromNanosNumber(nanos) : make$2(exact);
		}
	}
	return invalid(input);
};
const isIntegerOrUnset = (n) => !n || Number.isInteger(n);
const sumObjectNanos = (obj) => {
	if (!isIntegerOrUnset(obj.weeks) || !isIntegerOrUnset(obj.days) || !isIntegerOrUnset(obj.hours) || !isIntegerOrUnset(obj.minutes) || !isIntegerOrUnset(obj.seconds) || !isIntegerOrUnset(obj.milliseconds) || !isIntegerOrUnset(obj.microseconds) || !isIntegerOrUnset(obj.nanoseconds)) return void 0;
	let nanos = bigint0$1;
	if (obj.weeks) nanos += BigInt(obj.weeks) * bigintNanosPerWeek;
	if (obj.days) nanos += BigInt(obj.days) * bigintNanosPerDay;
	if (obj.hours) nanos += BigInt(obj.hours) * bigintNanosPerHour;
	if (obj.minutes) nanos += BigInt(obj.minutes) * bigintNanosPerMinute;
	if (obj.seconds) nanos += BigInt(obj.seconds) * bigint1e9;
	if (obj.milliseconds) nanos += BigInt(obj.milliseconds) * bigint1e6;
	if (obj.microseconds) nanos += BigInt(obj.microseconds) * bigint1e3;
	if (obj.nanoseconds) nanos += BigInt(obj.nanoseconds);
	return nanos;
};
const invalid = (input) => {
	throw new Error(`Invalid Input: ${input}`);
};
const zeroDurationValue = {
	_tag: "Millis",
	millis: 0
};
const infinityDurationValue = { _tag: "Infinity" };
const negativeInfinityDurationValue = { _tag: "NegativeInfinity" };
const DurationProto = {
	[TypeId$4]: TypeId$4,
	[symbol$1]() {
		switch (this.value._tag) {
			case "Millis": return hash(roundMillisToNanos(this.value.millis));
			case "Nanos": return hash(this.value.nanos);
			default: return structure(this.value);
		}
	},
	[symbol](that) {
		return isDuration(that) && equals(this, that);
	},
	toString() {
		switch (this.value._tag) {
			case "Infinity": return "Infinity";
			case "NegativeInfinity": return "-Infinity";
			case "Nanos": return `${this.value.nanos} nanos`;
			case "Millis": return `${this.value.millis} millis`;
		}
	},
	toJSON() {
		switch (this.value._tag) {
			case "Millis": return {
				_id: "Duration",
				_tag: "Millis",
				millis: this.value.millis
			};
			case "Nanos": return {
				_id: "Duration",
				_tag: "Nanos",
				nanos: String(this.value.nanos)
			};
			case "Infinity": return {
				_id: "Duration",
				_tag: "Infinity"
			};
			case "NegativeInfinity": return {
				_id: "Duration",
				_tag: "NegativeInfinity"
			};
		}
	},
	[NodeInspectSymbol]() {
		return this.toJSON();
	},
	pipe() {
		return pipeArguments(this, arguments);
	}
};
const make$2 = (input) => {
	const duration = Object.create(DurationProto);
	if (typeof input === "number") {
		if (isNaN(input) || input === 0 || Object.is(input, -0)) duration.value = zeroDurationValue;
		else if (!Number.isFinite(input)) duration.value = input > 0 ? infinityDurationValue : negativeInfinityDurationValue;
		else if (!Number.isInteger(input)) duration.value = {
			_tag: "Nanos",
			nanos: roundMillisToNanos(input)
		};
		else duration.value = {
			_tag: "Millis",
			millis: input
		};
	} else if (input === bigint0$1) duration.value = zeroDurationValue;
	else duration.value = {
		_tag: "Nanos",
		nanos: input
	};
	return duration;
};
const isDuration = (u) => hasProperty(u, TypeId$4);
const isFinite = (self) => self.value._tag !== "Infinity" && self.value._tag !== "NegativeInfinity";
const isZero = (self) => {
	switch (self.value._tag) {
		case "Millis": return self.value.millis === 0;
		case "Nanos": return self.value.nanos === bigint0$1;
		case "Infinity":
		case "NegativeInfinity": return false;
	}
};
const isNegative = (self) => {
	switch (self.value._tag) {
		case "Millis": return self.value.millis < 0;
		case "Nanos": return self.value.nanos < bigint0$1;
		case "NegativeInfinity": return true;
		case "Infinity": return false;
	}
};
const abs = (self) => {
	switch (self.value._tag) {
		case "Infinity":
		case "NegativeInfinity": return infinity;
		case "Millis": return self.value.millis < 0 ? make$2(-self.value.millis) : self;
		case "Nanos": return self.value.nanos < bigint0$1 ? make$2(-self.value.nanos) : self;
	}
};
const zero = make$2(0);
const infinity = make$2(1e400);
const negativeInfinity = make$2(-1e400);
const nanos = (nanos) => make$2(nanos);
const millis = (millis) => make$2(millis);
const seconds = (seconds) => make$2(seconds * 1e3);
const minutes = (minutes) => make$2(minutes * 6e4);
const toMillis = (self) => match$3(fromInputUnsafe(self), {
	onMillis: identity,
	onNanos: (nanos) => nanosToUnit(nanos, 1e6),
	onInfinity: () => 1e400,
	onNegativeInfinity: () => -1e400
});
const toSeconds = (self) => match$3(fromInputUnsafe(self), {
	onMillis: (millis) => millis / 1e3,
	onNanos: (nanos) => nanosToUnit(nanos, 1e9),
	onInfinity: () => 1e400,
	onNegativeInfinity: () => -1e400
});
const toNanosUnsafe = (input) => {
	const self = fromInputUnsafe(input);
	switch (self.value._tag) {
		case "Infinity":
		case "NegativeInfinity": throw new Error("Cannot convert infinite duration to nanos");
		case "Nanos": return self.value.nanos;
		case "Millis": return roundMillisToNanos(self.value.millis);
	}
};
const match$3 = dual(2, (self, options) => {
	switch (self.value._tag) {
		case "Millis": return options.onMillis(self.value.millis);
		case "Nanos": return options.onNanos(self.value.nanos);
		case "Infinity": return options.onInfinity();
		case "NegativeInfinity": return (options.onNegativeInfinity ?? options.onInfinity)();
	}
});
const matchPair = dual(3, (self, that, options) => {
	if (self.value._tag === "Infinity" || self.value._tag === "NegativeInfinity" || that.value._tag === "Infinity" || that.value._tag === "NegativeInfinity") return options.onInfinity(self, that);
	if (self.value._tag === "Millis") return that.value._tag === "Millis" ? options.onMillis(self.value.millis, that.value.millis) : options.onNanos(toNanosUnsafe(self), that.value.nanos);
	else return options.onNanos(self.value.nanos, toNanosUnsafe(that));
});
const Order = make$5((self, that) => matchPair(self, that, {
	onMillis: (self, that) => self < that ? -1 : self > that ? 1 : 0,
	onNanos: (self, that) => self < that ? -1 : self > that ? 1 : 0,
	onInfinity: (self, that) => {
		if (self.value._tag === that.value._tag) return 0;
		if (self.value._tag === "Infinity") return 1;
		if (self.value._tag === "NegativeInfinity") return -1;
		if (that.value._tag === "Infinity") return -1;
		return 1;
	}
}));
const Equivalence = (self, that) => matchPair(self, that, {
	onMillis: (self, that) => self === that,
	onNanos: (self, that) => self === that,
	onInfinity: (self, that) => self.value._tag === that.value._tag
});
const min$1 = min$2(Order);
const max = max$1(Order);
const divideUnsafe = dual(2, (self, by) => {
	if (!Number.isFinite(by)) return zero;
	return match$3(self, {
		onMillis: (millis) => make$2(millis / by),
		onNanos: (nanos) => {
			if (Object.is(by, 0) || Object.is(by, -0)) {
				if (nanos === bigint0$1) return zero;
				return nanos > bigint0$1 === Object.is(by, 0) ? infinity : negativeInfinity;
			}
			return divideNanos(nanos, by);
		},
		onInfinity: () => by > 0 ? infinity : by < 0 ? negativeInfinity : zero,
		onNegativeInfinity: () => by > 0 ? negativeInfinity : by < 0 ? infinity : zero
	});
});
const sum = dual(2, (self, that) => matchPair(self, that, {
	onMillis: (self, that) => make$2(self + that),
	onNanos: (self, that) => make$2(self + that),
	onInfinity: (self, that) => {
		const s = self.value._tag;
		const t = that.value._tag;
		if (s === "Infinity" && t === "NegativeInfinity") return zero;
		if (s === "NegativeInfinity" && t === "Infinity") return zero;
		if (s === "Infinity" || t === "Infinity") return infinity;
		if (s === "NegativeInfinity" || t === "NegativeInfinity") return negativeInfinity;
		return zero;
	}
}));
const equals = dual(2, (self, that) => Equivalence(self, that));
const parts = (self) => {
	if (self.value._tag === "Infinity") return {
		days: 1e400,
		hours: 1e400,
		minutes: 1e400,
		seconds: 1e400,
		millis: 1e400,
		nanos: 1e400
	};
	if (self.value._tag === "NegativeInfinity") return {
		days: -1e400,
		hours: -1e400,
		minutes: -1e400,
		seconds: -1e400,
		millis: -1e400,
		nanos: -1e400
	};
	const n = toNanosUnsafe(self);
	const neg = n < bigint0$1;
	const a = neg ? -n : n;
	const ms = a / bigint1e6;
	const sec = ms / bigint1e3;
	const min = sec / bigint60;
	const hr = min / bigint60;
	const d = hr / bigint24;
	const sign = neg ? -1 : 1;
	return {
		days: sign * Number(d),
		hours: sign * Number(hr % bigint24),
		minutes: sign * Number(min % bigint60),
		seconds: sign * Number(sec % bigint60),
		millis: sign * Number(ms % bigint1e3),
		nanos: sign * Number(a % bigint1e6)
	};
};
const format = (self) => {
	if (self.value._tag === "Infinity") return "Infinity";
	if (self.value._tag === "NegativeInfinity") return "-Infinity";
	if (isZero(self)) return "0";
	if (isNegative(self)) return "-" + format(abs(self));
	const fragments = parts(self);
	const pieces = [];
	if (fragments.days !== 0) pieces.push(`${fragments.days}d`);
	if (fragments.hours !== 0) pieces.push(`${fragments.hours}h`);
	if (fragments.minutes !== 0) pieces.push(`${fragments.minutes}m`);
	if (fragments.seconds !== 0) pieces.push(`${fragments.seconds}s`);
	if (fragments.millis !== 0) pieces.push(`${fragments.millis}ms`);
	if (fragments.nanos !== 0) pieces.push(`${fragments.nanos}ns`);
	return pieces.join(" ");
};
const toOption = (self) => (input) => {
	const result = self(input);
	return isFailure$1(result) ? none() : some$1(result.success);
};
let defaultScheduler;
const getDefaultScheduler = () => defaultScheduler ??= new MixedScheduler();
const setMicrotask = (f) => {
	let cancelled = false;
	Promise.resolve().then(() => {
		if (!cancelled) f();
	});
	return () => {
		cancelled = true;
	};
};
const postTask = (scheduler, f) => {
	let cancelled = false;
	scheduler.postTask(() => {
		if (cancelled) return;
		try {
			f();
		} catch (error) {
			setTimeout(() => {
				throw error;
			}, 0);
		}
	});
	return () => {
		cancelled = true;
	};
};
let channel;
const makeChannel = () => {
	const tasks = [];
	const { port1, port2 } = new MessageChannel();
	port1.onmessage = () => tasks.shift()();
	return { postTask(task) {
		port2.postMessage(0);
		tasks.push(task);
	} };
};
const setTimer = typeof globalThis.setImmediate === "function" ? (f) => {
	const timer = globalThis.setImmediate(f);
	return () => globalThis.clearImmediate(timer);
} : (f) => {
	const scheduler = globalThis.scheduler;
	if (typeof scheduler?.postTask === "function") return postTask(scheduler, f);
	if ("onmessage" in globalThis && typeof MessageChannel === "function") return postTask(channel ??= makeChannel(), f);
	const timer = setTimeout(f, 0);
	return () => clearTimeout(timer);
};
const setImmediate = (f) => {
	try {
		return setTimer(f);
	} catch {
		return setMicrotask(f);
	}
};
var MixedScheduler = class {
	executionMode;
	setImmediate;
	constructor(executionMode = "async", setImmediateFn) {
		this.executionMode = executionMode;
		this.setImmediate = setImmediateFn ?? (executionMode === "sync" ? setMicrotask : setImmediate);
	}
	shouldYield(fiber) {
		return fiber.currentOpCount >= fiber.cache.maxOpsBeforeYield;
	}
	makeDispatcher() {
		return new MixedSchedulerDispatcher(this.setImmediate);
	}
};
var MixedSchedulerDispatcher = class {
	buckets = [];
	running = void 0;
	setImmediate;
	constructor(setImmediateFn) {
		this.setImmediate = setImmediateFn;
	}
	scheduleTask(task, priority) {
		const buckets = this.buckets;
		let index = 0;
		while (index < buckets.length && buckets[index][0] < priority) index++;
		if (index === buckets.length) buckets.push([priority, [task]]);
		else if (buckets[index][0] === priority) buckets[index][1].push(task);
		else buckets.splice(index, 0, [priority, [task]]);
		this.running ??= this.setImmediate(this.afterScheduled);
	}
	afterScheduled = () => {
		this.running = void 0;
		this.runTasks();
	};
	runTasks() {
		const buckets = this.buckets;
		this.buckets = [];
		for (let i = 0; i < buckets.length; i++) {
			const toRun = buckets[i][1];
			for (let j = 0; j < toRun.length; j++) toRun[j]();
		}
	}
	flush() {
		while (this.buckets.length > 0) {
			this.running?.();
			this.running = void 0;
			this.runTasks();
		}
	}
};
const Class = class extends Class$2 {
	constructor(props) {
		super();
		if (props) assignProperties(this, props);
	}
};
const taggedEnum = () => new Proxy({}, { get(_target, tag, _receiver) {
	if (tag === "$is") return isTagged;
	else if (tag === "$match") return taggedMatch;
	return (props) => ({
		...props,
		_tag: tag
	});
} });
function taggedMatch() {
	if (arguments.length === 1) {
		const cases = arguments[0];
		return function(value) {
			return cases[value._tag](value);
		};
	}
	const value = arguments[0];
	return arguments[1][value._tag](value);
}
const Error$1 = Error$2;
const TaggedError = TaggedError$1;
const EncodingErrorTypeId = "~effect/encoding/EncodingError";
var EncodingError = class extends TaggedError("EncodingError") {
	[EncodingErrorTypeId] = EncodingErrorTypeId;
};
const encode = (input) => typeof input === "string" ? hexEncodeUint8Array(encoder.encode(input)) : hexEncodeUint8Array(input);
const random = (length) => {
	switch (length) {
		case 16: return random16();
		case 32: return random32();
		default: {
			let result = "";
			for (let i = length >>> 3; i > 0; i--) result += random8();
			return result;
		}
	}
};
const hexCharCodes = Uint8Array.from("0123456789abcdef", (c) => c.charCodeAt(0));
const randomWord = () => Math.random() * 4294967296 >>> 0;
const random8 = () => {
	const a = randomWord();
	return String.fromCharCode(hexCharCodes[a >>> 28], hexCharCodes[a >>> 24 & 15], hexCharCodes[a >>> 20 & 15], hexCharCodes[a >>> 16 & 15], hexCharCodes[a >>> 12 & 15], hexCharCodes[a >>> 8 & 15], hexCharCodes[a >>> 4 & 15], hexCharCodes[a & 15]);
};
const random16 = () => {
	const a = randomWord();
	const b = randomWord();
	return String.fromCharCode(hexCharCodes[a >>> 28], hexCharCodes[a >>> 24 & 15], hexCharCodes[a >>> 20 & 15], hexCharCodes[a >>> 16 & 15], hexCharCodes[a >>> 12 & 15], hexCharCodes[a >>> 8 & 15], hexCharCodes[a >>> 4 & 15], hexCharCodes[a & 15], hexCharCodes[b >>> 28], hexCharCodes[b >>> 24 & 15], hexCharCodes[b >>> 20 & 15], hexCharCodes[b >>> 16 & 15], hexCharCodes[b >>> 12 & 15], hexCharCodes[b >>> 8 & 15], hexCharCodes[b >>> 4 & 15], hexCharCodes[b & 15]);
};
const random32 = () => {
	const a = randomWord();
	const b = randomWord();
	const c = randomWord();
	const d = randomWord();
	return String.fromCharCode(hexCharCodes[a >>> 28], hexCharCodes[a >>> 24 & 15], hexCharCodes[a >>> 20 & 15], hexCharCodes[a >>> 16 & 15], hexCharCodes[a >>> 12 & 15], hexCharCodes[a >>> 8 & 15], hexCharCodes[a >>> 4 & 15], hexCharCodes[a & 15], hexCharCodes[b >>> 28], hexCharCodes[b >>> 24 & 15], hexCharCodes[b >>> 20 & 15], hexCharCodes[b >>> 16 & 15], hexCharCodes[b >>> 12 & 15], hexCharCodes[b >>> 8 & 15], hexCharCodes[b >>> 4 & 15], hexCharCodes[b & 15], hexCharCodes[c >>> 28], hexCharCodes[c >>> 24 & 15], hexCharCodes[c >>> 20 & 15], hexCharCodes[c >>> 16 & 15], hexCharCodes[c >>> 12 & 15], hexCharCodes[c >>> 8 & 15], hexCharCodes[c >>> 4 & 15], hexCharCodes[c & 15], hexCharCodes[d >>> 28], hexCharCodes[d >>> 24 & 15], hexCharCodes[d >>> 20 & 15], hexCharCodes[d >>> 16 & 15], hexCharCodes[d >>> 12 & 15], hexCharCodes[d >>> 8 & 15], hexCharCodes[d >>> 4 & 15], hexCharCodes[d & 15]);
};
const decode = (str) => {
	const length = str.length;
	const NativeUint8Array = Uint8Array;
	if (length > 128 && typeof NativeUint8Array.fromHex === "function") try {
		return succeed$5(NativeUint8Array.fromHex(str));
	} catch {
		return decodeFailure(str);
	}
	if (length % 2 !== 0) return decodeFailure(str);
	const result = new Uint8Array(length / 2);
	if (length <= 1024) {
		for (let i = 0, j = 0; j < length; i++, j += 2) {
			const a = hexCode(str.charCodeAt(j));
			const b = hexCode(str.charCodeAt(j + 1));
			if ((a | b) > 15) return decodeFailure(str);
			result[i] = a << 4 | b;
		}
		return succeed$5(result);
	}
	const bytes = encoder.encode(str);
	for (let i = 0, j = 0; j < length; i++, j += 2) {
		const a = hexCodes[bytes[j]];
		const b = hexCodes[bytes[j + 1]];
		if ((a | b) > 15) return decodeFailure(str, bytes.length);
		result[i] = a << 4 | b;
	}
	return succeed$5(result);
};
const decodeFailure = (str, byteLength = encoder.encode(str).length) => fail$5(new EncodingError({
	module: "Hex",
	kind: "Decode",
	input: str,
	message: byteLength % 2 !== 0 ? `Length must be a multiple of 2, but is ${byteLength}` : "Invalid input"
}));
const encoder = new TextEncoder();
const byteToHex = Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, "0"));
const hexEncodeUint8Array = (bytes) => {
	const toHex = Uint8Array.prototype.toHex;
	if (bytes.length >= 6 && typeof toHex === "function") return toHex.call(bytes);
	let result = "";
	for (let i = 0; i < bytes.length; i++) result += byteToHex[bytes[i]];
	return result;
};
const hexCodes = Uint8Array.from({ length: 256 }, (_, charCode) => {
	const digit = "0123456789abcdef".indexOf(String.fromCharCode(charCode).toLowerCase());
	return digit === -1 ? 255 : digit;
});
const hexCode = (charCode) => charCode < 256 ? hexCodes[charCode] : 255;
const ParentSpanKey = "effect/Tracer/ParentSpan";
var ParentSpan = class extends Service()(ParentSpanKey) {};
const make$1 = (options) => options;
const externalSpan = (options) => ({
	_tag: "ExternalSpan",
	spanId: options.spanId,
	traceId: options.traceId,
	sampled: options.sampled ?? true,
	annotations: options.annotations ?? empty$1()
});
const DisablePropagation = Reference("effect/Tracer/DisablePropagation", { defaultValue: constFalse });
const CurrentTraceLevel = Reference("effect/Tracer/CurrentTraceLevel", { defaultValue: () => "Info" });
const MinimumTraceLevel = Reference("effect/Tracer/MinimumTraceLevel", { defaultValue: () => "All" });
const Tracer = Reference("effect/Tracer", { defaultValue: () => nativeTracer });
const nativeTracer = make$1({ span: (options) => new NativeSpan(options) });
var NativeSpan = class {
	_tag = "Span";
	sampled;
	name;
	parent;
	annotations;
	links;
	startTime;
	kind;
	status;
	_traceId = void 0;
	_spanId = void 0;
	_attributes = void 0;
	_events = void 0;
	constructor(options) {
		this.name = options.name;
		this.parent = options.parent;
		this.annotations = options.annotations;
		this.links = options.links;
		this.startTime = options.startTime;
		this.kind = options.kind;
		this.sampled = options.sampled;
		this.status = {
			_tag: "Started",
			startTime: options.startTime
		};
	}
	get traceId() {
		return this._traceId ??= getOrUndefined$1(this.parent)?.traceId ?? random(32);
	}
	get spanId() {
		return this._spanId ??= random(16);
	}
	get attributes() {
		return this._attributes ??= new Map();
	}
	get events() {
		return this._events ??= [];
	}
	end(endTime, exit) {
		if (this.status._tag === "Ended") return;
		this.status = {
			_tag: "Ended",
			endTime,
			exit,
			startTime: this.status.startTime
		};
	}
	attribute(key, value) {
		if (this.status._tag === "Ended") return;
		this.attributes.set(key, value);
	}
	event(name, startTime, attributes) {
		if (this.status._tag === "Ended") return;
		this.events.push([
			name,
			startTime,
			attributes ?? {}
		]);
	}
	addLinks(links) {
		if (this.status._tag === "Ended") return;
		this.links.push(...links);
	}
};
const CurrentErrorReporters = Reference("effect/ErrorReporter/CurrentErrorReporters", { defaultValue: () => new Set() });
const CurrentStackFrame = Reference(CurrentStackFrameKey, { defaultValue: constUndefined });
const TracerEnabled$1 = Reference(TracerEnabledKey, { defaultValue: () => true });
const TracerTimingEnabled$1 = Reference("effect/References/TracerTimingEnabled", { defaultValue: constTrue });
const TracerSpanAnnotations = Reference("effect/References/TracerSpanAnnotations", { defaultValue: () => ({}) });
const TracerSpanLinks = Reference("effect/References/TracerSpanLinks", { defaultValue: () => [] });
const CurrentLogAnnotations$1 = Reference("effect/References/CurrentLogAnnotations", { defaultValue: () => ({}) });
const MinimumLogLevel$1 = Reference(MinimumLogLevelKey, { defaultValue: () => defaultMinimumLogLevel });
const UnhandledLogLevel = Reference("effect/References/UnhandledLogLevel", { defaultValue: () => "Error" });
const CurrentLogSpans$1 = Reference("effect/References/CurrentLogSpans", { defaultValue: () => [] });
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
		traceError = new Error();
	} finally {
		setStackTraceLimit(limit);
	}
	return {
		...options,
		captureStackTrace: spanCleaner(() => traceError.stack)
	};
};
const errorHeader = /^Error(?:: )?(?:\r?\n|$)/;
const stackLine = (stack, line) => {
	return stack.split(/\r?\n/, line + 1)[errorHeader.test(stack) ? line : line - 1];
};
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
const spanCleaner = makeStackCleaner(3);
var Interrupt = class extends ReasonBase {
	constructor(fiberId, annotations = constEmptyAnnotations) {
		super("Interrupt", annotations, "Interrupted");
		this.fiberId = fiberId;
	}
	toString() {
		return `Interrupt(${this.fiberId})`;
	}
	toJSON() {
		return {
			_tag: "Interrupt",
			fiberId: this.fiberId
		};
	}
	[symbol](that) {
		return isInterruptReason$1(that) && this.fiberId === that.fiberId && this.annotations === that.annotations;
	}
	[symbol$1]() {
		return string(`${this._tag}:${this.fiberId}`);
	}
};
const makeInterruptReason$1 = (fiberId) => new Interrupt(fiberId);
const causeInterrupt = (fiberId) => new CauseImpl([new Interrupt(fiberId)]);
const hasFails = (self) => self.reasons.some(isFailReason$1);
const findError$1 = (self) => {
	for (let i = 0; i < self.reasons.length; i++) {
		const reason = self.reasons[i];
		if (reason._tag === "Fail") return succeed$5(reason.error);
	}
	return fail$5(self);
};
const findErrorOption$1 = toOption(findError$1);
const hasDies$1 = (self) => self.reasons.some(isDieReason$1);
const causeElectDefects = (self) => hasDies$1(self) && hasFails(self) ? causeFromReasons(self.reasons.map((reason) => reason._tag === "Fail" && !isDone$1(reason.error) ? new Die(reason.error, reason.annotations) : reason)) : self;
const findRecoverableError = (self) => hasDies$1(self) ? fail$5(causeElectDefects(self)) : findError$1(self);
const findDefect = (self) => {
	const reason = self.reasons.find(isDieReason$1);
	return reason ? succeed$5(reason.defect) : fail$5(self);
};
const hasInterrupts$1 = (self) => self.reasons.some(isInterruptReason$1);
const causeFilterInterruptors = (self) => {
	let interruptors;
	for (let i = 0; i < self.reasons.length; i++) {
		const f = self.reasons[i];
		if (f._tag !== "Interrupt") continue;
		interruptors ??= new Set();
		if (f.fiberId !== void 0) interruptors.add(f.fiberId);
	}
	return interruptors ? succeed$5(interruptors) : fail$5(self);
};
const causeInterruptors = (self) => {
	const result = causeFilterInterruptors(self);
	return isFailure$1(result) ? emptySet : result.success;
};
const emptySet = new Set();
const hasInterruptsOnly$1 = (self) => self.reasons.length > 0 && self.reasons.every(isInterruptReason$1);
const reasonAnnotations$1 = (self) => makeUnsafe$2(self.annotations);
const causeMap = dual(2, (self, f) => {
	let hasFail = false;
	const failures = self.reasons.map((failure) => {
		if (isFailReason$1(failure)) {
			hasFail = true;
			return new Fail(f(failure.error), failure.annotations);
		}
		return failure;
	});
	return hasFail ? causeFromReasons(failures) : self;
});
const causeSquash = (self) => {
	let die;
	for (const reason of self.reasons) {
		if (reason._tag === "Fail") return reason.error;
		if (reason._tag === "Die") die ??= reason;
	}
	if (die !== void 0) return die.defect;
	if (self.reasons.length > 0) return new globalThis.Error("All fibers interrupted without error");
	return new globalThis.Error("Empty cause");
};
const causePrettyErrors = (self, options) => {
	const errors = [];
	const interrupts = [];
	if (self.reasons.length === 0) return errors;
	const prevStackLimit = getStackTraceLimit();
	if (prevStackLimit !== 0) setStackTraceLimit(1);
	try {
		for (const failure of self.reasons) {
			if (failure._tag === "Interrupt") {
				interrupts.push(failure);
				continue;
			}
			errors.push(causePrettyError(failure._tag === "Die" ? failure.defect : failure.error, failure.annotations, options));
		}
		if (errors.length === 0) {
			const cause = new Error("The fiber was interrupted by:");
			cause.name = "InterruptCause";
			cause.stack = interruptCauseStack(cause, interrupts);
			const error = new globalThis.Error("All fibers interrupted without error", { cause });
			error.name = "InterruptError";
			error.stack = `${error.name}: ${error.message}`;
			errors.push(causePrettyError(error, interrupts[0].annotations, options));
		}
	} finally {
		if (prevStackLimit !== 0) setStackTraceLimit(prevStackLimit);
	}
	return errors;
};
const causePrettyError = (original, annotations, options, seen = new Set()) => {
	const kind = typeof original;
	let error;
	if (original && kind === "object") {
		seen.add(original);
		const cause = original.cause;
		error = new globalThis.Error(causePrettyMessage(original), { cause: cause !== void 0 && !seen.has(cause) ? causePrettyError(cause, void 0, void 0, seen) : void 0 });
		if (typeof original.name === "string") error.name = original.name;
		if (typeof original.stack === "string") error.stack = cleanErrorStack(original.stack, error, annotations);
		else {
			const stack = `${error.name}: ${error.message}`;
			error.stack = annotations ? addStackAnnotations(stack, annotations) : stack;
		}
		if (options?.includeCauseInStack) error.stack = renderPrettyError(error);
		for (const key of Object.keys(original)) if (!(key in error)) error[key] = original[key];
	} else {
		error = new globalThis.Error(!original ? `Unknown error: ${original}` : kind === "string" ? original : formatJson(original));
		const stack = `${error.name}: ${error.message}`;
		error.stack = annotations ? addStackAnnotations(stack, annotations) : stack;
	}
	return error;
};
const causePrettyMessage = (u) => {
	if (typeof u.message === "string") return u.message;
	else if (typeof u.toString === "function" && u.toString !== Object.prototype.toString && u.toString !== Array.prototype.toString) try {
		return u.toString();
	} catch {}
	return formatJson(u);
};
const locationRegExp = /\((.*)\)/g;
const cleanErrorStack = (stack, error, annotations) => {
	const message = `${error.name}: ${error.message}`;
	const flat = message.replace(/[\r\n]+/g, " ");
	let title = message;
	for (const header of [
		message,
		error.toString(),
		flat
	]) {
		if (!stack.startsWith(header)) continue;
		const end = header.length;
		if (stack.length === end || stack[end] === "\n" || stack.startsWith("\r\n", end)) {
			if (header === flat) title = flat;
			stack = stack.slice(end + (stack[end] === "\r" ? 2 : 1));
			break;
		}
	}
	const out = [title];
	for (const line of stack ? stack.split("\n") : []) {
		if (/Generator\.next|~effect\/(?:Effect|Utils)/.test(line)) break;
		out.push(line);
	}
	return annotations ? addStackAnnotations(out.join("\n"), annotations) : out.join("\n");
};
const addStackAnnotations = (stack, annotations) => {
	const frame = annotations?.get(StackTraceKey);
	if (frame) stack = `${stack}\n${currentStackTrace(frame)}`;
	return stack;
};
const interruptCauseStack = (error, interrupts) => {
	const out = [`${error.name}: ${error.message}`];
	for (const current of interrupts) {
		const fiberId = current.fiberId !== void 0 ? `#${current.fiberId}` : "unknown";
		const frame = current.annotations.get(InterruptorStackTrace.key);
		out.push(`    at fiber (${fiberId})`);
		if (frame) out.push(currentStackTrace(frame));
	}
	return out.join("\n");
};
const currentStackTrace = (frame) => {
	const out = [];
	let current = frame;
	let i = 0;
	while (current && i < 10) {
		const stack = current.stack();
		if (stack) {
			const locationMatchAll = stack.matchAll(locationRegExp);
			let match = false;
			for (const [, location] of locationMatchAll) {
				match = true;
				out.push(`    at ${current.name} (${location})`);
			}
			if (!match) out.push(`    at ${current.name} (${stack.replace(/^at /, "")})`);
		} else out.push(`    at ${current.name}`);
		current = current.parent;
		i++;
	}
	return out.join("\n");
};
const causePretty = (cause) => causePrettyErrors(cause).map(renderPrettyError).join("\n");
const renderPrettyError = (e) => e.cause ? `${e.stack} {\n${renderErrorCause(e.cause, "  ")}\n}` : e.stack;
const renderErrorCause = (cause, prefix) => {
	const lines = cause.stack.split("\n");
	let stack = `${prefix}[cause]: ${lines[0]}`;
	for (let i = 1, len = lines.length; i < len; i++) stack += `\n${prefix}${lines[i]}`;
	if (cause.cause) stack += ` {\n${renderErrorCause(cause.cause, `${prefix}  `)}\n${prefix}}`;
	return stack;
};
const FiberTypeId = "~effect/Fiber";
const fiberVariance = {
	_A: identity,
	_E: identity
};
let nextFiberId = 0;
const AsyncResource = (() => {
	try {
		return globalThis.process?.getBuiltinModule?.("node:async_hooks")?.AsyncResource;
	} catch {
		return;
	}
})();
const captureAsyncContext = () => AsyncResource === void 0 ? void 0 : new AsyncResource("effect/Fiber");
const getCurrentFiber = () => globalThis[currentFiberTypeId];
var FiberImpl = class {
	toString() {
		return `Fiber(${this.id})`;
	}
	constructor(context, interruptible = true, parent) {
		this.setContext(context);
		this.id = ++nextFiberId;
		this.currentOpCount = 0;
		this.interruptible = interruptible;
		this._stack = [];
		this._observers = void 0;
		this._exit = void 0;
		this._children = void 0;
		this._interruptedCause = void 0;
		this._yielded = void 0;
		this._autoYielded = false;
		this._running = false;
		this._deferredInterrupt = false;
		this._parent = void 0;
		this._asyncContext = void 0;
		this.cache.runtimeMetrics?.recordFiberStart(this.context);
		this.supervisor = this.cache.supervisor;
		this.supervisor?.onStart(this, parent);
	}
	get [FiberTypeId]() {
		return fiberVariance;
	}
	[symbol](that) {
		return this === that;
	}
	[symbol$1]() {
		return number(this.id);
	}
	get currentDispatcher() {
		return this._dispatcher ??= this.cache.scheduler.makeDispatcher();
	}
	getRef(ref) {
		return getReferenceUnsafe(this.context, ref);
	}
	addObserver(cb) {
		if (this._exit) {
			cb(this._exit);
			return constVoid;
		}
		(this._observers ??= []).push(cb);
		return () => this.removeObserver(cb);
	}
	removeObserver(cb) {
		if (this._exit || this._observers === void 0) return;
		const index = this._observers.indexOf(cb);
		if (index >= 0) this._observers.splice(index, 1);
	}
	interruptUnsafe(fiberId, annotations) {
		if (this._exit) return;
		let cause = causeInterrupt(fiberId);
		if (this.cache.stackFrame) cause = causeAnnotateMap(cause, new Map([[StackTraceKey, this.cache.stackFrame]]));
		if (annotations) cause = causeAnnotateMap(cause, annotations.mapUnsafe);
		this._interruptedCause = this._interruptedCause ? causeAddInterrupts(this._interruptedCause, cause) : cause;
		if (this.interruptible) {
			if (this._running) this._deferredInterrupt = true;
			else this.evaluate(failCause$3(this._interruptedCause));
		}
	}
	pollUnsafe() {
		return this._exit;
	}
	evaluate(effect) {
		if (this._exit) return;
		else if (this._asyncContext !== void 0) {
			const asyncContext = this._asyncContext;
			this._asyncContext = void 0;
			let entered = false;
			try {
				return asyncContext.runInAsyncScope(() => {
					entered = true;
					return this.evaluate(effect);
				});
			} catch (error) {
				if (entered) throw error;
			} finally {
				asyncContext.emitDestroy();
			}
			return this.evaluate(effect);
		} else if (this._yielded !== void 0) {
			const yielded = this._yielded;
			this._yielded = void 0;
			yielded();
		}
		const exit = this.runLoop(effect);
		if (exit === Yield) {
			this._asyncContext = captureAsyncContext();
			return;
		}
		const interruptChildren = fiberMiddleware.interruptChildren && fiberMiddleware.interruptChildren(this, exit);
		if (interruptChildren !== void 0) {
			this.interruptible = false;
			return this.evaluate(interruptChildren);
		}
		this._exit = exit;
		this.cache.runtimeMetrics?.recordFiberEnd(this.context, exit);
		if (this._parent) {
			this._parent._children?.delete(this);
			this._parent = void 0;
		}
		this.supervisor?.onEnd(this, exit);
		if (this._observers !== void 0) {
			const observers = this._observers;
			this._observers = void 0;
			for (let i = 0; i < observers.length; i++) observers[i](exit);
		}
		this._children = void 0;
		this.context = empty$1();
		const cache = this.cache;
		if (cache.span !== void 0 || cache.stackFrame !== void 0) this.cache = {
			...cache,
			span: void 0,
			stackFrame: void 0
		};
	}
	runLoop(effect) {
		const prevFiber = globalThis[currentFiberTypeId];
		globalThis[currentFiberTypeId] = this;
		const prevRunning = this._running;
		this._running = true;
		let yielding = false;
		let resuming = this._autoYielded;
		this._autoYielded = false;
		let current = effect;
		this.currentOpCount = resuming ? 1 : 0;
		try {
			while (true) try {
				if (this._deferredInterrupt) {
					this._deferredInterrupt = false;
					current = failCause$3(this._interruptedCause);
				}
				this.currentOpCount++;
				const cache = this.cache;
				if (!resuming && !yielding && !cache.preventYield && cache.scheduler.shouldYield(this)) {
					yielding = true;
					current = this.yieldNow(current, 0, true);
				} else {
					resuming = false;
					current = cache.tracerContext ? cache.tracerContext(current, this) : current[evaluate](this);
				}
				if (current === Yield) {
					const yielded = this._yielded;
					if ("~effect/Exit" in yielded) {
						this._deferredInterrupt = false;
						this._yielded = void 0;
						return yielded;
					} else if (this._deferredInterrupt) {
						this._yielded = void 0;
						yielded();
						continue;
					}
					return Yield;
				}
			} catch (error) {
				if (!hasProperty$1(current, "~effect/Effect/evaluate")) {
					this._stack.length = 0;
					return exitDie(`Fiber.runLoop: Not a valid effect: ${String(current)}`);
				}
				current = exitDie(error);
			}
		} finally {
			this._running = prevRunning;
			globalThis[currentFiberTypeId] = prevFiber;
		}
	}
	getCont(symbol) {
		if (this._deferredInterrupt) {
			this._deferredInterrupt = false;
			return deferredInterruptCont;
		}
		while (true) {
			const op = this._stack.pop();
			if (!op) return void 0;
			const all = op[contAll];
			if (all !== void 0) {
				const cont = all.call(op, this);
				if (cont) {
					cont[symbol] = cont;
					return cont;
				}
			}
			if (op[symbol]) return op;
		}
	}
	succeedWith(value) {
		if ((++this.currentOpCount & maxInlineSteps - 1) === 0) return exitSucceed(value);
		const cont = this.getCont(contA);
		return cont ? cont[contA](value, this) : this.yieldWith(exitSucceed(value));
	}
	yieldWith(value) {
		this._yielded = value;
		return Yield;
	}
	yieldNow(effect, priority = 0, automatic = false, dispatcher = this.currentDispatcher) {
		let resumed = false;
		dispatcher.scheduleTask(() => {
			if (resumed) return;
			this._autoYielded = automatic;
			this.evaluate(effect);
		}, priority);
		return this.yieldWith(() => {
			resumed = true;
		});
	}
	children() {
		return this._children ??= new Set();
	}
	pipe() {
		return pipeArguments(this, arguments);
	}
	setContext(context, knownCache) {
		const previous = this.context;
		this.context = context;
		if (previous !== void 0 && hasSameCache(previous, context)) return;
		const root = context.cacheRoot;
		const cache = root._fiberCache ??= knownCache ?? deriveFiberContextCache(previous, context) ?? makeFiberContextCache(context);
		if (this.cache?.scheduler !== cache.scheduler) this._dispatcher = void 0;
		this.cache = cache;
	}
	get currentSpanLocal() {
		const span = this.cache.span;
		return span?._tag === "Span" ? span : void 0;
	}
};
const deriveFiberContextCache = (previous, context) => {
	const overlay = context.overlay;
	const cache = previous?.cacheRoot._fiberCache;
	if (cache === void 0 || overlay === void 0 || overlay.parent !== previous.overlay || context.base !== previous.base) return;
	if (overlay.key === "effect/Tracer/ParentSpan") return {
		...cache,
		span: overlay.value
	};
	if (overlay.key === "effect/References/CurrentStackFrame") return {
		...cache,
		stackFrame: overlay.value
	};
};
const makeFiberContextCache = (context) => {
	const get = (key) => getOrUndefinedUnsafe(context, key);
	const currentTracer = get(TracerKey$1);
	return {
		scheduler: get("effect/Scheduler") ?? getDefaultScheduler(),
		tracer: currentTracer,
		tracerContext: currentTracer?.["context"],
		tracerEnabled: get("effect/References/TracerEnabled") ?? true,
		span: get(ParentSpanKey$1),
		logLevel: get("effect/References/CurrentLogLevel") ?? "Info",
		minimumLogLevel: get("effect/References/MinimumLogLevel") ?? "Info",
		stackFrame: get(CurrentStackFrameKey),
		runtimeMetrics: get(FiberRuntimeMetricsKey),
		supervisor: get(SupervisorKey),
		maxOpsBeforeYield: get("effect/Scheduler/MaxOpsBeforeYield") ?? 2048,
		preventYield: get("effect/Scheduler/PreventSchedulerYield") ?? false
	};
};
const deferredInterruptCont = {
	[contA](_value, fiber) {
		return failCause$3(fiber._interruptedCause);
	},
	[contE](_cause, fiber) {
		return failCause$3(fiber._interruptedCause);
	}
};
const maxInlineSteps = 32;
const fiberMiddleware = { interruptChildren: void 0 };
const fiberStackAnnotations = (fiber) => {
	if (!fiber.cache.stackFrame) return void 0;
	const annotations = new Map();
	annotations.set(InterruptorStackTrace.key, fiber.cache.stackFrame);
	return makeUnsafe$2(annotations);
};
const fiberInterruptChildren = (fiber, exit) => {
	if (fiber._children === void 0 || fiber._children.size === 0) return;
	return flatMap$2(fiberInterruptAll(fiber._children), () => exit);
};
const fiberAwait = (self) => {
	const impl = self;
	if (impl._exit) return succeed$4(impl._exit);
	return callbackNoSignal((resume) => {
		if (impl._exit) return resume(succeed$4(impl._exit));
		return sync$2(self.addObserver((exit) => resume(succeed$4(exit))));
	}, impl);
};
const fiberAwaitAll = (self) => suspend$1(() => {
	const fibers = Array.from(self);
	return callbackNoSignal((resume) => {
		const exits = [];
		let cancel = void 0;
		function loop() {
			while (exits.length < fibers.length) {
				const fiber = fibers[exits.length];
				if (fiber._exit) {
					exits.push(fiber._exit);
					continue;
				}
				cancel = fiber.addObserver((exit) => {
					exits.push(exit);
					loop();
				});
				return;
			}
			resume(succeed$4(exits));
		}
		loop();
		return sync$2(() => cancel?.());
	}, fibers);
});
const fiberJoin = (self) => {
	const impl = self;
	if (impl._exit) return impl._exit;
	return callbackNoSignal((resume) => {
		if (impl._exit) return resume(impl._exit);
		return sync$2(self.addObserver(resume));
	}, impl);
};
const fiberInterrupt = (self) => withFiber$1((fiber) => fiberInterruptAs(self, fiber.id));
const fiberInterruptAs = dual((args) => hasProperty$1(args[0], FiberTypeId), (self, fiberId, annotations) => withFiber$1((parent) => {
	let ann = fiberStackAnnotations(parent);
	ann = ann && annotations ? merge$1(ann, annotations) : ann ?? annotations;
	self.interruptUnsafe(fiberId, ann);
	return asVoid$1(fiberAwait(self));
}));
const fiberInterruptAll = (fibers) => withFiber$1((parent) => {
	const annotations = fiberStackAnnotations(parent);
	let fiberArr = empty();
	for (const fiber of fibers) {
		fiber.interruptUnsafe(parent.id, annotations);
		fiberArr.push(fiber);
	}
	return asVoid$1(fiberAwaitAll(fiberArr));
});
const succeed$4 = exitSucceed;
const failCause$3 = exitFailCause;
const fail$4 = exitFail;
const sync$2 = makePrimitive({
	op: "Sync",
	[evaluate](fiber) {
		const value = (0, this[args])();
		const cont = fiber.getCont(contA);
		return cont ? cont[contA](value, fiber) : fiber.yieldWith(exitSucceed(value));
	}
});
const suspend$1 = makePrimitive({
	op: "Suspend",
	[evaluate](_fiber) {
		return (0, this[args])();
	}
});
const fromOption$1 = dual((args) => args.length >= 2 || isOption(args[0]), (option, onNone) => isNone(option) ? onNone ? failSync$1(onNone) : fail$4(new NoSuchElementError("Effect.fromOption: Option.none")) : succeed$4(option.value));
const fromResult$1 = match$5({
	onFailure: fail$4,
	onSuccess: succeed$4
});
const fromNullishOr$1 = (value) => value == null ? fail$4(new NoSuchElementError()) : succeed$4(value);
const yieldNow = makePrimitive({
	op: "Yield",
	[evaluate](fiber) {
		return fiber.yieldNow(exitVoid, this["~effect/Effect/args"] ?? 0);
	}
})(0);
const succeedNone$1 = succeed$4(none());
const transposeOption$1 = (self) => isNone(self) ? succeedNone$1 : map$2(self.value, some$1);
const failCauseSync$1 = (evaluate) => suspend$1(() => failCause$3(evaluate()));
const die$3 = (defect) => exitDie(defect);
const failSync$1 = (error) => suspend$1(() => fail$4(error()));
const void_$2 = succeed$4(void 0);
const try_$1 = (options) => {
	const evaluate = typeof options === "function" ? options : options.try;
	const catcher = typeof options === "function" ? (cause) => new UnknownError$1(cause, "An error occurred in Effect.try") : options.catch;
	return suspend$1(() => {
		try {
			return succeed$4(evaluate());
		} catch (err) {
			return fail$4(catcher(err));
		}
	});
};
const promise$1 = (evaluate) => callbackOptions(function(resume, signal) {
	evaluate(signal).then((a) => resume(succeed$4(a)), (e) => resume(die$3(e)));
}, evaluate.length !== 0);
const tryPromise$1 = (options) => {
	const f = typeof options === "function" ? options : options.try;
	const catcher = typeof options === "function" ? (cause) => new UnknownError$1(cause, "An error occurred in Effect.tryPromise") : options.catch;
	return callbackOptions(function(resume, signal) {
		const failWithCatch = (cause) => suspend$1(() => {
			try {
				return fail$4(internalCall(() => catcher(cause)));
			} catch (err) {
				return die$3(err);
			}
		});
		try {
			f(signal).then((a) => resume(succeed$4(a)), (e) => resume(failWithCatch(e)));
		} catch (err) {
			resume(failWithCatch(err));
		}
	}, f.length !== 0);
};
const callbackOptions = function() {
	const Proto = makePrimitiveProto({
		op: "Async",
		[evaluate](fiber) {
			let resumed = false;
			let yielded = false;
			const controller = this.withSignal ? new AbortController() : void 0;
			const onCancel = this.register.call(fiber.cache.scheduler, (effect) => {
				if (resumed) return;
				resumed = true;
				if (yielded) fiber.evaluate(effect);
				else yielded = effect;
			}, controller?.signal);
			if (yielded !== false) return yielded;
			yielded = true;
			fiber.supervisor?.onBlock(fiber, this.blockedOn);
			fiber.yieldWith(() => {
				resumed = true;
				fiber.supervisor?.onUnblock(fiber);
			});
			const cancel = controller === void 0 ? onCancel : suspend$1(() => {
				controller.abort();
				return onCancel ?? exitVoid;
			});
			if (cancel !== void 0) fiber._stack.push(asyncFinalizer(cancel));
			return Yield;
		}
	});
	const AsyncImpl = function(register, withSignal, blockedOn) {
		this.register = register;
		this.withSignal = withSignal;
		this.blockedOn = blockedOn;
	};
	AsyncImpl.prototype = Proto;
	return function(register, withSignal, blockedOn) {
		return new AsyncImpl(register, withSignal, blockedOn);
	};
}();
const asyncFinalizer = makePrimitive({
	op: "AsyncFinalizer",
	[contAll](fiber) {
		if (fiber.interruptible) {
			fiber.interruptible = false;
			fiber._stack.push(setInterruptibleTrue);
		}
	},
	[contE](cause, _fiber) {
		return hasInterrupts$1(cause) ? new ContImpl(combineFinalizerCause(exitFailCause(cause), this[args]), returnPayload, failCause$3(cause)) : failCause$3(cause);
	}
});
const callback$1 = (register, options) => callbackOptions(register, register.length >= 2, options?.blockedOn);
const callbackNoSignal = (register, blockedOn) => callbackOptions(register, false, blockedOn);
const never$1 = (() => {
	const self = callback$1(constVoid);
	self.blockedOn = self;
	return self;
})();
const gen$1 = (...args) => {
	if (args.length === 1) {
		const body = args[0];
		return suspend$1(() => fromIteratorUnsafe(body()));
	}
	const [options, body] = args;
	return suspend$1(() => fromIteratorUnsafe(body.call(options.self)));
};
const fnBody = (bodyOrOptions, pipeables) => typeof bodyOrOptions === "function" ? bodyOrOptions : pipeables.shift().bind(bodyOrOptions.self);
const fnUntraced$1 = (bodyOrOptions, ...pipeables) => {
	const body = fnBody(bodyOrOptions, pipeables);
	const fn = pipeables.length === 0 ? function() {
		return suspend$1(() => fromIteratorUnsafe(body.apply(this, arguments)));
	} : function(...args) {
		let effect = suspend$1(() => fromIteratorUnsafe(body.apply(this, args)));
		for (let i = 0; i < pipeables.length; i++) effect = pipeables[i](effect, ...args);
		return effect;
	};
	return defineFunctionLength(body.length, fn);
};
const defineFunctionLength = (length, fn) => Object.defineProperty(fn, "length", {
	value: length,
	configurable: true
});
const fnStackCleaner = makeStackCleaner(2);
const filePath = (name) => {
	if (!URL.canParse(name)) return name;
	const url = new URL(name);
	return url.protocol === "file:" ? decodeURIComponent(url.pathname) : name;
};
const definitionSite = () => {
	const ErrorConstructor = globalThis.Error;
	const limit = getStackTraceLimit();
	if (typeof ErrorConstructor.captureStackTrace !== "function" || limit === 0 || Object.isFrozen(ErrorConstructor)) return void 0;
	const prepare = ErrorConstructor.prepareStackTrace;
	const holder = {};
	setStackTraceLimit(1);
	ErrorConstructor.prepareStackTrace = (_, sites) => sites;
	ErrorConstructor.captureStackTrace(holder, fn$1);
	const sites = holder.stack;
	ErrorConstructor.prepareStackTrace = prepare;
	setStackTraceLimit(limit);
	const site = Array.isArray(sites) ? sites[0] : void 0;
	const file = site?.getFileName?.();
	return file ? {
		"code.file.path": filePath(file),
		"code.line.number": site.getLineNumber()
	} : void 0;
};
const withDefinitionSite = (options) => {
	const site = definitionSite();
	return site === void 0 ? options : {
		...options,
		attributes: {
			...site,
			...options?.attributes
		}
	};
};
const fn$1 = function() {
	const nameFirst = typeof arguments[0] === "string";
	const curried = nameFirst || arguments.length === 1 && typeof arguments[0] === "object";
	const name = nameFirst ? arguments[0] : "Effect.fn";
	const options = withDefinitionSite(nameFirst ? arguments[1] : curried ? arguments[0] : void 0);
	const prevLimit = getStackTraceLimit();
	let defError;
	if (prevLimit !== 0) {
		setStackTraceLimit(2);
		try {
			defError = new globalThis.Error();
		} finally {
			setStackTraceLimit(prevLimit);
		}
	}
	if (curried) return (body, ...pipeables) => makeFn(name, body, defError, pipeables, nameFirst, options);
	return makeFn(name, arguments[0], defError, Array.prototype.slice.call(arguments, 1), nameFirst, options);
};
const makeFn = (explicitName, bodyOrOptions, defError, pipeables, explicitSpan, options) => {
	const source = typeof bodyOrOptions === "function" ? bodyOrOptions : pipeables[0];
	const body = fnBody(bodyOrOptions, pipeables);
	const addSpan = explicitSpan || source.name !== "";
	const name = explicitSpan ? explicitName : source.name || explicitName;
	const definitionName = `${name} (definition)`;
	const definitionStack = defError ? fnStackCleaner(() => defError.stack) : constUndefined;
	const definitionFrame = (prev) => ({
		name: definitionName,
		stack: definitionStack,
		parent: prev
	});
	const makeCallFrame = (callError) => (prev) => ({
		name,
		stack: callError ? fnStackCleaner(() => callError.stack) : constUndefined,
		parent: definitionFrame(prev)
	});
	const captureCallSite = options?.captureStackTrace !== false;
	return defineFunctionLength(body.length, function(...args) {
		let result = suspend$1(() => {
			const iter = body.apply(this, args);
			return isEffect$1(iter) ? iter : fromIteratorUnsafe(iter);
		});
		for (let i = 0; i < pipeables.length; i++) result = pipeables[i](result, ...args);
		if (!isEffect$1(result)) return result;
		let frame = definitionFrame;
		if (captureCallSite) {
			const prevLimit = getStackTraceLimit();
			let callError;
			if (prevLimit !== 0) {
				setStackTraceLimit(2);
				try {
					callError = new globalThis.Error();
				} finally {
					setStackTraceLimit(prevLimit);
				}
			}
			frame = makeCallFrame(callError);
		}
		return addSpan ? withSpanAndFrame(result, name, options, frame) : updateService(result, CurrentStackFrame, frame);
	});
};
const fromIteratorUnsafe = function() {
	const Proto = makePrimitiveProto({
		op: "Iterator",
		[contA](value, fiber) {
			const iter = this.iterator;
			while (true) {
				const state = iter.next(value);
				if (state.done) return fiber.succeedWith(state.value);
				if (!effectIsExit(state.value)) {
					fiber._stack.push(this);
					return state.value;
				} else if (state.value._tag === "Failure") return state.value;
				value = state.value.value;
			}
		},
		[evaluate](fiber) {
			return this[contA](this.initial, fiber);
		}
	});
	const IteratorImpl = function(iterator, initial) {
		this.iterator = iterator;
		this.initial = initial;
	};
	IteratorImpl.prototype = Proto;
	return function(iterator, initial) {
		return new IteratorImpl(iterator, initial);
	};
}();
const as$1 = dual(2, (self, value) => new ContImpl(self, returnPayload, succeed$4(value)));
const evaluateCont = function(fiber) {
	fiber._stack.push(this);
	return this[args];
};
const OnSuccessProto = makePrimitiveProto({
	op: "OnSuccess",
	[evaluate]: evaluateCont
});
const ContImpl = function(self, cont, payload) {
	this[args] = self;
	this[contA] = cont;
	this.payload = payload;
};
ContImpl.prototype = OnSuccessProto;
const returnPayload = function() {
	return this.payload;
};
const succeedPayload = function(_value, fiber) {
	return fiber.succeedWith(this.payload);
};
const continuationMarksStack = (() => {
	const limit = getStackTraceLimit();
	if (limit === 0) return false;
	const probe = { [contA]() {
		return new Error().stack;
	} };
	setStackTraceLimit(1);
	try {
		return probe[contA]()?.includes(contA) === true;
	} finally {
		setStackTraceLimit(limit);
	}
})();
const mapCont = { [contA](value, fiber) {
	const f = this.payload;
	return fiber.succeedWith(continuationMarksStack ? f(value) : internalCall(() => f(value)));
} }[contA];
const andThenCont = function(value) {
	return (0, this.payload)(value);
};
const tapCont = function(value) {
	const f = this.payload;
	return new ContImpl(f(value), succeedPayload, value);
};
const tapEffectCont = function(value) {
	return new ContImpl(this.payload, succeedPayload, value);
};
const asSome$1 = (self) => map$2(self, some$1);
const andThen$1 = dual(2, (self, f) => new ContImpl(self, isEffect$1(f) ? returnPayload : andThenCont, f));
const tap$1 = dual(2, (self, f) => new ContImpl(self, isEffect$1(f) ? tapEffectCont : tapCont, f));
const asVoid$1 = (self) => new ContImpl(self, returnPayload, exitVoid);
const raceAll = (all, options) => withFiber$1((parent) => {
	const fibers = new Set();
	onExitUnsafe(parent, () => fibers.size === 0 ? void 0 : fiberInterruptAll(fibers));
	return callbackNoSignal((resume) => {
		const effects = fromIterable(all);
		const len = effects.length;
		let doneCount = 0;
		let done = false;
		const failures = [];
		const onExit = (exit, fiber, i) => {
			doneCount++;
			if (exit._tag === "Failure") {
				failures.push(...exit.cause.reasons);
				if (doneCount >= len) resume(failCause$3(causeElectDefects(causeFromReasons(failures))));
				return;
			}
			const isWinner = !done;
			done = true;
			resume(exit);
			if (isWinner) {
				interruptRaceLosers(fibers, parent);
				options?.onWinner?.({
					fiber,
					index: i,
					parentFiber: parent
				});
			}
		};
		for (let i = 0; i < len; i++) {
			const fiber = new FiberImpl(parent.context);
			fibers.add(fiber);
			fiber.addObserver((exit) => {
				fibers.delete(fiber);
				onExit(exit, fiber, i);
			});
			if (done) fiber.interruptUnsafe(parent.id, fiberStackAnnotations(parent));
			else fiber.evaluate(effects[i]);
			if (done) break;
		}
	}, fibers);
});
const raceAllFirst = (all, options) => withFiber$1((parent) => {
	const fibers = new Set();
	onExitUnsafe(parent, () => fibers.size === 0 ? void 0 : fiberInterruptAll(fibers));
	return callbackNoSignal((resume) => {
		let done = false;
		let i = 0;
		for (const effect of all) {
			if (done) break;
			const index = i++;
			const fiber = new FiberImpl(parent.context);
			fibers.add(fiber);
			fiber.addObserver((exit) => {
				fibers.delete(fiber);
				const isWinner = !done;
				done = true;
				resume(exit);
				if (isWinner) {
					interruptRaceLosers(fibers, parent);
					options?.onWinner?.({
						fiber,
						index,
						parentFiber: parent
					});
				}
			});
			if (done) fiber.interruptUnsafe(parent.id, fiberStackAnnotations(parent));
			else fiber.evaluate(effect);
			if (done) break;
		}
	}, fibers);
});
const interruptRaceLosers = (fibers, parent) => {
	const annotations = fiberStackAnnotations(parent);
	for (const fiber of fibers) fiber.interruptUnsafe(parent.id, annotations);
};
const race$1 = dual((args) => isEffect$1(args[1]), (self, that, options) => raceAll([self, that], options));
const raceFirst$1 = dual((args) => isEffect$1(args[1]), (self, that, options) => raceAllFirst([self, that], options));
const flatMap$2 = dual(2, (self, f) => new ContImpl(self, andThenCont, f));
const effectIsExit = (effect) => effect[ExitTypeId] !== void 0;
const flatMapEager$1 = dual(2, (self, f) => {
	if (effectIsExit(self)) return self._tag === "Success" ? f(self.value) : self;
	return flatMap$2(self, f);
});
const map$2 = dual(2, (self, f) => new ContImpl(self, mapCont, f));
const mapEager$1 = dual(2, (self, f) => effectIsExit(self) ? exitMap(self, f) : map$2(self, f));
const mapErrorEager$1 = dual(2, (self, f) => effectIsExit(self) ? exitMapError(self, f) : mapError$2(self, f));
const mapBothEager$1 = dual(2, (self, options) => effectIsExit(self) ? exitMapBoth(self, options) : mapBoth(self, options));
const catchEager$1 = dual(2, (self, f) => {
	if (effectIsExit(self)) {
		if (self._tag === "Success") return self;
		const error = findRecoverableError(self.cause);
		if (isFailure$1(error)) return exitFailCause(error.failure);
		return f(error.success);
	}
	return catch_$1(self, f);
});
const exitInterrupt = (fiberId) => exitFailCause(causeInterrupt(fiberId));
const exitIsSuccess = (self) => self._tag === "Success";
const exitIsFailure = (self) => self._tag === "Failure";
const exitFilterCause = (self) => self._tag === "Failure" ? succeed$5(self.cause) : fail$5(self);
const exitHasInterrupts = (self) => self._tag === "Failure" && hasInterrupts$1(self.cause);
const exitVoid = exitSucceed(void 0);
const exitMap = dual(2, (self, f) => self._tag === "Success" ? exitSucceed(f(self.value)) : self);
const exitMapError = dual(2, (self, f) => {
	if (self._tag === "Success") return self;
	return exitFailCause(causeMap(self.cause, f));
});
const exitMapBoth = dual(2, (self, options) => {
	if (self._tag === "Success") return exitSucceed(options.onSuccess(self.value));
	return exitFailCause(causeMap(self.cause, options.onFailure));
});
const exitZipRight = dual(2, (self, that) => exitIsSuccess(self) ? that : self);
const exitMatch = dual(2, (self, options) => exitIsSuccess(self) ? options.onSuccess(self.value) : options.onFailure(self.cause));
const exitAsVoidAll = (exits) => {
	const failures = [];
	for (const exit of exits) if (exit._tag === "Failure") failures.push(...exit.cause.reasons);
	return failures.length === 0 ? exitVoid : exitFailCause(causeFromReasons(failures));
};
const serviceOption$1 = (service) => withFiber$1((fiber) => succeed$4(getOption(fiber.context, service)));
const updateContext$1 = dual(2, (self, f) => withFiber$1((fiber) => {
	const prevContext = fiber.context;
	const nextContext = f(prevContext);
	if (prevContext === nextContext) return self;
	fiber.setContext(nextContext);
	onExitUnsafe(fiber, () => {
		fiber.setContext(prevContext);
	});
	return self;
}));
const updateService = dual(3, (self, service, f) => updateContext$1(self, (s) => {
	const prev = getUnsafe$1(s, service);
	const next = f(prev);
	if (prev === next) return s;
	return add(s, service, next);
}));
const context$1 = () => getContext;
const getContext = withFiber$1((fiber) => succeed$4(fiber.context));
const contextWith$1 = (f) => withFiber$1((fiber) => f(fiber.context));
const provideContext$1 = dual(2, (self, context) => {
	if (effectIsExit(self)) return self;
	return updateContext$1(self, merge$1(context));
});
const provideService$1 = function(first, second, third) {
	switch (arguments.length) {
		case 1: return dual(2, (self, implementation) => provideServiceImpl(self, first, implementation));
		case 2: return (self) => provideServiceImpl(self, first, second);
	}
	return provideServiceImpl(first, second, third);
};
const provideServiceImpl = (self, service, implementation) => updateContext$1(self, add(service, implementation));
const zipWith$1 = dual((args) => isEffect$1(args[1]), (self, that, f, options) => options?.concurrent ? map$2(all$1([self, that], { concurrency: 2 }), ([a, a2]) => f(a, a2)) : flatMap$2(self, (a) => map$2(that, (a2) => f(a, a2))));
const filterOrFail$1 = dual((args) => isEffect$1(args[0]), (self, predicate, orFailWith) => filterOrElse(self, predicate, orFailWith ? (a) => fail$4(orFailWith(a)) : () => fail$4(new NoSuchElementError())));
const when$1 = dual(2, (self, condition) => flatMap$2(condition, (pass) => pass ? asSome$1(self) : succeedNone$1));
const forever$2 = dual((args) => isEffect$1(args[0]), (self, options) => whileLoop$1({
	while: constTrue,
	body: constant(options?.disableYield ? self : flatMap$2(self, (_) => yieldNow)),
	step: constVoid
}));
const catchCause$1 = dual(2, (self, f) => new OnFailureImpl(self, f));
const OnFailureProto = makePrimitiveProto({
	op: "OnFailure",
	[evaluate]: evaluateCont,
	[contE]: andThenCont
});
const OnFailureImpl = function(self, f) {
	this[args] = self;
	this.payload = f;
};
OnFailureImpl.prototype = OnFailureProto;
const catchCauseIf$1 = dual(3, (self, predicate, f) => new OnFailureImpl(self, (cause) => {
	if (!predicate(cause)) return failCause$3(cause);
	return f(cause);
}));
const catchCauseFilter = dual(3, (self, filter, f) => new OnFailureImpl(self, (cause) => {
	const eb = filter(cause);
	return isFailure$1(eb) ? failCause$3(eb.failure) : f(eb.success, cause);
}));
const catch_$1 = dual(2, (self, f) => catchCauseFilter(self, findRecoverableError, (e) => f(e)));
const catchDefect$1 = dual(2, (self, f) => catchCauseFilter(self, findDefect, f));
const tapCause$1 = dual(2, (self, f) => new OnFailureImpl(self, (cause) => andThen$1(f(cause), failCause$3(cause))));
const tapCauseFilter = dual(3, (self, filter, f) => new OnFailureImpl(self, (cause) => {
	const result = filter(cause);
	if (isFailure$1(result)) return failCause$3(cause);
	return andThen$1(f(result.success, cause), failCause$3(cause));
}));
const tapError$1 = dual(2, (self, f) => tapCauseFilter(self, findError$1, (e) => f(e)));
const catchIf$1 = dual((args) => isEffect$1(args[0]), (self, predicate, f, orElse) => new OnFailureImpl(self, (cause) => {
	const error = findRecoverableError(cause);
	if (isFailure$1(error)) return failCause$3(error.failure);
	if (!predicate(error.success)) return orElse ? orElse(error.success) : failCause$3(cause);
	return f(error.success);
}));
const catchFilter$1 = dual((args) => isEffect$1(args[0]), (self, filter, f, orElse) => new OnFailureImpl(self, (cause) => {
	const error = findRecoverableError(cause);
	if (isFailure$1(error)) return failCause$3(error.failure);
	const result = filter(error.success);
	if (isFailure$1(result)) return orElse ? orElse(result.failure) : failCause$3(cause);
	return f(result.success);
}));
const catchTag$1 = dual((args) => isEffect$1(args[0]), (self, k, f, orElse) => {
	const pred = Array.isArray(k) ? (e) => hasProperty$1(e, "_tag") && k.includes(e._tag) : isTagged(k);
	return catchIf$1(self, pred, f, orElse);
});
const catchTags$1 = dual((args) => isEffect$1(args[0]), (self, cases, orElse) => {
	let keys;
	return catchFilter$1(self, (e) => {
		keys ??= Object.keys(cases);
		return hasProperty$1(e, "_tag") && isString(e["_tag"]) && keys.includes(e["_tag"]) ? succeed$5(e) : fail$5(e);
	}, (e) => cases[e["_tag"]](e), orElse);
});
const catchReason$1 = dual((args) => isEffect$1(args[0]), (self, errorTag, reasonTag, f, orElse) => catchIf$1(self, (e) => isTagged(e, errorTag) && hasProperty$1(e, "reason") && (orElse !== void 0 || isTagged(e.reason, reasonTag)), (e) => {
	const reason = e.reason;
	if (isTagged(reason, reasonTag)) return f(reason, e);
	return orElse ? orElse(reason, e) : fail$4(e);
}));
const mapError$2 = dual(2, (self, f) => new OnFailureImpl(self, (cause) => failCause$3(causeMap(cause, f))));
const mapBoth = dual(2, (self, options) => matchCauseEffect$1(self, {
	onFailure: (cause) => failCause$3(causeMap(cause, options.onFailure)),
	onSuccess: (a) => sync$2(() => options.onSuccess(a))
}));
const orDie$2 = (self) => catch_$1(self, die$3);
const orElseSucceed$1 = dual(2, (self, f) => catch_$1(self, (error) => sync$2(() => f(error))));
const ignoreCauseLogger = (log) => log === "Unhandled" ? (...message) => withFiber$1((fiber) => {
	const level = fiber.getRef(UnhandledLogLevel);
	return level === void 0 ? void_$2 : logWithLevel(level)(...message);
}) : logWithLevel(log === true ? void 0 : log);
const ignore$1 = dual((args) => isEffect$1(args[0]), (self, options) => {
	if (!options?.log) return matchEffect$2(self, {
		onFailure: (_) => void_$2,
		onSuccess: (_) => void_$2
	});
	const logEffect = ignoreCauseLogger(options.log);
	return matchCauseEffect$1(self, {
		onFailure(cause) {
			const error = findRecoverableError(cause);
			return isFailure$1(error) ? failCause$3(error.failure) : options.message === void 0 ? logEffect(cause) : logEffect(options.message, cause);
		},
		onSuccess: (_) => void_$2
	});
});
const ignoreCause$1 = dual((args) => isEffect$1(args[0]), (self, options) => {
	if (!options?.log) return matchCauseEffect$1(self, {
		onFailure: (_) => void_$2,
		onSuccess: (_) => void_$2
	});
	const logEffect = ignoreCauseLogger(options.log);
	return matchCauseEffect$1(self, {
		onFailure: (cause) => options.message === void 0 ? logEffect(cause) : logEffect(options.message, cause),
		onSuccess: (_) => void_$2
	});
});
const option$1 = (self) => match$2(self, {
	onFailure: none,
	onSuccess: some$1
});
const result$1 = (self) => matchEager(self, {
	onFailure: fail$5,
	onSuccess: succeed$5
});
const matchCauseEffect$1 = dual(2, (self, options) => new OnSuccessAndFailureImpl(self, options.onSuccess, options.onFailure));
const OnSuccessAndFailureProto = makePrimitiveProto({
	op: "OnSuccessAndFailure",
	[evaluate]: evaluateCont,
	[contA]: andThenCont,
	[contE](cause) {
		return (0, this.onFailure)(cause);
	}
});
const OnSuccessAndFailureImpl = function(self, onSuccess, onFailure) {
	this[args] = self;
	this.payload = onSuccess;
	this.onFailure = onFailure;
};
OnSuccessAndFailureImpl.prototype = OnSuccessAndFailureProto;
const matchSuccess = { [contA](value, fiber) {
	const handlers = this.payload;
	return fiber.succeedWith(continuationMarksStack ? handlers.onSuccess(value) : internalCall(() => handlers.onSuccess(value)));
} }[contA];
const makeMatch = (op, cont) => {
	const Proto = makePrimitiveProto({
		op,
		[evaluate]: evaluateCont,
		[contA]: matchSuccess,
		[contE]: cont[contE]
	});
	const MatchImpl = function(self, handlers) {
		this[args] = self;
		this.payload = handlers;
	};
	MatchImpl.prototype = Proto;
	return MatchImpl;
};
const MatchImpl = makeMatch("Match", { [contE](cause, fiber) {
	const error = findRecoverableError(cause);
	if (isFailure$1(error)) return failCause$3(error.failure);
	const handlers = this.payload;
	return fiber.succeedWith(continuationMarksStack ? handlers.onFailure(error.success) : internalCall(() => handlers.onFailure(error.success)));
} });
const matchEffect$2 = dual(2, (self, options) => matchCauseEffect$1(self, {
	onFailure: (cause) => {
		const error = findRecoverableError(cause);
		return isFailure$1(error) ? failCause$3(error.failure) : options.onFailure(error.success);
	},
	onSuccess: options.onSuccess
}));
const match$2 = dual(2, (self, options) => new MatchImpl(self, options));
const matchEager = dual(2, (self, options) => {
	if (effectIsExit(self)) {
		if (self._tag === "Success") return exitSucceed(options.onSuccess(self.value));
		const error = findRecoverableError(self.cause);
		if (isFailure$1(error)) return exitFailCause(error.failure);
		return exitSucceed(options.onFailure(error.success));
	}
	return match$2(self, options);
});
const exit$1 = (self) => effectIsExit(self) ? exitSucceed(self) : exitPrimitive(self);
const exitPrimitive = makePrimitive({
	op: "Exit",
	[evaluate](fiber) {
		fiber._stack.push(this);
		return this[args];
	},
	[contA](value, fiber, exit) {
		return fiber.succeedWith(exit ?? exitSucceed(value));
	},
	[contE](cause, fiber, exit) {
		return fiber.succeedWith(exit ?? exitFailCause(cause));
	}
});
const timeoutOrElse$1 = dual(2, (self, options) => flatMap$2(timeoutOption$1(self, options.duration), (option) => isNone(option) ? options.orElse() : succeed$4(option.value)));
const timeoutErrorFromDuration = (duration) => new TimeoutError(`Operation timed out after '${format(duration)}'`);
const timeout$1 = dual(2, (self, duration) => {
	const decoded = fromInputUnsafe(duration);
	return timeoutOrElse$1(self, {
		duration: decoded,
		orElse: () => fail$4(timeoutErrorFromDuration(decoded))
	});
});
const timeoutOption$1 = dual(2, (self, duration) => raceFirst$1(asSome$1(self), as$1(sleep$1(duration), none())));
const ScopeTypeId = "~effect/Scope";
const ScopeCloseableTypeId = "~effect/Scope/Closeable";
const scopeTag = Service("effect/Scope");
const scopeClose = (self, exit_) => withFiber$1((fiber) => {
	fiberEnterUninterruptibleUnsafe(fiber);
	return scopeCloseUnsafe(self, exit_) ?? void_$2;
});
const scopeCloseUnsafe = (self, exit_) => {
	const state = self.state;
	if (state._tag === "Closed") return;
	self.state = {
		_tag: "Closed",
		exit: exit_
	};
	if (self.parent !== void 0) scopeRemoveFinalizerUnsafe(self.parent, self);
	if (state._tag === "Empty") return;
	if (state.finalizer !== void 0) return runFinalizer(state.finalizer, exit_);
	const finalizers = state.finalizers;
	if (finalizers.size === 1) return runFinalizer(finalizers.values().next().value, exit_);
	return scopeCloseFinalizers(self, finalizers, exit_);
};
const runFinalizer = (finalizer, exit_) => {
	try {
		return finalizer(exit_);
	} catch (defect) {
		return exitDie(defect);
	}
};
const combineFinalizerCause = (exit_, finalizer) => exitIsSuccess(exit_) ? finalizer : new OnFailureImpl(finalizer, (cause) => failCause$3(causeElectDefects(causeCombine(exit_.cause, cause))));
const scopeCloseFinalizers = fnUntraced$1(function* (self, finalizers, exit_) {
	const exits = [];
	const fibers = [];
	const arr = Array.from(finalizers);
	const parent = getCurrentFiber();
	for (let i = arr.length - 1; i >= 0; i--) {
		const [key, finalizer] = arr[i];
		if (self.strategy === "sequential") exits.push(yield* exit$1(runFinalizer(finalizer, exit_)));
		else if (key !== parent) {
			const eff = runFinalizer(finalizer, exit_);
			if (eff != null && effectIsExit(eff)) exits.push(eff);
			else {
				const fiber = forkUnsafe$1(parent, eff, true, true, "inherit");
				fibers.push(fiber);
				exits.push(fiber);
			}
		}
	}
	if (fibers.length > 0) {
		yield* fiberAwaitAll(fibers);
		for (let i = 0; i < exits.length; i++) {
			const slot = exits[i];
			if (slot instanceof FiberImpl) exits[i] = slot._exit;
		}
	}
	return yield* exitAsVoidAll(exits);
});
const scopeForkUnsafe = (scope, finalizerStrategy) => {
	const child = makeScope(finalizerStrategy, scope);
	if (scope.state._tag === "Closed") {
		child.state = scope.state;
		return child;
	}
	scopeAddFinalizerUnsafe(scope, child, (exit) => child.state._tag === "Open" ? scopeClose(child, exit) : scopeCloseUnsafe(child, exit) ?? void_$2);
	return child;
};
const scopeAddFinalizerExit = (scope, finalizer) => {
	return suspend$1(() => {
		if (scope.state._tag === "Closed") return finalizer(scope.state.exit);
		scopeAddFinalizerUnsafe(scope, {}, finalizer);
		return void_$2;
	});
};
const scopeAddFinalizer = (scope, finalizer) => scopeAddFinalizerExit(scope, constant(finalizer));
const scopeAddFinalizerUnsafe = (scope, key, finalizer) => {
	if (scope.state._tag === "Empty") scope.state = {
		_tag: "Open",
		finalizerKey: key,
		finalizer,
		finalizers: void 0
	};
	else if (scope.state._tag === "Open") {
		const state = scope.state;
		if (state.finalizer !== void 0) {
			state.finalizers = new Map([[state.finalizerKey, state.finalizer]]);
			state.finalizerKey = void 0;
			state.finalizer = void 0;
			state.finalizers.set(key, finalizer);
		} else state.finalizers.set(key, finalizer);
	}
};
const scopeRemoveFinalizerUnsafe = (scope, key) => {
	if (scope.state._tag !== "Open") return;
	const state = scope.state;
	if (state.finalizerKey === key) scope.state = constScopeEmpty;
	else if (state.finalizers !== void 0) {
		state.finalizers.delete(key);
		if (state.finalizers.size === 0) scope.state = constScopeEmpty;
	}
};
const scopeMakeUnsafe = (finalizerStrategy) => makeScope(finalizerStrategy, void 0);
const makeScope = (finalizerStrategy = "sequential", parent) => ({
	[ScopeCloseableTypeId]: ScopeCloseableTypeId,
	[ScopeTypeId]: ScopeTypeId,
	strategy: finalizerStrategy,
	parent,
	state: constScopeEmpty
});
const constScopeEmpty = { _tag: "Empty" };
const scopeMake = (finalizerStrategy) => sync$2(() => scopeMakeUnsafe(finalizerStrategy));
const scope$1 = scopeTag;
const provideScope = provideService$1(scopeTag);
const scoped$1 = (self) => withFiber$1((fiber) => {
	const prev = fiber.context;
	const scope = scopeMakeUnsafe();
	fiber.setContext(add(fiber.context, scopeTag, scope));
	onExitUnsafe(fiber, (exit) => {
		fiber.setContext(prev);
		return scopeCloseUnsafe(scope, exit);
	});
	return self;
});
const scopedWith$1 = (f) => suspend$1(() => {
	const scope = scopeMakeUnsafe();
	return onExit$1(f(scope), (exit) => suspend$1(() => scopeCloseUnsafe(scope, exit) ?? void_$2));
});
const acquireRelease$1 = (acquire, release, options) => contextWith$1((context) => uninterruptibleMask$1((restore) => flatMap$2(scope$1, (scope) => tap$1(options?.interruptible ? restore(acquire) : acquire, (a) => scopeAddFinalizerExit(scope, (exit) => provideContext$1(release(a, exit), context))))));
const addFinalizer$2 = (finalizer) => flatMap$2(scope$1, (scope) => contextWith$1((context) => scopeAddFinalizerExit(scope, (exit) => provideContext$1(finalizer(exit), context))));
const OnExitImpl = function() {
	const Proto = makePrimitiveProto({
		op: "OnExit",
		[evaluate](fiber) {
			fiber._stack.push(this);
			return this.effect;
		},
		[contAll](fiber) {
			if (fiber.interruptible && this.interruptible !== true) {
				fiber._stack.push(setInterruptibleTrue);
				fiber.interruptible = false;
			}
		},
		[contA](value, _, exit) {
			exit ??= exitSucceed(value);
			let eff;
			try {
				eff = this.onExit(exit);
			} catch (defect) {
				eff = exitDie(defect);
			}
			return eff ? new ContImpl(eff, returnPayload, exit) : exit;
		},
		[contE](cause, _, exit) {
			exit ??= exitFailCause(cause);
			let eff;
			try {
				eff = this.onExit(exit);
			} catch (defect) {
				eff = exitDie(defect);
			}
			return eff ? new ContImpl(combineFinalizerCause(exit, eff), returnPayload, exit) : exit;
		}
	});
	const OnExitImpl = function(effect, onExit, interruptible) {
		this.effect = effect;
		this.onExit = onExit;
		this.interruptible = interruptible;
	};
	OnExitImpl.prototype = Proto;
	return OnExitImpl;
}();
const onExitPrimitive$1 = (effect, onExit, interruptible) => new OnExitImpl(effect, onExit, interruptible);
const onExitUnsafe = (fiber, f) => {
	fiber._stack.push(new OnExitImpl(void 0, f, void 0));
};
const onExit$1 = dual(2, onExitPrimitive$1);
const ensuring$1 = dual(2, (self, finalizer) => onExit$1(self, (_) => finalizer));
const onExitFilter = dual(3, (self, filter, f) => onExit$1(self, (exit) => {
	const b = filter(exit);
	return isFailure$1(b) ? void_$2 : f(b.success, exit);
}));
const onError$1 = dual(2, (self, f) => onExitFilter(self, exitFilterCause, f));
const onErrorFilter = dual(3, (self, filter, f) => onExit$1(self, (exit) => {
	if (exit._tag !== "Failure") return void_$2;
	const result = filter(exit.cause);
	return isFailure$1(result) ? void_$2 : f(result.success, exit.cause);
}));
const onInterrupt$1 = dual(2, (self, finalizer) => onErrorFilter(causeFilterInterruptors, finalizer)(self));
const acquireUseRelease$1 = (acquire, use, release) => uninterruptibleMask$1((restore) => flatMap$2(acquire, (a) => onExitPrimitive$1(suspend$1(() => restore(use(a))), (exit) => release(a, exit), true)));
const infiniteTTL = constant(1e400);
const makeCachedUnsafe = (self, ttlMillis) => {
	let expiresAt = 0;
	let exit;
	let current;
	const join = (fiber, run) => {
		run.awaiters++;
		onExitUnsafe(fiber, () => {
			if (--run.awaiters > 0 || run.done) return;
			if (current === run) current = void 0;
			return fiberInterrupt(run.fiber);
		});
		return fiberJoin(run.fiber);
	};
	return [withFiber$1((fiber) => {
		if (current !== void 0) return fiber === current.fiber ? fiberJoin(current.fiber) : join(fiber, current);
		if (exit !== void 0 && (expiresAt === 1e400 || fiber.getRef(ClockRef).currentTimeMillisUnsafe() < expiresAt)) return exit;
		exit = void 0;
		const clock = fiber.getRef(ClockRef);
		const run = {
			fiber: new FiberImpl(fiber.context, true, fiber),
			awaiters: 0,
			done: false
		};
		current = run;
		const joined = join(fiber, run);
		run.fiber.evaluate(onExitPrimitive$1(self, (exit_) => {
			run.done = true;
			if (current !== run) return;
			current = void 0;
			if (exitHasInterrupts(exit_)) return;
			const duration = ttlMillis(exit_);
			expiresAt = duration === 1e400 ? 1e400 : clock.currentTimeMillisUnsafe() + duration;
			exit = exit_;
		}));
		return run.fiber._exit ?? joined;
	}), sync$2(() => {
		current = void 0;
		exit = void 0;
	})];
};
const cached$1 = (self) => sync$2(() => makeCachedUnsafe(self, infiniteTTL)[0]);
const interrupt$2 = withFiber$1((fiber) => failCause$3(causeInterrupt(fiber.id)));
const uninterruptible$1 = (self) => withFiber$1((fiber) => {
	if (!fiber.interruptible) return self;
	fiber.interruptible = false;
	fiber._stack.push(setInterruptibleTrue);
	return self;
});
const setInterruptible = makePrimitive({
	op: "SetInterruptible",
	[contAll](fiber) {
		fiber.interruptible = this[args];
		if (fiber._interruptedCause && fiber.interruptible) return () => failCause$3(fiber._interruptedCause);
	}
});
const setInterruptibleTrue = setInterruptible(true);
const setInterruptibleFalse = setInterruptible(false);
const setFiberInterruptible = (fiber) => {
	fiber.interruptible = true;
	fiber._stack.push(setInterruptibleFalse);
	if (fiber._interruptedCause) return failCause$3(fiber._interruptedCause);
};
const fiberEnterUninterruptibleUnsafe = (fiber) => {
	const impl = fiber;
	if (!impl.interruptible) return;
	impl.interruptible = false;
	impl._stack.push(setInterruptibleTrue);
};
const interruptible$1 = (self) => withFiber$1((fiber) => {
	if (fiber.interruptible) return self;
	return setFiberInterruptible(fiber) ?? self;
});
const uninterruptibleMask$1 = (f) => withFiber$1((fiber) => {
	if (!fiber.interruptible) return f(identity);
	fiber.interruptible = false;
	fiber._stack.push(setInterruptibleTrue);
	return f(interruptible$1);
});
const all$1 = (arg, options) => {
	if (isIterable(arg)) return forEach$1(arg, options?.mode === "result" ? result$1 : identity, options);
	const fields = arg;
	if (options?.discard) {
		const effects = ownEnumerableKeys(fields).map((key) => fields[key]);
		return forEach$1(effects, options.mode === "result" ? result$1 : identity, options);
	}
	const f = (effect) => options?.mode === "result" ? result$1(effect) : effect;
	return suspend$1(() => {
		const keys = ownEnumerableKeys(fields);
		return map$2(forEach$1(keys.map((key) => fields[key]), f, { concurrency: options?.concurrency }), (values) => {
			const out = {};
			for (let i = 0; i < keys.length; i++) {
				const key = keys[i];
				if (key in out) Object.defineProperty(out, key, {
					value: values[i],
					writable: true,
					enumerable: true,
					configurable: true
				});
				else out[key] = values[i];
			}
			return out;
		});
	});
};
const whileLoop$1 = makePrimitive({
	op: "While",
	[contA](value, fiber) {
		this[args].step(value);
		if (this["~effect/Effect/args"].while()) {
			fiber._stack.push(this);
			return this[args].body();
		}
		return exitVoid;
	},
	[evaluate](fiber) {
		if (this["~effect/Effect/args"].while()) {
			fiber._stack.push(this);
			return this[args].body();
		}
		return exitVoid;
	}
});
const forEach$1 = dual((args) => typeof args[1] === "function", (iterable, f, options) => suspend$1(() => {
	const concurrency = resolveConcurrency(options?.concurrency);
	if (concurrency === 1) return forEachSequential(iterable, f, options);
	const items = fromIterable(iterable);
	let length = items.length;
	if (length === 0) return options?.discard ? void_$2 : succeed$4([]);
	const out = options?.discard ? void 0 : new Array(length);
	const eff = forEachConcurrent({
		f,
		out
	}, items, { concurrency });
	return eff ? as$1(eff, out) : succeed$4(out);
}));
const arrayValues = Array.prototype[Symbol.iterator];
const noArgs = [];
const forEachSequential = (iterable, f, options) => {
	const out = options?.discard ? void 0 : [];
	const iterate = iterable[Symbol.iterator];
	let index = 0;
	let loop;
	if (iterate === arrayValues && Array.isArray(iterable)) {
		const items = iterable;
		let length = Math.trunc(items.length);
		if (!(length > 0)) return out ? succeed$4(out) : void_$2;
		loop = whileLoop$1({
			while: () => index < length,
			body: () => f(items[index], index++),
			step: (b) => {
				if (out) out.push(b);
				length = Math.trunc(items.length);
			}
		});
	} else {
		const iterator = Reflect.apply(iterate, iterable, noArgs);
		let state = iterator.next();
		loop = whileLoop$1({
			while: () => !state.done,
			body: () => f(state.value, index++),
			step: (b) => {
				if (out) out.push(b);
				state = iterator.next();
			}
		});
	}
	return out ? as$1(loop, out) : loop;
};
const resolveConcurrency = (concurrency) => concurrency === "unbounded" ? Number.POSITIVE_INFINITY : Math.max(1, concurrency ?? 1);
const iterateEager = () => (options) => {
	const onItem = options.onItem;
	const step = options.step;
	const resumeSequential = (state, items, index, end, effect) => flatMap$2(exit$1(effect), (itemExit) => step(state, items[index], itemExit, index) ?? runSequential(state, items, index + 1, end) ?? void_$2);
	const runSequential = (state, items, index = 0, end = items.length) => {
		for (; index < end; index++) {
			const item = items[index];
			const effect = onItem(state, item, index);
			if (!effectIsExit(effect)) return resumeSequential(state, items, index, end, effect);
			const terminal = step(state, item, effect, index);
			if (terminal) return terminal._tag === "Failure" ? terminal : void 0;
		}
	};
	return runSequential;
};
const iterateConcurrentImpl = (options) => {
	const onItem = options.onItem;
	const step = options.step;
	const runConcurrent = (state, items, index, end, concurrency, first) => {
		const fibers = new Set();
		return callbackNoSignal((resume) => {
			const parent = getCurrentFiber();
			let effect = first;
			let terminal;
			let pumping = false;
			let interrupting = false;
			const failCause = (cause) => {
				terminal = exitFailCause(terminal?._tag === "Failure" ? causeElectDefects(causeCombine(terminal.cause, cause)) : cause);
			};
			const record = (item, exit, i) => {
				try {
					if (!terminal) terminal = step(state, item, exit, i) ?? void 0;
					else if (exit._tag === "Failure") {
						const reasons = exit.cause.reasons.filter((reason) => reason._tag !== "Interrupt");
						if (reasons.length > 0) failCause(causeFromReasons(reasons));
					}
				} catch (error) {
					failCause(causeDie(error));
				}
			};
			const pump = () => {
				if (pumping) return;
				pumping = true;
				try {
					while (index < end && fibers.size < concurrency) {
						if (terminal) break;
						const i = index++;
						const item = items[i];
						const eff = effect ?? onItem(state, item, i);
						effect = void 0;
						if (effectIsExit(eff)) {
							record(item, eff, i);
							continue;
						}
						if (terminal) break;
						const fiber = forkUnsafe$1(parent, eff, true, true, "inherit");
						if (fiber._exit) {
							record(item, fiber._exit, i);
							continue;
						}
						fibers.add(fiber);
						fiber.addObserver((exit) => {
							fibers.delete(fiber);
							record(item, exit, i);
							pump();
						});
					}
				} catch (error) {
					failCause(causeDie(error));
				}
				pumping = false;
				if (fibers.size === 0) resume(terminal ?? exitVoid);
				else if (terminal && !interrupting) {
					interrupting = true;
					const annotations = fiberStackAnnotations(parent);
					fibers.forEach((fiber) => fiber.interruptUnsafe(parent.id, annotations));
				}
			};
			pump();
			return callbackNoSignal((onInterrupted) => {
				terminal ??= exitVoid;
				resume = onInterrupted;
				pump();
			}, fibers);
		}, fibers);
	};
	return (state, items, opts) => {
		const end = opts.end ?? items.length;
		for (let index = 0; index < end; index++) {
			const item = items[index];
			const effect = onItem(state, item, index);
			if (!effectIsExit(effect)) return runConcurrent(state, items, index, end, opts.concurrency || 1, effect);
			const terminal = step(state, item, effect, index);
			if (terminal) return terminal._tag === "Failure" ? terminal : void 0;
		}
	};
};
const iterateConcurrent = () => (options) => iterateConcurrentImpl(options);
const forEachConcurrent = iterateConcurrentImpl({
	onItem(state, item, index) {
		return state.f(item, index);
	},
	step(state, _, exit, index) {
		if (exit._tag === "Failure") return exit;
		else if (state.out) state.out[index] = exit.value;
	}
});
const filterOrElse = dual(3, (self, predicate, orElse) => flatMap$2(self, (a) => predicate(a) ? succeed$4(a) : orElse(a)));
const filter$1 = dual((args) => isIterable(args[0]) && !isEffect$1(args[0]), (elements, predicate, options) => map$2(forEach$1(elements, (a, i) => {
	const result = predicate(a, i);
	if (typeof result === "boolean") return succeed$4(result ? some$1(a) : none());
	return map$2(result, (keep) => keep ? some$1(a) : none());
}, options), getSomes));
const forkChild$1 = dual((args) => isEffect$1(args[0]), (self, options) => withFiberSucceed((fiber) => {
	interruptChildrenPatch();
	return forkUnsafe$1(fiber, self, options?.startImmediately, false, options?.uninterruptible ?? false);
}));
const forkUnsafe$1 = (parent, effect, immediate = false, daemon = false, uninterruptible = false) => {
	const parentRuntime = parent;
	const interruptible = uninterruptible === "inherit" ? parentRuntime.interruptible : !uninterruptible;
	const child = new FiberImpl(parentRuntime.context, interruptible, parentRuntime);
	if (!daemon) {
		parentRuntime.children().add(child);
		child._parent = parentRuntime;
	}
	if (immediate) child.evaluate(effect);
	else {
		child._asyncContext = captureAsyncContext();
		child.yieldNow(effect, 0, false, parentRuntime.currentDispatcher);
	}
	return child;
};
const fiberScopeFinalizer = (fiber) => () => withFiber$1((current) => current === fiber ? void_$2 : fiberInterrupt(fiber));
const forkIn$1 = dual((args) => isEffect$1(args[0]), (self, scope, options) => withFiber$1((parent) => {
	const fiber = scope.state._tag === "Closed" ? new FiberImpl(parent.context, true, parent) : forkUnsafe$1(parent, self, options?.startImmediately, true, options?.uninterruptible);
	if (!fiber._exit) {
		if (scope.state._tag !== "Closed") {
			scopeAddFinalizerUnsafe(scope, fiber, fiberScopeFinalizer(fiber));
			fiber.addObserver(() => scopeRemoveFinalizerUnsafe(scope, fiber));
		} else fiber.interruptUnsafe(parent.id, fiberStackAnnotations(parent));
	}
	return succeed$4(fiber);
}));
const forkScoped$1 = dual((args) => isEffect$1(args[0]), (self, options) => flatMap$2(scope$1, (scope) => forkIn$1(self, scope, options)));
const runFiber = (context, effect, options) => {
	const fiber = new FiberImpl(context, options?.uninterruptible !== true);
	fiber.evaluate(effect);
	if (!fiber._exit) {
		const signal = options?.signal;
		if (signal) {
			if (signal.aborted) fiber.interruptUnsafe();
			else {
				const abort = () => fiber.interruptUnsafe();
				signal.addEventListener("abort", abort, { once: true });
				fiber.addObserver(() => signal.removeEventListener("abort", abort));
			}
		}
		options?.onFiberStart?.(fiber);
	}
	return fiber;
};
const runForkWith$1 = (context) => (effect, options) => runFiber(options?.scheduler ? addUnsafe(context, SchedulerKey, options.scheduler) : context, effect, options);
const fiberRunIn = dual(2, (self, scope) => {
	if (self._exit) return self;
	else if (scope.state._tag === "Closed") {
		self.interruptUnsafe(self.id);
		return self;
	}
	scopeRemoveFinalizerUnsafe(scope, self);
	scopeAddFinalizerUnsafe(scope, self, fiberScopeFinalizer(self));
	self.addObserver(() => scopeRemoveFinalizerUnsafe(scope, self));
	return self;
});
const runFork$1 = (effect, options) => runFiber(options?.scheduler ? makeUnsafe$2(new Map([[SchedulerKey, options.scheduler]])) : empty$1(), effect, options);
const runPromiseExitWith = (context) => {
	const runFork = runForkWith$1(context);
	return (effect, options) => {
		const fiber = runFork(effect, options);
		return new Promise((resolve) => {
			fiber.addObserver((exit) => resolve(exit));
		});
	};
};
const runPromiseWith = (context) => {
	const runPromiseExit = runPromiseExitWith(context);
	return (effect, options) => runPromiseExit(effect, options).then((exit) => {
		if (exit._tag === "Failure") throw causeSquash(exit.cause);
		return exit.value;
	});
};
const runPromise$1 = runPromiseWith(empty$1());
const runSyncExitWith = (context) => {
	const runFork = runForkWith$1(context);
	return (effect) => {
		if (effectIsExit(effect)) return effect;
		const scheduler = new MixedScheduler("sync");
		const fiber = runFork(effect, { scheduler });
		fiber._dispatcher?.flush();
		return fiber._exit ?? exitDie(new AsyncFiberError(fiber));
	};
};
const runSyncExit$1 = runSyncExitWith(empty$1());
const runSyncWith = (context) => {
	const runSyncExit = runSyncExitWith(context);
	return (effect) => {
		const exit = runSyncExit(effect);
		if (exit._tag === "Failure") throw causeSquash(exit.cause);
		return exit.value;
	};
};
const runSync$1 = runSyncWith(empty$1());
const succeedTrue = succeed$4(true);
const succeedFalse = succeed$4(false);
const LatchTypeId = "~effect/Latch";
var Latch = class {
	[LatchTypeId] = LatchTypeId;
	waiters = [];
	scheduled = void 0;
	_isOpen;
	constructor(isOpen) {
		this._isOpen = isOpen;
	}
	scheduleUnsafe(fiber) {
		if (this.waiters.length === 0) return succeedTrue;
		if (this.scheduled === void 0) {
			this.scheduled = this.waiters;
			fiber.currentDispatcher.scheduleTask(this.flushScheduled, 0);
		} else for (let i = 0; i < this.waiters.length; i++) this.scheduled.push(this.waiters[i]);
		this.waiters = [];
		return succeedTrue;
	}
	flushScheduled = () => {
		if (this.scheduled === void 0) return;
		const waiters = this.scheduled;
		this.scheduled = void 0;
		for (let i = 0; i < waiters.length; i++) waiters[i](exitVoid);
	};
	flushWaiters() {
		const waiters = this.waiters;
		this.waiters = [];
		this.flushScheduled();
		for (let i = 0; i < waiters.length; i++) waiters[i](exitVoid);
	}
	open = withFiber$1((fiber) => {
		if (this._isOpen) return succeedFalse;
		this._isOpen = true;
		return this.scheduleUnsafe(fiber);
	});
	release = withFiber$1((fiber) => this._isOpen ? succeedFalse : this.scheduleUnsafe(fiber));
	openUnsafe() {
		if (this._isOpen) return false;
		this._isOpen = true;
		this.flushWaiters();
		return true;
	}
	await = callbackNoSignal((resume) => {
		if (this._isOpen) return resume(void_$2);
		this.waiters.push(resume);
		return sync$2(() => {
			let index = this.waiters.indexOf(resume);
			if (index !== -1) this.waiters.splice(index, 1);
			else if (this.scheduled !== void 0) {
				index = this.scheduled.indexOf(resume);
				if (index !== -1) this.scheduled.splice(index, 1);
			}
		});
	}, this);
	closeUnsafe() {
		if (!this._isOpen) return false;
		this._isOpen = false;
		return true;
	}
	close = sync$2(() => this.closeUnsafe());
	whenOpen = (self) => flatMap$2(this.await, () => self);
	isOpen() {
		return this._isOpen;
	}
};
const makeLatchUnsafe = (open) => new Latch(open ?? false);
const makeLatch = (open) => sync$2(() => makeLatchUnsafe(open));
const tracer$1 = withFiber$1((fiber) => succeed$4(fiber.getRef(Tracer)));
const withTracerEnabled$1 = provideService$1(TracerEnabled$1);
const bigint0 = BigInt(0);
const NoopSpanProto = {
	_tag: "Span",
	spanId: "noop",
	traceId: "noop",
	sampled: false,
	status: {
		_tag: "Ended",
		startTime: bigint0,
		endTime: bigint0,
		exit: exitVoid
	},
	attributes: new Map(),
	links: [],
	kind: "internal",
	attribute() {},
	event() {},
	end() {},
	addLinks() {}
};
const noopSpan = (options) => Object.assign(Object.create(NoopSpanProto), options);
const filterDisablePropagation = (span) => {
	if (!span) return none();
	return get$1(span.annotations, DisablePropagation) ? span._tag === "Span" ? filterDisablePropagation(getOrUndefined$1(span.parent)) : none() : some$1(span);
};
const makeSpanUnsafe = (fiber, name, options) => {
	const disablePropagation = !fiber.cache.tracerEnabled || options?.annotations && get$1(options.annotations, DisablePropagation);
	const parent = filterDisablePropagation(options?.parent ?? (options?.root ? void 0 : fiber.cache.span));
	let span;
	if (disablePropagation) span = noopSpan({
		name,
		parent,
		annotations: add(options?.annotations ?? empty$1(), DisablePropagation, true)
	});
	else {
		const tracer = fiber.cache.tracer ?? nativeTracer;
		const clock = fiber.getRef(ClockRef);
		const timingEnabled = fiber.getRef(TracerTimingEnabled$1);
		const annotationsFromEnv = fiber.getRef(TracerSpanAnnotations);
		const linksFromEnv = fiber.getRef(TracerSpanLinks);
		const level = options?.level ?? fiber.getRef(CurrentTraceLevel);
		const links = options?.links !== void 0 ? [...linksFromEnv, ...options.links] : linksFromEnv.length === 0 ? [] : linksFromEnv.slice();
		span = tracer.span({
			name,
			parent,
			annotations: options?.annotations ?? empty$1(),
			links,
			startTime: timingEnabled ? clock.currentTimeNanosUnsafe() : bigint0,
			kind: options?.kind ?? "internal",
			root: options?.root ?? false,
			sampled: options?.sampled ?? (isSome(parent) && parent.value.sampled === false ? false : !isLogLevelGreaterThan(fiber.getRef(MinimumTraceLevel), level))
		});
		for (const key in annotationsFromEnv) span.attribute(key, annotationsFromEnv[key]);
		if (options?.attributes !== void 0) for (const key in options.attributes) span.attribute(key, options.attributes[key]);
	}
	return span;
};
const makeSpanScoped$1 = (name, options) => uninterruptible$1(withFiber$1((fiber) => {
	const scope = getUnsafe$1(fiber.context, scopeTag);
	const span = makeSpanUnsafe(fiber, name, options ?? {});
	const clock = fiber.getRef(ClockRef);
	const timingEnabled = fiber.getRef(TracerTimingEnabled$1);
	return as$1(scopeAddFinalizerExit(scope, (exit) => endSpan(span, exit, clock, timingEnabled)), span);
}));
const provideSpanStackFrame = (name, stack) => {
	stack = typeof stack === "function" ? stack : constUndefined;
	return updateService(CurrentStackFrame, (parent) => ({
		name,
		stack,
		parent
	}));
};
const endSpanUnsafe = (span, exit, clock, timingEnabled) => {
	if (span.status._tag === "Ended") return;
	span.end(timingEnabled ? clock.currentTimeNanosUnsafe() : bigint0, exit);
};
const endSpan = (span, exit, clock, timingEnabled) => sync$2(() => endSpanUnsafe(span, exit, clock, timingEnabled));
const useSpan$1 = (name, ...args) => {
	const options = args.length === 1 ? void 0 : args[0];
	const evaluate = args[args.length - 1];
	return withFiber$1((fiber) => {
		const span = makeSpanUnsafe(fiber, name, options);
		const clock = fiber.getRef(ClockRef);
		const timingEnabled = fiber.getRef(TracerTimingEnabled$1);
		onExitUnsafe(fiber, (exit) => endSpan(span, exit, clock, timingEnabled));
		return evaluate(span);
	});
};
const provideParentSpan = provideService$1(ParentSpan);
const withParentSpan$1 = function() {
	const dataFirst = isEffect$1(arguments[0]);
	const span = dataFirst ? arguments[1] : arguments[0];
	let options = dataFirst ? arguments[2] : arguments[1];
	let provideStackFrame = identity;
	if (span._tag === "Span") {
		options = addSpanStackTrace(options);
		provideStackFrame = provideSpanStackFrame(span.name, options?.captureStackTrace);
	}
	if (dataFirst) return provideParentSpan(provideStackFrame(arguments[0]), span);
	return (self) => provideParentSpan(provideStackFrame(self), span);
};
const withSpan$1 = function() {
	const dataFirst = typeof arguments[0] !== "string";
	const name = dataFirst ? arguments[1] : arguments[0];
	const fnArg = !dataFirst && typeof arguments[1] === "function" ? arguments[1] : void 0;
	const options = dataFirst || fnArg ? void 0 : arguments[1];
	const captured = addSpanStackTrace({ captureStackTrace: arguments[2]?.captureStackTrace ?? options?.captureStackTrace }).captureStackTrace;
	const stack = typeof captured === "function" ? captured : constUndefined;
	const frame = (parent, span) => ({
		name: span.name,
		stack,
		parent
	});
	if (dataFirst) return withSpanAndFrame(arguments[0], name, arguments[2], frame);
	return (self, ...args) => withSpanAndFrame(self, name, fnArg ? fnArg(...args) : options, frame);
};
const withSpanAndFrame = (self, name, options, frame) => withFiber$1((fiber) => {
	const span = makeSpanUnsafe(fiber, name, options);
	const clock = fiber.getRef(ClockRef);
	const timingEnabled = fiber.getRef(TracerTimingEnabled$1);
	const context = fiber.context;
	onExitUnsafe(fiber, (exit) => {
		fiber.setContext(context);
		if (fiber.cache.tracerContext) return endSpan(span, exit, clock, timingEnabled);
		endSpanUnsafe(span, exit, clock, timingEnabled);
	});
	const cache = fiber.cache;
	const stackFrame = frame(cache.stackFrame, span);
	fiber.setContext(add(add(context, ParentSpan, span), CurrentStackFrame, stackFrame), {
		...cache,
		span,
		stackFrame
	});
	return self;
});
const ClockRef = Reference("effect/Clock", { defaultValue: () => new ClockImpl() });
const MAX_TIMER_MILLIS = 2 ** 31 - 1;
var ClockImpl = class {
	currentTimeMillisUnsafe() {
		return Date.now();
	}
	currentTimeMillis = sync$2(() => this.currentTimeMillisUnsafe());
	currentTimeNanosUnsafe() {
		return wallTimeNanos();
	}
	currentTimeNanos = sync$2(() => this.currentTimeNanosUnsafe());
	monotonicTimeNanosUnsafe() {
		return monotonicNowNanos();
	}
	monotonicTimeNanos = sync$2(() => this.monotonicTimeNanosUnsafe());
	sleep(duration) {
		return this.sleepMillis(toMillis(duration));
	}
	sleepMillis(millis) {
		if (millis <= 0) return yieldNow;
		else if (!Number.isFinite(millis)) return never$1;
		return callbackNoSignal((resume) => {
			const continuation = millis > MAX_TIMER_MILLIS ? this.sleepMillis(millis - MAX_TIMER_MILLIS) : void_$2;
			const handle = setTimeout(() => resume(continuation), Math.min(millis, MAX_TIMER_MILLIS));
			return sync$2(() => clearTimeout(handle));
		});
	}
};
const nanosPerMilli = BigInt(1e6);
const monotonicNowNanos = function() {
	const processHrtime = globalThis.process?.hrtime;
	if (typeof processHrtime?.bigint === "function") return () => processHrtime.bigint();
	if (typeof performance !== "undefined" && typeof performance.now === "function") return () => BigInt(Math.round(performance.now() * 1e6));
	let previous = BigInt(0);
	return () => {
		const current = BigInt(Date.now()) * nanosPerMilli;
		if (current > previous) previous = current;
		return previous;
	};
}();
const wallTimeNanos = function() {
	const reanchorThresholdNanos = BigInt(1e9);
	let origin;
	return () => {
		const monotonic = monotonicNowNanos();
		const wall = BigInt(Date.now()) * nanosPerMilli;
		if (origin === void 0) origin = wall - monotonic;
		else {
			const projected = origin + monotonic;
			if ((wall > projected ? wall - projected : projected - wall) > reanchorThresholdNanos) origin = wall - monotonic;
		}
		return origin + monotonic;
	};
}();
const clockWith = (f) => withFiber$1((fiber) => f(fiber.getRef(ClockRef)));
const sleep$1 = (duration) => clockWith((clock) => clock.sleep(fromInputUnsafe(duration)));
const currentTimeMillis = clockWith((clock) => clock.currentTimeMillis);
const monotonicTimeNanos = clockWith((clock) => clock.monotonicTimeNanos);
const TimeoutErrorTypeId = "~effect/Cause/TimeoutError";
const isTimeoutError$1 = (u) => hasProperty$1(u, TimeoutErrorTypeId);
var TimeoutError = class extends TaggedError$1("TimeoutError") {
	[TimeoutErrorTypeId] = TimeoutErrorTypeId;
	constructor(message) {
		super({ message });
	}
};
const IllegalArgumentErrorTypeId = "~effect/Cause/IllegalArgumentError";
var IllegalArgumentError$1 = class extends TaggedError$1("IllegalArgumentError") {
	[IllegalArgumentErrorTypeId] = IllegalArgumentErrorTypeId;
	constructor(message) {
		super({ message });
	}
};
const AsyncFiberErrorTypeId = "~effect/Cause/AsyncFiberError";
var AsyncFiberError = class extends TaggedError$1("AsyncFiberError") {
	[AsyncFiberErrorTypeId] = AsyncFiberErrorTypeId;
	constructor(fiber) {
		super({
			message: "An asynchronous Effect was executed with Effect.runSync",
			fiber
		});
	}
};
const UnknownErrorTypeId = "~effect/Cause/UnknownError";
var UnknownError$1 = class extends TaggedError$1("UnknownError") {
	[UnknownErrorTypeId] = UnknownErrorTypeId;
	constructor(cause, message) {
		super({
			message,
			cause
		});
	}
};
const ConsoleRef = Reference("effect/Console", { defaultValue: () => globalThis.console });
const logLevelToOrder = (level) => {
	switch (level) {
		case "All": return Number.MIN_SAFE_INTEGER;
		case "Fatal": return 5e4;
		case "Error": return 4e4;
		case "Warn": return 3e4;
		case "Info": return 2e4;
		case "Debug": return 1e4;
		case "Trace": return 0;
		case "None": return Number.MAX_SAFE_INTEGER;
	}
};
const isLogLevelGreaterThan = isGreaterThan(mapInput(Number$1, logLevelToOrder));
const CurrentLoggers = Reference("effect/Logger/CurrentLoggers", { defaultValue: () => new Set([defaultLogger, tracerLogger]) });
const LogToStderr = Reference("effect/Logger/LogToStderr", { defaultValue: constFalse });
const LoggerProto = {
	["~effect/Logger"]: {
		_Message: identity,
		_Output: identity
	},
	pipe() {
		return pipeArguments(this, arguments);
	}
};
const loggerMake = (log) => {
	const self = Object.create(LoggerProto);
	self.log = log;
	return self;
};
const formatLabel = (key) => key.replace(/[\s="]/g, "_");
const formatLogSpan = (self, now) => {
	return `${formatLabel(self[0])}=${now - self[1]}ms`;
};
const logWithLevel = (level) => (...message) => {
	let cause = void 0;
	for (let i = 0, len = message.length; i < len; i++) {
		const msg = message[i];
		if (isCause$1(msg)) {
			if (cause) message.splice(i, 1);
			else message = message.slice(0, i).concat(message.slice(i + 1));
			cause = cause ? causeFromReasons(cause.reasons.concat(msg.reasons)) : msg;
			i--;
		}
	}
	if (cause === void 0) cause = causeEmpty;
	return withFiber$1((fiber) => {
		const logLevel = level ?? fiber.cache.logLevel;
		if (isLogLevelGreaterThan(fiber.cache.minimumLogLevel, logLevel)) return void_$2;
		const clock = fiber.getRef(ClockRef);
		const loggers = fiber.getRef(CurrentLoggers);
		if (loggers.size > 0) {
			const date = new Date(clock.currentTimeMillisUnsafe());
			for (const logger of loggers) logger.log({
				cause,
				fiber,
				date,
				logLevel,
				message
			});
		}
		return void_$2;
	});
};
const colors = {
	bold: "1",
	red: "31",
	green: "32",
	yellow: "33",
	blue: "34",
	cyan: "36",
	white: "37",
	gray: "90",
	black: "30",
	bgBrightRed: "101"
};
colors.gray, colors.blue, colors.green, colors.yellow, colors.red, colors.bgBrightRed, colors.black;
const defaultDateFormat = (date) => `${date.getHours().toString().padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")}:${date.getSeconds().toString().padStart(2, "0")}.${date.getMilliseconds().toString().padStart(3, "0")}`;
const defaultLogger = loggerMake(({ cause, date, fiber, logLevel, message }) => {
	const message_ = Array.isArray(message) ? message.slice() : [message];
	if (cause.reasons.length > 0) message_.push(causePretty(cause));
	const now = date.getTime();
	const spans = fiber.getRef(CurrentLogSpans$1);
	let spanString = "";
	for (const span of spans) spanString += ` ${formatLogSpan(span, now)}`;
	const annotations = fiber.getRef(CurrentLogAnnotations$1);
	if (Object.keys(annotations).length > 0) message_.push(annotations);
	const console = fiber.getRef(ConsoleRef);
	(fiber.getRef(LogToStderr) ? console.error : console.log)(`[${defaultDateFormat(date)}] ${logLevel.toUpperCase()} (#${fiber.id})${spanString}:`, ...message_);
});
const tracerLogger = loggerMake(({ cause, fiber, logLevel, message }) => {
	const clock = fiber.getRef(ClockRef);
	const annotations = fiber.getRef(CurrentLogAnnotations$1);
	const span = fiber.cache.span;
	if (span === void 0 || span._tag === "ExternalSpan" || span.status._tag === "Ended") return;
	const attributes = {};
	for (const [key, value] of Object.entries(annotations)) assignProperty(attributes, key, value);
	attributes["effect.fiberId"] = fiber.id;
	attributes["effect.logLevel"] = logLevel.toUpperCase();
	if (cause.reasons.length > 0) attributes["effect.cause"] = causePretty(cause);
	span.event(toStringUnknown(Array.isArray(message) && message.length === 1 ? message[0] : message), clock.currentTimeNanosUnsafe(), attributes);
});
function interruptChildrenPatch() {
	fiberMiddleware.interruptChildren ??= fiberInterruptChildren;
}
const undefined_$1 = succeed$4(void 0);
const reportCauseUnsafe = (fiber, cause, defectsOnly) => {
	const reporters = fiber.getRef(CurrentErrorReporters);
	if (reporters.size === 0) return;
	if (defectsOnly && !hasDies$1(cause)) return;
	const opts = {
		cause,
		fiber,
		timestamp: fiber.getRef(ClockRef).currentTimeNanosUnsafe()
	};
	reporters.forEach((reporter) => reporter.report(opts));
};
const isCause = isCause$1;
const isReason = isCauseReason;
const isFailReason = isFailReason$1;
const isDieReason = isDieReason$1;
const isInterruptReason = isInterruptReason$1;
const fromReasons = causeFromReasons;
const fail$3 = causeFail;
const die$2 = causeDie;
const makeFailReason = (error) => new Fail(error);
const makeDieReason = (defect) => new Die(defect);
const makeInterruptReason = makeInterruptReason$1;
const hasInterruptsOnly = hasInterruptsOnly$1;
const map$1 = causeMap;
const combine = causeCombine;
const squash = causeSquash;
const findError = findError$1;
const findErrorOption = findErrorOption$1;
const hasDies = hasDies$1;
const hasInterrupts = hasInterrupts$1;
const interruptors = causeInterruptors;
const prettyErrors = causePrettyErrors;
const pretty = causePretty;
const isDone = isDone$1;
const Done = Done$1;
const done$1 = done$2;
const isTimeoutError = isTimeoutError$1;
const IllegalArgumentError = IllegalArgumentError$1;
const UnknownError = UnknownError$1;
const reasonAnnotations = reasonAnnotations$1;
var StackTrace = class extends Service()("effect/Cause/StackTrace") {};
const isExit = isExit$1;
const succeed$3 = exitSucceed;
const failCause$2 = exitFailCause;
const fail$2 = exitFail;
const die$1 = exitDie;
const interrupt$1 = exitInterrupt;
const void_$1 = exitVoid;
const isSuccess = exitIsSuccess;
const isFailure = exitIsFailure;
const match$1 = exitMatch;
const mapError$1 = exitMapError;
const TypeId$3 = "~effect/Deferred";
const isDeferred = (u) => hasProperty(u, TypeId$3);
const DeferredProto = {
	[TypeId$3]: {
		_A: identity,
		_E: identity
	},
	pipe() {
		return pipeArguments(this, arguments);
	}
};
const DeferredImpl = function() {
	this.resumes = void 0;
	this.effect = void 0;
};
DeferredImpl.prototype = DeferredProto;
const makeUnsafe$1 = () => new DeferredImpl();
const _await = (self) => callbackNoSignal((resume) => {
	if (self.effect) return resume(self.effect);
	self.resumes ??= [];
	self.resumes.push(resume);
	return sync$2(() => {
		const resumes = self.resumes;
		if (resumes === void 0) return;
		const index = resumes.indexOf(resume);
		if (index >= 0) resumes.splice(index, 1);
	});
}, self);
const done = dual(2, (self, effect) => sync$2(() => doneUnsafe(self, effect)));
const fail$1 = dual(2, (self, error) => done(self, exitFail(error)));
const failCause$1 = dual(2, (self, cause) => done(self, exitFailCause(cause)));
const isDoneUnsafe = (self) => self.effect !== void 0;
const succeed$2 = dual(2, (self, value) => done(self, exitSucceed(value)));
const doneUnsafe = (self, effect) => {
	if (self.effect) return false;
	self.effect = effect;
	if (self.resumes) {
		const resumes = self.resumes;
		self.resumes = void 0;
		for (let i = 0; i < resumes.length; i++) resumes[i](effect);
	}
	return true;
};
const CurrentLogAnnotations = CurrentLogAnnotations$1;
const CurrentLogSpans = CurrentLogSpans$1;
const MinimumLogLevel = MinimumLogLevel$1;
const TracerEnabled = TracerEnabled$1;
const TracerTimingEnabled = TracerTimingEnabled$1;
const Scope = scopeTag;
const make = scopeMake;
const makeUnsafe = scopeMakeUnsafe;
const provide$3 = provideScope;
const addFinalizerExit = scopeAddFinalizerExit;
const addFinalizer$1 = scopeAddFinalizer;
const forkUnsafe = scopeForkUnsafe;
const close = scopeClose;
const closeUnsafe = scopeCloseUnsafe;
const TypeId$2 = "~effect/Layer";
const MemoMapTypeId = "~effect/Layer/MemoMap";
const makeMemoMapEntry = (memoMap, layer) => {
	const entry = {
		observers: 0,
		deferred: makeUnsafe$1(),
		scope: makeUnsafe(),
		finalizer: (exit) => suspend$1(() => {
			if (--entry.observers > 0) return void_$2;
			memoMap.map.delete(layer);
			return close(entry.scope, exit);
		})
	};
	return entry;
};
const memoMapObserve = (entry, scope) => {
	if (scope.state._tag === "Closed") return false;
	entry.observers++;
	scopeAddFinalizerUnsafe(scope, {}, entry.finalizer);
	return true;
};
const LayerProto = {
	[TypeId$2]: {
		_ROut: identity,
		_E: identity,
		_RIn: identity
	},
	pipe() {
		return pipeArguments(this, arguments);
	}
};
const fromBuildUnsafe = (build) => {
	const self = Object.create(LayerProto);
	self.build = build;
	return self;
};
const fromBuild = (build) => fromBuildUnsafe((memoMap, scope) => {
	const layerScope = forkUnsafe(scope);
	return onExit$1(build(memoMap, layerScope), (exit) => exit._tag === "Failure" ? close(layerScope, exit) : void_$2);
});
const fromBuildMemo = (build) => {
	const self = fromBuild((memoMap, scope) => memoMap.getOrElseMemoize(self, scope, build));
	return self;
};
var MemoMapImpl = class {
	get [MemoMapTypeId]() {
		return MemoMapTypeId;
	}
	parent;
	fresh;
	constructor(parent, fresh) {
		this.parent = parent;
		this.fresh = fresh;
	}
	map = new Map();
	get(layer, scope) {
		const local = this.map.get(layer);
		if (local) {
			memoMapObserve(local, scope);
			return local.deferred.effect ?? _await(local.deferred);
		}
		if (this.fresh?.has(layer)) return void 0;
		return this.parent?.get(layer, scope);
	}
	getOrElseMemoize(layer, scope, build) {
		return suspend$1(() => {
			let deferred;
			return onExitPrimitive$1(suspend$1(() => {
				const existing = this.get(layer, scope);
				if (existing) return existing;
				const entry = makeMemoMapEntry(this, layer);
				if (!memoMapObserve(entry, scope)) return build(this, scope);
				deferred = entry.deferred;
				this.map.set(layer, entry);
				return build(this, entry.scope);
			}), (exit) => {
				if (deferred) doneUnsafe(deferred, exit);
			});
		});
	}
};
const makeMemoMapUnsafe = () => new MemoMapImpl();
const forkMemoMapUnsafe = (parent, options) => new MemoMapImpl(parent, options?.fresh ? new Set(options.fresh) : void 0);
var CurrentMemoMap = class CurrentMemoMap extends Service()("effect/Layer/CurrentMemoMap") {
	static forkOrCreate(self, options) {
		const current = getOrUndefined(self, CurrentMemoMap);
		return current ? forkMemoMapUnsafe(current, options) : makeMemoMapUnsafe();
	}
};
const buildWithMemoMap = dual(3, (self, memoMap, scope) => provideService$1(map$2(suspend$1(() => self.build(memoMap, scope)), add(CurrentMemoMap, memoMap)), CurrentMemoMap, memoMap));
const build = (self) => withFiber$1((fiber) => buildWithMemoMap(self, CurrentMemoMap.forkOrCreate(fiber.context), getUnsafe$1(fiber.context, Scope)));
const buildWithScope = dual(2, (self, scope) => withFiber$1((fiber) => buildWithMemoMap(self, CurrentMemoMap.forkOrCreate(fiber.context), scope)));
const succeed$1 = function() {
	if (arguments.length === 1) return (resource) => succeedContext(make$4(arguments[0], resource));
	return succeedContext(make$4(arguments[0], arguments[1]));
};
const succeedContext = (context) => fromBuildUnsafe(constant(succeed$4(context)));
const sync$1 = function() {
	if (arguments.length === 1) return (evaluate) => syncContext(() => make$4(arguments[0], evaluate()));
	return syncContext(() => make$4(arguments[0], arguments[1]()));
};
const syncContext = (evaluate) => fromBuildMemo(constant(sync$2(evaluate)));
const effect = function() {
	if (arguments.length === 1) return (effect) => effectImpl(arguments[0], effect);
	return effectImpl(arguments[0], arguments[1]);
};
const effectImpl = (service, effect) => effectContext(map$2(effect, (value) => make$4(service, value)));
const effectContext = (effect) => fromBuildMemo((_, scope) => provide$3(effect, scope));
const effectDiscard = (effect) => effectContext(as$1(effect, empty$1()));
const unwrapKey = Service("effect/Layer/unwrap");
const unwrap = (self) => flatMap$1(effect(unwrapKey)(self), get$1(unwrapKey));
const mergeAllEffect = (layers, memoMap, scope) => {
	const parentScope = forkUnsafe(scope, "parallel");
	return forEach$1(layers, (layer) => layer.build(memoMap, forkUnsafe(parentScope, "sequential")), { concurrency: layers.length }).pipe(map$2((context) => mergeAll$1(...context)));
};
const mergeAll = (...layers) => fromBuildMemo((memoMap, scope) => mergeAllEffect(layers, memoMap, scope));
const provideWith = (self, that, f) => fromBuildMemo((memoMap, scope) => flatMap$2(Array.isArray(that) ? mergeAllEffect(that, memoMap, scope) : that.build(memoMap, scope), (context) => self.build(memoMap, scope).pipe(provideContext$1(context), map$2((merged) => f(merged, context)))));
const provide$2 = dual(2, (self, that) => provideWith(self, that, identity));
const provideMerge = dual(2, (self, that) => provideWith(self, that, (self, that) => merge$1(that, self)));
const flatMap$1 = dual(2, (self, f) => fromBuild((memoMap, scope) => flatMap$2(self.build(memoMap, scope), (context) => f(context).build(memoMap, scope))));
const orDie$1 = (self) => fromBuildUnsafe((memoMap, scope) => orDie$2(self.build(memoMap, scope)));
const launch = (self) => scoped$1(andThen$1(build(self), never$1));
const catchDone = dual(2, (effect, f) => catchCauseFilter(effect, filterDoneLeftover, (l) => f(l)));
const isDoneCause = (cause) => cause.reasons.some(isDoneFailure);
const isDoneFailure = (failure) => failure._tag === "Fail" && isDone(failure.error);
const filterDone = (cause) => {
	let done;
	let hasFailure = false;
	for (const reason of cause.reasons) if (isDoneFailure(reason)) done ??= reason.error;
	else if (reason._tag !== "Interrupt") hasFailure = true;
	if (done === void 0) return fail$5(cause);
	return hasFailure ? fail$5(fromReasons(cause.reasons.filter((reason) => !isDoneFailure(reason)))) : succeed$5(done);
};
const filterDoneLeftover = (cause) => {
	const done = filterDone(cause);
	return isFailure$1(done) ? done : succeed$5(done.success.value);
};
const doneExitFromCause = (cause) => {
	const halt = filterDone(cause);
	return !isFailure$1(halt) ? succeed$3(halt.success.value) : failCause$2(halt.failure);
};
const matchEffect$1 = dual(2, (self, options) => matchCauseEffect$1(self, {
	onSuccess: options.onSuccess,
	onFailure: (cause) => {
		const halt = filterDone(cause);
		return !isFailure$1(halt) ? options.onDone(halt.success.value) : options.onFailure(halt.failure);
	}
}));
const TypeId$1 = "~effect/Schedule";
const CurrentMetadata = Reference("effect/Schedule/CurrentMetadata", { defaultValue: constant({
	input: void 0,
	output: void 0,
	duration: zero,
	attempt: 0,
	start: 0,
	now: 0,
	elapsed: 0,
	elapsedSincePrevious: 0
}) });
const ScheduleProto = {
	[TypeId$1]: {
		_Out: identity,
		_In: identity,
		_Env: identity
	},
	pipe() {
		return pipeArguments(this, arguments);
	}
};
const isSchedule = (u) => hasProperty(u, TypeId$1);
const fromStep = (step) => {
	const self = Object.create(ScheduleProto);
	self.step = step;
	return self;
};
const metadataFn = () => {
	let n = 0;
	let previous;
	let start;
	return (now, input) => {
		if (start === void 0) start = now;
		const elapsed = now - start;
		const elapsedSincePrevious = previous === void 0 ? 0 : now - previous;
		previous = now;
		return {
			input,
			attempt: ++n,
			start,
			now,
			elapsed,
			elapsedSincePrevious
		};
	};
};
const fromStepWithMetadata = (step) => fromStep(map$2(step, (f) => {
	const meta = metadataFn();
	return (now, input) => f(meta(now, input));
}));
const toStep = (schedule) => catchCause$1(schedule.step, (cause) => succeed$4(() => failCause$3(cause)));
const toStepWithMetadata = (schedule) => clockWith((clock) => map$2(toStep(schedule), (step) => {
	const metaFn = metadataFn();
	return (input) => suspend$1(() => {
		const now = clock.currentTimeMillisUnsafe();
		return flatMap$2(step(now, input), ([output, duration]) => {
			const meta = metaFn(now, input);
			meta.output = output;
			meta.duration = duration;
			return as$1(sleep$1(duration), meta);
		});
	});
}));
const addDelay = dual(2, (self, f) => modifyDelay(self, (metadata) => map$2(f(metadata), (d) => sum(fromInputUnsafe(d), metadata.duration))));
const min = (schedules) => fromStep(map$2(all$1(schedules.map(toStep)), (steps) => {
	const active = steps;
	return (now, input) => flatMap$2(forEach$1(active, (step, index) => step === void 0 ? undefined_$1 : matchEffect$1(step(now, input), {
		onSuccess: (result) => succeed$4(result[1]),
		onDone: () => {
			active[index] = void 0;
			return undefined_$1;
		},
		onFailure: failCause$3
	})), (results) => {
		const duration = minDuration(results);
		if (duration === void 0) return done$1(zero);
		return succeed$4([duration, duration]);
	});
}));
const minDuration = (results) => {
	let min = void 0;
	for (let i = 0; i < results.length; i++) {
		const duration = results[i];
		if (duration !== void 0) min = min === void 0 ? duration : min$1(min, duration);
	}
	return min;
};
const exponential = (base, factor = 2) => {
	const baseMillis = toMillis(fromInputUnsafe(base));
	return fromStepWithMetadata(succeed$4((meta) => {
		const duration = millis(baseMillis * Math.pow(factor, meta.attempt - 1));
		return succeed$4([duration, duration]);
	}));
};
const modifyDelay = dual(2, (self, f) => fromStep(map$2(toStep(self), (step) => {
	const meta = metadataFn();
	return (now, input) => flatMap$2(step(now, input), ([output, duration]) => map$2(f({
		...meta(now, input),
		output,
		duration
	}), (replacement) => [output, fromInputUnsafe(replacement)]));
})));
const passthrough = (self) => fromStep(map$2(toStep(self), (step) => (now, input) => matchEffect$1(step(now, input), {
	onSuccess: (result) => succeed$4([input, result[1]]),
	onFailure: failCause$3,
	onDone: () => done$1(input)
})));
const spaced = (duration) => {
	const decoded = fromInputUnsafe(duration);
	return fromStepWithMetadata(succeed$4((meta) => succeed$4([meta.attempt - 1, decoded])));
};
const while_ = dual(2, (self, predicate) => fromStep(map$2(toStep(self), (step) => {
	const meta = metadataFn();
	return (now, input) => flatMap$2(step(now, input), (result) => {
		const [output, duration] = result;
		const eff = predicate({
			...meta(now, input),
			output,
			duration
		});
		return flatMap$2(isEffect$1(eff) ? eff : succeed$4(eff), (check) => check ? succeed$4(result) : done$1(output));
	});
})));
const forever$1 = spaced(zero);
const provideLayer = (self, layer, options) => scopedWith$1((scope) => flatMap$2(options?.local ? buildWithMemoMap(layer, makeMemoMapUnsafe(), scope) : buildWithScope(layer, scope), (context) => provideContext$1(self, context)));
const provide$1 = dual((args) => isEffect$1(args[0]), (self, source, options) => isContext(source) ? provideContext$1(self, source) : provideLayer(self, Array.isArray(source) ? mergeAll(...source) : source, options));
const repeatOrElse = dual(3, (self, schedule, orElse) => flatMap$2(toStepWithMetadata(schedule), (step) => {
	let meta = CurrentMetadata.defaultValue();
	const loop = (input) => matchEffect$1(step(input), {
		onSuccess(meta_) {
			meta = meta_;
			return flatMap$2(provideService$1(self, CurrentMetadata, meta), loop);
		},
		onFailure: failCause$3,
		onDone: succeed$4
	});
	return catchCauseFilter(flatMap$2(provideService$1(self, CurrentMetadata, meta), loop), findRecoverableError, (error) => orElse(error, meta.attempt === 0 ? none() : some$1(meta)));
}));
const retryOrElse$1 = dual(3, (self, policy, orElse) => flatMap$2(toStepWithMetadata(policy), (step) => {
	let meta = CurrentMetadata.defaultValue();
	let lastError;
	const loop = catchCauseFilter(suspend$1(() => provideService$1(self, CurrentMetadata, meta)), findRecoverableError, (error) => {
		lastError = error;
		return flatMap$2(step(error), (meta_) => {
			meta = meta_;
			return loop;
		});
	});
	return catchDone(loop, (out) => internalCall(() => orElse(lastError, out)));
}));
const repeat$1 = dual(2, (self, options) => {
	const schedule = typeof options === "function" ? options(identity) : isSchedule(options) ? options : buildFromOptions(options);
	return repeatOrElse(self, schedule, fail$4);
});
const retry$1 = dual(2, (self, options) => {
	const schedule = typeof options === "function" ? options(identity) : isSchedule(options) ? options : buildFromOptions(options);
	return retryOrElse$1(self, schedule, fail$4);
});
const passthroughForever = passthrough(forever$1);
const buildFromOptions = (options) => {
	let schedule = options.schedule ? passthrough(options.schedule) : passthroughForever;
	if (options.while) schedule = while_(schedule, ({ input }) => {
		const applied = options.while(input);
		return isEffect$1(applied) ? applied : succeed$4(applied);
	});
	if (options.until) schedule = while_(schedule, ({ input }) => {
		const applied = options.until(input);
		return isEffect$1(applied) ? map$2(applied, (b) => !b) : succeed$4(!applied);
	});
	if (options.times !== void 0) schedule = while_(schedule, ({ attempt }) => succeed$4(attempt <= options.times));
	return schedule;
};
const isEffect = isEffect$1;
const all = all$1;
const forEach = forEach$1;
const whileLoop = whileLoop$1;
const promise = promise$1;
const tryPromise = tryPromise$1;
const succeed = succeed$4;
const succeedNone = succeedNone$1;
const suspend = suspend$1;
const sync = sync$2;
const void_ = void_$2;
const undefined_ = undefined_$1;
const callback = callback$1;
const never = never$1;
const gen = gen$1;
const fail = fail$4;
const failSync = failSync$1;
const failCause = failCause$3;
const failCauseSync = failCauseSync$1;
const die = die$3;
const try_ = try_$1;
const withFiber = withFiber$1;
const fromResult = fromResult$1;
const fromOption = fromOption$1;
const transposeOption = transposeOption$1;
const fromNullishOr = fromNullishOr$1;
const flatMap = flatMap$2;
const andThen = andThen$1;
const tap = tap$1;
const result = result$1;
const option = option$1;
const exit = exit$1;
const map = map$2;
const as = as$1;
const asSome = asSome$1;
const asVoid = asVoid$1;
const zipWith = zipWith$1;
const catch_ = catch_$1;
const catchTag = catchTag$1;
const catchTags = catchTags$1;
const catchReason = catchReason$1;
const catchCause = catchCause$1;
const catchDefect = catchDefect$1;
const catchIf = catchIf$1;
const catchFilter = catchFilter$1;
const catchCauseIf = catchCauseIf$1;
const mapError = mapError$2;
const orDie = orDie$2;
const tapError = tapError$1;
const tapCause = tapCause$1;
const retry = retry$1;
const retryOrElse = retryOrElse$1;
const ignore = ignore$1;
const ignoreCause = ignoreCause$1;
const orElseSucceed = orElseSucceed$1;
const timeout = timeout$1;
const timeoutOption = timeoutOption$1;
const timeoutOrElse = timeoutOrElse$1;
const sleep = sleep$1;
const race = race$1;
const raceFirst = raceFirst$1;
const filter = filter$1;
const filterOrFail = filterOrFail$1;
const when = when$1;
const match = match$2;
const matchCauseEffect = matchCauseEffect$1;
const matchEffect = matchEffect$2;
const context = context$1;
const contextWith = contextWith$1;
const provide = provide$1;
const provideContext = provideContext$1;
const serviceOption = serviceOption$1;
const updateContext = updateContext$1;
const provideService = provideService$1;
const scope = scope$1;
const scoped = scoped$1;
const scopedWith = scopedWith$1;
const acquireRelease = acquireRelease$1;
const acquireUseRelease = acquireUseRelease$1;
const addFinalizer = addFinalizer$2;
const ensuring = ensuring$1;
const onError = onError$1;
const onExitPrimitive = onExitPrimitive$1;
const onExit = onExit$1;
const cached = cached$1;
const interrupt = interrupt$2;
const interruptible = interruptible$1;
const onInterrupt = onInterrupt$1;
const uninterruptible = uninterruptible$1;
const uninterruptibleMask = uninterruptibleMask$1;
const forever = forever$2;
const repeat = repeat$1;
const tracer = tracer$1;
const withTracerEnabled = withTracerEnabled$1;
const makeSpanScoped = makeSpanScoped$1;
const useSpan = useSpan$1;
const withSpan = withSpan$1;
const withParentSpan = withParentSpan$1;
const forkChild = forkChild$1;
const forkIn = forkIn$1;
const forkScoped = forkScoped$1;
const runFork = runFork$1;
const runForkWith = runForkWith$1;
const runPromise = runPromise$1;
const runSync = runSync$1;
const runSyncExit = runSyncExit$1;
const fnUntraced = fnUntraced$1;
const fn = fn$1;
const logFatal = logWithLevel("Fatal");
const logWarning = logWithLevel("Warn");
const logError = logWithLevel("Error");
const logDebug = logWithLevel("Debug");
const annotateLogs = dual((args) => isEffect(args[0]), (effect, ...args) => updateService(effect, CurrentLogAnnotations, (annotations) => {
	const newAnnotations = args.length === 1 ? {
		...annotations,
		...args[0]
	} : { ...annotations };
	if (args.length === 1) return newAnnotations;
	else assignProperty(newAnnotations, args[0], args[1]);
	return newAnnotations;
}));
const effectify = (fn, onError, onSyncError) => (...args) => callback((resume) => {
	let synchronous = true;
	let pending;
	try {
		fn(...args, (err, result) => {
			const effect = err ? onError ? suspend(() => fail(onError(err, args))) : fail(err) : succeed(result);
			if (synchronous) pending ??= effect;
			else resume(effect);
		});
	} catch (err) {
		pending = onSyncError ? fail(onSyncError(err, args)) : die(err);
	}
	synchronous = false;
	if (pending) resume(pending);
});
const mapEager = mapEager$1;
const mapErrorEager = mapErrorEager$1;
const mapBothEager = mapBothEager$1;
const flatMapEager = flatMapEager$1;
const catchEager = catchEager$1;
const TypeId = "~effect/PlatformError";
var BadArgument = class extends TaggedError("BadArgument") {
	get message() {
		return `${this.module}.${this.method}${this.description ? `: ${this.description}` : ""}`;
	}
};
var SystemError = class extends Error$1 {
	get message() {
		return `${this._tag}: ${this.module}.${this.method}${this.pathOrDescriptor !== void 0 ? ` (${this.pathOrDescriptor})` : ""}${this.description ? `: ${this.description}` : ""}`;
	}
};
var PlatformError = class extends TaggedError("PlatformError") {
	constructor(reason) {
		if ("cause" in reason) super({
			reason,
			cause: reason.cause
		});
		else super({ reason });
	}
	[TypeId] = TypeId;
	get message() {
		return this.reason.message;
	}
};
const systemError = (options) => new PlatformError(new SystemError(options));
const badArgument = (options) => new PlatformError(new BadArgument(options));
export { interruptible as $, sortBy as $a, taggedEnum as $i, TracerTimingEnabled as $n, orElse as $o, andThen$1 as $r, isNotUndefined as $s, transposeOption as $t, exit as A, fromIterable as Aa, constFalse as Ac, scope$1 as Ai, effectContext as An, makeUnsafe$2 as Ao, hasDies as Ar, withFiber$1 as As, retry as At, fnUntraced as B, isReadonlyArrayNonEmpty as Ba, pipe as Bc, DisablePropagation as Bi, Scope as Bn, flatten$2 as Bo, isTimeoutError as Br, formatPath as Bs, serviceOption as Bt, catchTags as C, every as Ca, hash as Cc, makeLatchUnsafe as Ci, toStep as Cn, add as Co, combine as Cr, exitDie as Cs, provide as Ct, die as D, findLast as Da, structure as Dc, onExitUnsafe as Di, matchEffect$1 as Dn, getOrUndefinedUnsafe as Do, findError as Dr, isEffect$1 as Ds, raceFirst as Dt, contextWith as E, findFirstIndex as Ea, string as Ec, onExitPrimitive$1 as Ei, isDoneCause as En, getOrUndefined as Eo, fail$3 as Er, exitSucceed as Es, race as Et, filter as F, headNonEmpty as Fa, dual as Fc, sync$2 as Fi, provide$2 as Fn, exists as Fo, isDieReason as Fr, NodeInspectSymbol as Fs, runSync as Ft, forkScoped as G, match$4 as Ga, nativeTracer as Gi, forkUnsafe as Gn, getOrUndefined$1 as Go, pretty as Gr, hasProperty as Gs, sync as Gt, forever as H, last as Ha, Tracer as Hi, addFinalizerExit as Hn, fromNullishOr$2 as Ho, makeFailReason as Hr, currentFiberTypeId as Hs, succeed as Ht, filterOrFail as I, isArray as Ia, flow as Ic, uninterruptibleMask$1 as Ii, provideMerge as In, filter$3 as Io, isDone as Ir, toJson as Is, runSyncExit as It, fromResult as J, prepend as Ja, random as Ji, provide$3 as Jn, liftPredicate as Jo, squash as Jr, isError as Js, tapError as Jt, fromNullishOr as K, matchLeft as Ka, decode as Ki, make as Kn, isNone as Ko, prettyErrors as Kr, isBigInt as Ks, tap as Kt, flatMap as L, isArrayNonEmpty as La, identity as Lc, updateContext$1 as Li, succeed$1 as Ln, firstSomeOf as Lo, isFailReason as Lr, format$1 as Ls, scope as Lt, failCause as M, getSomes as Ma, constUndefined as Mc, succeed$4 as Mi, launch as Mn, omit as Mo, hasInterruptsOnly as Mr, setStackTraceLimit as Ms, runFork as Mt, failCauseSync as N, groupBy as Na, constVoid as Nc, succeedNone$1 as Ni, mergeAll as Nn, all$3 as No, interruptors as Nr, BaseProto as Ns, runForkWith as Nt, effectify as O, flatMap$3 as Oa, structureKeys as Oc, reportCauseUnsafe as Oi, build as On, getUnsafe$1 as Oo, findErrorOption as Or, isExit$1 as Os, repeat as Ot, failSync as P, head as Pa, constant as Pc, suspend$1 as Pi, orDie$1 as Pn, contains$1 as Po, isCause as Pr, Class$1 as Ps, runPromise as Pt, interrupt as Q, sort as Qa, TaggedError as Qi, TracerEnabled as Qn, none as Qo, FiberImpl as Qr, isNotNullish as Qs, tracer as Qt, flatMapEager as R, isCanonicalArrayIndex as Ra, memoize as Rc, void_$2 as Ri, sync$1 as Rn, flatMap$5 as Ro, isInterruptReason as Rr, formatDate as Rs, scoped as Rt, catchTag as S, ensure as Sa, combine$1 as Sc, makeLatch as Si, spaced as Sn, Service as So, UnknownError as Sr, evaluate as Ss, promise as St, context as T, findFirst as Ta, optimize as Tc, monotonicTimeNanos as Ti, doneExitFromCause as Tn, get$1 as To, done$1 as Tr, exitFailCause as Ts, provideService as Tt, forkChild as U, makeEquivalence as Ua, externalSpan as Ui, close as Un, fromUndefinedOr as Uo, makeInterruptReason as Ur, redact as Us, succeedNone as Ut, forEach as V, join as Va, ParentSpan as Vi, addFinalizer$1 as Vn, fromNullOr as Vo, makeDieReason as Vr, formatPropertyKey as Vs, sleep as Vt, forkIn as W, map$3 as Wa, make$1 as Wi, closeUnsafe as Wn, getOrElse as Wo, map$1 as Wr, symbolRedactable as Ws, suspend as Wt, ignore as X, scan as Xa, Class as Xi, CurrentLogSpans as Xn, map$5 as Xo, ConsoleRef as Xr, isNever as Xs, timeoutOption as Xt, gen as Y, reduce as Ya, EncodingError as Yi, CurrentLogAnnotations as Yn, liftThrowable as Yo, ClockRef as Yr, isFunction as Ys, timeout as Yt, ignoreCause as Z, some as Za, Error$1 as Zi, MinimumLogLevel as Zn, match$6 as Zo, CurrentLoggers as Zr, isNotNull as Zs, timeoutOrElse as Zt, catchDefect as _, contains as _a, pipeArguments as _c, fnUntraced$1 as _i, forever$1 as _n, try_$2 as _o, succeed$3 as _r, Done$1 as _s, onExitPrimitive as _t, acquireUseRelease as a, isZero as aa, isPropertyKey as ac, endSpan as ai, updateContext as an, all$2 as ao, isDoneUnsafe as ar, String$1 as as, makeSpanScoped as at, catchIf as b, drop as ba, symbol as bc, iterateEager as bi, min as bn, isArrayNonEmpty$1 as bo, IllegalArgumentError as br, args as bs, orDie as bt, andThen as c, min$1 as ca, isTruthy as cc, exitInterrupt as ci, when as cn, getOrThrow as co, die$1 as cr, isGreaterThanOrEqualTo as cs, mapEager as ct, asSome as d, negativeInfinity as da, not as dc, fiberAwaitAll as di, withParentSpan as dn, isResult as do, interrupt$1 as dr, make$5 as ds, match as dt, divideUnsafe as ea, isNull as ec, asSome$1 as ei, tryPromise as en, tailNonEmpty as eo, _await as er, some$1 as es, isEffect as et, asVoid as f, seconds as fa, or as fc, fiberInterrupt as fi, withSpan as fn, isSuccess$1 as fo, isExit as fr, mapInput as fs, matchCauseEffect as ft, catchCauseIf as g, append as ga, Prototype$1 as gc, flatMap$2 as gi, exponential as gn, succeed$5 as go, match$1 as gr, Prototype as gs, onExit as gt, catchCause as h, zero as ha, Class$2 as hc, filterDisablePropagation as hi, addDelay as hn, merge as ho, mapError$1 as hr, strictEqual as hs, onError as ht, acquireRelease as i, isFinite as ia, isObjectKeyword as ic, effectIsExit as ii, uninterruptibleMask as in, makeEquivalence$1 as io, isDeferred as ir, Number$1 as is, logWarning as it, fail as j, get as ja, constTrue as jc, scopeAddFinalizer as ji, effectDiscard as jn, merge$1 as jo, hasInterrupts as jr, getStackTraceLimit as js, retryOrElse as jt, ensuring as k, flatten as ka, symbol$1 as kc, resolveConcurrency as ki, effect as kn, make$4 as ko, fromReasons as kr, makePrimitive as ks, result as kt, annotateLogs as l, minutes as la, isUndefined as lc, exitVoid as li, whileLoop as ln, getSuccess as lo, fail$2 as lr, isLessThan as ls, mapError as lt, callback as m, toSeconds as ma, ownEnumerableKeys as mc, fiberRunIn as mi, zipWith as mn, match$5 as mo, isSuccess as mr, make$6 as ms, never as mt, badArgument as n, infinity as na, isNumber as nc, contextWith$1 as ni, undefined_ as nn, zip as no, fail$1 as nr, BigInt$1 as ns, logError as nt, addFinalizer as o, max as oa, isString as oc, endSpanUnsafe as oi, useSpan as on, fail$5 as oo, makeUnsafe$1 as or, flip as os, map as ot, cached as p, toMillis as pa, assignProperty as pc, fiberJoin as pi, withTracerEnabled as pn, map$4 as po, isFailure as pr, max$1 as ps, matchEffect as pt, fromOption as q, of as qa, encode as qi, makeUnsafe as qn, isSome as qo, reasonAnnotations as qr, isBoolean as qs, tapCause as qt, systemError as r, isDuration as ra, isObject as rc, currentTimeMillis as ri, uninterruptible as rn, zipWith$2 as ro, failCause$1 as rr, Date$1 as rs, logFatal as rt, all as s, millis as sa, isTagged as sc, exitHasInterrupts as si, void_ as sn, flatMap$4 as so, succeed$2 as sr, isGreaterThan as ss, mapBothEager as st, BadArgument as t, fromInputUnsafe as ta, isNullish as tc, callbackNoSignal as ti, try_ as tn, take as to, doneUnsafe as tr, toArray as ts, logDebug as tt, as as u, nanos as ua, isUnknown as uc, exitZipRight as ui, withFiber as un, isFailure$1 as uo, failCause$2 as ur, isLessThanOrEqualTo as us, mapErrorEager as ut, catchEager as v, dedupe as va, asEquivalence as vc, getCurrentFiber as vi, fromStep as vn, normalize as vo, void_$1 as vr, Error$2 as vs, onInterrupt as vt, catch_ as w, filter$2 as wa, number as wc, makeSpanUnsafe as wi, catchDone as wn, empty$1 as wo, die$2 as wr, exitFail as ws, provideContext as wt, catchReason as x, empty as xa, array as xc, loggerMake as xi, passthrough as xn, Reference as xo, StackTrace as xr, causeFail as xs, orElseSucceed as xt, catchFilter as y, dedupeWith as ya, equals$1 as yc, iterateConcurrent as yi, isSchedule as yn, normalizeNonEmpty as yo, Done as yr, PipeInspectableProto as ys, option as yt, fn as z, isReadonlyArrayEmpty as za, memoizeIdempotent as zc, TracerTimingEnabled$1 as zi, unwrap as zn, flatMapNullishOr as zo, isReason as zr, formatJson as zs, scopedWith as zt };
