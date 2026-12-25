import { $n as TracerTimingEnabled$1, $s as isNotUndefined, A as exit, Aa as fromIterable$1, Ai as scope, As as withFiber, B as fnUntraced, Ba as isReadonlyArrayNonEmpty, Bn as Scope, Bs as formatPath, Bt as serviceOption, Cc as hash, Co as add, Cr as combine$1, D as die, Dc as structure, Di as onExitUnsafe, E as contextWith, Ec as string$1, Ei as onExitPrimitive, Eo as getOrUndefined, Fc as dual, Fi as sync, Fr as isDieReason, Fs as NodeInspectSymbol, Gs as hasProperty, Gt as sync$1, Hr as makeFailReason, Ht as succeed$4, Ic as flow, Ii as uninterruptibleMask, It as runSyncExit, J as fromResult, Jn as provide, Js as isError, Ko as isNone, Kt as tap, L as flatMap$1, La as isArrayNonEmpty$1, Lc as identity, Lr as isFailReason, Ls as format$1, M as failCause$1, Mc as constUndefined, Mi as succeed$1, Mo as omit$1, Ms as setStackTraceLimit, N as failCauseSync, Ni as succeedNone, Ns as BaseProto, Nt as runForkWith, Oo as getUnsafe, Or as findErrorOption, Pi as suspend, Pr as isCause, Qi as TaggedError$1, Qo as none, Qs as isNotNullish, R as flatMapEager, Ra as isCanonicalArrayIndex, Rc as memoize, Ri as void_$1, Rt as scoped, Sc as combine, So as Service, T as context, Tc as optimize, Ti as monotonicTimeNanos$1, To as get$2, Tt as provideService, Ua as makeEquivalence$1, Un as close, Uo as fromUndefinedOr, Ur as makeInterruptReason, Us as redact$2, Ut as succeedNone$1, V as forEach, Vi as ParentSpan, Vn as addFinalizer, Vo as fromNullOr, Vr as makeDieReason, Vs as formatPropertyKey, Wa as map$2, Wr as map$4, Ws as symbolRedactable, Wt as suspend$1, Xi as Class$2, Xo as map$3, Xs as isNever$1, Y as gen, Yi as EncodingError, Yr as ClockRef, Ys as isFunction, Z as ignoreCause, Zi as Error$2, Zo as match$2, _c as pipeArguments, _r as succeed$3, _t as onExitPrimitive$1, ac as isPropertyKey, ai as endSpan, an as updateContext$1, ao as all$2, as as String$6, at as makeSpanScoped, b as catchIf, bc as symbol$1, bi as iterateEager, bo as isArrayNonEmpty, br as IllegalArgumentError, bs as args, bt as orDie, c as andThen, cs as isGreaterThanOrEqualTo$1, ct as mapEager, d as asSome$1, ei as asSome, es as some, f as asVoid, fa as seconds, fr as isExit, ft as matchCauseEffect, gc as Prototype, gi as flatMap, go as succeed$2, gs as Prototype$1, gt as onExit, h as catchCause, hc as Class$1, hr as mapError$1, hs as strictEqual, ic as isObjectKeyword, ii as effectIsExit, in as uninterruptibleMask$1, io as makeEquivalence$2, is as Number$5, j as fail$2, ji as scopeAddFinalizer, jo as merge$1, js as getStackTraceLimit, kc as symbol, ki as resolveConcurrency, kn as effect, kr as fromReasons, li as exitVoid, lr as fail$3, ls as isLessThan, lt as mapError, mc as ownEnumerableKeys, mr as isSuccess, ms as make$18, nc as isNumber, nn as undefined_$1, oc as isString$1, oi as endSpanUnsafe, on as useSpan, oo as fail$1, ot as map$6, pc as assignProperty, po as map$5, ps as max$1, qn as makeUnsafe$4, qo as isSome, qr as reasonAnnotations, qs as isBoolean, qt as tapCause, rc as isObject, ri as currentTimeMillis$1, rn as uninterruptible, s as all$1, sa as millis, sc as isTagged, sn as void_$3, so as flatMap$2, ss as isGreaterThan, st as mapBothEager, ti as callbackNoSignal, tn as try_, u as as, ua as nanos, uc as isUnknown, un as withFiber$1, uo as isFailure, ur as failCause, us as isLessThanOrEqualTo, ut as mapErrorEager, v as catchEager, vc as asEquivalence, vi as getCurrentFiber, vo as normalize$1, vr as void_$2, vs as Error$3, vt as onInterrupt, wc as number$1, wi as makeSpanUnsafe, wo as empty$4, wr as die$1, wt as provideContext, xc as array, xo as Reference, yc as equals, yi as iterateConcurrent, ys as PipeInspectableProto, zc as memoizeIdempotent, zi as TracerTimingEnabled, zr as isReason, zs as formatJson } from "./PlatformError.js";
import { $ as offerUnsafe, N as unwrap$1, S as provideService$1, X as make$19, Y as failCauseUnsafe, d as fromQueue, pt as runIn } from "./NodeFileSystem.js";
const empty$3 = () => ({});
const isEmptyRecord = (self) => Object.keys(self).length === 0;
const fromEntries = Object.fromEntries;
const collect = dual(2, (self, f) => {
	const out = [];
	for (const key of keys(self)) out.push(f(key, self[key]));
	return out;
});
const toEntries = collect((key, value) => [key, value]);
const has = dual(2, (self, key) => Object.hasOwn(self, key));
const get$1 = dual(2, (self, key) => Object.hasOwn(self, key) ? some(self[key]) : none());
const map$1 = dual(2, (self, f) => {
	const out = { ...self };
	for (const key of keys(self)) assignProperty(out, key, f(self[key], key));
	return out;
});
const mapKeys = dual(2, (self, f) => {
	const out = {};
	for (const key of keys(self)) {
		const a = self[key];
		assignProperty(out, f(key, a), a);
	}
	return out;
});
const filter = dual(2, (self, predicate) => {
	const out = empty$3();
	for (const key of keys(self)) {
		const value = self[key];
		if (predicate(value, key)) assignProperty(out, key, value);
	}
	return out;
});
const keys = (self) => Object.keys(self);
const values = (self) => collect(self, (_, a) => a);
const isSubrecordBy = (equivalence) => dual(2, (self, that) => {
	for (const key of keys(self)) if (!has(that, key) || !equivalence(self[key], that[key])) return false;
	return true;
});
const makeEquivalence = (equivalence) => {
	const is = isSubrecordBy(equivalence);
	return (self, that) => is(self, that) && is(that, self);
};
const Clock = ClockRef;
const currentTimeMillis = currentTimeMillis$1;
const monotonicTimeNanos = monotonicTimeNanos$1;
const TypeId$18 = "~effect/DateTime";
const TimeZoneTypeId = "~effect/DateTime/TimeZone";
const Proto$6 = {
	[TypeId$18]: TypeId$18,
	pipe() {
		return pipeArguments(this, arguments);
	},
	[NodeInspectSymbol]() {
		return this.toString();
	},
	toJSON() {
		return toDateUtc$1(this).toJSON();
	}
};
const ProtoUtc = {
	...Proto$6,
	_tag: "Utc",
	[symbol]() {
		return number$1(this.epochMilliseconds);
	},
	[symbol$1](that) {
		return isDateTime$1(that) && that._tag === "Utc" && this.epochMilliseconds === that.epochMilliseconds;
	},
	toString() {
		return `DateTime.Utc(${toDateUtc$1(this).toJSON()})`;
	}
};
const ProtoZoned = {
	...Proto$6,
	_tag: "Zoned",
	[symbol]() {
		return combine(number$1(this.epochMilliseconds))(hash(this.zone));
	},
	[symbol$1](that) {
		return isDateTime$1(that) && that._tag === "Zoned" && this.epochMilliseconds === that.epochMilliseconds && equals(this.zone, that.zone);
	},
	toString() {
		return `DateTime.Zoned(${formatIsoZoned(this)})`;
	}
};
const ProtoTimeZone = {
	[TimeZoneTypeId]: TimeZoneTypeId,
	[NodeInspectSymbol]() {
		return this.toString();
	}
};
({ ...ProtoTimeZone });
({ ...ProtoTimeZone });
const cacheSlot = {
	value: void 0,
	enumerable: false,
	writable: true
};
const sealedCaches = new WeakMap();
const cacheAccessor = (key, slots) => ({
	get() {
		return Object.isExtensible(this) ? void 0 : sealedCaches.get(this)?.[key];
	},
	set(value) {
		if (Object.isExtensible(this)) {
			for (const slot of slots) Object.defineProperty(this, slot, cacheSlot);
			this[key] = value;
		} else {
			let caches = sealedCaches.get(this);
			if (caches === void 0) {
				caches = {};
				sealedCaches.set(this, caches);
			}
			caches[key] = value;
		}
	}
});
const zonedSlots = [
	"partsUtc",
	"adjustedEpochMilliseconds",
	"partsAdjusted"
];
Object.defineProperty(ProtoUtc, "partsUtc", cacheAccessor("partsUtc", ["partsUtc"]));
Object.defineProperties(ProtoZoned, {
	partsUtc: cacheAccessor("partsUtc", zonedSlots),
	adjustedEpochMilliseconds: cacheAccessor("adjustedEpochMilliseconds", zonedSlots),
	partsAdjusted: cacheAccessor("partsAdjusted", zonedSlots)
});
const isDateTime$1 = (u) => hasProperty(u, TypeId$18);
const makeUtc = (epochMillis) => {
	const self = Object.create(ProtoUtc);
	self.epochMilliseconds = epochMillis;
	return self;
};
const fromDateUnsafe = (date) => {
	const epochMillis = date.getTime();
	if (Number.isNaN(epochMillis)) throw new IllegalArgumentError("Invalid date");
	return makeUtc(epochMillis);
};
const makeUnsafe$3 = (input) => {
	if (isDateTime$1(input)) return input;
	else if (input instanceof Date) return fromDateUnsafe(input);
	else if (typeof input === "object") {
		if ("epochMilliseconds" in input) return fromDateUnsafe(new Date(input.epochMilliseconds));
		const date = new Date(0);
		setPartsDate(date, input);
		return fromDateUnsafe(date);
	} else if (typeof input === "string" && !hasZone(input) && !dateOnlyRegExp.test(input)) {
		const date = new Date(input + "Z");
		const utc = isNaN(date.getTime()) ? new Date(input + " UTC") : date;
		return fromDateUnsafe(utc);
	}
	return fromDateUnsafe(new Date(input));
};
const dateOnlyRegExp = /^(?:[+-]\d{6}|\d{4})(?:-\d{2}(?:-\d{2})?)?$/;
const withoutComments = (input) => {
	const first = input.indexOf("(");
	if (first === -1) return input;
	let result = input.slice(0, first) + " ";
	let depth = 1;
	for (let i = first + 1; i < input.length; i++) {
		const c = input[i];
		if (c === "(") {
			if (depth++ === 0) result += " ";
		} else if (depth === 0) result += c;
		else if (c === ")") depth--;
	}
	return result;
};
const offsetSignRegExp = /\+|(?<![a-z\d])-|[ap]m-|\d:\D*\d+(?:\.\d+)?-/i;
const hasZone = (input) => {
	const text = withoutComments(input).trimEnd();
	if (text.endsWith("]")) return true;
	const firstNumber = text.search(/\d/);
	if (firstNumber === -1) return false;
	const date = text.slice(firstNumber);
	return offsetSignRegExp.test(date) || /(?:^|[^a-z])(?:z|gmt|utc?|[ecmp][sd]t)(?![a-z])/i.test(date);
};
const toDateUtc$1 = (self) => new Date(self.epochMilliseconds);
const toDate = (self) => {
	if (self._tag === "Utc") return new Date(self.epochMilliseconds);
	else if (self.zone._tag === "Offset") return new Date(self.epochMilliseconds + self.zone.offset);
	else if (self.adjustedEpochMilliseconds !== void 0) return new Date(self.adjustedEpochMilliseconds);
	let bc = false;
	const parts = self.zone.format.formatToParts(self.epochMilliseconds).filter((_) => {
		if (_.type === "era") {
			bc = _.value === "BC";
			return false;
		}
		return _.type !== "literal";
	});
	const year = Number(parts[2].value);
	const date = new Date(0);
	date.setUTCFullYear(bc ? 1 - year : year, Number(parts[0].value) - 1, Number(parts[1].value));
	date.setUTCHours(Number(parts[3].value), Number(parts[4].value), Number(parts[5].value), parts[6]?.type === "fractionalSecond" ? Number(parts[6].value) : (self.epochMilliseconds % 1e3 + 1e3) % 1e3);
	self.adjustedEpochMilliseconds = date.getTime();
	return date;
};
const zonedOffset = (self) => {
	return toDate(self).getTime() - toEpochMillis$1(self);
};
const offsetToString = (offset) => {
	const abs = Math.abs(offset);
	let hours = Math.floor(abs / 36e5);
	let minutes = Math.round(abs % 36e5 / 6e4);
	if (minutes === 60) {
		hours += 1;
		minutes = 0;
	}
	return `${offset < 0 ? "-" : "+"}${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
};
const zonedOffsetIso = (self) => offsetToString(zonedOffset(self));
const toEpochMillis$1 = (self) => self.epochMilliseconds;
const setPartsDate = (date, parts) => {
	if (parts.year !== void 0 || parts.month !== void 0 || parts.day !== void 0) date.setUTCFullYear(parts.year ?? date.getUTCFullYear(), parts.month !== void 0 ? parts.month - 1 : date.getUTCMonth(), parts.day ?? date.getUTCDate());
	if (parts.weekDay !== void 0) {
		const diff = parts.weekDay - date.getUTCDay();
		date.setUTCDate(date.getUTCDate() + diff);
	}
	if (parts.hour !== void 0) date.setUTCHours(parts.hour);
	if (parts.minute !== void 0) date.setUTCMinutes(parts.minute);
	if (parts.second !== void 0) date.setUTCSeconds(parts.second);
	if (parts.millisecond !== void 0) date.setUTCMilliseconds(parts.millisecond);
};
const formatIsoOffset = (self) => {
	const date = toDate(self);
	return self._tag === "Utc" ? date.toISOString() : `${date.toISOString().slice(0, -1)}${zonedOffsetIso(self)}`;
};
const formatIsoZoned = (self) => self.zone._tag === "Offset" ? formatIsoOffset(self) : `${formatIsoOffset(self)}[${self.zone.id}]`;
const Number$4 = globalThis.Number;
const multiply = dual(2, (self, that) => self * that);
const max = max$1(Number$5);
const sumAll = (collection) => {
	let out = 0;
	for (const n of collection) out += n;
	return out;
};
const round = dual(2, (self, precision) => {
	if (precision > 0 && Number$4.isInteger(precision) && Number$4.isInteger(self)) return self;
	const factor = Math.pow(10, precision);
	return Math.round(self * factor) / factor;
});
globalThis.String;
const toLowerCase = (self) => self.toLowerCase();
const trim = (self) => self.trim();
const trimStart = (self) => self.trimStart();
const slice = (a, b, c) => typeof a === "string" ? a.slice(b, c) : (self) => self.slice(a, b);
const isEmpty = (self) => self.length === 0;
const isNonEmpty$1 = (self) => self.length > 0;
const loneSurrogate = /[\uD800-\uDFFF]/u;
const isWellFormed = (self) => self.isWellFormed?.() ?? !loneSurrogate.test(self);
const length = (self) => self.length;
const split$1 = dual(2, (self, separator) => {
	const out = self.split(separator);
	return isArrayNonEmpty(out) ? out : [self];
});
const includes = (a, b, c) => typeof b === "string" ? a.includes(b, c) : (self) => self.includes(a, b);
const startsWith = (a, b, c) => typeof b === "string" ? a.startsWith(b, c) : (self) => self.startsWith(a, b);
const endsWith = (a, b, c) => typeof b === "string" ? a.endsWith(b, c) : (self) => self.endsWith(a, b);
const indexOf = (a, b, c) => typeof b === "string" ? toIndex(a.indexOf(b, c)) : (self) => toIndex(self.indexOf(a, b));
const lastIndexOf = (a, b, c) => typeof b === "string" ? toIndex(a.lastIndexOf(b, c)) : (self) => toIndex(self.lastIndexOf(a, b));
const toIndex = (i) => i >= 0 ? some(i) : none();
const match$1 = dual(2, (self, regExp) => fromNullOr(self.match(regExp)));
const replaceAll = dual(3, (self, searchValue, replaceValue) => self.replaceAll(searchValue, replaceValue));
const takeLeft = dual(2, (self, n) => self.slice(0, normalize$1(n)));
const takeRight = dual(2, (self, n) => self.slice(self.length - Math.min(normalize$1(n), self.length), 1e400));
const makeUnsafe$2 = (permits) => new SemaphoreImpl(permits);
const firstAvailableWaiter = (self) => {
	if (self.free < self.waiterPermitsLowerBound) return void 0;
	for (const waiter of self.waiters) if (waiter.permits <= self.free) return waiter;
};
const takePermits = (self, n, onAcquire, restore = identity, spanName, options) => withFiber((fiber) => {
	if (self.free >= n && firstAvailableWaiter(self) === void 0) {
		self.taken += n;
		return onAcquire(fiber);
	}
	const span = spanName === void 0 ? void 0 : makeSpanUnsafe(fiber, spanName, options);
	const waiter = {
		permits: n,
		resume: void 0
	};
	const remove = (exit) => {
		if (self.waiters.delete(waiter)) {
			if (self.waiters.size === 0) self.waiterPermitsLowerBound = 1e400;
			self.releaseUnsafe(fiber, 0);
			if (span) endSpanUnsafe(span, exit, fiber.getRef(ClockRef), fiber.getRef(TracerTimingEnabled));
		}
	};
	self.waiters.add(waiter);
	if (n < self.waiterPermitsLowerBound) self.waiterPermitsLowerBound = n;
	onExitUnsafe(fiber, remove);
	const wait = restore(callbackNoSignal((resume) => {
		const first = firstAvailableWaiter(self);
		if (first === waiter) resume(void_$1);
		else {
			waiter.resume = resume;
			if (first?.resume !== void 0) self.releaseUnsafe(fiber, 0);
		}
	}, self));
	const claim = withFiber(() => {
		if (firstAvailableWaiter(self) !== waiter) return loop;
		self.taken += n;
		const acquired = onAcquire(fiber);
		remove(exitVoid);
		return acquired;
	});
	const loop = flatMap(wait, () => claim);
	return loop;
});
const TypeId$17 = "~effect/Semaphore";
const withPermitsImpl = (self, n, spanName, options) => (effect) => uninterruptibleMask((restore) => takePermits(self, n, (fiber) => {
	onExitUnsafe(fiber, () => {
		self.releaseUnsafe(fiber, n);
	});
	return restore(effect);
}, restore, spanName, options));
var SemaphoreImpl = class {
	[TypeId$17] = TypeId$17;
	waiters = new Set();
	waiterPermitsLowerBound = 1e400;
	taken = 0;
	permits;
	constructor(permits) {
		this.permits = permits;
	}
	get free() {
		return this.permits - this.taken;
	}
	take(n) {
		return takePermits(this, n, () => succeed$1(n));
	}
	takeScoped(n) {
		return uninterruptibleMask((restore) => flatMap(scope, (scope) => takePermits(this, n, () => scopeAddFinalizer(scope, this.release(n)), restore)));
	}
	takeIfAvailable(n) {
		return suspend(() => {
			if (this.free < n) return succeed$1(false);
			this.taken += n;
			return succeed$1(true);
		});
	}
	releaseUnsafe(fiber, n) {
		this.taken -= n;
		if (this.waiters.size > 0 && this.free >= this.waiterPermitsLowerBound) fiber.currentDispatcher.scheduleTask(() => {
			let remaining = this.free;
			const woken = [];
			for (const waiter of this.waiters) {
				if (remaining < this.waiterPermitsLowerBound) break;
				if (waiter.permits > remaining) continue;
				remaining -= waiter.permits;
				woken.push(waiter);
			}
			for (const waiter of woken) {
				if (!this.waiters.has(waiter)) continue;
				const resume = waiter.resume;
				waiter.resume = void 0;
				resume?.(void_$1);
			}
		}, 0);
		return this.free;
	}
	resize(permits) {
		return withFiber((fiber) => {
			this.permits = permits;
			if (this.free < 0) return void_$1;
			this.releaseUnsafe(fiber, 0);
			return void_$1;
		});
	}
	release(n) {
		return withFiber((fiber) => succeed$1(this.releaseUnsafe(fiber, n)));
	}
	get releaseAll() {
		return withFiber((fiber) => succeed$1(this.releaseUnsafe(fiber, this.taken)));
	}
	withPermits(n) {
		return withPermitsImpl(this, n);
	}
	withPermit = this.withPermits(1);
	withPermitsIfAvailable(n) {
		return (self) => uninterruptibleMask((restore) => {
			if (this.free < n) return succeedNone;
			this.taken += n;
			return onExitPrimitive(restore(asSome(self)), () => {
				this.releaseUnsafe(getCurrentFiber(), n);
			}, true);
		});
	}
};
const make$15 = (permits) => sync(() => new SemaphoreImpl(permits));
const TypeId$16 = "~effect/BigDecimal";
const BigDecimalProto = {
	[TypeId$16]: TypeId$16,
	[symbol]() {
		const normalized = normalize(this);
		return combine(string$1(String(normalized.value)), number$1(normalized.scale));
	},
	[symbol$1](that) {
		return isBigDecimal(that) && compare(this, that) === 0;
	},
	toString() {
		return `BigDecimal(${format(this)})`;
	},
	toJSON() {
		return {
			_id: "BigDecimal",
			value: String(this.value),
			scale: this.scale
		};
	},
	[NodeInspectSymbol]() {
		return this.toJSON();
	},
	pipe() {
		return pipeArguments(this, arguments);
	}
};
const isBigDecimal = (u) => hasProperty(u, TypeId$16);
const make$14 = (value, scale) => {
	if (!Number.isSafeInteger(scale)) throw new RangeError(`Scale must be a safe integer, got ${scale}`);
	const o = Object.create(BigDecimalProto);
	o.value = value;
	o.scale = scale;
	return o;
};
const setNormalized = (self, normalized) => Object.defineProperty(self, "normalized", {
	value: normalized,
	writable: true,
	configurable: true
}).normalized;
const makeNormalized = (value, scale) => {
	const o = make$14(value, scale);
	return setNormalized(o, o);
};
const bigint0 = BigInt(0);
const bigint1 = BigInt(1);
const bigint10 = BigInt(10);
const zero = makeNormalized(bigint0, 0);
const normalize = (self) => {
	if (self.normalized !== void 0) return self.normalized;
	if (self.value === bigint0) return setNormalized(self, zero);
	const digits = `${self.value}`;
	const zeros = trailingZeros(digits);
	return setNormalized(self, makeNormalized(BigInt(digits.slice(0, digits.length - zeros)), self.scale - zeros));
};
const trailingZeros = (digits) => {
	let end = digits.length;
	while (digits[end - 1] === "0") end--;
	return digits.length - end;
};
const MAX_COMPARISON_SCALE_ALIGNMENT = 100;
const comparisonPowersOfTen = [bigint1];
const compareBigInt = (self, that) => self === that ? 0 : self < that ? -1 : 1;
const compareMagnitude = (self, that) => {
	const selfDigits = `${self.value < bigint0 ? -self.value : self.value}`;
	const thatDigits = `${that.value < bigint0 ? -that.value : that.value}`;
	const exponentDifference = BigInt(selfDigits.length - thatDigits.length) - BigInt(self.scale) + BigInt(that.scale);
	if (exponentDifference !== bigint0) return exponentDifference < bigint0 ? -1 : 1;
	const length = Math.max(selfDigits.length, thatDigits.length);
	return String$6(selfDigits.padEnd(length, "0"), thatDigits.padEnd(length, "0"));
};
const compare = (self, that) => {
	if (self.scale === that.scale) return compareBigInt(self.value, that.value);
	const selfSign = sign(self);
	const thatSign = sign(that);
	if (selfSign !== thatSign) return selfSign < thatSign ? -1 : 1;
	if (selfSign === 0) return 0;
	const scaleDifference = self.scale - that.scale;
	const absoluteScaleDifference = Math.abs(scaleDifference);
	if (absoluteScaleDifference > MAX_COMPARISON_SCALE_ALIGNMENT) return selfSign === -1 ? compareMagnitude(that, self) : compareMagnitude(self, that);
	const powerOfTen = comparisonPowersOfTen[absoluteScaleDifference] ??= bigint10 ** BigInt(absoluteScaleDifference);
	return scaleDifference > 0 ? compareBigInt(self.value, that.value * powerOfTen) : compareBigInt(self.value * powerOfTen, that.value);
};
const sign = (n) => n.value === bigint0 ? 0 : n.value < bigint0 ? -1 : 1;
const format = (n) => {
	const normalized = normalize(n);
	if (Math.abs(normalized.scale) >= 16) return toExponential(normalized);
	const negative = normalized.value < bigint0;
	const absolute = `${negative ? -normalized.value : normalized.value}`;
	const digits = normalized.scale > 0 ? absolute.padStart(normalized.scale + 1, "0") : absolute.padEnd(absolute.length - normalized.scale, "0");
	const point = digits.length - normalized.scale;
	const complete = normalized.scale > 0 ? `${digits.slice(0, point)}.${digits.slice(point)}` : digits;
	return negative ? `-${complete}` : complete;
};
const toExponential = (n) => {
	if (isZero(n)) return "0e+0";
	const normalized = normalize(n);
	const digits = `${normalized.value}`;
	const point = normalized.value < bigint0 ? 2 : 1;
	const head = digits.slice(0, point);
	const tail = digits.slice(point);
	const exp = tail.length - normalized.scale;
	return `${head}${tail === "" ? "" : `.${tail}`}e${exp >= 0 ? "+" : ""}${exp}`;
};
const isZero = (n) => n.value === bigint0;
const decodeNative = (str, decodedLength, options) => {
	if (str.length < 128) return void 0;
	const NativeUint8Array = Uint8Array;
	if (typeof NativeUint8Array.fromBase64 !== "function") {
		const Buffer = getBuffer();
		if (Buffer === void 0) return void 0;
		const encoding = options?.alphabet ?? "base64";
		const bytes = new Uint8Array(decodedLength);
		const buffer = Buffer.from(bytes.buffer);
		const canonical = options !== void 0 && str.endsWith("=") ? str.slice(0, str.indexOf("=")) : str;
		return buffer.write(str, encoding) === decodedLength && buffer.toString(encoding) === canonical ? bytes : null;
	}
	try {
		const bytes = NativeUint8Array.fromBase64(str, options);
		return bytes.length === decodedLength ? bytes : null;
	} catch {
		return null;
	}
};
const typedArrayGetter = (name) => Object.getOwnPropertyDescriptor(Object.getPrototypeOf(Uint8Array.prototype), name).get;
const typedArrayBuffer = typedArrayGetter("buffer");
const typedArrayByteOffset = typedArrayGetter("byteOffset");
const typedArrayByteLength = typedArrayGetter("byteLength");
const getBuffer = () => {
	const global = globalThis;
	return typeof global.process?.versions?.node === "string" && typeof global.Buffer === "function" ? global.Buffer : void 0;
};
const encodeBuffer = (bytes, encoding) => {
	const Buffer = getBuffer();
	if (Buffer === void 0) return void 0;
	const byteLength = typedArrayByteLength.call(bytes);
	if (byteLength < 32) return void 0;
	return Buffer.from(typedArrayBuffer.call(bytes), typedArrayByteOffset.call(bytes), byteLength).toString(encoding);
};
const encodeJs = (bytes, alphabet, alphabetCodes, pad) => bytes.length < 128 ? encodeShort(bytes, alphabet, pad) : encodeLong(bytes, alphabetCodes, pad);
const encodeShort = (bytes, alphabet, pad) => {
	const length = bytes.length;
	let result = "";
	let i = 2;
	for (; i < length; i += 3) {
		result += alphabet[bytes[i - 2] >> 2];
		result += alphabet[(bytes[i - 2] & 3) << 4 | bytes[i - 1] >> 4];
		result += alphabet[(bytes[i - 1] & 15) << 2 | bytes[i] >> 6];
		result += alphabet[bytes[i] & 63];
	}
	if (i === length + 1) {
		result += alphabet[bytes[i - 2] >> 2];
		result += alphabet[(bytes[i - 2] & 3) << 4];
		if (pad) result += "==";
	}
	if (i === length) {
		result += alphabet[bytes[i - 2] >> 2];
		result += alphabet[(bytes[i - 2] & 3) << 4 | bytes[i - 1] >> 4];
		result += alphabet[(bytes[i - 1] & 15) << 2];
		if (pad) result += "=";
	}
	return result;
};
const encodeLong = (bytes, alphabetCodes, pad) => {
	const length = bytes.length;
	const rest = length % 3;
	const result = new Uint8Array((length - rest) / 3 * 4 + (rest === 0 ? 0 : pad ? 4 : rest + 1));
	let i;
	let j = 0;
	for (i = 2; i < length; i += 3, j += 4) {
		result[j] = alphabetCodes[bytes[i - 2] >> 2];
		result[j + 1] = alphabetCodes[(bytes[i - 2] & 3) << 4 | bytes[i - 1] >> 4];
		result[j + 2] = alphabetCodes[(bytes[i - 1] & 15) << 2 | bytes[i] >> 6];
		result[j + 3] = alphabetCodes[bytes[i] & 63];
	}
	if (i === length + 1) {
		result[j] = alphabetCodes[bytes[i - 2] >> 2];
		result[j + 1] = alphabetCodes[(bytes[i - 2] & 3) << 4];
		if (pad) {
			result[j + 2] = paddingCode;
			result[j + 3] = paddingCode;
		}
	}
	if (i === length) {
		result[j] = alphabetCodes[bytes[i - 2] >> 2];
		result[j + 1] = alphabetCodes[(bytes[i - 2] & 3) << 4 | bytes[i - 1] >> 4];
		result[j + 2] = alphabetCodes[(bytes[i - 1] & 15) << 2];
		if (pad) result[j + 3] = paddingCode;
	}
	return decoder.decode(result);
};
const paddingCode = 61;
const decoder = new TextDecoder();
const stripCrlf = (str) => str.indexOf("\n") === -1 && str.indexOf("\r") === -1 ? str : str.replace(/[\n\r]/g, "");
const encode = (input) => encodeBytes(typeof input === "string" ? encoder$1.encode(input) : input);
const decode = (str) => {
	const stripped = stripCrlf(str);
	const length = stripped.length;
	if (length % 4 !== 0) return fail$1(new EncodingError({
		kind: "Decode",
		module: "Base64",
		input: stripped,
		message: `Length must be a multiple of 4, but is ${length}`
	}));
	const index = stripped.indexOf("=");
	if (index !== -1 && (index < length - 2 || index === length - 2 && stripped[length - 1] !== "=")) return fail$1(new EncodingError({
		kind: "Decode",
		module: "Base64",
		input: stripped,
		message: "Found a '=' character, but it is not at the end"
	}));
	const missingOctets = stripped.endsWith("==") ? 2 : stripped.endsWith("=") ? 1 : 0;
	const decodedLength = 3 * (length / 4) - missingOctets;
	const native = decodeNative(stripped, decodedLength, void 0);
	if (native) return succeed$2(native);
	if (native === null) {
		const invalid = invalidCharacter.exec(stripped);
		if (invalid !== null) return fail$1(new EncodingError({
			kind: "Decode",
			module: "Base64",
			input: stripped,
			message: `Invalid character ${invalid[0]}`
		}));
	}
	try {
		const result = new Uint8Array(decodedLength);
		for (let i = 0, j = 0; i < length; i += 4, j += 3) {
			const buffer = getCode(stripped.charCodeAt(i)) << 18 | getCode(stripped.charCodeAt(i + 1)) << 12 | getCode(stripped.charCodeAt(i + 2)) << 6 | getCode(stripped.charCodeAt(i + 3));
			result[j] = buffer >> 16;
			result[j + 1] = buffer >> 8 & 255;
			result[j + 2] = buffer & 255;
		}
		return succeed$2(result);
	} catch (cause) {
		return fail$1(new EncodingError({
			kind: "Decode",
			module: "Base64",
			input: stripped,
			message: cause instanceof Error ? cause.message : "Invalid input"
		}));
	}
};
const encodeBytes = (bytes) => {
	const length = bytes.length;
	const toBase64 = Uint8Array.prototype.toBase64;
	if (length >= 32) {
		if (typeof toBase64 === "function") return toBase64.call(bytes);
		const encoded = encodeBuffer(bytes, "base64");
		if (encoded !== void 0) return encoded;
	}
	return encodeJs(bytes, alphabet, alphabetCodes, true);
};
const encoder$1 = new TextEncoder();
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const alphabetCodes = encoder$1.encode(alphabet);
const invalidCharacter = /[^A-Za-z0-9+/=]/;
const codes = (() => {
	const codes = new Uint8Array(123).fill(255);
	for (let i = 0; i < 64; i++) codes[alphabet.charCodeAt(i)] = i;
	codes["=".charCodeAt(0)] = 0;
	return codes;
})();
const getCode = (charCode) => {
	if (charCode >= codes.length || codes[charCode] === 255) throw new TypeError(`Invalid character ${String.fromCharCode(charCode)}`);
	return codes[charCode];
};
const makeUnsafe$1 = makeUnsafe$3;
const toEpochMillis = toEpochMillis$1;
const TypeId$15 = "~effect/http/Cookies";
const CookieTypeId = "~effect/http/Cookies/Cookie";
const Proto$5 = {
	[TypeId$15]: TypeId$15,
	...BaseProto,
	toJSON() {
		return {
			_id: "effect/Cookies",
			cookies: this.cookies.map((cookie) => cookie.toJSON())
		};
	},
	pipe() {
		return pipeArguments(this, arguments);
	}
};
const make$12 = (cookies) => {
	const self = Object.create(Proto$5);
	self.cookies = cookies;
	return self;
};
const fromIterable = (cookies) => setAllCookie(empty$2, cookies);
const fromSetCookie = (headers) => {
	const arrayHeaders = typeof headers === "string" ? [headers] : headers;
	const cookies = [];
	for (const header of arrayHeaders) {
		const cookie = parseSetCookie(header.trim());
		if (cookie) cookies.push(cookie);
	}
	return fromIterable(cookies);
};
const cookieDomain = (cookie) => cookie.options?.domain?.replace(/^\./, "").toLowerCase() || void 0;
function parseSetCookie(header) {
	const parts = header.split(";").map((_) => _.trim()).filter((_) => _ !== "");
	if (parts.length === 0) return;
	const firstEqual = parts[0].indexOf("=");
	if (firstEqual === -1) return;
	const name = parts[0].slice(0, firstEqual).replace(cookieWhitespaceRegExp, "");
	if (!cookieNameRegExp.test(name)) return;
	const valueEncoded = parts[0].slice(firstEqual + 1).replace(cookieWhitespaceRegExp, "");
	const value = tryDecodeURIComponent(valueEncoded);
	if (parts.length === 1) return Object.assign(Object.create(CookieProto), {
		name,
		value,
		valueEncoded
	});
	const options = {};
	for (let i = 1; i < parts.length; i++) {
		const part = parts[i];
		const equalIndex = part.indexOf("=");
		const key = equalIndex === -1 ? part : part.slice(0, equalIndex).trim();
		const value = equalIndex === -1 ? void 0 : part.slice(equalIndex + 1).trim();
		switch (key.toLowerCase()) {
			case "domain": {
				if (value === void 0) break;
				const domain = value.trim().replace(/^\./, "");
				if (domain) options.domain = domain;
				break;
			}
			case "expires": {
				if (value === void 0) break;
				const date = new Date(value);
				if (!isNaN(date.getTime())) options.expires = date;
				break;
			}
			case "max-age":
				if (value === void 0 || !maxAgeRegExp.test(value)) break;
				options.maxAge = seconds(parseInt(value, 10));
				break;
			case "path":
				if (value === void 0) break;
				if (value[0] === "/") options.path = value;
				break;
			case "priority":
				if (value === void 0) break;
				switch (value.toLowerCase()) {
					case "low":
						options.priority = "low";
						break;
					case "medium":
						options.priority = "medium";
						break;
					case "high": options.priority = "high";
				}
				break;
			case "httponly":
				options.httpOnly = true;
				break;
			case "secure":
				options.secure = true;
				break;
			case "partitioned":
				options.partitioned = true;
				break;
			case "samesite":
				if (value === void 0) break;
				switch (value.toLowerCase()) {
					case "lax":
						options.sameSite = "lax";
						break;
					case "strict":
						options.sameSite = "strict";
						break;
					case "none": options.sameSite = "none";
				}
		}
	}
	return Object.assign(Object.create(CookieProto), {
		name,
		value,
		valueEncoded,
		options: Object.keys(options).length > 0 ? options : void 0
	});
}
const empty$2 = make$12([]);
const cookieNameRegExp = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;
const cookieWhitespaceRegExp = /^[\t ]+|[\t ]+$/g;
const maxAgeRegExp = /^-?[0-9]+$/;
const CookieProto = {
	[CookieTypeId]: CookieTypeId,
	...BaseProto,
	toJSON() {
		return {
			_id: "effect/Cookies/Cookie",
			name: this.name,
			value: this.value,
			options: this.options
		};
	}
};
const setAllCookie = dual(2, (self, cookies) => {
	const result = self.cookies.slice();
	for (const cookie of cookies) {
		const domain = cookieDomain(cookie);
		const path = cookie.options?.path;
		const index = result.findIndex((existing) => existing.name === cookie.name && existing.options?.path === path && cookieDomain(existing) === domain);
		if (index !== -1) result.splice(index, 1);
		result.push(cookie);
	}
	return make$12(result);
});
const tryDecodeURIComponent = (str) => {
	try {
		return decodeURIComponent(str);
	} catch (_) {
		return str;
	}
};
const redactedRegistry = new WeakMap();
const value$1 = (self) => {
	if (redactedRegistry.has(self)) return redactedRegistry.get(self);
	else throw new Error("Unable to get redacted value" + (self.label ? ` with label: "${self.label}"` : ""));
};
const TypeId$14 = "~effect/Redacted";
const isRedacted = (u) => hasProperty(u, TypeId$14);
const make$11 = (value, options) => {
	const self = Object.create(Proto$4);
	if (options?.label) self.label = options.label;
	redactedRegistry.set(self, value);
	return self;
};
const Proto$4 = {
	[TypeId$14]: { _A: (_) => _ },
	label: void 0,
	...PipeInspectableProto,
	toJSON() {
		return this.toString();
	},
	toString() {
		return `<redacted${isString$1(this.label) ? ":" + this.label : ""}>`;
	},
	[symbol]() {
		return hash(redactedRegistry.get(this));
	},
	[symbol$1](that) {
		return isRedacted(that) && equals(redactedRegistry.get(this), redactedRegistry.get(that));
	}
};
const value = value$1;
const TypeId$13 = Symbol.for("~effect/http/Headers");
const Proto$3 = Object.defineProperties(Object.create(null), {
	[TypeId$13]: { value: TypeId$13 },
	[symbolRedactable]: { value(context) {
		return redact$1(this, get$2(context, CurrentRedactedNames$1));
	} },
	toJSON: { value() {
		return redact$2(this);
	} },
	[symbol$1]: { value(that) {
		return Equivalence$2(this, that);
	} },
	[symbol]: { value() {
		return structure(this);
	} },
	toString: { value: BaseProto.toString },
	[NodeInspectSymbol]: { value: BaseProto[NodeInspectSymbol] }
});
const make$10 = (input) => Object.assign(Object.create(Proto$3), input);
const Equivalence$2 = makeEquivalence(strictEqual());
const empty$1 = Object.create(Proto$3);
const fromInput$1 = (input) => {
	if (input === void 0) return empty$1;
	else if (Symbol.iterator in input) {
		const out = Object.create(Proto$3);
		for (const [k, v] of input) {
			const key = k.toLowerCase();
			out[key] = key in out ? `${out[key]}, ${v}` : v;
		}
		return out;
	}
	const out = Object.create(Proto$3);
	for (const [k, v] of Object.entries(input)) if (Array.isArray(v)) out[k.toLowerCase()] = v.join(", ");
	else if (v !== void 0) out[k.toLowerCase()] = v;
	return out;
};
const fromRecordUnsafe = (input) => Object.setPrototypeOf(input, Proto$3);
const get = dual(2, (self, key) => fromUndefinedOr(self[key.toLowerCase()]));
const set = dual(3, (self, key, value) => {
	const out = make$10(self);
	out[key.toLowerCase()] = value;
	return out;
});
const setAll$1 = dual(2, (self, headers) => make$10({
	...self,
	...fromInput$1(headers)
}));
const merge = dual(2, (self, headers) => {
	const out = make$10(self);
	Object.assign(out, headers);
	return out;
});
const remove = dual(2, (self, key) => {
	const out = make$10(self);
	delete out[key.toLowerCase()];
	return out;
});
const redact$1 = dual(2, (self, key) => {
	const out = { ...self };
	const modify = (key) => {
		if (typeof key === "string") {
			const k = key.toLowerCase();
			if (k in self) out[k] = make$11(self[k]);
		} else for (const name in self) if (name.search(key) !== -1) out[name] = make$11(self[name]);
	};
	if (Array.isArray(key)) for (let i = 0; i < key.length; i++) modify(key[i]);
	else modify(key);
	return out;
});
const isRedactedName$1 = (name, patterns) => {
	for (let i = 0; i < patterns.length; i++) {
		const pattern = patterns[i];
		if (typeof pattern === "string" ? equalsIgnoreCase(pattern, name) : name.search(pattern) !== -1) return true;
	}
	return false;
};
const equalsIgnoreCase = (a, b) => {
	const length = Math.min(a.length, b.length);
	for (let i = 0; i < length; i++) {
		const x = a.charCodeAt(i);
		const y = b.charCodeAt(i);
		if (x !== y) {
			if ((x | y) > 127) return a.toLowerCase() === b.toLowerCase();
			const lower = x | 32;
			if (lower !== (y | 32) || lower < 97 || lower > 122) return false;
		}
	}
	return a.length === b.length;
};
const CurrentRedactedNames$1 = Reference("effect/Headers/CurrentRedactedNames", { defaultValue: () => [
	"authorization",
	"cookie",
	"set-cookie",
	"x-api-key"
] });
const HeaderParseErrorTypeId = "~effect/http/Headers/HeaderParseError";
var HeaderParseErrorReason = class extends Error$2 {};
var HeaderParseError = class HeaderParseError extends TaggedError$1("HeaderParseError") {
	static fromReason(reason, input) {
		return new HeaderParseError({ reason: new HeaderParseErrorReason({
			_tag: reason,
			input
		}) });
	}
	[HeaderParseErrorTypeId] = HeaderParseErrorTypeId;
	get message() {
		return `${this.reason._tag}: ${JSON.stringify(this.reason.input)}`;
	}
};
const monthNames = [
	"jan",
	"feb",
	"mar",
	"apr",
	"may",
	"jun",
	"jul",
	"aug",
	"sep",
	"oct",
	"nov",
	"dec"
];
const httpDateFormats = [
	/^(?:mon|tue|wed|thu|fri|sat|sun), (?<day>\d{2}) (?<month>[a-z]{3}) (?<year>\d{4}) (?<hour>\d{2}):(?<minute>\d{2}):(?<second>\d{2}) gmt$/i,
	/^(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday), (?<day>\d{2})-(?<month>[a-z]{3})-(?<year>\d{2}) (?<hour>\d{2}):(?<minute>\d{2}):(?<second>\d{2}) gmt$/i,
	/^(?:mon|tue|wed|thu|fri|sat|sun) (?<month>[a-z]{3}) (?<day> \d|\d{2}) (?<hour>\d{2}):(?<minute>\d{2}):(?<second>\d{2}) (?<year>\d{4})$/i
];
const httpDateToMillis = (input) => {
	for (const format of httpDateFormats) {
		const groups = format.exec(input)?.groups;
		if (groups === void 0) continue;
		const month = monthNames.indexOf(groups.month.toLowerCase());
		const hour = Number(groups.hour);
		const minute = Number(groups.minute);
		const second = Number(groups.second);
		if (month === -1 || hour > 23 || minute > 59 || second > 60) return;
		let year = Number(groups.year);
		if (groups.year.length === 2) year += year < 70 ? 2e3 : 1900;
		const day = Number(groups.day);
		const date = new Date(0);
		date.setUTCFullYear(year, month, day);
		if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month || date.getUTCDate() !== day) return;
		return date.getTime() + ((hour * 60 + minute) * 60 + second) * 1e3;
	}
};
const retryAfterDateTime = (dateTime) => ({
	_tag: "DateTime",
	dateTime
});
const wholeSeconds = /^\d+$/;
const nanosPerSecond = BigInt(1e9);
const parseRetryAfter = (input) => {
	const trimmed = input.trim();
	if (wholeSeconds.test(trimmed)) {
		const seconds$1 = Number(trimmed);
		const duration = Number.isSafeInteger(seconds$1 * 1e3) ? seconds(seconds$1) : nanos(BigInt(trimmed) * nanosPerSecond);
		return succeed$2({
			_tag: "Duration",
			duration
		});
	}
	const millis = httpDateToMillis(trimmed);
	return millis === void 0 ? fail$1(HeaderParseError.fromReason("InvalidRetryAfter", input)) : succeed$2(retryAfterDateTime(makeUnsafe$1(millis)));
};
const retryAfterDelay = (self, now) => self._tag === "Duration" ? self.duration : millis(Math.max(0, toEpochMillis(self.dateTime) - now));
const unwrap = (value$4) => typeof value$4 === "string" ? value$4 : value(value$4);
const stripSearchAndHash = (url) => {
	const queryIndex = url.indexOf("?");
	const hashIndex = url.indexOf("#");
	if (queryIndex === -1) return hashIndex === -1 ? url : url.slice(0, hashIndex);
	if (hashIndex === -1) return url.slice(0, queryIndex);
	return url.slice(0, Math.min(queryIndex, hashIndex));
};
const bodyDecoder = new TextDecoder("utf-8", { ignoreBOM: true });
const fromBody = (bytes) => new URLSearchParams(bodyDecoder.decode(bytes).replace(/^\?/, "%3F"));
const TypeId$12 = "~effect/http/UrlParams";
const isUrlParams = (u) => hasProperty(u, TypeId$12);
const Proto$2 = {
	...PipeInspectableProto,
	[TypeId$12]: TypeId$12,
	[Symbol.iterator]() {
		return this.params[Symbol.iterator]();
	},
	[symbolRedactable](context) {
		return {
			_id: "UrlParams",
			params: Object.fromEntries(redact(this, get$2(context, CurrentRedactedNames)))
		};
	},
	toJSON() {
		return redact$2(this);
	},
	[symbol$1](that) {
		return Equivalence$1(this, that);
	},
	[symbol]() {
		return array(this.params.flat());
	}
};
const make$9 = (params) => {
	const self = Object.create(Proto$2);
	self.params = params;
	return self;
};
const fromInput = (input) => {
	if (isUrlParams(input)) return input;
	const parsed = fromInputNested(input);
	const out = [];
	for (let i = 0; i < parsed.length; i++) if (Array.isArray(parsed[i][0])) {
		const [keys, value] = parsed[i];
		out.push([`${keys[0]}[${keys.slice(1).join("][")}]`, value]);
	} else out.push(parsed[i]);
	return make$9(out);
};
const fromInputNested = (input) => {
	const entries = typeof input[Symbol.iterator] === "function" ? fromIterable$1(input) : Object.entries(input);
	const out = [];
	for (const [key, value] of entries) if (Array.isArray(value)) {
		for (let i = 0; i < value.length; i++) if (value[i] !== void 0) out.push([key, coerce(value[i])]);
	} else if (value !== null && typeof value === "object" && !isRedacted(value)) {
		const nested = fromInputNested(value);
		for (const [k, v] of nested) out.push([[key, ...typeof k === "string" ? [k] : k], v]);
	} else if (value !== void 0) out.push([key, coerce(value)]);
	return out;
};
const coerce = (value) => isRedacted(value) ? value : String(value);
const Equivalence$1 = make$18((a, b) => arrayEquivalence(a.params, b.params));
const arrayEquivalence = makeEquivalence$1(makeEquivalence$2([strictEqual(), asEquivalence()]));
const empty = make$9([]);
const setAll = dual(2, (self, input) => {
	const params = fromInput(input).params.slice();
	const keys = new Set();
	for (let i = 0; i < params.length; i++) keys.add(params[i][0]);
	for (let i = 0; i < self.params.length; i++) {
		if (keys.has(self.params[i][0])) continue;
		params.push(self.params[i]);
	}
	return make$9(params);
});
const redact = dual(2, (self, key) => {
	const patterns = Array.isArray(key) ? key : [key];
	return self.params.map(([name, value]) => [name, typeof value === "string" && isRedactedName(name, patterns) ? make$11(value) : value]);
});
const isRedactedName = isRedactedName$1;
const redactUrl = (url, redactedNames = currentRedactedNames()) => {
	if (url.includes("@")) url = redactUserinfo(url);
	const queryStart = url.indexOf("?");
	if (queryStart === -1 || redactedNames.length === 0) return url;
	const hashStart = url.indexOf("#");
	if (hashStart !== -1 && hashStart < queryStart) return url;
	const queryEnd = hashStart === -1 ? url.length : hashStart;
	return url.slice(0, queryStart + 1) + redactQuery(url.slice(queryStart + 1, queryEnd), redactedNames) + url.slice(queryEnd);
};
const authorityStart = /^(?:(https?|ftp|wss?):[/\\]*|[a-z][a-z\d+.-]*:\/\/|[/\\]{2,})/i;
const specialAuthorityEnd = /[/\\?#]/;
const authorityEnd = /[/?#]/;
const redactUserinfo = (url) => {
	let normalized = "";
	const offsets = [];
	for (let i = 0; i < url.length; i++) {
		const code = url.charCodeAt(i);
		if (code === 9 || code === 10 || code === 13 || normalized === "" && code <= 32) continue;
		normalized += url[i];
		offsets.push(i);
	}
	const authority = authorityStart.exec(normalized);
	if (authority === null) return url;
	const start = authority[0].length;
	const special = authority[1] !== void 0 || !authority[0].includes(":");
	const rest = normalized.slice(start);
	const end = rest.search(special ? specialAuthorityEnd : authorityEnd);
	const userinfoEnd = (end === -1 ? rest : rest.slice(0, end)).lastIndexOf("@");
	return userinfoEnd === -1 ? url : url.slice(0, offsets[start]) + "REDACTED:REDACTED" + url.slice(offsets[start + userinfoEnd]);
};
const redactQuery = (query, redactedNames) => query.split("&").map((part) => {
	const index = part.indexOf("=");
	return index !== -1 && isRedactedName(decodeQueryKey(part.slice(0, index)), redactedNames) ? part.slice(0, index + 1) + "REDACTED" : part;
}).join("&");
const decodeQueryKey = (key) => {
	if (!key.includes("%") && !key.includes("+")) return key;
	try {
		return decodeURIComponent(key.replace(/\+/g, " "));
	} catch {
		return key;
	}
};
const currentRedactedNames = () => get$2(globalThis["~effect/Fiber/currentFiber"]?.context ?? empty$4(), CurrentRedactedNames);
const CurrentRedactedNames = Reference("effect/http/UrlParams/CurrentRedactedNames", { defaultValue: () => [
	"X-Amz-Signature",
	"X-Amz-Credential",
	"X-Amz-Security-Token",
	"AWSAccessKeyId",
	"Signature",
	"sig",
	"X-Goog-Signature"
] });
function resolve$1(ast) {
	return ast.checks ? ast.checks[ast.checks.length - 1].annotations : ast.annotations;
}
function resolveAt(key) {
	return (ast) => resolve$1(ast)?.[key];
}
const STRUCTURAL_ANNOTATION_KEY = "~structural";
const IDENTIFIER_FALLBACK_KEY = "~identifier";
const SENTINELS_ANNOTATION_KEY = "~sentinels";
const CONSTRUCTOR_ANNOTATION_KEY = "~constructor";
const jsonSchemaAnnotationKeys = [
	"title",
	"description",
	"default",
	"examples",
	"readOnly",
	"writeOnly",
	"format",
	"contentEncoding",
	"contentMediaType",
	"contentSchema"
];
const resolveIdentifier = resolveAt("identifier");
const resolveIdentifierFallback = resolveAt(IDENTIFIER_FALLBACK_KEY);
const getExpected = memoize((ast) => {
	const identifier = resolve$1(ast)?.identifier;
	if (typeof identifier === "string") return identifier;
	return ast.getExpected(getExpected);
});
const annotationExcludedKeys = new Set([
	SENTINELS_ANNOTATION_KEY,
	STRUCTURAL_ANNOTATION_KEY,
	"representation",
	"arbitraryConstraint",
	"toJsonSchema",
	"toCode",
	"toEquivalence",
	"toFormatter",
	"toCodec",
	"toCodecJson",
	"toCodecStringTree",
	"toCodecIso",
	"toCodecArbitrary"
]);
const missing = Symbol.for("effect/schema/parser/missing");
const succeed = succeed$3;
const missingExit = succeed(missing);
const sameExit = Object.assign(succeed(missing), { [missing]: true });
const isSameExit = (result) => result[missing] === true;
const toOption = (value) => value === missing ? none() : some(value);
const fromOptionExit = (option) => option._tag === "None" ? missingExit : succeed(option.value);
const TypeId$11 = "~effect/SchemaIssue/Issue";
function isIssue(u) {
	return hasProperty(u, TypeId$11) && u[TypeId$11] === TypeId$11;
}
function hasInput(issue) {
	return Object.hasOwn(issue, "input");
}
var IssueNodeImpl = class {
	[TypeId$11] = TypeId$11;
	constructor(input, options) {
		if (options?.reportInput === true && input !== missing) this.input = input;
	}
};
const Filter$1 = class extends IssueNodeImpl {
	_tag = "Filter";
	filter;
	issue;
	constructor(filter, issue, input, options) {
		super(input, options);
		this.filter = filter;
		this.issue = issue;
	}
};
const Encoding = class extends IssueNodeImpl {
	_tag = "Encoding";
	ast;
	issue;
	constructor(ast, issue, input, options) {
		super(input, options);
		this.ast = ast;
		this.issue = issue;
	}
};
const Pointer = class extends IssueNodeImpl {
	_tag = "Pointer";
	path;
	issue;
	constructor(path, issue) {
		super();
		this.path = path;
		this.issue = issue;
	}
};
const MissingKey = class extends IssueNodeImpl {
	_tag = "MissingKey";
	annotations;
	constructor(annotations) {
		super();
		this.annotations = annotations;
	}
};
const UnexpectedKey = class extends IssueNodeImpl {
	_tag = "UnexpectedKey";
	ast;
	constructor(ast, input, options) {
		super(input, options);
		this.ast = ast;
	}
};
const Composite = class extends IssueNodeImpl {
	_tag = "Composite";
	ast;
	issues;
	constructor(ast, issues, input, options) {
		super(input, options);
		this.ast = ast;
		this.issues = issues;
	}
};
const InvalidType = class extends IssueNodeImpl {
	_tag = "InvalidType";
	ast;
	constructor(ast, input, options) {
		super(input, options);
		this.ast = ast;
	}
};
const InvalidValue = class extends IssueNodeImpl {
	_tag = "InvalidValue";
	annotations;
	constructor(annotations, input, options) {
		super(input, options);
		this.annotations = annotations;
	}
};
function makeCompositeAtKey(compositeAst, pointerKey, pointerIssue, compositeInput, parseOptions) {
	return new Composite(compositeAst, [new Pointer([pointerKey], pointerIssue)], compositeInput, parseOptions);
}
const AnyOf = class extends IssueNodeImpl {
	_tag = "AnyOf";
	ast;
	issues;
	constructor(ast, issues, input, options) {
		super(input, options);
		this.ast = ast;
		this.issues = issues;
	}
};
const OneOf = class extends IssueNodeImpl {
	_tag = "OneOf";
	ast;
	successes;
	constructor(ast, successes, input, options) {
		super(input, options);
		this.ast = ast;
		this.successes = successes;
	}
};
function makeFilterIssue(entry, input, options) {
	if (isIssue(entry)) return entry;
	if (typeof entry === "string") return new InvalidValue({ message: entry }, input, options);
	const inner = typeof entry.issue === "string" ? new InvalidValue({ message: entry.issue }, input, options) : entry.issue;
	return new Pointer(entry.path, inner);
}
function fromBoolean(out, input, options) {
	return out ? void 0 : new InvalidValue(void 0, input, options);
}
function makeSingle(out, input, options) {
	if (out === void 0) return;
	if (typeof out === "boolean") return fromBoolean(out, input, options);
	return makeFilterIssue(out, input, options);
}
function normalizeFilterOutput(ast, out, input, options) {
	if (Array.isArray(out)) {
		if (!isReadonlyArrayNonEmpty(out)) return;
		return out.length === 1 ? makeFilterIssue(out[0], input, options) : new Composite(ast, map$2(out, (entry) => makeFilterIssue(entry, input, options)), input, options);
	}
	return makeSingle(out, input, options);
}
const defaultLeafHook = (issue) => {
	const message = findMessage(issue);
	if (message !== void 0) return message;
	switch (issue._tag) {
		case "InvalidType": return getExpectedMessage(getExpected(issue.ast), issue);
		case "InvalidValue": {
			const expected = findExpected(issue);
			if (expected !== void 0) return getExpectedMessage(expected, issue);
			const input = formatInput(issue);
			return input === void 0 ? "Expected a valid value" : `Invalid data ${input}`;
		}
		case "MissingKey": return "Missing key";
		case "UnexpectedKey": {
			const input = formatInput(issue);
			return input === void 0 ? "Expected no excess property" : `Unexpected key with value ${input}`;
		}
		case "Forbidden": return "Forbidden operation";
		case "OneOf": {
			const input = formatInput(issue);
			return input === void 0 ? "Expected exactly one member to match" : `Expected exactly one member to match the input ${input}`;
		}
	}
};
const defaultCheckHook = (issue) => findMessage(issue) ?? findMessage(issue.issue);
function formatInput(issue) {
	return hasInput(issue) ? format$1(issue.input) : void 0;
}
function findExpected(issue) {
	const expected = issue.annotations?.expected;
	return typeof expected === "string" ? expected : void 0;
}
function getExpectedMessage(expected, issue) {
	const input = formatInput(issue);
	return input === void 0 ? `Expected ${expected}` : `Expected ${expected}, got ${input}`;
}
function getFilterMessage(issue, checkHook) {
	const message = checkHook(issue);
	if (message !== void 0 || issue.issue._tag !== "InvalidValue") return message;
	const expected = findExpected(issue.issue);
	return expected === void 0 ? getExpectedMessage(formatCheck(issue.filter), issue) : getExpectedMessage(expected, issue.issue);
}
function formatCheck(check) {
	const expected = check.annotations?.expected;
	if (typeof expected === "string") return expected;
	switch (check._tag) {
		case "Filter": return "<filter>";
		case "FilterGroup": return check.checks.map((check) => formatCheck(check)).join(" & ");
	}
}
function makeFormatterDefault() {
	return (issue) => formatIssue(issue, "");
}
const defaultFormatter = makeFormatterDefault();
function formatIssue(issue, path, messageOverride) {
	let message;
	switch (issue._tag) {
		case "Filter": return formatIssue(issue.issue, path, messageOverride ?? getFilterMessage(issue, defaultCheckHook));
		case "Encoding": return formatIssue(issue.issue, path, messageOverride);
		case "Pointer": return formatIssue(issue.issue, path + formatPath(issue.path), messageOverride);
		case "Composite":
		case "AnyOf":
			if (issue._tag === "Composite" || issue.issues.length > 0) return issue.issues.map((issue) => formatIssue(issue, path, messageOverride)).join("\n");
			message = messageOverride ?? findMessage(issue) ?? getExpectedMessage(getExpected(issue.ast), issue);
			break;
		default: message = messageOverride ?? defaultLeafHook(issue);
	}
	return path ? `${message}\n  at ${path}` : message;
}
function findMessage(issue) {
	if (issue._tag === "Pointer" || issue._tag === "Composite") return;
	if (issue._tag === "Encoding") return findMessage(issue.issue);
	const message = (issue._tag === "Filter" ? issue.filter.annotations : "annotations" in issue ? issue.annotations : issue.ast.annotations)?.[issue._tag === "MissingKey" ? "messageMissingKey" : issue._tag === "UnexpectedKey" ? "messageUnexpectedKey" : "message"];
	if (typeof message === "string") return message;
}
function getSchemaIssue(cause) {
	let issue;
	for (const reason of cause.reasons) {
		if (!isFailReason(reason) || !isIssue(reason.error)) return;
		issue ??= reason.error;
	}
	return issue;
}
function getSchemaIssueOrThrow(cause, message) {
	const issue = getSchemaIssue(cause);
	if (issue === void 0) throw new Error(message, { cause });
	return issue;
}
const runGetter = (self, input, options) => {
	switch (self._tag) {
		case "Passthrough": return succeed$4(input);
		case "Transform": return succeed$4(map$3(input, self.transform));
		case "TransformOptional": return succeed$4(self.transform(input));
		case "TransformEffect": return isNone(input) ? succeedNone$1 : mapEager(self.transform(input.value, options), some);
		case "TransformOptionalEffect": return self.transform(input, options);
	}
};
const makeGetter = (fields) => Object.assign(Object.create(Prototype), fields);
const composeOptionalEffect = (first, second) => transformOptionalEffect((input, options) => flatMapEager(runGetter(first, input, options), (output) => runGetter(second, output, options)));
const compose = dual(2, (self, other) => {
	if (self._tag === "Passthrough") return other;
	if (other._tag === "Passthrough") return self;
	switch (self._tag) {
		case "Transform": switch (other._tag) {
			case "Transform": return transform$1((input) => other.transform(self.transform(input)));
			case "TransformOptional": return transformOptional((input) => other.transform(map$3(input, self.transform)));
			case "TransformEffect": return transformEffect$1((input, options) => other.transform(self.transform(input), options));
			case "TransformOptionalEffect": return composeOptionalEffect(self, other);
		}
		case "TransformOptional": switch (other._tag) {
			case "Transform": return transformOptional((input) => map$3(self.transform(input), other.transform));
			case "TransformOptional": return transformOptional((input) => other.transform(self.transform(input)));
			case "TransformEffect":
			case "TransformOptionalEffect": return composeOptionalEffect(self, other);
		}
		case "TransformEffect": switch (other._tag) {
			case "Transform": return transformEffect$1((input, options) => mapEager(self.transform(input, options), other.transform));
			case "TransformOptional":
			case "TransformOptionalEffect": return composeOptionalEffect(self, other);
			case "TransformEffect": return transformEffect$1((input, options) => flatMapEager(self.transform(input, options), (output) => other.transform(output, options)));
		}
		case "TransformOptionalEffect": return composeOptionalEffect(self, other);
	}
});
const passthrough_$1 = makeGetter({ _tag: "Passthrough" });
function passthrough$2() {
	return passthrough_$1;
}
function transform$1(f) {
	return makeGetter({
		_tag: "Transform",
		transform: f
	});
}
function transformEffect$1(f) {
	return makeGetter({
		_tag: "TransformEffect",
		transform: f
	});
}
function transformOptional(f) {
	return makeGetter({
		_tag: "TransformOptional",
		transform: f
	});
}
function transformOptionalEffect(f) {
	return makeGetter({
		_tag: "TransformOptionalEffect",
		transform: f
	});
}
function omit() {
	return transformOptional(() => none());
}
function String$4() {
	return transform$1(globalThis.String);
}
function Number$3() {
	return transform$1(globalThis.Number);
}
function parseJson(options) {
	return transformEffect$1((input, parseOptions) => try_({
		try: () => JSON.parse(input, options?.reviver),
		catch: () => new InvalidValue({ expected: "a valid JSON string" }, input, parseOptions)
	}));
}
function stringifyJson(options) {
	return transformEffect$1((input, parseOptions) => try_({
		try: () => {
			const output = JSON.stringify(input, options?.replacer, options?.space);
			if (output === void 0) throw new TypeError("Value cannot be represented as JSON");
			return output;
		},
		catch: () => new InvalidValue({ expected: "a JSON-serializable value" }, input, parseOptions)
	}));
}
function splitKeyValue$1(options) {
	const separator = options?.separator ?? ",";
	const keyValueSeparator = options?.keyValueSeparator ?? "=";
	const trim = options?.trim ?? false;
	const keepEmptyValues = options?.keepEmptyValues ?? false;
	return transform$1((input) => input.split(separator).reduce((acc, pair) => {
		let key;
		let value;
		if (keyValueSeparator === "") {
			key = pair.slice(0, 1);
			value = pair.slice(1, 2);
		} else {
			const index = pair.indexOf(keyValueSeparator);
			if (index === -1) return acc;
			key = pair.slice(0, index);
			value = pair.slice(index + keyValueSeparator.length);
		}
		if (trim) {
			key = key.trim();
			value = value.trim();
		}
		if (key === "" || value === "" && !keepEmptyValues) return acc;
		assignProperty(acc, key, value);
		return acc;
	}, {}));
}
function joinKeyValue(options) {
	const separator = options?.separator ?? ",";
	const keyValueSeparator = options?.keyValueSeparator ?? "=";
	return transform$1((input) => Object.entries(input).map(([key, value]) => `${key}${keyValueSeparator}${value}`).join(separator));
}
function split(options) {
	const separator = options?.separator ?? ",";
	return transform$1((input) => input === "" ? [] : input.split(separator));
}
function encodeWithWellFormedString(encode) {
	return transformEffect$1((input, options) => typeof input === "string" && !isWellFormed(input) ? fail$2(new InvalidValue({ expected: "a well-formed Unicode string" }, input, options)) : succeed$4(encode(input)));
}
function encodeBase64() {
	return encodeWithWellFormedString(encode);
}
function decodeBase64() {
	return transformEffect$1((input, options) => mapErrorEager(fromResult(decode(input)), () => new InvalidValue({ expected: "a valid Base64 string" }, input, options)));
}
function encodeUriComponent() {
	return encodeWithWellFormedString(encodeURIComponent);
}
function decodeUriComponent() {
	return transformEffect$1((input, options) => {
		try {
			return succeed$4(globalThis.decodeURIComponent(input));
		} catch {
			return fail$2(new InvalidValue({ expected: "a valid URI component" }, input, options));
		}
	});
}
const ContentTypeId = Symbol.for("~effect/Schema/content");
function setContent(operation, content) {
	Object.defineProperty(operation, ContentTypeId, { value: content });
	return operation;
}
function getContent(operation) {
	return operation[ContentTypeId];
}
const Middleware = class extends Class$1 {
	_tag = "Middleware";
	decode;
	encode;
	constructor(decode, encode) {
		super();
		this.decode = decode;
		this.encode = encode;
	}
	flip() {
		return new Middleware(this.encode, this.decode);
	}
};
const TypeId$10 = "~effect/SchemaTransformation/Transformation";
const Transformation = class extends Class$1 {
	[TypeId$10] = TypeId$10;
	_tag = "Transformation";
	decode;
	encode;
	constructor(decode, encode) {
		super();
		this.decode = decode;
		this.encode = encode;
	}
	flip() {
		return new Transformation(this.encode, this.decode);
	}
};
function isTransformation(u) {
	return hasProperty(u, TypeId$10) && u[TypeId$10] === TypeId$10;
}
const makeTransformation = (options) => {
	if (isTransformation(options)) return options;
	return new Transformation(options.decode, options.encode);
};
function transformEffect(options) {
	return new Transformation(transformEffect$1(options.decode), transformEffect$1(options.encode));
}
function transform(options) {
	return new Transformation(transform$1(options.decode), transform$1(options.encode));
}
function splitKeyValue(options) {
	return new Transformation(splitKeyValue$1(options), joinKeyValue(options));
}
const passthrough_ = new Transformation(passthrough$2(), passthrough$2());
function passthrough$1() {
	return passthrough_;
}
const numberFromString = new Transformation(Number$3(), transform$1((n) => Object.is(n, -0) ? "-0" : globalThis.String(n)));
const isJsonError = (input) => isObject(input) && typeof input["message"] === "string";
const decodeJsonError = (input) => {
	const err = Object.hasOwn(input, "cause") ? new Error(input.message, { cause: decodeDefect(input.cause) }) : new Error(input.message);
	if (typeof input.name === "string" && input.name !== "Error") err.name = input.name;
	if (typeof input.stack === "string") err.stack = input.stack;
	return err;
};
const encodeUnknownAsJson = (input) => {
	try {
		const json = formatJson(input);
		return json === void 0 ? format$1(input) : JSON.parse(json);
	} catch {
		return format$1(input);
	}
};
const encodeJsonError = (input, options, encodeDefect) => {
	const encoded = {
		name: input.name,
		message: typeof input.message === "string" ? input.message : ""
	};
	if (options?.includeStack && typeof input.stack === "string") encoded.stack = input.stack;
	if (!options?.excludeCause && input.cause !== void 0) encoded.cause = encodeDefect(input.cause);
	return encoded;
};
const makeEncodeDefect = (options) => {
	const seen = new WeakSet();
	const encode = (input) => {
		if (isError(input)) {
			if (seen.has(input)) return "[Circular]";
			seen.add(input);
			const encoded = encodeJsonError(input, options, encode);
			seen.delete(input);
			return encoded;
		}
		return encodeUnknownAsJson(input);
	};
	return encode;
};
const decodeDefect = (input) => isJsonError(input) ? decodeJsonError(input) : input;
const defectFromJson = (options) => transform({
	decode: decodeDefect,
	encode: makeEncodeDefect(options)
});
const urlFromString = transformEffect({
	decode: (s, options) => URL.canParse(s) ? succeed$4(new URL(s)) : fail$2(new InvalidValue({ expected: "a valid URL string" }, s, options)),
	encode: (url) => succeed$4(url.href)
});
const uint8ArrayFromBase64String = new Transformation(decodeBase64(), encodeBase64());
const stringFromUriComponent = new Transformation(decodeUriComponent(), encodeUriComponent());
function fromJsonString$1(options) {
	return new Transformation(parseJson(options ?? {}), setContent(stringifyJson(options), {
		mediaType: "application/json",
		preserveSchema: options?.reviver === void 0 && options?.replacer === void 0
	}));
}
function makeGuard(tag) {
	return (ast) => ast._tag === tag;
}
const isDeclaration = makeGuard("Declaration");
const isNever = makeGuard("Never");
const isLiteral = makeGuard("Literal");
const isUniqueSymbol = makeGuard("UniqueSymbol");
const isArrays = makeGuard("Arrays");
const isObjects = makeGuard("Objects");
const isSuspend = makeGuard("Suspend");
const Link = class {
	to;
	transformation;
	constructor(to, transformation) {
		this.to = to;
		this.transformation = transformation;
	}
};
const defaultParseOptions = {};
const Context = class {
	isOptional;
	isMutable;
	constructorDefault;
	annotations;
	constructor(isOptional, isMutable, constructorDefault = void 0, annotations = void 0) {
		this.isOptional = isOptional;
		this.isMutable = isMutable;
		this.constructorDefault = constructorDefault;
		this.annotations = annotations;
	}
};
const TypeId$9 = "~effect/Schema";
var BaseNode = class {
	toString() {
		return `<${this._tag}>`;
	}
};
var ASTNodeImpl = class extends BaseNode {
	[TypeId$9] = TypeId$9;
	annotations;
	checks;
	encoding;
	context;
	constructor(annotations, checks, encoding, context) {
		super();
		this.annotations = annotations;
		this.checks = checks;
		this.encoding = encoding;
		this.context = context;
	}
};
function flipChecks(ast) {
	return ast.checks === ast.encodingChecks ? ast : copy(ast, {
		checks: ast.encodingChecks,
		encodingChecks: ast.checks,
		encoding: void 0
	});
}
const Declaration = class extends ASTNodeImpl {
	_tag = "Declaration";
	typeParameters;
	run;
	encodingChecks;
	encodingRun;
	constructor(typeParameters, run, annotations, checks, encoding, context, encodingChecks, encodingRun) {
		super(annotations, checks, encoding, context);
		this.typeParameters = typeParameters;
		this.run = run;
		this.encodingChecks = encodingChecks;
		this.encodingRun = encodingRun;
	}
	getParser() {
		let run;
		return (input, options) => {
			if (input === missing) return missingExit;
			run ??= this.run(this.typeParameters);
			try {
				return run(input, this, options);
			} catch (error) {
				return die(error);
			}
		};
	}
	recur(recur) {
		const typeParameters = mapOrSame(this.typeParameters, recur);
		return typeParameters === this.typeParameters ? this : copy(this, {
			typeParameters,
			encoding: void 0
		});
	}
	flip(recur) {
		const out = flipChecks(this.recur(recur));
		return this.run === this.encodingRun ? out : copy(out, {
			run: this.encodingRun ?? this.run,
			encodingRun: this.run,
			encoding: void 0
		});
	}
	getExpected() {
		const expected = this.annotations?.expected;
		if (typeof expected === "string") return expected;
		return "<Declaration>";
	}
};
const Null$1 = class extends ASTNodeImpl {
	_tag = "Null";
	getParser() {
		return fromConst(this, null);
	}
	getExpected() {
		return "null";
	}
};
const null_ = new Null$1();
const Undefined$1 = class extends ASTNodeImpl {
	_tag = "Undefined";
	getParser() {
		return fromConst(this, void 0);
	}
	toCodecJson() {
		return replaceEncoding(this, [undefinedToNull]);
	}
	getExpected() {
		return "undefined";
	}
};
const undefinedToNull = new Link(null_, new Transformation(transform$1(() => void 0), transform$1(() => null)));
const undefined_ = new Undefined$1();
const Void$1 = class extends ASTNodeImpl {
	_tag = "Void";
	getParser() {
		const succeed$5 = succeed(void 0);
		return (input) => input === missing ? missingExit : succeed$5;
	}
	toCodecJson() {
		return replaceEncoding(this, [undefinedToNull]);
	}
	getExpected() {
		return "void";
	}
};
const void_ = new Void$1();
const Never$1 = class extends ASTNodeImpl {
	_tag = "Never";
	getParser() {
		return fromRefinement(this, isNever$1);
	}
	getExpected() {
		return "never";
	}
};
const never = new Never$1();
const Any$1 = class extends ASTNodeImpl {
	_tag = "Any";
	getParser() {
		return fromRefinement(this, isUnknown);
	}
	getExpected() {
		return "any";
	}
};
const any = new Any$1();
const Unknown$1 = class extends ASTNodeImpl {
	_tag = "Unknown";
	getParser() {
		return fromRefinement(this, isUnknown);
	}
	getExpected() {
		return "unknown";
	}
};
const unknown = new Unknown$1();
const Literal$1 = class extends BaseNode {
	[TypeId$9] = TypeId$9;
	annotations;
	checks;
	encoding;
	context;
	_tag = "Literal";
	constructor(literal, annotations, checks, encoding, context) {
		super();
		this.annotations = annotations;
		this.checks = checks;
		this.encoding = encoding;
		this.context = context;
		if (typeof literal === "number" && !globalThis.Number.isFinite(literal)) throw new Error(`A numeric literal must be finite, got ${format$1(literal)}`);
		this.literal = literal;
	}
	getParser() {
		const literal = this.literal;
		return fromRefinement(this, (input) => input === literal);
	}
	matchPart(s, _options) {
		return s === globalThis.String(this.literal) ? this.literal : void 0;
	}
	toCodecJson() {
		return typeof this.literal === "bigint" ? literalToString(this) : this;
	}
	toCodecStringTree() {
		return typeof this.literal === "string" ? this : literalToString(this);
	}
	getExpected() {
		return typeof this.literal === "string" ? JSON.stringify(this.literal) : globalThis.String(this.literal);
	}
};
function literalToString(ast) {
	const literalAsString = globalThis.String(ast.literal);
	return replaceEncoding(ast, [new Link(new Literal$1(literalAsString), new Transformation(transform$1(() => ast.literal), transform$1(() => literalAsString)))]);
}
const String$3 = class extends ASTNodeImpl {
	_tag = "String";
	getParser() {
		return fromRefinement(this, isString$1);
	}
	matchPart(s, options) {
		const checks = this.checks;
		return checks && !options.disableChecks && collectIssues(checks, s, void 0, this, options) ? void 0 : s;
	}
	getExpected() {
		return "string";
	}
};
const string = new String$3();
const Number$2 = class extends ASTNodeImpl {
	_tag = "Number";
	getParser() {
		return fromRefinement(this, isNumber);
	}
	matchKey(s, options) {
		return this._match(isStringNumberRegExp, s, options);
	}
	matchPart(s, options) {
		return this._match(isStringFiniteRegExp, s, options);
	}
	getPrefixEnd(input, pos) {
		templateNumberPrefix.lastIndex = pos;
		return templateNumberPrefix.test(input) ? templateNumberPrefix.lastIndex : pos - 1;
	}
	_match(regexp, s, options) {
		if (!regexp.test(s)) return void 0;
		const value = globalThis.Number(s);
		if (options.disableChecks || !this.checks) return value;
		return collectIssues(this.checks, value, void 0, this, options) ? void 0 : value;
	}
	toCodecJson() {
		if (this.checks && (hasCheck(this.checks, "effect/schema/isFinite") || hasCheck(this.checks, "effect/schema/isInt"))) return this;
		return replaceEncoding(this, [numberToJson]);
	}
	toCodecStringTree() {
		if (this.toCodecJson() === this) return replaceEncoding(this, [finiteToString]);
		return replaceEncoding(this, [numberToString]);
	}
	getExpected() {
		return "number";
	}
};
function hasCheck(checks, id) {
	return checks.some((check) => check.annotations?.representation?.id === id || check._tag === "FilterGroup" && hasCheck(check.checks, id));
}
const number = new Number$2();
const Boolean$2 = class extends ASTNodeImpl {
	_tag = "Boolean";
	getParser() {
		return fromRefinement(this, isBoolean);
	}
	getExpected() {
		return "boolean";
	}
};
const boolean = new Boolean$2();
const Arrays = class extends ASTNodeImpl {
	_tag = "Arrays";
	isMutable;
	elements;
	rest;
	encodingChecks;
	constructor(isMutable, elements, rest, annotations, checks, encoding, context, encodingChecks) {
		super(annotations, checks, encoding, context);
		this.isMutable = isMutable;
		this.elements = elements;
		this.rest = rest;
		this.encodingChecks = encodingChecks;
		let hasOptional = false;
		for (let i = 0; i < elements.length; i++) if (isOptional(elements[i])) hasOptional = true;
		else if (hasOptional) throw new Error("A required element cannot follow an optional element. ts(1257)");
		if (hasOptional && rest.length > 1) throw new Error("A required element cannot follow an optional element. ts(1257)");
		for (let i = 1; i < rest.length; i++) if (isOptional(rest[i])) throw new Error("An optional element cannot follow a rest element. ts(1266)");
	}
	getParser(compile, compileField = compile) {
		const ast = this;
		let elements;
		let rest;
		let itemRefinement;
		const elementLen = ast.elements.length;
		const tailLen = Math.max(0, ast.rest.length - 1);
		function getParser(tailThreshold, index) {
			if (index < elementLen) return elements[index];
			else if (index >= tailThreshold) return rest[index - tailThreshold + 1];
			return rest[0];
		}
		const finish = (state) => {
			const { input, len, options } = state;
			if (ast.rest.length === 0 && len > elementLen) for (let i = elementLen; i < len; i++) {
				const unexpected = new UnexpectedKey(ast, input[i], options);
				const failure = addIssue(state, i, unexpected);
				if (failure) return failure;
			}
			if (state.issues) return fail$2(new Composite(ast, state.issues, input, options));
			return state.mode === false ? void_$2 : succeed(state.output);
		};
		const parse = (input, options, mode) => {
			const len = input.length;
			const concurrency = options.concurrency === void 0 ? 1 : resolveConcurrency(options.concurrency);
			const output = [];
			const refinement = concurrency === 1 ? itemRefinement : void 0;
			let start = 0;
			let item;
			if (refinement !== void 0) {
				while (start < len && refinement(item = input[start])) {
					if (mode !== false) output[start] = item;
					start++;
				}
				if (start === len) return mode === false ? void_$2 : succeed(output);
			}
			const state = {
				ast,
				getParser,
				input,
				len,
				tailThreshold: Math.max(elementLen, len - tailLen),
				output,
				mode,
				issues: void 0,
				options
			};
			if (refinement !== void 0) {
				const exit = rest[0].parser(item, options);
				const terminal = stepArray(state, item, exit, start++);
				if (terminal) return terminal;
			}
			const end = ast.rest.length === 0 ? elementLen : Math.max(len, elementLen + tailLen);
			const eff = concurrency === 1 ? parseArray(state, input, start, end) : parseArrayConcurrent(state, input, {
				concurrency,
				end
			});
			if (!eff || effectIsExit(eff)) return eff?._tag === "Failure" ? eff : finish(state);
			return resumeTraversal(state, eff, finish, parse);
		};
		return (input, options, mode) => {
			if (input === missing) return missingExit;
			try {
				if (!Array.isArray(input)) return fail$2(new InvalidType(ast, input, options));
				if (!elements) {
					elements = ast.elements.map((ast) => ({
						ast,
						parser: compileField(ast)
					}));
					rest = ast.rest.map((ast) => ({
						ast,
						parser: compileField(ast)
					}));
					if (elementLen === 0 && rest.length === 1) itemRefinement = refinements.get(rest[0].parser);
				}
				return parse(input, options, mode);
			} catch (error) {
				return die(error);
			}
		};
	}
	recur(recur) {
		const elements = mapOrSame(this.elements, recur);
		const rest = mapOrSame(this.rest, recur);
		return elements === this.elements && rest === this.rest ? this : new Arrays(this.isMutable, elements, rest, this.annotations, this.checks, void 0, this.context, this.encodingChecks);
	}
	flip(recur) {
		return flipChecks(this.recur(recur));
	}
	getExpected() {
		return "array";
	}
};
function stepArray(s, item, exit, i) {
	if (exit._tag === "Failure") return wrapPropertyKeyIssue(s, i, exit);
	const value = isSameExit(exit) ? item : exit[args];
	if (value !== missing) {
		if (s.mode !== false) s.output[i] = value;
	} else {
		const p = s.getParser(s.tailThreshold, i);
		if (isOptional(p.ast)) return;
		return addIssue(s, i, new MissingKey(p.ast.context?.annotations));
	}
}
const parseArrayOptions = {
	onItem(s, item, i) {
		const value = i < s.len ? item : missing;
		return s.getParser(s.tailThreshold, i).parser(value, s.options, s.mode);
	},
	step: stepArray
};
const parseArray = iterateEager()(parseArrayOptions);
const parseArrayConcurrent = iterateConcurrent()(parseArrayOptions);
function completeTraversal(state, pending, finish, restart) {
	if (!pending) return finish(state);
	if (effectIsExit(pending)) return pending._tag === "Failure" ? pending : finish(state);
	return resumeTraversal(state, pending, finish, restart);
}
function resumeTraversal(state, pending, finish, restart) {
	let first = true;
	return suspend$1(() => {
		if (!first) return restart(state.input, state.options);
		first = false;
		return flatMap$1(pending, () => finish(state));
	});
}
const wrapPropertyKeyIssue = (s, key, exit) => {
	if (exit.cause.reasons.length === 0) return exit;
	const issue = getSchemaIssue(exit.cause);
	if (issue === void 0) return failCause(map$4(exit.cause, (issue) => new Composite(s.ast, [new Pointer([key], issue)], s.input, s.options)));
	return s.mode === false ? exit : addIssue(s, key, issue);
};
const addIssue = (s, key, cause) => {
	if (s.mode === false) return fail$3(cause);
	const issue = new Pointer([key], cause);
	if (s.options.errors !== "all") return fail$3(new Composite(s.ast, [issue], s.input, s.options));
	if (s.issues) s.issues.push(issue);
	else s.issues = [issue];
};
const FINITE_PATTERN = "[+-]?(?:\\d+(?:\\.\\d+)?|\\.\\d+)(?:[Ee][+-]?\\d+)?";
function getIndexSignatureKeys(input, parameter, options = defaultParseOptions) {
	if (parameter === string) return Object.keys(input);
	let stringKeys;
	let symbolKeys;
	function go(parameter) {
		switch (parameter._tag) {
			case "String":
			case "TemplateLiteral": return (stringKeys ??= Object.keys(input)).filter((k) => parameter.matchPart(k, options) !== void 0);
			case "Number": return (stringKeys ??= Object.keys(input)).filter((k) => parameter.matchKey(k, options) !== void 0);
			case "Symbol": return (symbolKeys ??= Object.getOwnPropertySymbols(input)).filter((k) => Object.prototype.propertyIsEnumerable.call(input, k) && parameter.matchKey(k, options) !== void 0);
			case "Union": return [...new Set(parameter.types.flatMap(go))];
			default: return [];
		}
	}
	return go(parameterFromPropertyKey(toEncoded$1(parameter)));
}
const PropertySignature = class {
	name;
	type;
	constructor(name, type) {
		this.name = name;
		this.type = type;
	}
};
function isIndexSignatureParameterSide(ast, encoded) {
	const side = encoded ? getLastEncoding(ast) : ast;
	switch (side._tag) {
		case "String":
		case "Number":
		case "Symbol":
		case "TemplateLiteral": return true;
		case "Union": return side.types.every((member) => isIndexSignatureParameterSide(member, encoded));
		default: return false;
	}
}
function isIndexSignatureParameter(ast) {
	return isIndexSignatureParameterSide(ast, false) && isIndexSignatureParameterSide(ast, true);
}
const IndexSignature = class {
	parameter;
	type;
	constructor(parameter, type) {
		if (!isIndexSignatureParameter(parameter)) throw new Error(`Invalid index signature parameter ${parameter._tag}`);
		this.parameter = parameter;
		this.type = type;
		if (isOptional(type) || type.encoding !== void 0 && isOptional(toEncoded$1(type))) throw new Error("Cannot use `Schema.optionalKey` or `Schema.optional` with index signatures. Index signatures already allow keys to be absent; use `Schema.UndefinedOr` to allow `undefined` values.");
	}
};
const Objects = class extends BaseNode {
	[TypeId$9] = TypeId$9;
	annotations;
	checks;
	encoding;
	context;
	_tag = "Objects";
	propertySignatures;
	indexSignatures;
	encodingChecks;
	constructor(propertySignatures, indexSignatures, annotations, checks, encoding, context, encodingChecks) {
		super();
		this.annotations = annotations;
		this.checks = checks;
		this.encoding = encoding;
		this.context = context;
		this.propertySignatures = propertySignatures;
		this.indexSignatures = indexSignatures;
		this.encodingChecks = encodingChecks;
	}
	getParser(compile, compileField = compile) {
		const ast = this;
		const hasProperties = ast.propertySignatures.length;
		const indexCount = ast.indexSignatures.length;
		if (!hasProperties && !indexCount) return fromRefinement(ast, isNotNullish);
		const stringRecord = !hasProperties && indexCount === 1 && ast.indexSignatures[0].parameter === string;
		let recordRefinement;
		let properties;
		let indexes;
		const compileMembers = () => {
			if (!properties) {
				const props = ast.propertySignatures.map((ps) => {
					const parser = compileField(ps.type);
					return {
						parser,
						refinement: refinements.get(parser),
						name: ps.name,
						type: ps.type,
						ownOnly: requiresOwnProperty(ps.name)
					};
				});
				indexes = indexCount ? ast.indexSignatures.map((is) => ({
					is,
					parserKey: compile(parameterFromPropertyKey(is.parameter)),
					parserValue: compileField(is.type)
				})) : void 0;
				if (stringRecord) recordRefinement = refinements.get(indexes[0].parserValue);
				properties = props;
			}
			return properties;
		};
		const makeState = (input, options, mode, out = {}) => ({
			ast,
			input,
			out,
			mode,
			issues: void 0,
			options,
			value: void 0
		});
		const makeObjectParser = () => {
			const expectedKeys = new Set(ast.propertySignatures.map((ps) => normalizeKey(ps.name)));
			const finishIndex = (s, key, outputKey, inputValue, exitValue) => {
				if (exitValue._tag === "Failure") return wrapPropertyKeyIssue(s, key, exitValue);
				const value = isSameExit(exitValue) ? inputValue : exitValue[args];
				if (s.mode !== false && outputKey !== missing && value !== missing) {
					if (hasProperties && (expectedKeys.has(key) || expectedKeys.has(normalizeKey(outputKey)))) return;
					assignProperty(s.out, outputKey, value);
				}
			};
			const resumeValue = (s, key, outputKey, inputValue, result) => flatMap$1(exit(result), (exit) => finishIndex(s, key, outputKey, inputValue, exit) ?? void_$2);
			const parseIndex = (s, key, index, parsedKey) => {
				let outputKey = key;
				if (index.is.parameter !== string) {
					parsedKey ??= index.parserKey(key, s.options);
					if (!effectIsExit(parsedKey)) return flatMap$1(exit(parsedKey), parseIndex.bind(null, s, key, index));
					if (parsedKey._tag === "Failure") return wrapPropertyKeyIssue(s, key, parsedKey) ?? void_$2;
					if (!isSameExit(parsedKey)) outputKey = parsedKey[args];
				}
				const inputValue = s.input[key];
				const result = index.parserValue(inputValue, s.options, s.mode);
				return effectIsExit(result) ? finishIndex(s, key, outputKey, inputValue, result) ?? void_$2 : resumeValue(s, key, outputKey, inputValue, result);
			};
			const parseValues = iterateEager()({
				onItem(s, key) {
					s.value = s.input[key];
					return indexes[0].parserValue(s.value, s.options, s.mode);
				},
				step: (s, key, exit) => finishIndex(s, key, key, s.value, exit)
			});
			const keysFor = (s, index, i) => s.indexKeys?.[i] ?? getIndexSignatureKeys(s.input, index.is.parameter, s.options);
			const concurrent = iterateConcurrent()({
				onItem: (s, [key, index]) => parseIndex(s, key, index),
				step: (_s, _item, exit) => exit._tag === "Failure" ? exit : void 0
			});
			const parseIndexes = (s, concurrency, i = 0, keys, j = 0) => {
				if (!indexes) return;
				if (concurrency === 1) {
					if (stringRecord) return parseValues(s, keysFor(s, indexes[0], 0));
					for (; i < indexCount; i++) {
						const index = indexes[i];
						keys ??= keysFor(s, index, i);
						for (; j < keys.length; j++) {
							const result = parseIndex(s, keys[j], index);
							if (result !== void_$2) return flatMapEager(result, () => parseIndexes(s, 1, i, keys, j + 1) ?? void_$2);
						}
						keys = void 0;
						j = 0;
					}
					return;
				}
				const pairs = [];
				for (let i = 0; i < indexCount; i++) {
					const index = indexes[i];
					for (const key of keysFor(s, index, i)) pairs.push([key, index]);
				}
				return concurrent(s, pairs, { concurrency });
			};
			const finish = (s) => s.issues ? fail$2(new Composite(ast, s.issues, s.input, s.options)) : s.mode === false ? void_$2 : succeed(s.out);
			const parse = (input, options, mode) => {
				if (input === missing) return missingExit;
				try {
					if (!isObject(input)) return fail$2(new InvalidType(ast, input, options));
					const props = compileMembers();
					const state = makeState(input, options, mode);
					if (options.onExcessProperty === "error") {
						const coveredKeys = indexCount ? new Set(expectedKeys) : expectedKeys;
						if (indexCount) state.indexKeys = ast.indexSignatures.map((index) => {
							const keys = getIndexSignatureKeys(input, index.parameter, options);
							for (const key of keys) coveredKeys.add(key);
							return keys;
						});
						for (const key of ownEnumerableKeys(input)) if (!coveredKeys.has(key)) {
							const unexpected = new UnexpectedKey(ast, input[key], options);
							const failure = addIssue(state, key, unexpected);
							if (failure) return failure;
						}
					} else if (recordRefinement) {
						const keys = Object.keys(input);
						for (let i = 0; i < keys.length; i++) {
							const key = keys[i];
							const value = input[key];
							if (value === missing) continue;
							if (recordRefinement(value)) {
								if (mode !== false) assignProperty(state.out, key, value);
							} else {
								const failure = invalidProperty(state, key, value, indexes[0].is.type);
								if (failure) return failure;
							}
						}
						return finish(state);
					}
					const concurrency = resolveConcurrency(options.concurrency);
					const fields = hasProperties ? concurrency === 1 ? parseProperties(state, props) : parsePropertiesConcurrent(state, props, { concurrency }) : void 0;
					return completeTraversal(state, fields && indexCount ? flatMapEager(fields, () => parseIndexes(state, concurrency) ?? void_$2) : fields ?? parseIndexes(state, concurrency), finish, parse);
				} catch (error) {
					return die(error);
				}
			};
			return parse;
		};
		if (indexCount) return makeObjectParser();
		let fallback;
		const resume = (snapshot, index, pending) => {
			const property = properties[index];
			return flatMap$1(exit(pending), (exit) => {
				const state = {
					...snapshot,
					out: { ...snapshot.out }
				};
				const terminal = stepProperty(state, property, exit);
				if (terminal) return terminal;
				const done = () => succeed(state.out);
				const eff = parseProperties(state, properties, index + 1);
				return eff ? flatMapEager(eff, done) : done();
			});
		};
		return (input, options, mode) => {
			if (input === missing) return missingExit;
			if (options.errors === "all" || options.onExcessProperty !== void 0 || isConcurrent(options)) return (fallback ??= makeObjectParser())(input, options);
			if (!isObject(input)) return fail$2(new InvalidType(ast, input, options));
			const props = compileMembers();
			const record = input;
			const out = mode === false ? void 0 : {};
			try {
				for (let index = 0; index < props.length; index++) {
					const property = props[index];
					const name = property.name;
					const hasKey = property.ownOnly ? Object.hasOwn(record, name) : name in record;
					if (!hasKey && mode !== void 0 && isOptional(property.type) && !property.type.encoding && !isSuspend(property.type) && (!out || !(name in out))) continue;
					let value = hasKey ? record[name] : missing;
					if (property.refinement && value !== missing) {
						if (!property.refinement(value)) return invalidProperty(makeState(record, options, mode, out), name, value, property.type);
					} else {
						const exit = property.parser(value, options, mode);
						if (!effectIsExit(exit)) return resume(makeState(record, options, mode, out), index, exit);
						if (!isSameExit(exit)) {
							if (exit._tag === "Success") value = exit[args];
							if (exit._tag === "Failure" || value === missing) {
								const terminal = stepProperty(makeState(record, options, mode, out), property, exit);
								if (terminal) return terminal;
								continue;
							}
						} else if (!hasKey) continue;
					}
					if (out) assignProperty(out, name, value);
				}
				return out ? succeed(out) : void_$2;
			} catch (error) {
				return die(error);
			}
		};
	}
	recur(recur, recurParameter = recur) {
		const props = mapOrSame(this.propertySignatures, (ps) => {
			const t = recur(ps.type);
			return t === ps.type ? ps : new PropertySignature(ps.name, t);
		});
		const indexes = mapOrSame(this.indexSignatures, (is) => {
			const p = recurParameter(is.parameter);
			const t = recur(is.type);
			return p === is.parameter && t === is.type ? is : new IndexSignature(p, t);
		});
		return props === this.propertySignatures && indexes === this.indexSignatures ? this : copy(this, {
			propertySignatures: props,
			indexSignatures: indexes,
			encoding: void 0
		});
	}
	flip(recur) {
		return flipChecks(this.recur(recur));
	}
	getExpected() {
		if (this.propertySignatures.length === 0 && this.indexSignatures.length === 0) return "object | array";
		return "object";
	}
};
function normalizeKey(key) {
	return typeof key === "number" ? globalThis.String(key) : key;
}
function isConcurrent(options) {
	return options.concurrency !== void 0 && resolveConcurrency(options.concurrency) !== 1;
}
function invalidProperty(s, key, value, type) {
	return addIssue(s, key, new InvalidType(type, value, s.options));
}
function stepProperty(s, p, exit) {
	if (exit._tag === "Failure") return wrapPropertyKeyIssue(s, p.name, exit);
	if (isSameExit(exit)) return;
	const value = exit[args];
	if (value !== missing) {
		assignProperty(s.out, p.name, value);
		return;
	}
	delete s.out[p.name];
	if (!isOptional(p.type)) return addIssue(s, p.name, new MissingKey(p.type.context?.annotations));
}
const parsePropertiesOptions = {
	onItem(s, p) {
		if (!(p.ownOnly ? Object.hasOwn(s.input, p.name) : p.name in s.input)) return p.parser(missing, s.options);
		const value = s.input[p.name];
		assignProperty(s.out, p.name, value);
		return p.parser(value, s.options);
	},
	step: stepProperty
};
const parseProperties = iterateEager()(parsePropertiesOptions);
const parsePropertiesConcurrent = iterateConcurrent()(parsePropertiesOptions);
function combineChecks(a, b) {
	if (!a) return b;
	if (!b) return a;
	return [...a, ...b];
}
const emptyChildren = [];
function struct(fields, checks, annotations) {
	return new Objects(ownEnumerableKeys(fields).map((key) => {
		return new PropertySignature(key, fields[key].ast);
	}), emptyChildren, annotations, checks);
}
function getAST(self) {
	return self.ast;
}
function tuple(elements, checks) {
	return new Arrays(false, elements.map(getAST), emptyChildren, void 0, checks);
}
function union(members, options, checks) {
	return new Union$1(members.map(getAST), options, void 0, checks);
}
function checkDuplicatePropertyNames(properties) {
	const seen = new Set();
	for (const property of properties) {
		const name = property.name;
		const key = typeof name === "symbol" ? name : globalThis.String(name);
		if (seen.has(key)) throw new Error(`Duplicate identifier: ${formatPropertyKey(name)}. ts(2300)`);
		seen.add(key);
	}
	return properties;
}
const toCandidate = memoizeIdempotent((ast) => {
	while (true) {
		if (isSuspend(ast)) return unknown;
		const encoding = ast.encoding;
		if (!encoding) return ast.recur?.(toCandidate, identity) ?? ast;
		if (encoding.some((link) => link.transformation._tag === "Middleware" && link.transformation.decode !== identity)) return unknown;
		ast = encoding[encoding.length - 1].to;
	}
});
function getCandidateTypes(ast) {
	switch (ast._tag) {
		case "Null": return ["null"];
		case "Undefined": return ["undefined"];
		case "String":
		case "TemplateLiteral": return ["string"];
		case "Number": return ["number"];
		case "Boolean": return ["boolean"];
		case "Symbol":
		case "UniqueSymbol": return ["symbol"];
		case "BigInt": return ["bigint"];
		case "Arrays": return ["array"];
		case "ObjectKeyword": return [
			"object",
			"array",
			"function"
		];
		case "Objects": return ast.propertySignatures.length || ast.indexSignatures.length ? ["object"] : [
			"string",
			"number",
			"boolean",
			"symbol",
			"bigint",
			"object",
			"array",
			"function"
		];
		case "Enum": return Array.from(new Set(ast.enums.map(([, v]) => typeof v)));
		case "Literal": return [typeof ast.literal];
		case "Union": return Array.from(new Set(ast.types.flatMap(getCandidateTypes)));
		default: return [
			"null",
			"undefined",
			"string",
			"number",
			"boolean",
			"symbol",
			"bigint",
			"object",
			"array",
			"function"
		];
	}
}
function appendSentinel(out, key, type) {
	if (isOptional(type)) return;
	if (isLiteral(type)) out.push({
		key,
		literal: type.literal
	});
	else if (isUniqueSymbol(type)) out.push({
		key,
		literal: type.symbol
	});
}
function collectSentinels(ast) {
	switch (ast._tag) {
		default: return [];
		case "Declaration": {
			const s = ast.annotations?.[SENTINELS_ANNOTATION_KEY];
			return Array.isArray(s) ? s : [];
		}
		case "Objects": {
			const out = [];
			ast.propertySignatures.forEach((ps) => appendSentinel(out, ps.name, ps.type));
			return out;
		}
		case "Arrays": {
			const out = [];
			ast.elements.forEach((element, i) => appendSentinel(out, i, element));
			return out;
		}
		case "Union": {
			if (ast.types.length === 0) return [];
			const members = ast.types.map((type) => collectSentinels(toCandidate(type)));
			return members[0].filter((s) => members.every((sentinels) => sentinels.some((o) => o.key === s.key && o.literal === s.literal)));
		}
		case "Suspend": return collectSentinels(ast.thunk());
	}
}
const candidateIndexCache = new WeakMap();
const emptyCandidates = Object.freeze([]);
function mergeCandidates(matches, fallback) {
	const out = [];
	let j = 0;
	for (const i of matches) {
		while (j < fallback.length && fallback[j] < i) out.push(fallback[j++]);
		out.push(i);
	}
	while (j < fallback.length) out.push(fallback[j++]);
	return out;
}
const getRuntimeType = (input) => input === null ? "null" : Array.isArray(input) ? "array" : typeof input;
const objectPrototypeKeys = new Set(Reflect.ownKeys(Object.prototype)).add("__proto__");
const requiresOwnProperty = (key) => objectPrototypeKeys.has(normalizeKey(key));
const hasPropertySignature = (input, key) => Object.hasOwn(input, key) || key in input && !requiresOwnProperty(key);
function matchSentinel(input, key, byValue, isConstructor) {
	if (!hasPropertySignature(input, key)) return;
	const value = input[key];
	if (!isConstructor || value !== void 0) return byValue.get(value) ?? null;
}
function getCandidateIndex(types) {
	let index = candidateIndexCache.get(types);
	if (index) return index;
	let bySentinel;
	let sentinelCandidateCount = 0;
	let otherwise;
	let literalCandidates;
	let onlyLiterals = true;
	const literalOf = [];
	for (let i = 0; i < types.length; i++) {
		const a = types[i];
		const encoded = toCandidate(a);
		if (isNever(encoded)) continue;
		if (isLiteral(encoded) || isUniqueSymbol(encoded)) {
			literalCandidates ??= new Map();
			const literal = isLiteral(encoded) ? encoded.literal : encoded.symbol;
			literalOf[i] = literal;
			let arr = literalCandidates.get(literal);
			if (!arr) literalCandidates.set(literal, arr = []);
			arr.push(i);
		} else onlyLiterals = false;
		const sentinels = collectSentinels(encoded);
		if (sentinels.length) {
			bySentinel ??= new Map();
			sentinelCandidateCount++;
			for (const { key, literal } of sentinels) {
				let entry = bySentinel.get(key);
				if (!entry) bySentinel.set(key, entry = [new Map(), new Set()]);
				entry[1].add(i);
				let indexes = entry[0].get(literal);
				if (!indexes) entry[0].set(literal, indexes = new Set());
				indexes.add(i);
			}
		} else {
			otherwise ??= {};
			const candidateTypes = getCandidateTypes(encoded);
			for (const t of candidateTypes) (otherwise[t] ??= []).push(i);
		}
	}
	const fallbacks = {};
	const getFallback = (type) => fallbacks[type] ??= Object.freeze(otherwise?.[type] ?? emptyCandidates);
	if (onlyLiterals && literalCandidates) {
		literalCandidates.forEach(Object.freeze);
		index = (input) => literalCandidates.get(input) ?? emptyCandidates;
	} else if (bySentinel?.size === 1 && !otherwise) {
		const [key, [byValue]] = bySentinel.entries().next().value;
		const candidates = new Map();
		for (const [literal, indexes] of byValue) candidates.set(literal, Object.freeze(Array.from(indexes)));
		const all = Object.freeze(types.map((_, i) => i));
		index = (input, isConstructor) => {
			if (!isObjectKeyword(input)) return emptyCandidates;
			const match = matchSentinel(input, key, candidates, isConstructor);
			return match === void 0 && isConstructor ? all : match ?? emptyCandidates;
		};
	} else if (bySentinel) {
		let commonSentinel;
		for (const entry of bySentinel) if ((!commonSentinel || entry[1][0].size > commonSentinel[1][0].size) && entry[1][1].size === sentinelCandidateCount) commonSentinel = entry;
		index = (input, isConstructor) => {
			const runtimeType = getRuntimeType(input);
			if (!isObjectKeyword(input)) return getFallback(runtimeType);
			let direct;
			let directKey;
			if (commonSentinel) {
				const [key, [byValue]] = commonSentinel;
				const match = matchSentinel(input, key, byValue, isConstructor);
				if (match === null) return getFallback(runtimeType);
				if (match) {
					if (bySentinel.size === 1) return mergeCandidates(match, otherwise?.[runtimeType] ?? emptyCandidates);
					direct = match;
					directKey = key;
				}
			}
			const selected = new Set(direct ?? otherwise?.[runtimeType]);
			if (!direct) for (const [key, [byValue, all]] of bySentinel) {
				const match = matchSentinel(input, key, byValue, isConstructor);
				if (match) for (const i of match) selected.add(i);
				else if (match === void 0 && isConstructor) for (const i of all) selected.add(i);
			}
			for (const [key, [byValue, all]] of bySentinel) {
				if (key === directKey) continue;
				const match = matchSentinel(input, key, byValue, isConstructor);
				if (match !== void 0) {
					for (const i of selected) if (all.has(i) && !match?.has(i)) selected.delete(i);
				}
			}
			if (direct) return mergeCandidates(selected, otherwise?.[runtimeType] ?? emptyCandidates);
			return Array.from(selected).sort((a, b) => a - b);
		};
	} else {
		if (literalCandidates && otherwise) for (const type of Object.keys(otherwise)) otherwise[type] = otherwise[type].filter((i) => literalOf[i] === void 0);
		index = (input) => {
			const fallback = getFallback(getRuntimeType(input));
			const matches = literalCandidates?.get(input);
			return matches ? mergeCandidates(matches, fallback) : fallback;
		};
	}
	candidateIndexCache.set(types, index);
	return index;
}
const Union$1 = class extends BaseNode {
	[TypeId$9] = TypeId$9;
	annotations;
	checks;
	encoding;
	context;
	_tag = "Union";
	types;
	options;
	encodingChecks;
	constructor(types, options, annotations, checks, encoding, context, encodingChecks) {
		super();
		this.annotations = annotations;
		this.checks = checks;
		this.encoding = encoding;
		this.context = context;
		this.types = types;
		this.options = options;
		this.encodingChecks = encodingChecks;
	}
	getParser(compile, compileField) {
		const ast = this;
		const isConstructor = compileField !== void 0;
		const parsers = [];
		const parser = (i) => parsers[i] ??= compile(ast.types[i]);
		let index;
		return (input, options) => {
			if (input === missing) return missingExit;
			const candidates = (index ??= getCandidateIndex(ast.types))(input, isConstructor);
			if (candidates.length === 0) return fail$2(new AnyOf(ast, [], input, options));
			if (candidates.length === 1) {
				const result = parser(candidates[0])(input, options);
				if (result._tag === "Success") return result;
				return effectIsExit(result) ? failSingleUnionCandidate(ast, result.cause, input, options) : catchSingleUnionCandidate(ast, result, input, options);
			}
			return parseUnionCandidates(ast, parser, candidates, input, options);
		};
	}
	recur(recur) {
		const types = mapOrSame(this.types, recur);
		return types === this.types ? this : copy(this, {
			types,
			encoding: void 0
		});
	}
	flip(recur) {
		return flipChecks(this.recur(recur));
	}
	matchPart(s, options) {
		for (const type of this.types) {
			const out = type.matchPart(s, options);
			if (out !== void 0) return out;
		}
	}
	getExpected(getExpected) {
		const expected = this.annotations?.expected;
		if (typeof expected === "string") return expected;
		if (this.types.length === 0) return "never";
		const types = this.types.map((type) => {
			const encoded = toEncoded$1(type);
			switch (encoded._tag) {
				case "Arrays": {
					const literals = encoded.elements.filter(isLiteral);
					if (literals.length > 0) return `${formatIsMutable(encoded.isMutable)}[ ${literals.map((e) => getExpected(e) + formatIsOptional(e.context?.isOptional)).join(", ")}, ... ]`;
					break;
				}
				case "Objects": {
					const literals = encoded.propertySignatures.filter((ps) => isLiteral(ps.type));
					if (literals.length > 0) return `{ ${literals.map((ps) => `${formatIsMutable(ps.type.context?.isMutable)}${formatPropertyKey(ps.name)}${formatIsOptional(ps.type.context?.isOptional)}: ${getExpected(ps.type)}`).join(", ")}, ... }`;
					break;
				}
			}
			return getExpected(encoded);
		});
		return Array.from(new Set(types)).join(" | ");
	}
};
function failSingleUnionCandidate(ast, cause, input, options) {
	const issue = getSchemaIssue(cause);
	if (!issue) return failCause(cause);
	return fail$3(new AnyOf(ast, [issue], input, options));
}
function catchSingleUnionCandidate(ast, result, input, options) {
	return catchCause(result, (cause) => failSingleUnionCandidate(ast, cause, input, options));
}
function parseUnionCandidates(ast, parser, candidates, input, options) {
	const state = {
		ast,
		parser,
		input,
		out: void 0,
		successes: ast.options?.mode === "oneOf" ? [] : void 0,
		issues: void 0,
		options
	};
	const eff = parseUnion(state, candidates);
	if (!eff) return state.out ?? finishUnion(state);
	return completeTraversal(state, eff, finishUnion, parseUnionCandidates.bind(null, ast, parser, candidates));
}
function finishUnion(state) {
	if (state.out) return isSameExit(state.out) ? succeed$4(state.input) : state.out;
	return fail$2(new AnyOf(state.ast, state.issues ?? [], state.input, state.options));
}
const parseUnion = iterateEager()({
	onItem(s, i) {
		return s.parser(i)(s.input, s.options);
	},
	step(s, i, exit) {
		if (exit._tag === "Failure") {
			const issue = getSchemaIssue(exit.cause);
			if (issue === void 0) return exit;
			if (s.issues) s.issues.push(issue);
			else s.issues = [issue];
		} else {
			if (s.out && s.successes) {
				s.successes.push(s.ast.types[i]);
				return fail$3(new OneOf(s.ast, s.successes, s.input, s.options));
			}
			s.out = exit;
			if (s.successes) s.successes.push(s.ast.types[i]);
			else return void_$2;
		}
	}
});
const nonFiniteLiterals = new Union$1([
	new Literal$1("Infinity"),
	new Literal$1("-Infinity"),
	new Literal$1("NaN")
]);
function formatIsMutable(isMutable) {
	return isMutable ? "" : "readonly ";
}
function formatIsOptional(isOptional) {
	return isOptional ? "?" : "";
}
function memoizeThunk(thunk) {
	let ast;
	return () => ast ??= thunk();
}
const Filter = class extends Class$1 {
	_tag = "Filter";
	run;
	annotations;
	aborted;
	constructor(run, annotations = void 0, aborted = false) {
		super();
		this.run = run;
		this.annotations = annotations;
		this.aborted = aborted;
	}
	annotate(annotations) {
		return new Filter(this.run, {
			...this.annotations,
			...annotations
		}, this.aborted);
	}
	abort() {
		return new Filter(this.run, this.annotations, true);
	}
	and(other, annotations) {
		return new FilterGroup([this, other], annotations);
	}
};
const FilterGroup = class extends Class$1 {
	_tag = "FilterGroup";
	checks;
	annotations;
	constructor(checks, annotations = void 0) {
		super();
		this.checks = checks;
		this.annotations = annotations;
	}
	annotate(annotations) {
		return new FilterGroup(this.checks, {
			...this.annotations,
			...annotations
		});
	}
	and(other, annotations) {
		return new FilterGroup([this, other], annotations);
	}
};
function makeFilter$1(filter, annotations, aborted = false) {
	return new Filter((input, ast, options) => normalizeFilterOutput(ast, filter(input, ast, options), input, options), annotations, aborted);
}
function isFinite(annotations) {
	return new Filter((n, _, options) => fromBoolean(globalThis.Number.isFinite(n), n, options), {
		expected: "a finite number",
		representation: {
			id: "effect/schema/isFinite",
			payload: null
		},
		toJsonSchema: () => ({ type: "number" }),
		arbitraryConstraint: { number: "finite" },
		...annotations
	});
}
const finite = appendChecks(number, [isFinite()]);
const numberToJson = new Link(new Union$1([finite, nonFiniteLiterals]), new Transformation(Number$3(), transform$1((n) => globalThis.Number.isFinite(n) ? n : globalThis.String(n))));
function isPattern(regExp, annotations) {
	const copy = new globalThis.RegExp(regExp);
	const payload = {
		source: copy.source,
		flags: copy.flags
	};
	return new Filter((s, _, options) => {
		copy.lastIndex = 0;
		return fromBoolean(copy.test(s), s, options);
	}, {
		expected: `a string matching the RegExp ${payload.source}`,
		representation: {
			id: "effect/schema/isPattern",
			payload
		},
		toJsonSchema: () => [{}, true],
		arbitraryConstraint: { patterns: [payload] },
		...annotations
	});
}
const bodyOwners = new WeakMap();
function copy(ast, changes) {
	return Object.assign(Object.create(Object.getPrototypeOf(ast)), ast, changes);
}
function copyBody(ast, changes) {
	const out = copy(ast, changes);
	bodyOwners.set(out, getContextOwner(ast));
	return out;
}
function getContextOwner(ast) {
	const existing = bodyOwners.get(ast);
	if (existing !== void 0) return existing;
	if (ast.encoding === void 0) return ast;
	const owner = copy(ast, { encoding: void 0 });
	bodyOwners.set(ast, owner);
	return owner;
}
function replaceEncoding(ast, encoding) {
	return ast.encoding === encoding ? ast : copyBody(ast, { encoding });
}
function replaceContext(ast, context) {
	if (ast.context === context) return ast;
	const owner = getContextOwner(ast);
	if (owner.context === context && owner.encoding === ast.encoding) return owner;
	return copyBody(ast, { context });
}
function getLastEncoding(ast) {
	return ast.encoding ? getLastEncoding(ast.encoding[ast.encoding.length - 1].to) : ast;
}
function annotate(ast, annotations) {
	if (ast.checks) return replaceChecks(ast, mapLast(ast.checks, (check) => check.annotate(annotations)));
	return copy(ast, { annotations: {
		...ast.annotations,
		...annotations
	} });
}
function replaceChecks(ast, checks) {
	if (ast._tag === "Suspend" && checks) throw new Error("Cannot add checks to Suspend");
	if (ast.checks === checks) return ast;
	return copy(ast, { checks });
}
function appendChecks(ast, checks) {
	return replaceChecks(ast, combineChecks(ast.checks, checks));
}
function mapLink(link, f) {
	const to = f(link.to);
	return to === link.to ? link : new Link(to, link.transformation);
}
function mapLast(items, f) {
	const last = items[items.length - 1];
	const out = f(last);
	if (last === out) return items;
	const copy = [...items];
	copy[copy.length - 1] = out;
	return copy;
}
function updateLastLink(encoding, f) {
	return mapLast(encoding, (link) => mapLink(link, f));
}
function applyToLastLink(f) {
	return (ast) => ast.encoding ? replaceEncoding(ast, updateLastLink(ast.encoding, f)) : ast;
}
function replaceContextLastLink(ast, context) {
	return applyToLastLink((ast) => replaceContext(ast, context))(ast);
}
function applyToSelfOrLastLinkEncoding(f) {
	function out(ast) {
		return ast.encoding ? replaceEncoding(ast, updateLastLink(ast.encoding, out)) : f(ast);
	}
	return memoize(out);
}
function applyToSelfOrLastLinkEncodingIdempotent(f, options) {
	function out(ast) {
		if (ast.encoding) {
			const last = ast.encoding[ast.encoding.length - 1];
			return options?.stopAt?.(last) ? ast : replaceEncoding(ast, updateLastLink(ast.encoding, out));
		}
		return f(ast);
	}
	return memoizeIdempotent(out);
}
function appendTransformation(from, transformation, to) {
	const link = new Link(from, transformation);
	return replaceEncoding(to, to.encoding ? [...to.encoding, link] : [link]);
}
function mapOrSame(as, f) {
	let out;
	for (let i = 0; i < as.length; i++) {
		const a = as[i];
		const fa = f(a);
		if (out) out[i] = fa;
		else if (fa !== a) {
			out = new Array(as.length);
			for (let j = 0; j < i; j++) out[j] = as[j];
			out[i] = fa;
		}
	}
	return out ?? as;
}
function updateContext(ast, flag, encoding = ast.encoding, constructorDefault = ast.context?.constructorDefault, annotations = ast.context?.annotations) {
	const previous = ast.context;
	return copyBody(ast, {
		context: new Context(flag === "isOptional" || !!previous?.isOptional, flag === "isMutable" || !!previous?.isMutable, constructorDefault, annotations),
		encoding
	});
}
function setContextFlag(key) {
	const set = memoize((ast) => {
		const encoding = ast.encoding && updateLastLink(ast.encoding, set);
		return ast.context?.[key] ? replaceEncoding(ast, encoding) : updateContext(ast, key, encoding);
	});
	return set;
}
function annotateKey(ast, annotations) {
	return updateContext(ast, void 0, void 0, void 0, ast.context ? {
		...ast.context.annotations,
		...annotations
	} : annotations);
}
const optionalKey$1 = setContextFlag("isOptional");
const optional$1 = memoize((ast) => optionalKey$1(new Union$1([ast, undefined_])));
function tag$1(inner) {
	const context = new Context(false, false, succeed$4(inner.literal));
	const out = new Literal$1(inner.literal, void 0, void 0, void 0, context);
	bodyOwners.set(out, inner);
	return out;
}
function decodeTo$1(from, to, transformation) {
	return appendTransformation(from, transformation, to);
}
function record(key, value) {
	if (key._tag !== "Union" && isIndexSignatureParameterSide(key, false)) return new Objects([], [new IndexSignature(key, value)]);
	const literals = [];
	const parameters = [];
	function addLiteral(literal) {
		if (!literals.includes(literal)) literals.push(literal);
	}
	function go(ast) {
		switch (ast._tag) {
			case "Literal":
				if (isPropertyKey(ast.literal)) addLiteral(ast.literal);
				return;
			case "UniqueSymbol":
				addLiteral(ast.symbol);
				return;
			case "Enum":
				for (const [, value] of ast.enums) addLiteral(value);
				return;
			case "Never": return;
			case "Union":
				for (let i = 0; i < ast.types.length; i++) go(ast.types[i]);
				return;
			default: parameters.push(ast);
		}
	}
	go(key);
	return new Objects(checkDuplicatePropertyNames(literals.map((literal) => new PropertySignature(literal, value))), parameters.map((parameter) => new IndexSignature(parameter, value)));
}
function isOptional(ast) {
	return ast.context?.isOptional ?? false;
}
function isMutable(ast) {
	return ast.context?.isMutable ?? false;
}
function isStructuralCheck(check) {
	return check.annotations?.["~structural"] === true || check._tag === "FilterGroup" && check.checks.every(isStructuralCheck);
}
function extractStructuralChecks(checks) {
	function extract(check) {
		if (isStructuralCheck(check)) return [check];
		return check._tag === "FilterGroup" ? check.checks.flatMap(extract) : [];
	}
	const out = checks.flatMap(extract);
	return isArrayNonEmpty$1(out) ? out : void 0;
}
function everyNode(root, predicate, proven) {
	const nodes = new Set([root]);
	for (const ast of nodes) {
		if (proven?.has(ast)) continue;
		if (!predicate(ast)) return false;
		if (!isSuspend(ast) && "recur" in ast) ast.recur(visit);
	}
	if (proven) for (const ast of nodes) proven.add(ast);
	return true;
	function visit(child) {
		nodes.add(child);
		return child;
	}
}
const preservesShape = new WeakSet();
function projectChecks(ast, checks) {
	const structural = isArrays(ast) || isObjects(ast) || isDeclaration(ast) && ast.typeParameters.length > 0;
	if (structural && checks.every(isStructuralCheck) || everyNode(ast, (node) => !node.encoding && !isSuspend(node), preservesShape)) return checks;
	if (structural) return extractStructuralChecks(checks);
}
function hasDirectionalParser(ast) {
	return isDeclaration(ast) && ast.encodingRun !== void 0 && ast.encodingRun !== ast.run;
}
function canReuse(root, edge) {
	function same(ast) {
		if (isSuspend(ast)) return ast.thunk === edge;
		return !hasDirectionalParser(ast) && !("encodingChecks" in ast && ast.checks && projectChecks(ast, ast.checks) !== ast.checks);
	}
	return everyNode(root, same);
}
const types = new WeakMap();
const reversed = new WeakMap();
const encoded = new WeakSet();
const reprojected = new WeakSet();
const flippedFrom = new WeakMap();
const flippedThunks = new WeakMap();
const toType = (ast) => flippedFrom.has(ast) ? toFlippedType(ast) : stripEncoding(ast);
const toFlippedType = memoize((ast) => {
	const source = flippedFrom.get(ast);
	if (source && encoded.has(source)) return source;
	const out = stripEncoding(ast);
	if (source) encoded.add(out);
	return out;
});
function stripEncoding(ast) {
	const cached = types.get(ast);
	if (cached) return cached;
	const source = flippedFrom.get(ast);
	const wasProjected = source && types.get(source) === source;
	const out = source && reversed.get(source) || projectType(ast);
	if (wasProjected) reversed.set(source, out);
	types.set(ast, out);
	if (out !== ast) types.set(out, out);
	return out;
}
function projectOwner(ast, project) {
	const owner = getContextOwner(ast);
	if (owner !== ast) {
		const out = project(owner);
		return out === owner && !ast.encoding ? ast : replaceContext(out, ast.context);
	}
}
function projectType(ast) {
	const owned = projectOwner(ast, stripEncoding);
	if (owned) return owned;
	if (isSuspend(ast)) return flippedThunks.get(ast.thunk)?.project(ast) ?? ast.recur(stripEncoding);
	const type = "recur" in ast ? ast.recur(stripEncoding) : ast;
	if ("encodingChecks" in type && type.encodingChecks) return copy(type, {
		encodingChecks: void 0,
		checks: combineChecks(projectChecks(ast, type.encodingChecks), type.checks)
	});
	return type === ast && hasDirectionalParser(type) && flippedFrom.has(ast) ? copy(type, {}) : type;
}
const toEncoded$1 = (ast) => toType(flip(ast));
function flipEncoding(ast, encoding) {
	let from = replaceEncoding(ast, void 0);
	const reversed = encoding.map((link) => {
		const out = new Link(flip(from), link.transformation.flip());
		from = link.to;
		return out;
	}).reverse();
	const to = flip(from);
	return replaceEncoding(to, to.encoding ? [...to.encoding, ...reversed] : reversed);
}
const flip = memoize((ast) => {
	const out = flipAST(ast);
	if (out !== ast) flippedFrom.set(out, ast);
	return out;
});
function flipAST(ast) {
	if (ast.encoding) return flipEncoding(ast, ast.encoding);
	const owned = projectOwner(ast, flip);
	if (owned) return owned;
	if (isSuspend(ast)) {
		const previous = flippedThunks.get(ast.thunk);
		if (previous) return copy(ast, { thunk: previous.source.thunk });
		const flipped = ast.recur(flip);
		flippedThunks.set(flipped.thunk, {
			source: ast,
			project(node) {
				const thunk = memoizeThunk(() => reverseBody(ast.thunk(), thunk));
				return copy(node, { thunk });
			}
		});
		return flipped;
	}
	return "flip" in ast ? ast.flip(flip) : ast;
}
function reverseBody(body, edge) {
	if (types.get(body) !== body) return stripEncoding(flip(body));
	const existing = reversed.get(body);
	if (existing) return existing;
	if (canReuse(body, edge)) {
		reversed.set(body, body);
		return body;
	}
	const out = stripEncoding(flip(body));
	if (reprojected.has(body) && !reversed.has(out)) reversed.set(out, body);
	reprojected.add(out);
	return out;
}
function fromConst(ast, value) {
	const succeed$6 = succeed(value);
	return (input, options) => {
		if (input === missing) return missingExit;
		if (input === value) return succeed$6;
		return fail$2(new InvalidType(ast, input, options));
	};
}
const refinements = new WeakMap();
function fromRefinement(ast, refinement) {
	const parser = (input, options) => {
		if (input === missing) return missingExit;
		if (refinement(input)) return sameExit;
		return fail$2(new InvalidType(ast, input, options));
	};
	refinements.set(parser, refinement);
	return parser;
}
const templateNumberPrefix = new globalThis.RegExp(FINITE_PATTERN, "y");
const parameterFromPropertyKey = applyToSelfOrLastLinkEncodingIdempotent((ast) => {
	switch (ast._tag) {
		default: return ast;
		case "Number": return ast.toCodecStringTree();
		case "Union": return ast.recur(parameterFromPropertyKey);
	}
});
const parameterFromString = applyToSelfOrLastLinkEncodingIdempotent((ast) => {
	switch (ast._tag) {
		default: return ast;
		case "Symbol":
		case "UniqueSymbol": return ast.toCodecStringTree();
		case "Union": return ast.recur(parameterFromString);
	}
});
const STRING_PATTERN = "[\\s\\S]*?";
const isStringFiniteRegExp = new globalThis.RegExp(`^${FINITE_PATTERN}$`);
const isStringNumberRegExp = new globalThis.RegExp(`^(?:${FINITE_PATTERN}|Infinity|-Infinity|NaN)$`);
function isStringFinite(annotations) {
	return isPattern(isStringFiniteRegExp, {
		expected: "a string representing a finite number",
		representation: {
			id: "effect/schema/isStringFinite",
			payload: null
		},
		toJsonSchema: () => ({ pattern: isStringFiniteRegExp.source }),
		...annotations
	});
}
const finiteString = appendChecks(string, [isStringFinite()]);
const finiteToString = new Link(finiteString, numberFromString);
const numberToString = new Link(new Union$1([finiteString, nonFiniteLiterals]), numberFromString);
function collectIssues(checks, value, issues, ast, options) {
	for (let i = 0; i < checks.length; i++) {
		const check = checks[i];
		if (check._tag === "FilterGroup") {
			issues = collectIssues(check.checks, value, issues, ast, options);
			if (issues && (options.errors !== "all" || issues[issues.length - 1].filter.aborted)) return issues;
		} else {
			const issue = check.run(value, ast, options);
			if (issue) {
				const filter = new Filter$1(check, issue, value, options);
				if (issues) issues.push(filter);
				else issues = [filter];
				if (options.errors !== "all" || check.aborted) return issues;
			}
		}
	}
	return issues;
}
function getConstructorDescriptor(ast) {
	if (!isDeclaration(ast)) return void 0;
	const getDescriptor = ast.annotations?.[CONSTRUCTOR_ANNOTATION_KEY];
	return isFunction(getDescriptor) ? getDescriptor(ast.typeParameters) : void 0;
}
function isJsonLeaf(u) {
	return u === null || typeof u === "string" || typeof u === "boolean" || typeof u === "number" && globalThis.Number.isFinite(u);
}
function isStringTreeLeaf(u) {
	return u === void 0 || typeof u === "string";
}
function isTree(u, isLeaf) {
	const cache = new WeakMap();
	const stack = [];
	outer: while (true) {
		if (typeof u !== "object" || u === null) {
			if (!isLeaf(u)) return false;
		} else {
			const value = u;
			const cached = cache.get(value);
			if (cached === false) return false;
			if (cached === void 0) {
				const isArray = Array.isArray(value);
				if (!isArray) {
					const prototype = Object.getPrototypeOf(value);
					if (prototype !== null && prototype !== Object.prototype && Object.getPrototypeOf(prototype) !== null) return false;
				}
				cache.set(value, false);
				stack.push({
					value,
					keys: isArray ? value.length : Object.keys(value),
					index: 0
				});
			}
		}
		while (stack.length > 0) {
			const frame = stack[stack.length - 1];
			const keys = frame.keys;
			if (typeof keys === "number") {
				if (frame.index < keys) {
					u = frame.value[frame.index++];
					continue outer;
				}
			} else if (frame.index < keys.length) {
				u = frame.value[keys[frame.index++]];
				continue outer;
			}
			cache.set(frame.value, true);
			stack.pop();
		}
		return true;
	}
}
function isJson(u) {
	return isTree(u, isJsonLeaf);
}
const Json$1 = new Declaration([], () => (input, ast, options) => isJson(input) ? sameExit : fail$2(new InvalidType(ast, input, options)), {
	representation: {
		id: "effect/schema/Json",
		payload: null
	},
	expected: "JSON value",
	toCodecJson: () => void 0,
	toCodecStringTree: () => unknownToStringTree
});
const unknownToJson = new Link(Json$1, passthrough$1());
const objectKeywordToJson = new Link(new Union$1([new Arrays(false, [], [Json$1]), new Objects([], [new IndexSignature(string, Json$1)])]), passthrough$1());
function isStringTree(u) {
	return isTree(u, isStringTreeLeaf);
}
const unknownToStringTree = new Link(new Declaration([], () => (input, ast, options) => isStringTree(input) ? sameExit : fail$2(new InvalidType(ast, input, options)), {
	expected: "StringTree",
	toCodecStringTree: () => void 0
}), passthrough$1());
const passthrough = (result, current) => isSameExit(result) ? succeed(current) : result;
function fromGetter(apply) {
	return (result, current, options) => {
		try {
			if (isSameExit(result)) return apply(current, options);
			if (effectIsExit(result)) return result._tag === "Failure" ? result : apply(result.value, options);
			return flatMap$1(result, (value) => apply(value, options));
		} catch (error) {
			return die(error);
		}
	};
}
function compileTransformation({ transformation }) {
	if (transformation._tag === "Middleware") return (result, current, options) => {
		try {
			const wrapped = isSameExit(result) ? succeed(toOption(current)) : mapEager(result, toOption);
			return fromOptionalEffect(transformation.decode(wrapped, options));
		} catch (error) {
			return die(error);
		}
	};
	const getter = transformation.decode;
	switch (getter._tag) {
		case "Passthrough": return passthrough;
		case "Transform": return fromGetter((value) => value === missing ? missingExit : succeed(getter.transform(value)));
		case "TransformOptional": return fromGetter((value) => fromOptionExit(getter.transform(toOption(value))));
		case "TransformEffect": return fromGetter((value, options) => value === missing ? missingExit : getter.transform(value, options));
		case "TransformOptionalEffect": return fromGetter((value, options) => fromOptionalEffect(getter.transform(toOption(value), options)));
	}
}
const fromOptionalEffect = (effect) => flatMapEager(effect, fromOptionExit);
const wrapEncoding = (ast, input, options, effect, mode) => (mode || mapError)(effect, (issue) => new Encoding(ast, issue, input, options));
function makeConstructorParser(descriptor, compile) {
	const transform = compileTransformation(descriptor.link);
	let sourceParser;
	return (input, options) => {
		if (input === missing) return missingExit;
		if (descriptor.isConstructed(input)) return sameExit;
		const result = (sourceParser ??= compile(descriptor.link.to))(input, options);
		return transform(result, input, options);
	};
}
function parsePending(result, parser, options) {
	return flatMapEager(result, (value) => passthrough(parser(value, options), value, options));
}
function parseTransformed(ast, input, options, result, parser, mode) {
	if (effectIsExit(result) && result._tag === "Success") {
		const local = parser(result[args], options);
		return isSameExit(local) ? result : local;
	}
	return parsePending(wrapEncoding(ast, input, options, result, mode), parser, options);
}
function compileField(ast, compile) {
	const parser = compile(ast);
	const defaultValue = ast.context?.constructorDefault;
	if (defaultValue === void 0) return parser;
	return (input, options) => input === missing || input === void 0 ? parseTransformed(ast, input, options, defaultValue, parser) : parser(input, options);
}
function compile(ast, compile, compileField, base, specialize) {
	if (ast._tag === "Declaration") for (const parameter of ast.typeParameters) compile(parameter);
	const descriptor = compileField ? getConstructorDescriptor(ast) : void 0;
	const parser = descriptor ? makeConstructorParser(descriptor, compile) : base ?? ast.getParser(compile, compileField);
	const checks = ast.checks;
	const links = ast.encoding;
	const encodingChecks = ast.encodingChecks;
	if (!links && !checks && !encodingChecks) return parser;
	let encodingParsers;
	const singleCheck = !encodingChecks && checks?.length === 1 && checks[0]._tag === "Filter" ? checks[0] : void 0;
	const validate = singleCheck ? (_, value, options) => {
		if (value === missing) return;
		const issue = singleCheck.run(value, ast, options);
		if (!issue) return;
		const filter = new Filter$1(singleCheck, issue, value, options);
		return fail$2(new Composite(ast, [filter], value, options));
	} : (input, value, options) => {
		if (value === missing) return;
		if (encodingChecks && input !== missing) {
			const issues = collectIssues(encodingChecks, input, void 0, ast, options);
			if (issues) return fail$2(new Composite(ast, issues, input, options));
		}
		if (checks) {
			const issues = collectIssues(checks, value, void 0, ast, options);
			if (issues) return fail$2(new Composite(ast, issues, value, options));
		}
	};
	const parseChecks = checks || encodingChecks ? (input, options) => {
		const result = parser(input, options);
		try {
			if (options.disableChecks) return result;
			if (result === sameExit) return validate(input, input, options) ?? result;
			if (!effectIsExit(result)) return flatMap$1(result, (value) => validate(input, value, options) ?? succeed$4(value));
			return result._tag === "Failure" ? result : validate(input, isSameExit(result) ? input : result.value, options) ?? result;
		} catch (error) {
			return die(error);
		}
	} : parser;
	const parseLocal = specialize === void 0 ? parseChecks : specialize(parseChecks);
	if (!links) return parseLocal;
	const transformations = links.map(compileTransformation);
	return (input, options, mode) => {
		const parsers = encodingParsers ??= links.map((link) => compile(link.to));
		let current = input;
		let result = parsers[parsers.length - 1](input, options);
		for (let i = links.length - 1; i > 0; i--) {
			const next = parsers[i - 1];
			const transformation = transformations[i];
			if (result === sameExit && transformation === passthrough) {
				result = next(current, options);
				continue;
			}
			result = transformation(result, current, options);
			if (result._tag === "Success") {
				current = result[args];
				result = next(current, options);
			} else result = parsePending(result, next, options);
		}
		return parseTransformed(ast, input, options, transformations[0](result, current, options), parseLocal, mode);
	};
}
const cache = new WeakMap();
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
function resolve(ast) {
	const cached = cache.get(ast);
	if (cached !== void 0) return cached;
	const entry = new InterpretedEntry(ast);
	cache.set(ast, entry);
	return entry;
}
function makeEffect(schema) {
	const ast = schema.ast;
	let entry;
	return (input, options) => constructEffect(entry ??= resolve(toType(ast)), input, constructorParseOptions(options));
}
function makeOption(schema) {
	const parser = makeEffect(schema);
	return (input, options) => exitToOption(runSyncExit(parser(input, options)));
}
function make$8(schema) {
	return makeConstructorSync(toType(schema.ast));
}
function is$1(schema) {
	return _is(schema.ast);
}
function makeIs(ast) {
	const parse = run(ast, false, void 0);
	return (input) => {
		const exit = runSyncExit(parse(input));
		if (isSuccess(exit)) return true;
		getSchemaIssueOrThrow(exit.cause, "Type guard adapter can only return false for schema issues");
		return false;
	};
}
function _is(ast) {
	const typeAST = toType(ast);
	let guard = (input) => {
		guard = makeIs(typeAST);
		return guard(input);
	};
	return (input) => guard(input);
}
function decodeUnknownEffect$1(schema, options) {
	return withParseOptions(run(schema.ast), options);
}
function decodeUnknownExit$1(schema, options) {
	return makeExit(schema.ast, options);
}
function decodeUnknownOption$1(schema, options) {
	return asOption(syncParser(schema.ast, options));
}
function encodeUnknownEffect$1(schema, options) {
	return withParseOptions(run(flip(schema.ast)), options);
}
function encodeUnknownExit$1(schema, options) {
	return makeExit(flip(schema.ast), options);
}
function encodeUnknownOption$1(schema, options) {
	return asOption(syncParser(flip(schema.ast), options));
}
function withParseOptions(parse, options) {
	return options === void 0 ? parse : (input, overrides) => parse(input, overrides ? {
		...options,
		...overrides
	} : options);
}
const getValue = (value) => {
	if (value === missing) return fail$2(new InvalidValue());
	return succeed$4(value);
};
function run(ast, mode, parser) {
	return (input, options) => {
		parser ??= resolve(ast).parser;
		return parserResult(mode !== void 0 && options === void 0 && true ? parser(input, defaultParseOptions, mode) : parser(input, options ?? defaultParseOptions), input);
	};
}
function parserResult(result, input) {
	if (isSameExit(result)) return succeed$4(input);
	if (!effectIsExit(result)) return flatMapEager(result, getValue);
	return result["~effect/Effect/args"] === missing ? getValue(missing) : result;
}
function syncParser(ast, options) {
	return withParseOptions(run(ast, mapErrorEager), options);
}
function makeExit(ast, options) {
	const parser = syncParser(ast, options);
	return (input, overrides) => runSyncExit(parser(input, overrides));
}
function asOption(parser) {
	return (input, options) => exitToOption(runSyncExit(parser(input, options)));
}
function exitToOption(exit) {
	if (isSuccess(exit)) return some(exit.value);
	getSchemaIssueOrThrow(exit.cause, "Option adapter can only return none for schema issues");
	return none();
}
function runSync(effect, message) {
	const exit = runSyncExit(effect);
	if (isSuccess(exit)) return exit.value;
	const issue = getSchemaIssueOrThrow(exit.cause, message);
	throw new Error("Schema validation failed", { cause: issue });
}
const constructorDefectMessage = "Constructor adapter can only throw schema issues";
function throwConstructorDefect(error) {
	throw new Error(constructorDefectMessage, { cause: die$1(error) });
}
function makeConstructorSync(ast) {
	let entry;
	return (input, options) => constructSync(entry ??= resolve(ast), input, options);
}
function constructorParseOptions(options) {
	return options?.disableChecks ? {
		...options.parseOptions,
		disableChecks: true
	} : options?.parseOptions ?? defaultParseOptions;
}
function constructEffect(entry, input, options) {
	return parserResult(entry.makeEffect(input, options), input);
}
function constructSync(entry, input, options) {
	return runSync(constructEffect(entry, input, constructorParseOptions(options)), constructorDefectMessage);
}
function makeClassSync(ast, input, options, construct) {
	const entry = resolve(ast);
	const descriptor = getConstructorDescriptor(ast);
	if (descriptor === void 0 || entry.make !== void 0 || entry.compiledMakeEffect !== void 0) return constructSync(entry, input, options);
	if (descriptor.isConstructed(input)) return input;
	const fields = constructSync((entry.resolve ?? resolve)(descriptor.link.to), input, options);
	try {
		return construct(fields);
	} catch (error) {
		throwConstructorDefect(error);
	}
}
const TypeId$8 = "~effect/Schema/Schema";
const RebuildInput = Symbol();
const SchemaProto = {
	[TypeId$8]: TypeId$8,
	get make() {
		const value = make$8(this);
		Object.defineProperty(this, "make", {
			value,
			enumerable: true
		});
		return value;
	},
	get makeEffect() {
		const value = makeEffect(this);
		Object.defineProperty(this, "makeEffect", {
			value,
			enumerable: true
		});
		return value;
	},
	get makeOption() {
		const value = makeOption(this);
		Object.defineProperty(this, "makeOption", {
			value,
			enumerable: true
		});
		return value;
	},
	pipe() {
		return pipeArguments(this, arguments);
	},
	annotate(annotations) {
		return this.rebuild(annotate(this.ast, annotations));
	},
	annotateKey(annotations) {
		return this.rebuild(annotateKey(this.ast, annotations));
	},
	check(...checks) {
		return this.rebuild(appendChecks(this.ast, checks));
	}
};
function makeBuilder(initialize) {
	const proto = {
		__proto__: SchemaProto,
		rebuild(ast) {
			return make(ast, this[RebuildInput]);
		}
	};
	function make(ast, input) {
		function Schema() {}
		const self = Object.setPrototypeOf(Schema, proto);
		if (input != null) self[RebuildInput] = initialize(self, input);
		self.ast = ast;
		return self;
	}
	return make;
}
const makeLiteral$1 = makeBuilder((self, options) => {
	self.literal = options.literal;
	self.transform = options.transform;
	return self;
});
function mapFields(f, options) {
	const fields = f(this.fields);
	return makeStruct(struct(fields, options?.unsafePreserveChecks ? this.ast.checks : void 0), fields);
}
const makeStruct = makeBuilder((self, fields) => {
	self.fields = fields;
	self.mapFields = mapFields;
	return fields;
});
const makeWrapper = makeBuilder((self, schema) => {
	self.schema = schema;
	return schema;
});
const schemaDescriptor = {
	configurable: true,
	enumerable: true,
	get() {
		const state = this[RebuildInput];
		return state.value ??= state.make(state.ast, state.input);
	}
};
const makeLazyWrapper = makeBuilder((self, state) => {
	Object.defineProperty(self, "schema", schemaDescriptor);
	return state;
});
const makeArray$1 = makeBuilder((self, value) => {
	self.value = value;
	return value;
});
function mapElements(f, options) {
	const elements = f(this.elements);
	return makeTuple(tuple(elements, options?.unsafePreserveChecks ? this.ast.checks : void 0), elements);
}
const makeTuple = makeBuilder((self, elements) => {
	self.elements = elements;
	self.mapElements = mapElements;
	return elements;
});
function mapMembers(f, options) {
	const members = f(this.members);
	return makeUnion(union(members, this.ast.options, options?.unsafePreserveChecks ? this.ast.checks : void 0), members);
}
const makeUnion = makeBuilder((self, members) => {
	self.members = members;
	self.mapMembers = mapMembers;
	return members;
});
const makeDecodeTo = makeBuilder((self, options) => {
	self.from = options.from;
	self.to = options.to;
	return self;
});
const makeSchema = makeBuilder((self, fields) => {
	Object.assign(self, fields);
	return fields;
});
const make$7 = makeBuilder((self, options) => {
	if (Object.hasOwn(options, "name") || Object.hasOwn(options, "length") || Object.hasOwn(options, "__proto__")) Object.defineProperties(self, Object.getOwnPropertyDescriptors({ ...options }));
	else Object.assign(self, options);
	return options;
});
function getSubschemaKind(keyword) {
	switch (keyword) {
		case "$defs":
		case "properties":
		case "patternProperties":
		case "dependentSchemas": return "map";
		case "allOf":
		case "anyOf":
		case "oneOf":
		case "prefixItems": return "array";
		case "not":
		case "additionalProperties":
		case "propertyNames":
		case "unevaluatedProperties":
		case "items":
		case "contains":
		case "unevaluatedItems":
		case "if":
		case "then":
		case "else":
		case "contentSchema": return "schema";
	}
}
function escapeToken(token) {
	return token.replace(/~/g, "~0").replace(/\//g, "~1");
}
function unescapeToken(token) {
	return token.replace(/~1/g, "/").replace(/~0/g, "~");
}
function formatUriFragmentToken(token) {
	return encodeURI(escapeToken(token)).replace(/#/g, "%23");
}
function decodeUriFragment(fragment) {
	if (fragment.length === 0 || fragment === "#") return "";
	if (!fragment.startsWith("#")) return void 0;
	const encoded = fragment.slice(1);
	try {
		if (encodeURI(encoded).replace(/%25/g, "%").replace(/#/g, "%23") !== encoded) return void 0;
		const pointer = decodeURIComponent(encoded);
		return pointer.startsWith("/") && !/~(?:[^01]|$)/.test(pointer) ? pointer : void 0;
	} catch {
		return;
	}
}
function transformSchema(node, transform) {
	return walk(node, false, true);
	function walk(node, inheritedResource, isRoot = false) {
		if (!isObject(node)) return node;
		const inEmbeddedResource = inheritedResource || !isRoot && createsResource(node.$id);
		const out = {};
		for (const key of Object.keys(node)) {
			const value = node[key];
			let transformed = value;
			switch (getSubschemaKind(key)) {
				case "map":
					transformed = mapObject(value, (value) => walk(value, inEmbeddedResource)) ?? value;
					break;
				case "array":
					transformed = Array.isArray(value) ? value.map((value) => walk(value, inEmbeddedResource)) : value;
					break;
				case "schema": transformed = walk(value, inEmbeddedResource);
			}
			assignProperty(out, key, transformed);
		}
		transform(out, inEmbeddedResource);
		return out;
	}
}
function rewriteRefs(schema, rewrite) {
	return transformSchema(schema, (schema) => {
		rewriteSchemaRef(schema, rewrite);
	});
}
function rewriteSchemaRef(schema, rewrite) {
	if (typeof schema.$ref === "string") assignProperty(schema, "$ref", rewrite(schema.$ref, "$ref"));
	if (typeof schema.$dynamicRef === "string") assignProperty(schema, "$dynamicRef", rewrite(schema.$dynamicRef, "$dynamicRef"));
}
function mapObject(value, f) {
	if (!isObject(value)) return void 0;
	const out = {};
	for (const key of Object.keys(value)) assignProperty(out, key, f(value[key], key));
	return out;
}
function createsResource(id) {
	return typeof id === "string" && id.length > 0 && id[0] !== "#";
}
const PRE_2020_TO_2020_COLLISIONS = [
	"$anchor",
	"$defs",
	"$dynamicAnchor",
	"$dynamicRef",
	"$vocabulary",
	"contentSchema",
	"dependentRequired",
	"dependentSchemas",
	"maxContains",
	"minContains",
	"prefixItems",
	"unevaluatedItems",
	"unevaluatedProperties"
];
[...PRE_2020_TO_2020_COLLISIONS];
[...PRE_2020_TO_2020_COLLISIONS];
function toCodecJson$1(schema) {
	return makeWrapper(toCodecJsonAST(schema.ast), schema);
}
const toCodecJsonAST = makeCodecDerivation(toCodecJsonASTStep);
function makeCodecDerivation(step, options) {
	const deriveBody = memoize((owner) => {
		const body = replaceContext(owner, void 0);
		const out = step(body, recur);
		return out === body ? null : out;
	});
	const recur = applyToSelfOrLastLinkEncodingIdempotent((ast) => {
		const derived = deriveBody(getContextOwner(ast));
		if (derived === null) return ast;
		const out = replaceContext(derived, ast.context);
		return ast.context === void 0 ? out : replaceContextLastLink(out, withoutConstructorDefault(ast.context));
	}, options);
	return recur;
}
function withoutConstructorDefault(context) {
	return context.constructorDefault === void 0 ? context : new Context(context.isOptional, context.isMutable, void 0, context.annotations);
}
function validateCanonicalObjectPropertyNames(ast) {
	if (ast.propertySignatures.some((ps) => typeof ps.name !== "string")) throw new globalThis.Error("Objects property names must be strings", { cause: ast });
}
function makeReorder(getPriority) {
	return (types) => {
		const sortedTypes = [...types].sort((a, b) => getPriority(toEncoded$1(a)) - getPriority(toEncoded$1(b)));
		if (!sortedTypes.some((ast, index) => ast !== types[index])) return types;
		return sortedTypes;
	};
}
const toCodecJsonReorder = makeReorder((ast) => {
	switch (ast._tag) {
		case "BigInt":
		case "Symbol":
		case "UniqueSymbol": return 0;
		default: return 1;
	}
});
function toCodecJsonASTStep(ast, recur) {
	switch (ast._tag) {
		case "Declaration": {
			const getLink = ast.annotations?.toCodecJson ?? ast.annotations?.toCodec;
			if (!isFunction(getLink)) return replaceEncoding(ast, [unknownToJson]);
			const link = getLink(ast.typeParameters.map((tp) => makeSchema(toEncoded$1(tp))));
			return link === void 0 ? ast : replaceEncoding(ast, [mapLink(link, recur)]);
		}
		case "Unknown": return replaceEncoding(ast, [unknownToJson]);
		case "ObjectKeyword": return replaceEncoding(ast, [objectKeywordToJson]);
		case "Undefined":
		case "Void":
		case "Literal":
		case "Number": return ast.toCodecJson();
		case "UniqueSymbol":
		case "Symbol":
		case "BigInt": return ast.toCodecStringTree();
		case "Objects":
			validateCanonicalObjectPropertyNames(ast);
			return ast.recur(recur, parameterFromString);
		case "Union": {
			const sortedTypes = toCodecJsonReorder(ast.types);
			if (sortedTypes !== ast.types) return new Union$1(sortedTypes, ast.options, ast.annotations, ast.checks, ast.encoding, ast.context, ast.encodingChecks).recur(recur);
			return ast.recur(recur);
		}
		case "Arrays":
		case "Suspend": return ast.recur(recur);
	}
	return ast;
}
function toCodecStringTree$1(schema) {
	return makeWrapper(toCodecStringTreeAST(schema.ast), schema);
}
const toStringTreeReorder = makeReorder((ast) => {
	switch (ast._tag) {
		case "Null":
		case "Boolean":
		case "Number":
		case "BigInt":
		case "Symbol":
		case "UniqueSymbol": return 0;
		default: return 1;
	}
});
function toCodecStringTreeASTStep(ast, recur, onMissingAnnotation) {
	switch (ast._tag) {
		case "Declaration": {
			const typeParameters = ast.typeParameters.map((tp) => makeSchema(recur(toEncoded$1(tp))));
			const getStringTreeLink = ast.annotations?.toCodecStringTree;
			if (isFunction(getStringTreeLink)) {
				const link = getStringTreeLink(typeParameters);
				if (link === void 0) return ast;
				return replaceEncoding(ast, [mapLink(link, recur)]);
			}
			const getJsonLink = ast.annotations?.toCodecJson;
			const jsonLink = isFunction(getJsonLink) ? getJsonLink(typeParameters) : void 0;
			const getLink = jsonLink === void 0 ? ast.annotations?.toCodec : void 0;
			const link = jsonLink ?? (isFunction(getLink) ? getLink(typeParameters) : void 0);
			return link === void 0 ? onMissingAnnotation(ast) : replaceEncoding(ast, [mapLink(link, recur)]);
		}
		case "Null": return replaceEncoding(ast, [nullToString]);
		case "Boolean": return replaceEncoding(ast, [booleanToString]);
		case "Unknown":
		case "ObjectKeyword": return replaceEncoding(ast, [unknownToStringTree]);
		case "Enum":
		case "Number":
		case "Literal":
		case "UniqueSymbol":
		case "Symbol":
		case "BigInt": return ast.toCodecStringTree();
		case "Objects":
			validateCanonicalObjectPropertyNames(ast);
			return ast.recur(recur, parameterFromString);
		case "Union": {
			const sortedTypes = toStringTreeReorder(ast.types);
			if (sortedTypes !== ast.types) return new Union$1(sortedTypes, ast.options, ast.annotations, ast.checks, ast.encoding, ast.context, ast.encodingChecks).recur(recur);
			return ast.recur(recur);
		}
		case "Arrays":
		case "Suspend": return ast.recur(recur);
	}
	return ast;
}
const nullToString = new Link(new Literal$1("null"), new Transformation(transform$1(() => null), transform$1(() => "null")));
const booleanToString = new Link(new Union$1([new Literal$1("true"), new Literal$1("false")]), new Transformation(transform$1((s) => s === "true"), String$4()));
const arrayFromSingleTransformation = new Transformation(transform$1((input) => typeof input === "string" ? [input] : input), passthrough$2());
const isCodecArrayFromSingleLink = (link) => link.transformation === arrayFromSingleTransformation;
const toCodecStringTreeAST = makeCodecDerivation((ast, recur) => toCodecStringTreeASTStep(ast, recur, (ast) => {
	throw new globalThis.Error("Missing structural codec for StringTree", { cause: ast });
}), { stopAt: isCodecArrayFromSingleLink });
globalThis.RegExp;
const escape = (string) => string.replace(/[/\\^$*+?.()|[\]{}]/g, "\\$&");
function errorWithPath(message, path) {
	if (path.length > 0) message += `\n  at ${formatPath(path)}`;
	return new Error(message);
}
function formatDefinitionReference(key) {
	return `#/$defs/${formatUriFragmentToken(key)}`;
}
const jsonSchemaAnnotationExcludedKeys = new Set([
	...annotationExcludedKeys,
	IDENTIFIER_FALLBACK_KEY,
	...jsonSchemaAnnotationKeys
]);
function collectJsonSchemaAnnotations(annotations, options) {
	if (annotations === void 0) return void 0;
	const out = {};
	for (const key of [
		"title",
		"description",
		"format",
		"contentEncoding",
		"contentMediaType"
	]) {
		const value = annotations[key];
		if (typeof value === "string") out[key] = value;
	}
	for (const key of ["readOnly", "writeOnly"]) {
		const value = annotations[key];
		if (typeof value === "boolean") out[key] = value;
	}
	const expected = annotations.expected;
	if (out.description === void 0 && options?.generateDescriptions === true && typeof expected === "string") out.description = expected;
	const defaultValue = annotations.default;
	if (isJson(defaultValue)) out.default = defaultValue;
	const examples = annotations.examples;
	if (Array.isArray(examples) && isJson(examples)) out.examples = examples;
	const contentSchema = annotations.contentSchema;
	if (isJson(contentSchema)) out.contentSchema = contentSchema;
	if (options?.includeAnnotationKey !== void 0) for (const [key, value] of Object.entries(annotations)) {
		if (jsonSchemaAnnotationExcludedKeys.has(key) || !options.includeAnnotationKey(key)) continue;
		if (isJson(value)) assignProperty(out, key, value);
	}
	return Object.keys(out).length === 0 ? void 0 : out;
}
function extractJsonSchemaNumberType(schema) {
	let type = schema.type === "number" || schema.type === "integer" ? schema.type : void 0;
	let out = schema;
	if (type !== void 0) {
		out = { ...schema };
		delete out.type;
	}
	if (Array.isArray(out.allOf)) {
		const members = [];
		let changed = false;
		for (const member of out.allOf) {
			const extracted = extractJsonSchemaNumberType(member);
			if (extracted.type !== void 0) {
				changed = true;
				if (type === void 0 || extracted.type === "integer") type = extracted.type;
			}
			if (Object.keys(extracted.schema).length > 0) members.push(extracted.schema);
		}
		if (changed) {
			const { allOf: _, ...rest } = out;
			out = members.length === 0 ? rest : {
				...rest,
				allOf: members
			};
		}
	}
	return {
		type,
		schema: out
	};
}
function isJsonSchemaNumberEncoding(schema) {
	if (!Array.isArray(schema.anyOf) || schema.anyOf.length !== 2 || schema.anyOf[0]?.type !== "number") return false;
	const special = schema.anyOf[1];
	return special?.type === "string" && Array.isArray(special.enum) && special.enum.length === 3 && special.enum.includes("NaN") && special.enum.includes("Infinity") && special.enum.includes("-Infinity");
}
const inlineableCheckKeywords = "|type|format|pattern|multipleOf|minimum|maximum|exclusiveMinimum|exclusiveMaximum|minLength|maxLength|minItems|maxItems|uniqueItems|minProperties|maxProperties|propertyNames|";
function hasOnlyKeywords(schema, allowed) {
	return Object.keys(schema).every((key) => allowed.includes(`|${key}|`));
}
function hasNoCollisions(left, rightKeys) {
	return typeof left.$ref !== "string" && rightKeys.every((key) => !Object.hasOwn(left, key));
}
const lowerBoundKeywords = "|minimum|exclusiveMinimum|minLength|minItems|minProperties|";
const upperBoundKeywords = "|maximum|exclusiveMaximum|maxLength|maxItems|maxProperties|";
function mergeInlineCheck(left, right, rightKeys) {
	if (typeof left.$ref === "string") return void 0;
	const out = {
		...left,
		...right
	};
	for (const key of rightKeys) {
		if (!Object.hasOwn(left, key)) continue;
		const a = left[key];
		const b = right[key];
		if (typeof a !== "number" || typeof b !== "number") return void 0;
		if (lowerBoundKeywords.includes(`|${key}|`)) out[key] = Math.max(a, b);
		else if (upperBoundKeywords.includes(`|${key}|`)) out[key] = Math.min(a, b);
		else return void 0;
	}
	if (typeof out.minimum === "number" && typeof out.exclusiveMinimum === "number") delete out[out.exclusiveMinimum >= out.minimum ? "minimum" : "exclusiveMinimum"];
	if (typeof out.maximum === "number" && typeof out.exclusiveMaximum === "number") delete out[out.exclusiveMaximum <= out.maximum ? "maximum" : "exclusiveMaximum"];
	return out;
}
const promotableAnnotationKeywords = "|title|description|default|examples|readOnly|writeOnly|";
const inlineableAnnotatedCheckKeywords = inlineableCheckKeywords + promotableAnnotationKeywords;
function appendJsonSchema(left, right, inlineCheck) {
	if (Object.keys(left).length === 0) return right;
	const rightKeys = Object.keys(right);
	if (rightKeys.length === 0) return left;
	const leftType = left.type === "number" || left.type === "integer" ? left.type : void 0;
	const isNumberEncoding = isJsonSchemaNumberEncoding(left);
	if (leftType !== void 0 || isNumberEncoding) {
		const extracted = extractJsonSchemaNumberType(right);
		if (extracted.type !== void 0) {
			const type = leftType === "integer" || extracted.type === "integer" ? "integer" : "number";
			const base = {
				...left,
				type
			};
			if (isNumberEncoding) delete base.anyOf;
			const extractedKeys = Object.keys(extracted.schema);
			if (extractedKeys.length === 0) return base;
			return hasOnlyKeywords(extracted.schema, promotableAnnotationKeywords) && hasNoCollisions(base, extractedKeys) ? {
				...base,
				...extracted.schema
			} : appendJsonSchema(base, extracted.schema, inlineCheck);
		}
	}
	if (inlineCheck) {
		const merged = mergeInlineCheck(left, right, rightKeys);
		if (merged !== void 0) return merged;
	}
	const members = Array.isArray(right.allOf) && rightKeys.length === 1 ? right.allOf : [right];
	if (Array.isArray(left.allOf)) return {
		...left,
		allOf: [...left.allOf, ...members]
	};
	if (typeof left.$ref === "string") return { allOf: [left, ...members] };
	return {
		...left,
		allOf: members
	};
}
function isExact(exactness, seen = new Set()) {
	if (typeof exactness === "boolean") return exactness;
	if (seen.has(exactness)) return true;
	seen.add(exactness);
	return exactness.every((dependency) => isExact(dependency, seen));
}
function isApproximateCheckOutput(output) {
	return Array.isArray(output);
}
function compileJsonSchema(representations, rootPaths, references, options) {
	const numberKeyPattern = `^(?:${FINITE_PATTERN}|Infinity|-Infinity|NaN)$`;
	const compiledDefinitions = new Map();
	const definitionAliases = new Map();
	const compiledRepresentations = new WeakMap();
	const pendingOneOf = new Map();
	const fallbackDefinitions = new Map();
	const referenceKeys = Object.keys(references);
	for (const key of referenceKeys) compileDefinition(key, ["references", key]);
	const compiledSchemas = map$2(representations, (representation, index) => recur(representation, rootPaths[index], []));
	for (const { branches, schemas } of pendingOneOf.values()) if (!isExact(branches)) {
		for (const schema of schemas) if (Array.isArray(schema.oneOf)) {
			schema.anyOf = schema.oneOf;
			delete schema.oneOf;
		}
	}
	for (const key of referenceKeys) {
		const fallback = getIdentifierFallback(references[key]);
		if (fallback === void 0) continue;
		const schema = compiledDefinitions.get(key).schema;
		const candidates = fallbackDefinitions.get(fallback);
		const match = candidates?.find((candidate) => equals(compiledDefinitions.get(candidate).schema, schema));
		if (match === void 0) {
			if (candidates === void 0) fallbackDefinitions.set(fallback, [key]);
			else candidates.push(key);
		} else definitionAliases.set(key, match);
	}
	const schemas = map$2(compiledSchemas, finalizeJsonSchema);
	const definitions = {};
	for (const key of referenceKeys) if (!definitionAliases.has(key)) assignProperty(definitions, key, finalizeJsonSchema(compiledDefinitions.get(key).schema));
	return {
		dialect: "draft-2020-12",
		schemas,
		definitions
	};
	function registerPendingOneOf(schema) {
		if (Array.isArray(schema.oneOf)) pendingOneOf.get(schema.oneOf)?.schemas.push(schema);
		return schema;
	}
	function compileAnnotatedMember(member, path, dependencies) {
		const schema = recur(member.type, [...path, "type"], dependencies);
		const annotations = collectJsonSchemaAnnotations(member.annotations, options);
		return annotations === void 0 ? schema : registerPendingOneOf(appendJsonSchema(schema, annotations));
	}
	function compileDefinition(key, path) {
		if (!Object.hasOwn(references, key)) throw errorWithPath(`Invalid reference ${key}`, [...path, "$ref"]);
		const cached = compiledDefinitions.get(key);
		if (cached !== void 0) return cached;
		const result = {
			schema: {},
			dependencies: []
		};
		compiledDefinitions.set(key, result);
		result.schema = recur(references[key], ["references", key], result.dependencies);
		return result;
	}
	function finalizeJsonSchema(schema) {
		return rewriteRefs(schema, ($ref) => {
			const pointer = decodeUriFragment($ref);
			if (pointer === void 0) {
				if (/^#(?:\/|%2f)/i.test($ref)) throw new Error(`Invalid JSON Pointer URI fragment ${JSON.stringify($ref)}`);
				return $ref;
			}
			if (!pointer.startsWith("/$defs/")) return $ref;
			const separator = pointer.indexOf("/", 7);
			const canonical = definitionAliases.get(unescapeToken(pointer.slice(7, separator < 0 ? void 0 : separator)));
			if (canonical === void 0) return $ref;
			return $ref.replace(/^#(?:\/|%2f).*?(?:\/|%2f).*?(?=\/|%2f|$)/i, formatDefinitionReference(canonical));
		});
	}
	function getIdentifierFallback(representation) {
		if (representation._tag === "Reference") return void 0;
		const annotations = representation.checks.length === 0 ? representation.annotations : representation.checks[representation.checks.length - 1].annotations;
		return typeof annotations?.identifier !== "string" && typeof annotations?.["~identifier"] === "string" ? annotations[IDENTIFIER_FALLBACK_KEY] : void 0;
	}
	function compileCheck(check, type, path, dependencies) {
		const annotations = check.annotations;
		const callback = annotations?.toJsonSchema;
		if (callback !== void 0) {
			const result = callback({
				type,
				schemas: check.representation?.schemas?.map((schema, index) => recur(schema, [
					...path,
					"representation",
					"schemas",
					index
				], dependencies)) ?? []
			});
			const approximate = isApproximateCheckOutput(result);
			if (approximate) dependencies.push(false);
			const fragment = approximate ? result[0] : result;
			const ordinary = collectJsonSchemaAnnotations(annotations, options);
			const schema = ordinary === void 0 ? fragment : {
				...fragment,
				...ordinary
			};
			const allowed = ordinary === void 0 ? inlineableCheckKeywords : inlineableAnnotatedCheckKeywords;
			return [schema, check._tag === "Filter" && hasOnlyKeywords(schema, allowed) && (ordinary === void 0 || hasOnlyKeywords(ordinary, promotableAnnotationKeywords)) ? true : void 0];
		}
		if (check._tag === "Filter") {
			dependencies.push(false);
			return;
		}
		const schemas = check.checks.flatMap((child, index) => {
			const result = compileCheck(child, type, [
				...path,
				"checks",
				index
			], dependencies);
			return result === void 0 ? [] : [result[0]];
		});
		if (schemas.length === 0) return void 0;
		const ordinary = collectJsonSchemaAnnotations(annotations, options);
		const schema = { allOf: schemas };
		return [ordinary === void 0 ? schema : {
			...schema,
			...ordinary
		}];
	}
	function recur(representation, path, dependencies) {
		if (representation._tag === "Reference") {
			dependencies.push(compileDefinition(representation.$ref, path).dependencies);
			return { $ref: formatDefinitionReference(representation.$ref) };
		}
		const cached = compiledRepresentations.get(representation);
		if (cached !== void 0) {
			dependencies.push(cached.dependencies);
			return cached.schema;
		}
		const local = [];
		dependencies.push(local);
		let output = {
			...on(representation, path, local),
			...collectJsonSchemaAnnotations(representation.annotations, options)
		};
		if (representation._tag === "String" && representation.content !== void 0) {
			const content = representation.content;
			output.contentMediaType = content.mediaType;
			delete output.contentSchema;
			if (content.schema !== void 0) output.contentSchema = recur(content.schema, [
				...path,
				"content",
				"schema"
			], []);
		}
		for (let index = 0; index < representation.checks.length; index++) {
			const type = typeof output.type === "string" && isJsonSchemaType(output.type) ? output.type : void 0;
			const check = compileCheck(representation.checks[index], type, [
				...path,
				"checks",
				index
			], local);
			if (check !== void 0) output = appendJsonSchema(output, ...check);
		}
		compiledRepresentations.set(representation, {
			schema: output,
			dependencies: local
		});
		return registerPendingOneOf(output);
	}
	function on(representation, path, dependencies) {
		switch (representation._tag) {
			case "Any":
			case "Unknown": return {};
			case "ObjectKeyword": return { anyOf: [{ type: "object" }, { type: "array" }] };
			case "Void":
			case "Undefined":
			case "Null": return { type: "null" };
			case "BigInt": return {
				type: "string",
				allOf: [{ pattern: "^-?\\d+$" }]
			};
			case "Symbol": return {
				type: "string",
				allOf: [{ pattern: "^Symbol\\(([\\s\\S]*)\\)$" }]
			};
			case "UniqueSymbol": return globalThis.Symbol.keyFor(representation.symbol) === void 0 ? { not: {} } : {
				type: "string",
				enum: [globalThis.String(representation.symbol)]
			};
			case "Declaration":
				dependencies.push(false);
				return {};
			case "Suspend": return recur(representation.thunk, [...path, "thunk"], dependencies);
			case "Never": return { not: {} };
			case "String": return { type: "string" };
			case "Number": return { anyOf: [{ type: "number" }, {
				type: "string",
				enum: [
					"NaN",
					"Infinity",
					"-Infinity"
				]
			}] };
			case "Boolean": return { type: "boolean" };
			case "Literal": {
				const literal = representation.literal;
				return typeof literal === "bigint" ? {
					type: "string",
					enum: [globalThis.String(literal)]
				} : {
					type: typeof literal,
					enum: [literal]
				};
			}
			case "Enum": {
				const types = representation.enums.map(([title, literal]) => ({
					type: typeof literal,
					enum: [literal],
					title
				}));
				return types.length === 0 ? { not: {} } : { anyOf: types };
			}
			case "TemplateLiteral": {
				const { exact, pattern } = getTemplateLiteralPattern(representation.parts);
				if (!exact) dependencies.push(false);
				return {
					type: "string",
					pattern
				};
			}
			case "Arrays": {
				const out = { type: "array" };
				let minItems = representation.elements.length;
				const prefixItems = representation.elements.map((element, index) => {
					if (element.isOptional) minItems--;
					return compileAnnotatedMember(element, [
						...path,
						"elements",
						index
					], dependencies);
				});
				if (prefixItems.length > 0) {
					out.prefixItems = prefixItems;
					out.maxItems = representation.elements.length;
					if (minItems > 0) out.minItems = minItems;
				} else out.items = false;
				if (representation.rest.length === 1) {
					delete out.maxItems;
					const rest = recur(representation.rest[0], [
						...path,
						"rest",
						0
					], dependencies);
					if (Object.keys(rest).length > 0) out.items = rest;
					else delete out.items;
				} else if (representation.rest.length > 1) {
					delete out.maxItems;
					delete out.items;
					out.minItems = minItems + representation.rest.length - 1;
					dependencies.push(false);
				}
				return out;
			}
			case "Objects": return compileObjects(representation, path, dependencies);
			case "Union": {
				const branches = [];
				const types = representation.types.map((type, index) => recur(type, [
					...path,
					"types",
					index
				], branches));
				dependencies.push(branches);
				if (types.length === 0) return { not: {} };
				if (representation.options?.mode === "oneOf") {
					pendingOneOf.set(types, {
						branches,
						schemas: []
					});
					return { oneOf: types };
				}
				if (types.length > 1) {
					const compacted = compactEnums(types);
					if (compacted !== void 0) return compacted;
				}
				return { anyOf: types.flatMap((type) => Array.isArray(type.anyOf) && Object.keys(type).length === 1 ? type.anyOf : [type]) };
			}
		}
	}
	function compileObjects(representation, path, dependencies) {
		const { indexSignatures, propertySignatures } = representation;
		if (propertySignatures.length === 0 && indexSignatures.length === 0) return { not: { type: "null" } };
		const out = { type: "object" };
		const properties = {};
		const required = [];
		for (const [index, property] of propertySignatures.entries()) {
			const propertyPath = [
				...path,
				"propertySignatures",
				index
			];
			if (typeof property.name !== "string") throw errorWithPath("Objects property names must be strings", [...propertyPath, "name"]);
			assignProperty(properties, property.name, compileAnnotatedMember(property, propertyPath, dependencies));
			if (!property.isOptional) required.push(property.name);
		}
		if (propertySignatures.length > 0) out.properties = properties;
		if (required.length > 0) out.required = required;
		const indexes = indexSignatures.map((signature, index) => {
			const indexPath = [
				...path,
				"indexSignatures",
				index
			];
			const schema = recur(signature.type, [...indexPath, "type"], dependencies);
			const type = equals(schema, { not: {} }) ? false : schema;
			const patterns = getParameterPatterns(signature.parameter, [...indexPath, "parameter"], new Set());
			if (patterns === void 0) dependencies.push(false);
			return {
				type,
				patterns
			};
		});
		const patternProperties = {};
		for (const { patterns, type } of indexes) for (const pattern of patterns ?? []) {
			const previous = patternProperties[pattern];
			assignProperty(patternProperties, pattern, previous === void 0 ? type : previous === false || type === false ? false : registerPendingOneOf(appendJsonSchema(previous, type)));
		}
		const hasPatternProperties = Object.keys(patternProperties).length > 0;
		if (hasPatternProperties) out.patternProperties = patternProperties;
		const additionalPropertySchemas = indexes.filter(({ patterns }) => patterns?.length === 0).map(({ type }) => type);
		const hasUnrepresentableIndexPattern = indexes.some(({ patterns }) => patterns === void 0);
		if (hasUnrepresentableIndexPattern && options?.onExcessProperty === "error") {
			const propertyNames = [];
			if (propertySignatures.length > 0) propertyNames.push({ enum: Object.keys(properties) });
			for (const [index, signature] of indexSignatures.entries()) propertyNames.push(getPropertyNameSchema(signature.parameter, [
				...path,
				"indexSignatures",
				index,
				"parameter"
			], dependencies, new Set()));
			out.propertyNames = propertyNames.length === 1 ? propertyNames[0] : { anyOf: propertyNames };
			const values = indexes.map(({ type }) => type);
			out.additionalProperties = values.length === 1 ? values[0] : { anyOf: values };
			if (additionalPropertySchemas.length > 0) out.allOf = additionalPropertySchemas.map((type) => ({
				type: "object",
				additionalProperties: type
			}));
		} else if (additionalPropertySchemas.length === 0) out.additionalProperties = hasUnrepresentableIndexPattern || options?.onExcessProperty !== "error";
		else if (additionalPropertySchemas.length === 1 && propertySignatures.length === 0 && !hasPatternProperties) out.additionalProperties = additionalPropertySchemas[0];
		else out.allOf = additionalPropertySchemas.map((type) => ({
			type: "object",
			additionalProperties: type
		}));
		if (typeof out.additionalProperties === "object" && out.additionalProperties !== null && Object.keys(out.additionalProperties).length === 0) delete out.additionalProperties;
		return out;
	}
	function getPropertyNameSchema(parameter, path, dependencies, seenReferences) {
		switch (parameter._tag) {
			case "Number": return {
				type: "string",
				pattern: numberKeyPattern
			};
			case "Reference":
				if (seenReferences.has(parameter.$ref)) return { type: "string" };
				return getPropertyNameSchema(references[parameter.$ref], ["references", parameter.$ref], dependencies, new Set(seenReferences).add(parameter.$ref));
			case "Union": return { anyOf: parameter.types.map((type) => getPropertyNameSchema(type, path, dependencies, seenReferences)) };
			default: return recur(parameter, path, dependencies);
		}
	}
	function getParameterPatterns(parameter, path, seenReferences) {
		switch (parameter._tag) {
			case "Reference": {
				compileDefinition(parameter.$ref, path);
				if (seenReferences.has(parameter.$ref)) return void 0;
				const next = new Set(seenReferences).add(parameter.$ref);
				return getParameterPatterns(references[parameter.$ref], ["references", parameter.$ref], next);
			}
			case "String": {
				if (parameter.checks.length === 0) return [];
				if (parameter.checks.length !== 1 || parameter.checks[0]._tag !== "Filter" || parameter.checks[0].annotations?.toJsonSchema === void 0) return;
				const dependencies = [];
				const schema = recur(parameter, path, dependencies);
				if (!isExact(dependencies)) return void 0;
				return schema.type === "string" && typeof schema.pattern === "string" && hasOnlyKeywords(schema, "|type|pattern|title|description|default|examples|readOnly|writeOnly|") ? [schema.pattern] : void 0;
			}
			case "TemplateLiteral": {
				if (parameter.checks.length > 0) return void 0;
				const { exact, pattern } = getTemplateLiteralPattern(parameter.parts);
				return exact ? [pattern] : void 0;
			}
			case "Union": {
				if (parameter.types.length === 0 || parameter.checks.length > 0 || parameter.options?.mode === "oneOf") return;
				const patterns = [];
				for (let index = 0; index < parameter.types.length; index++) {
					const memberPatterns = getParameterPatterns(parameter.types[index], [
						...path,
						"types",
						index
					], seenReferences);
					if (memberPatterns === void 0) return void 0;
					if (memberPatterns.length === 0) return [];
					patterns.push(...memberPatterns);
				}
				return patterns;
			}
			case "Number": return parameter.checks.length === 0 ? [numberKeyPattern] : void 0;
			default: throw errorWithPath(`Invalid index signature parameter ${parameter._tag}`, path);
		}
	}
	function getTemplateLiteralPattern(parts) {
		const activeReferences = new Set();
		let exact = true;
		return {
			pattern: `^${parts.map(getPartPattern).join("")}$`,
			exact
		};
		function getPartPattern(part) {
			if (part._tag !== "Reference" && part.checks.length > 0) exact = false;
			switch (part._tag) {
				case "Reference": {
					if (!Object.hasOwn(references, part.$ref)) throw errorWithPath(`Invalid reference ${part.$ref}`, []);
					if (activeReferences.has(part.$ref)) throw errorWithPath(`Invalid recursive TemplateLiteral part ${part.$ref}`, []);
					activeReferences.add(part.$ref);
					const pattern = getPartPattern(references[part.$ref]);
					activeReferences.delete(part.$ref);
					return pattern;
				}
				case "Literal": return getLiteralPattern(part.literal);
				case "Enum": return getAlternationPattern(part.enums.map(([_, value]) => getLiteralPattern(value)));
				case "String": return STRING_PATTERN;
				case "Number": return FINITE_PATTERN;
				case "BigInt": return "-?\\d+";
				case "TemplateLiteral": return part.parts.map(getPartPattern).join("");
				case "Union":
					if (part.types.length > 0 && part.options?.mode === "oneOf") exact = false;
					return getAlternationPattern(part.types.map(getPartPattern));
				default: throw errorWithPath(`Invalid TemplateLiteral part ${part._tag}`, []);
			}
		}
	}
}
function getLiteralPattern(value) {
	return escape(globalThis.String(value));
}
function getAlternationPattern(patterns) {
	return patterns.length === 0 ? "(?!)" : `(?:${patterns.join("|")})`;
}
function isJsonSchemaType(input) {
	return input === "string" || input === "number" || input === "boolean" || input === "array" || input === "object" || input === "null" || input === "integer";
}
function compactEnums(schemas) {
	let sharedType = void 0;
	const values = [];
	for (const schema of schemas) {
		if (Object.keys(schema).length !== 2 || schema.type === void 0 || !Array.isArray(schema.enum) || schema.enum.length === 0) return;
		if (sharedType === void 0) sharedType = schema.type;
		else if (schema.type !== sharedType) return void 0;
		for (const value of schema.enum) {
			if (values.includes(value)) return void 0;
			values.push(value);
		}
	}
	return {
		type: sharedType,
		enum: values
	};
}
function toJsonSchemaDocument$1(document, options) {
	const output = compileJsonSchema([document.representation], [["representation"]], document.references, options);
	return {
		dialect: output.dialect,
		schema: output.schemas[0],
		definitions: output.definitions
	};
}
const defaultReferencePolicy = ({ identifier }) => identifier;
function annotationsField(annotations) {
	return annotations === void 0 ? void 0 : { annotations };
}
function toRepresentation(ast, options) {
	const { references, representations } = toRepresentations([ast], options);
	return {
		representation: representations[0],
		references
	};
}
function toRepresentations(asts, options) {
	const references = {};
	const usedReferences = new Set();
	const candidates = new Map();
	for (const ast of asts) visit(ast);
	const referencePolicy = options?.referencePolicy ?? defaultReferencePolicy;
	for (const variants of candidates.values()) for (const candidate of variants) {
		const requestedReference = referencePolicy({
			ast: candidate.ast,
			occurrences: candidate.occurrences,
			identifier: candidate.identifier
		});
		if (requestedReference !== void 0) candidate.reference = getReference(requestedReference, requestedReference === candidate.identifier || !requestedReference.endsWith("_") ? "_" : "");
		else if (candidate.isRecursive) candidate.reference = getReference(`${candidate.ast._tag}_`, "");
	}
	return {
		representations: map$2(asts, recur),
		references
	};
	function getReference(prefix, separator) {
		let candidate = prefix;
		let suffix = 0;
		while (usedReferences.has(candidate)) candidate = `${prefix}${separator}${++suffix}`;
		usedReferences.add(candidate);
		return candidate;
	}
	function annotateReference(ast, candidate, reference) {
		const fallback = candidate.fallback;
		if (fallback !== void 0) return resolveIdentifierFallback(ast) === fallback ? ast : annotate(ast, { [IDENTIFIER_FALLBACK_KEY]: fallback });
		return reference === candidate.identifier ? ast : annotate(ast, { identifier: reference });
	}
	function getCandidate(input, encodingLength = input.encoding?.length ?? 0) {
		let ast = input;
		let content;
		while (ast.encoding !== void 0 && encodingLength > 0) {
			const last = ast.encoding[encodingLength - 1];
			if (last.to.encoding === void 0 && last.to._tag === "String") {
				const metadata = getContent(last.transformation.encode);
				if (metadata !== void 0) content = {
					mediaType: metadata.mediaType,
					schema: metadata.preserveSchema ? getCandidate(ast, encodingLength - 1) : void 0
				};
			}
			ast = last.to;
			encodingLength = ast.encoding?.length ?? 0;
		}
		const owner = getContextOwner(ast);
		let identifier = resolveIdentifier(ast);
		const fallback = identifier === void 0 ? (ast !== input ? resolveIdentifier(input) : void 0) ?? resolveIdentifierFallback(ast) : void 0;
		if (fallback !== void 0) identifier = `${fallback}Encoded`;
		let variants = candidates.get(owner);
		if (variants === void 0) {
			variants = [];
			candidates.set(owner, variants);
		}
		let candidate = variants.find((candidate) => candidate.identifier === identifier && candidate.content?.mediaType === content?.mediaType && candidate.content?.schema === content?.schema);
		if (candidate === void 0) {
			candidate = {
				ast: owner,
				identifier,
				fallback,
				content,
				occurrences: 0
			};
			variants.push(candidate);
		}
		return candidate;
	}
	function visit(input) {
		visitCandidate(getCandidate(input));
		return input;
	}
	function visitCandidate(candidate) {
		const ast = candidate.ast;
		candidate.occurrences++;
		if (candidate.visiting) {
			candidate.isRecursive = true;
			return;
		}
		if (candidate.occurrences > 1) return;
		candidate.visiting = true;
		if (candidate.content?.schema !== void 0) visitCandidate(candidate.content.schema);
		visitChecks(ast.checks);
		switch (ast._tag) {
			default:
				if ("recur" in ast) ast.recur(visit);
				break;
			case "TemplateLiteral":
				ast.parts.forEach(visit);
				break;
			case "Suspend": visit(ast.thunk());
		}
		candidate.visiting = false;
	}
	function visitChecks(checks) {
		checks?.forEach((check) => {
			check.annotations?.representation?.schemas?.forEach((schema) => visit(toType(schema)));
			if (check._tag === "FilterGroup") visitChecks(check.checks);
		});
	}
	function recur(input) {
		return recurCandidate(getCandidate(input));
	}
	function recurCandidate(candidate) {
		const ast = candidate.ast;
		const reference = candidate.reference;
		if (reference !== void 0) {
			if (!candidate.emitted) {
				candidate.emitted = true;
				const representation = on(candidate.identifier === void 0 ? ast : annotateReference(ast, candidate, reference), candidate.content);
				assignProperty(references, reference, representation);
			}
			return {
				_tag: "Reference",
				$ref: reference
			};
		}
		return on(ast, candidate.content);
	}
	function on(ast, content) {
		const common = {
			checks: ast.checks?.map(fromCheck) ?? [],
			...ast._tag === "Declaration" ? fromAnnotations(ast.annotations) : annotationsField(ast.annotations)
		};
		switch (ast._tag) {
			case "Declaration": return {
				_tag: ast._tag,
				typeParameters: ast.typeParameters.map(recur),
				...common
			};
			default: return {
				_tag: ast._tag,
				...content === void 0 ? void 0 : { content: {
					mediaType: content.mediaType,
					...content.schema === void 0 ? void 0 : { schema: recurCandidate(content.schema) }
				} },
				...common
			};
			case "Literal": return {
				_tag: ast._tag,
				literal: ast.literal,
				...common
			};
			case "UniqueSymbol": return {
				_tag: ast._tag,
				symbol: ast.symbol,
				...common
			};
			case "Enum": return {
				_tag: ast._tag,
				enums: ast.enums,
				...common
			};
			case "TemplateLiteral": return {
				_tag: ast._tag,
				parts: ast.parts.map(recur),
				...common
			};
			case "Arrays": return {
				_tag: ast._tag,
				elements: ast.elements.map((element) => {
					const projected = getLastEncoding(element);
					const annotations = projected.context?.annotations;
					return {
						isOptional: isOptional(projected),
						type: recur(element),
						...annotationsField(annotations)
					};
				}),
				rest: ast.rest.map(recur),
				...common
			};
			case "Objects": return {
				_tag: ast._tag,
				propertySignatures: ast.propertySignatures.map((property) => {
					const projected = getLastEncoding(property.type);
					const annotations = projected.context?.annotations;
					return {
						name: property.name,
						type: recur(property.type),
						isOptional: isOptional(projected),
						isMutable: isMutable(projected),
						...annotationsField(annotations)
					};
				}),
				indexSignatures: ast.indexSignatures.map((index) => ({
					parameter: recur(index.parameter),
					type: recur(index.type)
				})),
				...common
			};
			case "Union": return {
				_tag: ast._tag,
				types: ast.types.map(recur),
				...ast.options === void 0 ? {} : { options: ast.options },
				...common
			};
			case "Suspend": return {
				_tag: ast._tag,
				...common,
				checks: [],
				thunk: recur(ast.thunk())
			};
		}
	}
	function fromCheck(check) {
		return {
			...check._tag === "Filter" ? {
				_tag: check._tag,
				aborted: check.aborted
			} : {
				_tag: check._tag,
				checks: map$2(check.checks, fromCheck)
			},
			...fromAnnotations(check.annotations, true)
		};
	}
	function fromAnnotations(annotations, projectSchemas = false) {
		if (annotations === void 0) return void 0;
		const { representation, ...ordinary } = annotations;
		const projected = projectSchemas && representation?.schemas !== void 0 ? {
			...representation,
			schemas: representation.schemas.map((schema) => recur(toType(schema)))
		} : representation;
		return {
			...projected === void 0 ? void 0 : { representation: projected },
			...Object.keys(ordinary).length === 0 ? void 0 : { annotations: ordinary }
		};
	}
}
const lambda = (f) => f;
const SchemaErrorTypeId = "~effect/Schema/SchemaError";
function isSchemaError$1(u) {
	return hasProperty(u, "~effect/Schema/SchemaError") && u["~effect/Schema/SchemaError"] === "~effect/Schema/SchemaError";
}
const TypeId$7 = "~effect/net/NetAddress";
const ipv4Value = (self) => self.value;
const ipv6Words = (self) => self;
var NetAddressError = class extends TaggedError$1("NetAddressError") {};
const isAddress = (u) => hasProperty(u, TypeId$7);
const isIpv4Address = (u) => isAddress(u) && u._tag === "Ipv4Address";
const isIpv6Address = (u) => isAddress(u) && u._tag === "Ipv6Address";
const isInetAddressV4 = (u) => isAddress(u) && u._tag === "InetAddressV4";
const isInetAddressV6 = (u) => isAddress(u) && u._tag === "InetAddressV6";
const isUnixPathAddress = (u) => isAddress(u) && u._tag === "UnixPathAddress";
const Ipv4Proto = {
	...BaseProto,
	_tag: "Ipv4Address",
	[TypeId$7]: TypeId$7,
	[symbol$1](that) {
		return isIpv4Address(that) && ipv4Value(this) === ipv4Value(that);
	},
	[symbol]() {
		return optimize(combine(ipv4HashSeed, ipv4Value(this) | 0));
	},
	toString() {
		return formatIp(this);
	},
	toJSON() {
		return this.toString();
	}
};
const Ipv6Proto = {
	...BaseProto,
	_tag: "Ipv6Address",
	[TypeId$7]: TypeId$7,
	[symbol$1](that) {
		if (!isIpv6Address(that)) return false;
		const self = ipv6Words(this);
		const other = ipv6Words(that);
		return self.w0 === other.w0 && self.w1 === other.w1 && self.w2 === other.w2 && self.w3 === other.w3;
	},
	[symbol]() {
		const self = ipv6Words(this);
		let h = combine(ipv6HashSeed, self.w0 | 0);
		h = combine(h, self.w1 | 0);
		h = combine(h, self.w2 | 0);
		return optimize(combine(h, self.w3 | 0));
	},
	toString() {
		return formatIp(this);
	},
	toJSON() {
		return this.toString();
	}
};
({ ...BaseProto });
const ipv4HashSeed = string$1("Ipv4Address");
const ipv6HashSeed = string$1("Ipv6Address");
const makeIpv4 = (value) => {
	const self = Object.create(Ipv4Proto);
	self.value = value >>> 0;
	return Object.freeze(self);
};
const makeIpv6 = (w0, w1, w2, w3) => {
	const self = Object.create(Ipv6Proto);
	self.w0 = w0 >>> 0;
	self.w1 = w1 >>> 0;
	self.w2 = w2 >>> 0;
	self.w3 = w3 >>> 0;
	return Object.freeze(self);
};
const packOctets = (a, b, c, d) => (a << 24 | b << 16 | c << 8 | d) >>> 0;
const wordToOctets = (word) => [
	word >>> 24,
	word >>> 16 & 255,
	word >>> 8 & 255,
	word & 255
];
const addressError = (input, message) => fail$1(new NetAddressError({
	input,
	message
}));
const allIntegersInRange = (values, max) => {
	for (let i = 0; i < values.length; i++) {
		const n = values[i];
		if (!Number.isInteger(n) || n < 0 || n > max) return false;
	}
	return true;
};
const ipv4FromOctets = (octets) => {
	if (!allIntegersInRange(octets, 255)) return addressError(octets, "octets must be integers from 0 through 255");
	return succeed$2(makeIpv4(packOctets(octets[0], octets[1], octets[2], octets[3])));
};
const ipv6FromSegments = (segments) => {
	if (!allIntegersInRange(segments, 65535)) return addressError(segments, "segments must be integers from 0 through 65535");
	return succeed$2(makeIpv6(segments[0] * 65536 + segments[1], segments[2] * 65536 + segments[3], segments[4] * 65536 + segments[5], segments[6] * 65536 + segments[7]));
};
const ipv4FromString = (input) => {
	const parts = input.split(".");
	if (parts.length !== 4 || parts.some((part) => !/^\d{1,3}$/.test(part))) return addressError(input, "expected exactly four decimal octets");
	if (parts.some((part) => part.length > 1 && part[0] === "0")) return addressError(input, "leading zeroes are not allowed");
	const octets = parts.map(Number);
	if (octets.some((part) => part > 255)) return addressError(input, "octets must be at most 255");
	return ipv4FromOctets([
		octets[0],
		octets[1],
		octets[2],
		octets[3]
	]);
};
const parseIpv6Segments = (input) => {
	if (input.includes("[") || input.includes("]") || input.includes("%")) return addressError(input, "brackets and zone identifiers are not valid in a bare IPv6 address");
	const halves = input.split("::");
	if (halves.length > 2) return addressError(input, "only one compression marker is allowed");
	const head = halves[0] === "" ? [] : halves[0].split(":");
	const tail = halves.length === 2 && halves[1] !== "" ? halves[1].split(":") : [];
	if (head.some((part) => part === "") || tail.some((part) => part === "")) return addressError(input, "empty segments are only valid in the compression marker");
	const trailing = tail.length > 0 ? tail[tail.length - 1] : head.length > 0 ? head[head.length - 1] : "";
	let embedded;
	if (trailing.includes(".")) {
		if (halves.length === 2 && tail.length === 0) return addressError(input, "embedded IPv4 syntax must be trailing");
		const parsed = map$5(ipv4FromString(trailing), (address) => {
			const value = ipv4Value(address);
			return [value >>> 16, value & 65535];
		});
		if (isFailure(parsed)) return parsed;
		embedded = parsed.success;
		if (tail.length > 0) tail.pop();
		else head.pop();
	}
	const explicit = head.length + tail.length + (embedded ? 2 : 0);
	if (halves.length === 1 ? explicit !== 8 : explicit >= 8) return addressError(input, halves.length === 1 ? "expected eight segments" : "compression must replace at least one segment");
	const parse = (part) => /^[0-9a-fA-F]{1,4}$/.test(part) ? Number.parseInt(part, 16) : void 0;
	const parsedHead = head.map(parse);
	const parsedTail = tail.map(parse);
	if (parsedHead.some((part) => part === void 0) || parsedTail.some((part) => part === void 0)) return addressError(input, "segments must contain one through four hexadecimal digits");
	return succeed$2([
		...parsedHead,
		...Array(8 - explicit).fill(0),
		...parsedTail,
		...embedded ?? []
	]);
};
const ipv6FromString = (input) => {
	return flatMap$2(parseIpv6Segments(input), (segments) => ipv6FromSegments(segments));
};
const ipFromString = (input) => {
	return input.includes(":") ? ipv6FromString(input) : ipv4FromString(input);
};
const ipv4ToOctets = (self) => wordToOctets(ipv4Value(self));
const ipv6ToSegments = (self) => {
	const { w0, w1, w2, w3 } = ipv6Words(self);
	return [
		w0 >>> 16,
		w0 & 65535,
		w1 >>> 16,
		w1 & 65535,
		w2 >>> 16,
		w2 & 65535,
		w3 >>> 16,
		w3 & 65535
	];
};
const formatIp = (self) => {
	if (isIpv4Address(self)) return ipv4ToOctets(self).join(".");
	const segments = ipv6ToSegments(self);
	if (isIpv4Mapped(self)) return `::ffff:${segments[6] >> 8}.${segments[6] & 255}.${segments[7] >> 8}.${segments[7] & 255}`;
	let bestStart = -1;
	let bestLength = 0;
	let start = -1;
	for (let index = 0; index <= 8; index++) if (index < 8 && segments[index] === 0) {
		if (start === -1) start = index;
	} else if (start !== -1) {
		if (index - start > bestLength) {
			bestStart = start;
			bestLength = index - start;
		}
		start = -1;
	}
	if (bestLength < 2) return segments.map((segment) => segment.toString(16)).join(":");
	return `${segments.slice(0, bestStart).map((segment) => segment.toString(16)).join(":")}::${segments.slice(bestStart + bestLength).map((segment) => segment.toString(16)).join(":")}`;
};
const isIpv4Mapped = (self) => {
	const { w0, w1, w2 } = ipv6Words(self);
	return w0 === 0 && w1 === 0 && w2 === 65535;
};
const InetV4Proto = {
	...BaseProto,
	_tag: "InetAddressV4",
	[TypeId$7]: TypeId$7,
	[symbol$1](that) {
		return isInetAddressV4(that) && this.port === that.port && equals(this.address, that.address);
	},
	[symbol]() {
		return combine(hash(this.address), number$1(this.port));
	},
	toString() {
		return formatInet(this);
	},
	toJSON() {
		return this.toString();
	}
};
const InetV6Proto = {
	...BaseProto,
	_tag: "InetAddressV6",
	[TypeId$7]: TypeId$7,
	[symbol$1](that) {
		return isInetAddressV6(that) && this.port === that.port && this.scopeId === that.scopeId && equals(this.address, that.address);
	},
	[symbol]() {
		return combine(combine(hash(this.address), number$1(this.port)), number$1(this.scopeId));
	},
	toString() {
		return formatInet(this);
	},
	toJSON() {
		return this.toString();
	}
};
const checkPort = (port) => Number.isInteger(port) && port >= 0 && port <= 65535;
const inetAddressV4 = (address, port) => {
	if (!checkPort(port)) return addressError(address, "port must be an integer from 0 through 65535");
	const self = Object.create(InetV4Proto);
	self.address = address;
	self.port = port;
	return succeed$2(Object.freeze(self));
};
const inetAddressV6 = (address, port, options) => {
	if (!checkPort(port)) return addressError(address, "port must be an integer from 0 through 65535");
	const scopeId = options?.scopeId ?? 0;
	if (!Number.isInteger(scopeId) || scopeId < 0 || scopeId > 0xffffffff) return addressError(address, "scopeId must be an unsigned 32-bit integer");
	const self = Object.create(InetV6Proto);
	self.address = address;
	self.port = port;
	self.scopeId = scopeId;
	return succeed$2(Object.freeze(self));
};
const inetAddress = (address, port) => isIpv4Address(address) ? inetAddressV4(address, port) : inetAddressV6(address, port);
const inetAddressFromIpString = (address, port) => {
	return flatMap$2(ipFromString(address), (address) => inetAddress(address, port));
};
const formatHost$1 = (self) => formatIp(self.address) + (isInetAddressV6(self) && self.scopeId !== 0 ? `%${self.scopeId}` : "");
const formatInet = (self) => {
	const host = formatHost$1(self);
	return isInetAddressV4(self) ? `${host}:${self.port}` : `[${host}]:${self.port}`;
};
const UnixPathProto = {
	...BaseProto,
	_tag: "UnixPathAddress",
	[TypeId$7]: TypeId$7,
	[symbol$1](that) {
		return isUnixPathAddress(that) && this.path === that.path;
	},
	[symbol]() {
		return combine(string$1("UnixPathAddress"), string$1(this.path));
	},
	toString() {
		return this.path;
	},
	toJSON() {
		return this.toString();
	}
};
const unixPathAddress = (path) => {
	const self = Object.create(UnixPathProto);
	self.path = path;
	return Object.freeze(self);
};
({ ...BaseProto });
({ ...BaseProto });
const TypeId$5 = TypeId$8;
function makeDeclaration(typeParameters, run, annotations, fields) {
	return makeSchema(new Declaration(typeParameters.map(getAST), (typeParameters) => run(typeParameters.map((ast) => makeSchema(ast))), annotations), fields);
}
function declare(is, annotations) {
	return makeDeclaration([], () => (input, ast, options) => is(input) ? succeed$4(input) : fail$2(new InvalidType(ast, input, options)), annotations);
}
var SchemaError = class extends TaggedError$1("SchemaError") {
	issue;
	[SchemaErrorTypeId] = SchemaErrorTypeId;
	constructor(issue) {
		const stackTraceLimit = getStackTraceLimit();
		setStackTraceLimit(0);
		try {
			super();
			this.issue = issue;
		} finally {
			setStackTraceLimit(stackTraceLimit);
		}
	}
	get message() {
		return defaultFormatter(this.issue);
	}
	toJSON() {
		return {
			_tag: this._tag,
			message: this.message
		};
	}
	[NodeInspectSymbol]() {
		return this.toJSON();
	}
	toString() {
		return `SchemaError(${this.message})`;
	}
};
function isSchemaError(u) {
	return isSchemaError$1(u);
}
function makeSchemaError(issue) {
	return new SchemaError(issue);
}
function getSchemaErrorOrThrow(cause, message) {
	let schemaError;
	for (const reason of cause.reasons) {
		if (!isFailReason(reason) || !isSchemaError(reason.error)) throw new globalThis.Error(message, { cause });
		schemaError ??= reason.error;
	}
	if (schemaError === void 0) throw new globalThis.Error(message, { cause });
	return schemaError;
}
function runSchemaErrorSync(exit) {
	if (isSuccess(exit)) return exit.value;
	throw getSchemaErrorOrThrow(exit.cause, "Sync adapter can only throw schema errors");
}
const is = is$1;
function decodeUnknownEffect(schema, options) {
	const parser = decodeUnknownEffect$1(schema, options);
	return (input, options) => {
		return mapErrorEager(parser(input, options), makeSchemaError);
	};
}
const decodeEffect = decodeUnknownEffect;
function decodeUnknownExit(schema, options) {
	const parser = decodeUnknownExit$1(schema, options);
	return (input, options) => {
		return mapError$1(parser(input, options), makeSchemaError);
	};
}
const decodeUnknownOption = decodeUnknownOption$1;
function decodeUnknownSync(schema, options) {
	const parser = decodeUnknownExit(schema, options);
	return (input, options) => {
		return runSchemaErrorSync(parser(input, options));
	};
}
const decodeSync = decodeUnknownSync;
function encodeUnknownEffect(schema, options) {
	const parser = encodeUnknownEffect$1(schema, options);
	return (input, options) => {
		return mapErrorEager(parser(input, options), makeSchemaError);
	};
}
const encodeEffect = encodeUnknownEffect;
function encodeUnknownExit(schema, options) {
	const parser = encodeUnknownExit$1(schema, options);
	return (input, options) => {
		return mapError$1(parser(input, options), makeSchemaError);
	};
}
const encodeUnknownOption = encodeUnknownOption$1;
function encodeUnknownSync(schema, options) {
	const parser = encodeUnknownExit(schema, options);
	return (input, options) => {
		return runSchemaErrorSync(parser(input, options));
	};
}
const encodeSync = encodeUnknownSync;
const make$6 = make$7;
function isSchema(u) {
	return hasProperty(u, TypeId$5) && u[TypeId$5] === TypeId$5;
}
const optionalKey = lambda((schema) => makeWrapper(optionalKey$1(schema.ast), schema));
const optional = lambda((self) => {
	const ast = optional$1(self.ast);
	return makeLazyWrapper(ast, {
		ast,
		input: self,
		make: makeOptionalUnion,
		value: void 0
	});
});
function makeOptionalUnion(ast, self) {
	return makeUnion(replaceContext(ast, void 0), [self, Undefined]);
}
const toEncoded = lambda((schema) => makeWrapper(toEncoded$1(schema.ast), schema));
function Literal(literal) {
	return makeLiteral(new Literal$1(literal), literal);
}
function makeLiteral(ast, literal) {
	const out = makeLiteral$1(ast, {
		literal,
		transform(to) {
			return out.pipe(decodeTo(Literal(to), {
				decode: transform$1(() => to),
				encode: transform$1(() => literal)
			}));
		}
	});
	return out;
}
const Never = makeSchema(never);
const Any = makeSchema(any);
const Unknown = makeSchema(unknown);
const Null = makeSchema(null_);
const Undefined = makeSchema(undefined_);
const String$2 = makeSchema(string);
const Number$1 = makeSchema(number);
const Boolean$1 = makeSchema(boolean);
const Void = makeSchema(void_);
function Struct(fields) {
	return makeStruct(struct(fields), fields);
}
function Record$1(key, value) {
	return makeSchema(record(key.ast, value.ast), {
		key,
		value
	});
}
function Tuple(elements) {
	return makeTuple(tuple(elements), elements);
}
const noElements = [];
const ArraySchema = lambda((schema) => makeArray$1(new Arrays(false, noElements, [schema.ast]), schema));
const NonEmptyArray = lambda((schema) => makeSchema(new Arrays(false, [schema.ast], [schema.ast]), { value: schema }));
function Union(members, options) {
	return makeUnion(union(members, options), members);
}
function Literals$1(literals) {
	const members = literals.map(Literal);
	return makeSchema(union(members), {
		literals,
		members,
		mapMembers: mapLiterals,
		pick: Literals$1,
		transform(to) {
			return Union(members.map((member, index) => member.transform(to[index])));
		}
	});
}
function mapLiterals(f) {
	return Union(f(this.members));
}
const NullOr = lambda((self) => Union([self, Null]));
const UndefinedOr = lambda((self) => Union([self, Undefined]));
function check(...checks) {
	return (self) => self.check(...checks);
}
function decodeTo(to, transformation) {
	return (from) => {
		return makeDecodeTo(decodeTo$1(from.ast, to.ast, transformation ? makeTransformation(transformation) : passthrough$1()), {
			from,
			to
		});
	};
}
const TrueLiterals = Literals$1([
	"true",
	"yes",
	"on",
	"1",
	"y"
]);
const FalseLiterals = Literals$1([
	"false",
	"no",
	"off",
	"0",
	"n"
]);
const BooleanLiterals = Literals$1([...TrueLiterals.literals, ...FalseLiterals.literals]).pipe(decodeTo(Boolean$1, transform({
	decode: (value) => value === "true" || value === "yes" || value === "on" || value === "1" || value === "y",
	encode: (value) => value ? "true" : "false"
})));
function toIssueEffect(self) {
	if (effectIsExit(self) && self._tag === "Success") return self;
	return catchCause(self, (cause) => failCauseSync(() => map$4(cause, (error) => error.issue)));
}
function withDecodingDefaultKey(defaultValue, options) {
	const fallback = mapEager(toIssueEffect(defaultValue), some);
	const decode = transformOptionalEffect((input) => isSome(input) ? succeed$4(input) : fallback);
	const encode = options?.encodingStrategy === "omit" ? omit() : passthrough$2();
	return (self) => decodeTo(self, {
		decode,
		encode
	})(optionalKey(toEncoded(self)));
}
function tag(literal) {
	const inner = new Literal$1(literal);
	return makeLazyWrapper(tag$1(inner), {
		ast: inner,
		input: literal,
		make: makeLiteral,
		value: void 0
	});
}
function TaggedStruct(value, fields) {
	return Struct({
		_tag: tag(value),
		...fields
	});
}
function link() {
	return (encodeTo, transformation) => {
		return new Link(encodeTo.ast, makeTransformation(transformation));
	};
}
const makeFilter = makeFilter$1;
function makeFilterByPredicate(predicate, annotations) {
	return new Filter((input, _, options) => fromBoolean(predicate(input), input, options), annotations);
}
const Finite = makeSchema(finite);
function makeIsBetween(deriveOptions) {
	const greaterThanOrEqualTo = isGreaterThanOrEqualTo$1(deriveOptions.order);
	const greaterThan = isGreaterThan(deriveOptions.order);
	const lessThanOrEqualTo = isLessThanOrEqualTo(deriveOptions.order);
	const lessThan = isLessThan(deriveOptions.order);
	const formatter = deriveOptions.formatter ?? format$1;
	return (options, annotations) => {
		const gte = options.exclusiveMinimum ? greaterThan : greaterThanOrEqualTo;
		const lte = options.exclusiveMaximum ? lessThan : lessThanOrEqualTo;
		return makeFilterByPredicate((input) => gte(input, options.minimum) && lte(input, options.maximum), {
			expected: `a value between ${formatter(options.minimum)}${options.exclusiveMinimum ? " (excluded)" : ""} and ${formatter(options.maximum)}${options.exclusiveMaximum ? " (excluded)" : ""}`,
			arbitraryConstraint: {
				order: deriveOptions.order,
				minimum: options.minimum,
				maximum: options.maximum,
				...options.exclusiveMinimum && { exclusiveMinimum: true },
				...options.exclusiveMaximum && { exclusiveMaximum: true }
			},
			...deriveOptions.annotate?.(options),
			...annotations
		});
	};
}
function encodeNumberPayload(number) {
	if (!globalThis.Number.isFinite(number)) throw new globalThis.RangeError(`Expected a finite number, got ${format$1(number)}`);
	return number;
}
const isBetween = makeIsBetween({
	order: Number$5,
	formatter: globalThis.String,
	annotate: (options) => {
		const exclusiveMinimum = options.exclusiveMinimum ? true : void 0;
		const exclusiveMaximum = options.exclusiveMaximum ? true : void 0;
		return {
			representation: {
				id: "effect/schema/isBetween",
				payload: {
					minimum: encodeNumberPayload(options.minimum),
					maximum: encodeNumberPayload(options.maximum),
					...exclusiveMinimum && { exclusiveMinimum },
					...exclusiveMaximum && { exclusiveMaximum }
				}
			},
			toJsonSchema: () => ({
				[exclusiveMinimum ? "exclusiveMinimum" : "minimum"]: options.minimum,
				[exclusiveMaximum ? "exclusiveMaximum" : "maximum"]: options.maximum
			})
		};
	}
});
function isInt(annotations) {
	return makeFilterByPredicate(globalThis.Number.isSafeInteger, {
		expected: "an integer",
		representation: {
			id: "effect/schema/isInt",
			payload: null
		},
		toJsonSchema: () => ({
			type: "integer",
			minimum: globalThis.Number.MIN_SAFE_INTEGER,
			maximum: globalThis.Number.MAX_SAFE_INTEGER
		}),
		arbitraryConstraint: { number: "integer" },
		...annotations
	});
}
const Int$1 = Number$1.check(isInt());
function makeIsMinLength(minLength, minCodePoints, annotations) {
	return new Filter((input, _, options) => fromBoolean(input.length >= minLength, input, options), {
		expected: `a value with a length of at least ${minLength}`,
		representation: {
			id: "effect/schema/isMinLength",
			payload: { minLength }
		},
		toJsonSchema: ({ type }) => type === "string" ? minLength <= 1 ? { minLength: minCodePoints } : [{ minLength: minCodePoints }, true] : type === "array" ? { minItems: minLength } : type === void 0 ? [{
			minLength: minCodePoints,
			minItems: minLength
		}, true] : [{}, true],
		[STRUCTURAL_ANNOTATION_KEY]: true,
		arbitraryConstraint: { minLength },
		...annotations
	});
}
function isNonEmpty(annotations) {
	return makeIsMinLength(1, 1, annotations);
}
const NonEmptyString$1 = String$2.check(isNonEmpty());
const getErrorOptionsKey = (options) => (options?.includeStack === true ? 1 : 0) | (options?.excludeCause === true ? 2 : 0);
const getErrorOptions = (key) => {
	switch (key) {
		case 0: return;
		case 1: return { includeStack: true };
		case 2: return { excludeCause: true };
		case 3: return {
			includeStack: true,
			excludeCause: true
		};
	}
};
const defectSchemaCache = [];
function Defect(options) {
	const key = getErrorOptionsKey(options);
	const cached = defectSchemaCache[key];
	if (cached !== void 0) return cached;
	const schema = Json.pipe(decodeTo(Unknown, defectFromJson(getErrorOptions(key))));
	defectSchemaCache[key] = schema;
	return schema;
}
const URLString = String$2.annotate({ expected: "a string that will be decoded as a URL" });
const URL$2 = declare((u) => u instanceof globalThis.URL, {
	representation: {
		id: "effect/schema/URL",
		payload: null
	},
	expected: "URL",
	toCodecJson: () => link()(URLString, urlFromString)
});
const JsonString = String$2.annotate({ expected: "a string that will be decoded as JSON" });
function fromJsonString(schema, options) {
	return JsonString.pipe(decodeTo(schema, fromJsonString$1(options)));
}
const StringFromUriComponent = String$2.annotate({ expected: "a URI component encoded string that will be decoded as a UTF-8 string" }).pipe(decodeTo(String$2, stringFromUriComponent));
const Base64String = String$2.annotate({
	expected: "a base64 encoded string that will be decoded as Uint8Array",
	format: "byte",
	contentEncoding: "base64"
});
const Uint8Array$1 = declare((u) => u instanceof globalThis.Uint8Array, {
	representation: {
		id: "effect/schema/Uint8Array",
		payload: null
	},
	expected: "Uint8Array",
	toCodecJson: () => link()(Base64String, uint8ArrayFromBase64String)
});
function CauseReason(error, defect) {
	return makeDeclaration([error, defect], ([error, defect]) => (input, ast, options) => {
		if (!isReason(input)) return fail$2(new InvalidType(ast, input, options));
		switch (input._tag) {
			case "Fail": return mapBothEager(decodeUnknownEffect$1(error)(input.error, options), {
				onSuccess: makeFailReason,
				onFailure: (issue) => makeCompositeAtKey(ast, "error", issue, input, options)
			});
			case "Die": return mapBothEager(decodeUnknownEffect$1(defect)(input.defect, options), {
				onSuccess: makeDieReason,
				onFailure: (issue) => makeCompositeAtKey(ast, "defect", issue, input, options)
			});
			case "Interrupt": return succeed$4(input);
		}
	}, {
		representation: {
			id: "effect/schema/CauseReason",
			payload: null
		},
		expected: "Cause.Failure",
		toCodec: ([error, defect]) => link()(Union([
			Struct({
				_tag: Literal("Fail"),
				error
			}),
			Struct({
				_tag: Literal("Die"),
				defect
			}),
			Struct({
				_tag: Literal("Interrupt"),
				fiberId: UndefinedOr(Finite)
			})
		]), transform({
			decode: (e) => {
				switch (e._tag) {
					case "Fail": return makeFailReason(e.error);
					case "Die": return makeDieReason(e.defect);
					case "Interrupt": return makeInterruptReason(e.fiberId);
				}
			},
			encode: (reason) => {
				switch (reason._tag) {
					case "Fail": return {
						_tag: "Fail",
						error: reason.error
					};
					case "Die": return {
						_tag: "Die",
						defect: reason.defect
					};
					case "Interrupt": return {
						_tag: "Interrupt",
						fiberId: reason.fiberId
					};
				}
			}
		}))
	}, {
		error,
		defect
	});
}
function Cause(error, defect) {
	return makeDeclaration([error, defect], ([error, defect]) => {
		const failures = ArraySchema(CauseReason(error, defect));
		return (input, ast, options) => {
			if (!isCause(input)) return fail$2(new InvalidType(ast, input, options));
			return mapBothEager(decodeUnknownEffect$1(failures)(input.reasons, options), {
				onSuccess: fromReasons,
				onFailure: (issue) => makeCompositeAtKey(ast, "reasons", issue, input, options)
			});
		};
	}, {
		representation: {
			id: "effect/schema/Cause",
			payload: null
		},
		expected: "Cause",
		toCodec: ([error, defect]) => link()(ArraySchema(CauseReason(error, defect)), transform({
			decode: fromReasons,
			encode: ({ reasons: failures }) => failures
		}))
	}, {
		error,
		defect
	});
}
function Exit(value, error, defect) {
	return makeDeclaration([
		value,
		error,
		defect
	], ([value, error, defect]) => {
		const cause = Cause(error, defect);
		return (input, ast, options) => {
			if (!isExit(input)) return fail$2(new InvalidType(ast, input, options));
			switch (input._tag) {
				case "Success": return mapBothEager(decodeUnknownEffect$1(value)(input.value, options), {
					onSuccess: succeed$3,
					onFailure: (issue) => makeCompositeAtKey(ast, "value", issue, input, options)
				});
				case "Failure": return mapBothEager(decodeUnknownEffect$1(cause)(input.cause, options), {
					onSuccess: failCause,
					onFailure: (issue) => makeCompositeAtKey(ast, "cause", issue, input, options)
				});
			}
		};
	}, {
		representation: {
			id: "effect/schema/Exit",
			payload: null
		},
		expected: "Exit",
		toCodec: ([value, error, defect]) => link()(Union([Struct({
			_tag: Literal("Success"),
			value
		}), Struct({
			_tag: Literal("Failure"),
			cause: Cause(error, defect)
		})]), transform({
			decode: (e) => e._tag === "Success" ? succeed$3(e.value) : failCause(e.cause),
			encode: (exit) => isSuccess(exit) ? {
				_tag: "Success",
				value: exit.value
			} : {
				_tag: "Failure",
				cause: exit.cause
			}
		}))
	}, {
		value,
		error,
		defect
	});
}
const immerable = globalThis.Symbol.for("immer-draftable");
const payloadToken = {};
function makeClass(Inherited, identifier, struct$1, annotations, proto) {
	const ClassTypeId = `~effect/Schema/Class/${identifier}`;
	let node;
	let schema;
	function getClassAST(self) {
		return node ??= makeClassAST(self, struct$1, identifier, ClassTypeId, annotations);
	}
	function getClassSchema(self) {
		const ast = getClassAST(self);
		return schema ??= makeDecodeTo(ast, {
			from: struct$1,
			to: makeSchema(getContextOwner(ast))
		});
	}
	const out = class extends Inherited {
		constructor(...[input, options]) {
			const payload = options?.["~payload"];
			const value = payload?.token === payloadToken ? payload.value : struct$1.make(input ?? {}, options);
			super(value, {
				...options,
				disableChecks: true,
				"~payload": {
					token: payloadToken,
					value
				}
			});
		}
		static [TypeId$5] = TypeId$5;
		get [ClassTypeId]() {
			return ClassTypeId;
		}
		static [immerable] = true;
		static identifier = identifier;
		static fields = struct$1.fields;
		static get ast() {
			return getClassAST(this);
		}
		static pipe() {
			return pipeArguments(this, arguments);
		}
		static rebuild(ast) {
			return getClassSchema(this).rebuild(ast);
		}
		static make(input, options) {
			return makeClassSync(toType(getClassAST(this)), input ?? {}, options, (fields) => makeClassTrusted(this, fields));
		}
		static makeOption(input, options) {
			return makeOption(getClassSchema(this))(input ?? {}, options);
		}
		static makeEffect(input, options) {
			return getClassSchema(this).makeEffect(input ?? {}, options);
		}
		static annotate(annotations) {
			return this.rebuild(annotate(this.ast, annotations));
		}
		static annotateKey(annotations) {
			return this.rebuild(annotateKey(this.ast, annotations));
		}
		static check(...checks) {
			return this.rebuild(appendChecks(this.ast, checks));
		}
		static extend(identifier) {
			return (schema, annotations) => {
				const isStructExtension = isStruct(schema);
				const fields = {
					...struct$1.fields,
					...isStructExtension ? schema.fields : schema
				};
				const ast = struct(fields, struct$1.ast.checks, { identifier });
				return makeClass(this, identifier, makeStruct(isStructExtension ? appendChecks(ast, schema.ast.checks) : ast, fields), annotations, proto);
			};
		}
		static mapFields(f, options) {
			return struct$1.mapFields(f, options);
		}
	};
	Object.defineProperties(out.prototype, proto(identifier));
	return out;
}
function makeClassTrusted(self, fields) {
	return new self(fields, { "~payload": {
		token: payloadToken,
		value: fields
	} });
}
function getClassTransformation(self) {
	return new Transformation(transform$1((input) => makeClassTrusted(self, input)), passthrough$2());
}
function makeClassAST(self, from, identifier, ClassTypeId, annotations) {
	const isClassValue = (input) => input instanceof self || hasProperty(input, ClassTypeId);
	const transformation = getClassTransformation(self);
	return new Declaration([from.ast], () => (input, ast, options) => {
		return isClassValue(input) ? succeed$4(input) : fail$2(new InvalidType(ast, input, options));
	}, {
		identifier,
		[CONSTRUCTOR_ANNOTATION_KEY]: ([from]) => ({
			isConstructed: isClassValue,
			link: new Link(from, transformation)
		}),
		toCodec: ([from]) => new Link(from.ast, transformation),
		toEquivalence: ([from]) => from,
		toFormatter: ([from]) => (t) => `${self.identifier}(${from(t)})`,
		[SENTINELS_ANNOTATION_KEY]: collectSentinels(from.ast),
		...annotations
	}, void 0, [new Link(from.ast, transformation)]);
}
function isStruct(schema) {
	return isSchema(schema);
}
const Class = (identifier) => (schema, annotations) => {
	const struct = isStruct(schema) ? schema : Struct(schema);
	return makeClass(Class$2, identifier, struct, annotations, (identifier) => ({ toString: {
		value() {
			return `${identifier}(${format$1({ ...this })})`;
		},
		writable: true,
		configurable: true
	} }));
};
const Error$1 = (identifier) => (schema, annotations) => {
	const struct = isStruct(schema) ? schema : Struct(schema);
	return makeClass(Error$3, identifier, struct, annotations, (identifier) => ({ name: {
		value: identifier,
		writable: true,
		configurable: true
	} }));
};
const TaggedError = (identifier) => {
	return (tagValue, schema, annotations) => {
		const struct = isStruct(schema) ? schema.mapFields((fields) => ({
			_tag: tag(tagValue),
			...fields
		}), { unsafePreserveChecks: true }) : TaggedStruct(tagValue, schema);
		return Error$1(identifier ?? tagValue)(struct, annotations);
	};
};
function toJsonSchemaDocument(schema, options) {
	return toJsonSchemaDocument$1(toRepresentation(toCodecJsonAST(schema.ast), options), options);
}
const toCodecJson = toCodecJson$1;
const toCodecStringTree = toCodecStringTree$1;
const Json = makeSchema(Json$1);
function makeValue(value) {
	return {
		_tag: "Value",
		value
	};
}
function makeRecord(keys, value) {
	return {
		_tag: "Record",
		keys,
		value
	};
}
function makeArray(length, value) {
	return {
		_tag: "Array",
		length,
		value
	};
}
const ConfigProvider = Reference("effect/ConfigProvider", { defaultValue: () => fromEnv() });
const Proto$1 = {
	...PipeInspectableProto,
	toJSON() {
		return { _id: "ConfigProvider" };
	}
};
const identityPath = (path) => path;
function makeProvider(load, mapInput) {
	const self = Object.create(Proto$1);
	self.load = load;
	self.mapInput = mapInput;
	return self;
}
function makeSource(get, transform) {
	return makeProvider((path) => get(transform(path)), (f) => makeSource(get, (path) => f(transform(path))));
}
function make$5(get) {
	return makeSource(get, identityPath);
}
function emptyStringAsMissing(value, preserveEmptyStrings) {
	return value === "" && !preserveEmptyStrings ? void 0 : value;
}
function fromEnvRecord(env, options) {
	const preserveEmptyStrings = options?.preserveEmptyStrings === true;
	const trie = buildEnvTrie(env);
	return make$5((path) => succeed$4(nodeAtEnv(trie, env, path, preserveEmptyStrings)));
}
function fromEnv(options) {
	if (options?.env !== void 0) return fromEnvRecord(options.env, options);
	let provider;
	return make$5((path) => suspend$1(() => (provider ??= fromEnvRecord({
		...globalThis.process?.env,
		...import.meta.env
	}, options)).load(path)));
}
function buildEnvTrie(env) {
	const trie = {};
	for (const [name, value] of Object.entries(env)) {
		if (value === void 0) continue;
		const segments = name.split("_");
		let node = trie;
		for (const seg of segments) {
			const children = node.children ??= Object.create(null);
			node = children[seg] ??= {};
		}
	}
	return trie;
}
function nodeAtEnv(trie, env, path, preserveEmptyStrings) {
	const key = path.map(String).join("_");
	const leafValue = emptyStringAsMissing(Object.hasOwn(env, key) ? env[key] : void 0, preserveEmptyStrings);
	const trieNode = path.length === 0 ? trie : trieNodeAt(trie, key.split("_"));
	const children = trieNode?.children ? Object.keys(trieNode.children) : [];
	if (children.length === 0) return leafValue === void 0 ? void 0 : makeValue(leafValue);
	if (children.every(isCanonicalArrayIndex)) return makeArray(Math.max(...children.map((k) => parseInt(k, 10))) + 1, leafValue);
	return makeRecord(new Set(children), leafValue);
}
function trieNodeAt(root, segments) {
	let node = root;
	for (const segment of segments) {
		node = node.children?.[segment];
		if (!node) return void 0;
	}
	return node;
}
const TypeId$4 = "~effect/Config";
var ConfigError = class {
	_tag = "ConfigError";
	name = "ConfigError";
	cause;
	constructor(cause) {
		this.cause = cause;
		Object.defineProperty(this, "message", {
			value: cause.toString(),
			enumerable: false,
			configurable: true
		});
	}
	toString() {
		return `ConfigError(${this.message})`;
	}
};
const Proto = {
	...Prototype$1({
		label: "Config",
		evaluate(fiber) {
			return this.parse(fiber.getRef(ConfigProvider));
		}
	}),
	[TypeId$4]: TypeId$4,
	toJSON() {
		return { _id: "Config" };
	}
};
function make$4(evaluator) {
	const self = Object.create(Proto);
	self.evaluator = evaluator;
	self.parse = (provider) => flatMapEager(evaluator(provider, []), fromResult);
	return self;
}
const evaluateAt = (self, provider, pathPrefix) => self.evaluator(provider, pathPrefix);
const map = dual(2, (self, f) => {
	return make$4((provider, pathPrefix) => map$6(evaluateAt(self, provider, pathPrefix), map$5(f)));
});
const orElse = dual(2, (self, that) => {
	return make$4((provider, pathPrefix) => matchCauseEffect(evaluateAt(self, provider, pathPrefix), {
		onFailure: (cause) => {
			const error = findErrorOption(cause);
			return isSome(error) && cause.reasons.every(isFailReason) ? evaluateAt(that(error.value), provider, pathPrefix) : failCause$1(cause);
		},
		onSuccess: (resolution) => isFailure(resolution) ? evaluateAt(that(resolution.failure), provider, pathPrefix) : succeed$4(resolution)
	}));
});
function all(arg) {
	const configs = globalThis.Array.isArray(arg) ? arg : Symbol.iterator in arg ? [...arg] : arg;
	return make$4((provider, pathPrefix) => globalThis.Array.isArray(configs) ? mapEager(all$1(configs.map((config) => evaluateAt(config, provider, pathPrefix))), all$2) : mapEager(all$1(Object.fromEntries(ownEnumerableKeys(configs).map((key) => [key, evaluateAt(configs[key], provider, pathPrefix)]))), all$2));
}
const withDefault = dual(2, (self, defaultValue) => {
	return make$4((provider, pathPrefix) => mapEager(evaluateAt(self, provider, pathPrefix), (resolution) => isFailure(resolution) ? succeed$2(defaultValue) : resolution));
});
const option = (self) => self.pipe(map(some), withDefault(none()));
const isSourceError = (u) => isTagged(u, "SourceError");
const cursorToString = () => "<configuration>";
const mapReasons = (f) => (self) => catchCause(self, (cause) => failCause$1(fromReasons(cause.reasons.map(f))));
const loadCursor = (provider, path) => provider.load(path).pipe(mapReasons((reason) => isFailReason(reason) ? makeDieReason(reason.error).annotate(reasonAnnotations(reason)) : reason), mapEager((node) => ({
	provider,
	path,
	node,
	toString: cursorToString
})));
function loadChildren(cursor, keys) {
	const children = keys ?? (cursor.node?._tag === "Array" ? cursor.node : void 0);
	if (!children) return void_$3;
	const out = keys ? {} : [];
	const loop = (i) => {
		if (i < children.length) {
			const key = keys ? keys[i] : i;
			return flatMap$1(loadCursor(cursor.provider, [...cursor.path, key]), (child) => {
				if (!keys || child.node !== void 0) assignProperty(out, key, child);
				return loop(i + 1);
			});
		}
		return succeed$4(out);
	};
	return loop(0);
}
const decodeFromCursor = (ast, decode) => decodeTo$1(unknown, ast, new Transformation(transformEffect$1((input) => decode(input)), passthrough$2()));
const isScalarInput = (ast) => {
	switch (ast._tag) {
		case "Union": return ast.types.every(isScalarInput);
		case "Objects":
		case "Arrays":
		case "Suspend": return false;
		default: return true;
	}
};
const hasProviderInput = (ast, node) => {
	switch (ast._tag) {
		case "Objects": return node?._tag === "Record";
		case "Arrays": return node?._tag === "Array";
		case "Union": return ast.types.some((ast) => hasProviderInput(ast, node));
		case "Suspend": return hasProviderInput(ast.thunk(), node);
		default: return node?.value !== void 0;
	}
};
const toConfigCursorAST = memoize((root) => {
	const seen = new WeakSet();
	const recur = applyToSelfOrLastLinkEncoding((ast) => {
		seen.add(ast);
		switch (ast._tag) {
			case "Objects": return decodeFromCursor(ast.recur(recur, (ast) => ast), (cursor) => suspend$1(() => {
				if (cursor.node?._tag !== "Record") return void_$3;
				const node = cursor.node;
				const keys = new Set();
				for (const property of ast.propertySignatures) if (typeof property.name === "string") keys.add(property.name);
				if (ast.indexSignatures.length > 0) {
					const input = {};
					for (const key of node.keys) assignProperty(input, key, void 0);
					for (const is of ast.indexSignatures) for (const key of getIndexSignatureKeys(input, is.parameter)) if (typeof key === "string") keys.add(key);
				}
				return loadChildren(cursor, [...keys]);
			}));
			case "Arrays": return decodeFromCursor(ast.recur(recur), (cursor) => suspend$1(() => loadChildren(cursor)));
			case "Union":
				for (const member of ast.types) recur(member);
				if (!isScalarInput(ast)) return ast.recur(recur);
				break;
			case "Suspend": {
				const target = ast.thunk();
				if (!seen.has(target)) recur(target);
				return ast.recur(recur);
			}
			case "Declaration":
			case "Any": throw new globalThis.Error("Config.schema does not support opaque StringTree encodings", { cause: ast });
		}
		return decodeFromCursor(ast, (cursor) => succeed$4(cursor.node?.value));
	});
	return recur(root);
});
function schema(codec, path) {
	const codecStringTree = toCodecStringTree(codec);
	const encodedAst = toEncoded$1(codecStringTree.ast);
	const decodeCursor = decodeUnknownEffect$1(make$6(toConfigCursorAST(codecStringTree.ast)));
	const localPath = typeof path === "string" ? [path] : path ?? [];
	return make$4((provider, pathPrefix) => {
		const fullPath = [...pathPrefix, ...localPath];
		return loadCursor(provider, fullPath).pipe(flatMapEager((cursor) => decodeCursor(cursor).pipe(mapEager(succeed$2), catchEager((issue) => {
			const error = new ConfigError(new SchemaError(fullPath.length > 0 ? new Pointer(fullPath, issue) : issue));
			return hasProviderInput(encodedAst, cursor.node) ? fail$2(error) : succeed$4(fail$1(error));
		}))), mapReasons((reason) => isDieReason(reason) && isSourceError(reason.defect) ? makeFailReason(new ConfigError(reason.defect)).annotate(reasonAnnotations(reason)) : reason));
	});
}
const isPath = (u) => isString$1(u) || globalThis.Array.isArray(u);
function String$1(name) {
	return schema(String$2, name);
}
function NonEmptyString(name) {
	return schema(NonEmptyString$1, name);
}
function Int(name) {
	return schema(Int$1, name);
}
function Literals(literals, name) {
	return schema(Literals$1(literals), name);
}
function Array$1(value, pathOrOptions, options) {
	const hasPath = isPath(pathOrOptions);
	const resolvedOptions = hasPath ? options : pathOrOptions;
	const array = ArraySchema(value);
	const separator = resolvedOptions?.separator ?? ",";
	return schema(Union([String$2.pipe(decodeTo(toCodecStringTree(array), {
		decode: split(resolvedOptions),
		encode: compose(passthrough$2({ strict: false }), transform$1((input) => input.join(separator)))
	})), array]), hasPath ? pathOrOptions : void 0);
}
function Record(key, value, pathOrOptions, options) {
	const hasPath = isPath(pathOrOptions);
	const record = Record$1(key, value);
	const split = splitKeyValue(hasPath ? options : pathOrOptions);
	return schema(Union([record, String$2.pipe(decodeTo(toCodecStringTree(record), {
		decode: split.decode,
		encode: compose(passthrough$2({ strict: false }), split.encode)
	}))]), hasPath ? pathOrOptions : void 0);
}
function Boolean(name) {
	return schema(BooleanLiterals, name);
}
function URL$1(name) {
	return schema(URL$2, name);
}
const CurrentTransactionService = Reference("effect/sql/CurrentTransactionService", { defaultValue: () => void 0 });
const waitClock = (fiber) => fiber.getRef(TracerTimingEnabled) ? fiber.getRef(Clock) : void 0;
const recordConnectionWait = (span, clock) => span.attribute("db.client.connection.wait_time_ms", Number(clock.currentTimeNanosUnsafe() - span.status.startTime) / 1e6);
const TypeId$3 = "~effect/reactivity/Reactivity";
const Reactivity = Service("effect/reactivity/Reactivity");
const make$3 = sync$1(() => {
	const handlers = new Map();
	const runHandlers = (hashes) => {
		const ran = new Set();
		for (const hash of hashes) handlers.get(hash)?.forEach((run) => {
			if (ran.has(run)) return;
			ran.add(run);
			run();
		});
	};
	const invalidateUnsafe = (keys) => {
		const hashes = new Set();
		keysToHashes(keys, (hash) => hashes.add(hash));
		runHandlers(hashes);
	};
	const invalidate = (keys) => contextWith((services) => {
		const pending = getOrUndefined(services, PendingInvalidation);
		if (pending) keysToHashes(keys, (hash) => {
			pending.add(hash);
		});
		else invalidateUnsafe(keys);
		return void_$3;
	});
	const mutation = (keys, effect) => tap(effect, invalidate(keys));
	const registerUnsafe = (keys, handler) => {
		const resolvedKeys = [];
		keysToHashes(keys, (hash) => {
			resolvedKeys.push(hash);
			let set = handlers.get(hash);
			if (set === void 0) {
				set = new Set();
				handlers.set(hash, set);
			}
			set.add(handler);
		});
		return () => {
			for (let i = 0; i < resolvedKeys.length; i++) {
				const set = handlers.get(resolvedKeys[i]);
				if (set === void 0) continue;
				set.delete(handler);
				if (set.size === 0) handlers.delete(resolvedKeys[i]);
			}
		};
	};
	const query = (keys, effect) => gen(function* () {
		const services = yield* context();
		const scope = get$2(services, Scope);
		const results = yield* make$19();
		const runFork = flow(runForkWith(services), runIn(scope));
		let running = false;
		let pending = false;
		let stopped = false;
		const handleExit = (exit) => {
			if (exit._tag === "Failure") {
				stopped = true;
				pending = false;
				running = false;
				cancel();
				failCauseUnsafe(results, exit.cause);
				return;
			} else offerUnsafe(results, exit.value);
			if (pending) {
				pending = false;
				runFork(effect).addObserver(handleExit);
			} else running = false;
		};
		function run() {
			if (stopped) return;
			if (running) {
				pending = true;
				return;
			}
			running = true;
			runFork(effect).addObserver(handleExit);
		}
		const cancel = registerUnsafe(keys, run);
		yield* addFinalizer(scope, sync$1(cancel));
		run();
		return results;
	});
	const stream = (tables, effect) => query(tables, effect).pipe(map$6(fromQueue), unwrap$1);
	const withBatch = (effect) => suspend$1(() => {
		const pending = new Set();
		return effect.pipe(provideService(PendingInvalidation, pending), onExit((_) => sync$1(() => runHandlers(pending))));
	});
	return Reactivity.of({
		[TypeId$3]: TypeId$3,
		mutation,
		query,
		stream,
		invalidateUnsafe,
		invalidate,
		registerUnsafe,
		withBatch
	});
});
var PendingInvalidation = class extends Service()("effect/reactivity/Reactivity/PendingInvalidation") {};
const layer = effect(Reactivity)(make$3);
function stringOrHash(u) {
	switch (typeof u) {
		case "string":
		case "number":
		case "bigint":
		case "boolean": return String(u);
		default: return hash(u);
	}
}
const keysToHashes = (keys, f) => {
	if (Array.isArray(keys)) {
		for (let i = 0; i < keys.length; i++) f(stringOrHash(keys[i]));
		return;
	}
	for (const key in keys) {
		f(key);
		const ids = keys[key];
		for (let i = 0; i < ids.length; i++) f(`${key}:${stringOrHash(ids[i])}`);
	}
};
const TypeId$2 = "~effect/sql/SqlError";
const ReasonTypeId = "~effect/sql/SqlError/Reason";
const ReasonFields = {
	cause: Defect(),
	message: optional(String$2),
	operation: optional(String$2)
};
var ConnectionError = class extends TaggedError("effect/sql/SqlError/ConnectionError")("ConnectionError", ReasonFields) {
	[ReasonTypeId] = ReasonTypeId;
	get isRetryable() {
		return true;
	}
};
var AuthenticationError = class extends TaggedError("effect/sql/SqlError/AuthenticationError")("AuthenticationError", ReasonFields) {
	[ReasonTypeId] = ReasonTypeId;
	get isRetryable() {
		return false;
	}
};
var AuthorizationError = class extends TaggedError("effect/sql/SqlError/AuthorizationError")("AuthorizationError", ReasonFields) {
	[ReasonTypeId] = ReasonTypeId;
	get isRetryable() {
		return false;
	}
};
var SqlSyntaxError = class extends TaggedError("effect/sql/SqlError/SqlSyntaxError")("SqlSyntaxError", ReasonFields) {
	[ReasonTypeId] = ReasonTypeId;
	get isRetryable() {
		return false;
	}
};
const UniqueViolationFields = {
	...ReasonFields,
	constraint: String$2
};
var UniqueViolation = class extends TaggedError("effect/sql/SqlError/UniqueViolation")("UniqueViolation", UniqueViolationFields) {
	[ReasonTypeId] = ReasonTypeId;
	get isRetryable() {
		return false;
	}
};
var ConstraintError = class extends TaggedError("effect/sql/SqlError/ConstraintError")("ConstraintError", ReasonFields) {
	[ReasonTypeId] = ReasonTypeId;
	get isRetryable() {
		return false;
	}
};
var DeadlockError = class extends TaggedError("effect/sql/SqlError/DeadlockError")("DeadlockError", ReasonFields) {
	[ReasonTypeId] = ReasonTypeId;
	get isRetryable() {
		return true;
	}
};
var SerializationError = class extends TaggedError("effect/sql/SqlError/SerializationError")("SerializationError", ReasonFields) {
	[ReasonTypeId] = ReasonTypeId;
	get isRetryable() {
		return true;
	}
};
var LockTimeoutError = class extends TaggedError("effect/sql/SqlError/LockTimeoutError")("LockTimeoutError", ReasonFields) {
	[ReasonTypeId] = ReasonTypeId;
	get isRetryable() {
		return true;
	}
};
var StatementTimeoutError = class extends TaggedError("effect/sql/SqlError/StatementTimeoutError")("StatementTimeoutError", ReasonFields) {
	[ReasonTypeId] = ReasonTypeId;
	get isRetryable() {
		return true;
	}
};
var UnknownError = class extends TaggedError("effect/sql/SqlError/UnknownError")("UnknownError", ReasonFields) {
	[ReasonTypeId] = ReasonTypeId;
	get isRetryable() {
		return false;
	}
};
const SqlErrorReason = Union([
	ConnectionError,
	AuthenticationError,
	AuthorizationError,
	SqlSyntaxError,
	UniqueViolation,
	ConstraintError,
	DeadlockError,
	SerializationError,
	LockTimeoutError,
	StatementTimeoutError,
	UnknownError
]);
var SqlError = class extends TaggedError("effect/sql/SqlError")("SqlError", { reason: SqlErrorReason }) {
	[TypeId$2] = TypeId$2;
	cause = this.reason;
	get message() {
		return this.reason.message || this.reason._tag;
	}
	get isRetryable() {
		return this.reason.isRetryable;
	}
};
const sqliteCodeFromCause = (cause) => {
	if (!hasProperty(cause, "code")) return;
	const code = cause.code;
	return typeof code === "string" || typeof code === "number" ? code : void 0;
};
const sqliteNumericCodeFromCause = (cause) => {
	const code = sqliteCodeFromCause(cause);
	if (typeof code === "number") return code;
	if (!hasProperty(cause, "errno")) return;
	const errno = cause.errno;
	return typeof errno === "number" ? errno : void 0;
};
const matchesSqliteNumericCode = (cause, expected) => {
	if (sqliteCodeFromCause(cause) === expected) return true;
	if (!hasProperty(cause, "errno")) return false;
	return cause.errno === expected;
};
const matchesSqliteCode = (code, expected) => code === expected || code.startsWith(expected + "_");
const UNKNOWN_CONSTRAINT = "unknown";
const SQLITE_CONSTRAINT_UNIQUE = "SQLITE_CONSTRAINT_UNIQUE";
const SQLITE_CONSTRAINT_UNIQUE_CODE = 2067;
const normalizeConstraintIdentifier = (identifier) => {
	if (typeof identifier !== "string") return UNKNOWN_CONSTRAINT;
	const trimmed = identifier.trim();
	return trimmed.length === 0 ? UNKNOWN_CONSTRAINT : trimmed;
};
const sqliteUniqueConstraintFromCause = (cause) => {
	if (hasProperty(cause, "constraint")) return normalizeConstraintIdentifier(cause.constraint);
	if (!hasProperty(cause, "message")) return UNKNOWN_CONSTRAINT;
	const message = cause.message;
	if (typeof message !== "string") return UNKNOWN_CONSTRAINT;
	const index = message.indexOf("UNIQUE constraint failed:");
	return index === -1 ? UNKNOWN_CONSTRAINT : normalizeConstraintIdentifier(message.slice(index + 25));
};
const classifySqliteError = (cause, { message, operation } = {}) => {
	const props = {
		cause,
		message,
		operation
	};
	const code = sqliteCodeFromCause(cause);
	const numericCode = sqliteNumericCodeFromCause(cause);
	if (code === SQLITE_CONSTRAINT_UNIQUE || matchesSqliteNumericCode(cause, SQLITE_CONSTRAINT_UNIQUE_CODE)) return new UniqueViolation({
		...props,
		constraint: sqliteUniqueConstraintFromCause(cause)
	});
	if (typeof code === "string") {
		if (matchesSqliteCode(code, "SQLITE_AUTH")) return new AuthenticationError(props);
		if (matchesSqliteCode(code, "SQLITE_PERM")) return new AuthorizationError(props);
		if (matchesSqliteCode(code, "SQLITE_CONSTRAINT")) return new ConstraintError(props);
		if (matchesSqliteCode(code, "SQLITE_BUSY") || matchesSqliteCode(code, "SQLITE_LOCKED")) return new LockTimeoutError(props);
		if (matchesSqliteCode(code, "SQLITE_CANTOPEN")) return new ConnectionError(props);
	}
	if (typeof numericCode === "number") switch (numericCode & 255) {
		case 23: return new AuthenticationError(props);
		case 3: return new AuthorizationError(props);
		case 19: return new ConstraintError(props);
		case 5:
		case 6: return new LockTimeoutError(props);
		case 14: return new ConnectionError(props);
		default: return new UnknownError(props);
	}
	return new UnknownError(props);
};
const FragmentTypeId = Symbol.for("~effect/sql/Statement/Fragment");
const SegmentTypeId = Symbol.for("~effect/sql/Statement/Segment");
const fragment = (segments) => ({
	[FragmentTypeId]: FragmentTypeId,
	segments
});
const CurrentTransformer = Reference("effect/sql/CurrentTransformer", { defaultValue: constUndefined });
const SpanPropagationEnabled = Reference("effect/sql/SpanPropagationEnabled", { defaultValue: () => false });
const SpanNameGenerator = Reference("effect/sql/Statement/SpanNameGenerator", { defaultValue: () => spanName });
const isFragment = (u) => hasProperty(u, FragmentTypeId);
const literal = (value, params) => ({
	[SegmentTypeId]: SegmentTypeId,
	_tag: "Literal",
	value,
	params
});
const identifier = (value) => ({
	[SegmentTypeId]: SegmentTypeId,
	_tag: "Identifier",
	value
});
const parameter = (value) => ({
	[SegmentTypeId]: SegmentTypeId,
	_tag: "Parameter",
	value
});
const arrayHelper = (value) => ({
	[SegmentTypeId]: SegmentTypeId,
	_tag: "ArrayHelper",
	value
});
const RecordInsertHelperProto = {
	[SegmentTypeId]: SegmentTypeId,
	_tag: "RecordInsertHelper",
	returning(sql) {
		const self = Object.create(Object.getPrototypeOf(this));
		Object.assign(self, this, { returningIdentifier: typeof sql === "string" || isFragment(sql) ? sql : fragment([sql]) });
		return self;
	}
};
const recordInsertHelper = (value) => Object.assign(Object.create(RecordInsertHelperProto), {
	value,
	returningIdentifier: void 0
});
const RecordUpdateHelperProto = {
	...RecordInsertHelperProto,
	_tag: "RecordUpdateHelper"
};
const recordUpdateHelper = (value, alias) => Object.assign(Object.create(RecordUpdateHelperProto), {
	value,
	alias,
	returningIdentifier: void 0
});
const RecordUpdateHelperSingleProto = {
	...RecordInsertHelperProto,
	_tag: "RecordUpdateHelperSingle"
};
const recordUpdateHelperSingle = (value, omit) => Object.assign(Object.create(RecordUpdateHelperSingleProto), {
	value,
	omit,
	returningIdentifier: void 0
});
const make$2 = (acquirer, compiler, spanAttributes, transformRows, borrower) => {
	const self = Object.assign(function sql(strings, ...args) {
		if (typeof strings === "string") return identifier(strings);
		else if (Array.isArray(strings) && "raw" in strings) return makeUnsafe(templateSegments(strings, args), acquirer, compiler, spanAttributes, transformRows, borrower, self);
		throw "absurd";
	}, {
		unsafe(sql, params) {
			return makeUnsafe([literal(sql, params)], acquirer, compiler, spanAttributes, transformRows, borrower, self);
		},
		literal(sql) {
			return fragment([literal(sql)]);
		},
		in: in_,
		insert(value) {
			return recordInsertHelper(Array.isArray(value) ? value : [value]);
		},
		update(value, omit) {
			return recordUpdateHelperSingle(value, omit ?? []);
		},
		updateValues(value, alias) {
			return recordUpdateHelper(value, alias);
		},
		and,
		or,
		csv,
		join,
		onDialect(options) {
			return options[compiler.dialect]();
		},
		onDialectOrElse(options) {
			return options[compiler.dialect] !== void 0 ? options[compiler.dialect]() : options.orElse();
		}
	});
	return self;
};
const templateSegments = (strings, args) => {
	const segments = strings[0].length > 0 ? [literal(strings[0])] : [];
	for (let i = 0; i < args.length; i++) {
		const arg = args[i];
		if (isFragment(arg)) segments.push(...arg.segments);
		else if (isSegment(arg)) segments.push(arg);
		else segments.push(parameter(arg));
		if (strings[i + 1].length > 0) segments.push(literal(strings[i + 1]));
	}
	return segments;
};
function join(lit, addParens = true, fallback = "") {
	const literalStatement = literal(lit);
	const fallbackFragment = fragment([literal(fallback)]);
	return (clauses) => {
		if (clauses.length === 0) return fallbackFragment;
		else if (clauses.length === 1) return fragment(convertLiteralOrFragment(clauses[0]));
		const segments = [];
		if (addParens) segments.push(literal("("));
		segments.push.apply(segments, convertLiteralOrFragment(clauses[0]));
		for (let i = 1; i < clauses.length; i++) {
			segments.push(literalStatement);
			segments.push.apply(segments, convertLiteralOrFragment(clauses[i]));
		}
		if (addParens) segments.push(literal(")"));
		return fragment(segments);
	};
}
const and = join(" AND ", true, "1=1");
const or = join(" OR ", true, "1=1");
const csv = function(...args) {
	if (args[args.length - 1].length === 0) return emptyFragment;
	if (args.length === 1) return csvRaw(args[0]);
	return fragment([literal(`${args[0]} `), ...csvRaw(args[1]).segments]);
};
const csvRaw = join(",", false);
const emptyFragment = fragment([literal("")]);
const makeCompiler = (options) => {
	const self = Object.create(CompilerProto);
	self.options = options;
	self.dialect = options.dialect;
	self.disableTransforms = false;
	self.statementCache = new WeakMap();
	self.statementCacheNoTransform = new WeakMap();
	return self;
};
const CompilerProto = {
	compile(statement, withoutTransform = false, placeholderOverride) {
		const opts = this.options;
		withoutTransform = withoutTransform || this.disableTransforms;
		const cache = withoutTransform ? this.statementCacheNoTransform : this.statementCache;
		const cached = cache.get(statement);
		if (cached !== void 0 && placeholderOverride === void 0) return cached;
		const segments = statement.segments;
		const len = segments.length;
		let sql = "";
		const binds = [];
		let placeholderCount = 0;
		const placeholder = placeholderOverride ?? ((u) => opts.placeholder(++placeholderCount, u));
		const placeholderNoIncrement = (u) => opts.placeholder(placeholderCount, u);
		const placeholders = makePlaceholdersArray(placeholder);
		for (let i = 0; i < len; i++) {
			const segment = segments[i];
			switch (segment._tag) {
				case "Literal":
					sql += segment.value;
					if (segment.params) binds.push.apply(binds, segment.params);
					break;
				case "Identifier":
					sql += opts.onIdentifier(segment.value, withoutTransform);
					break;
				case "Parameter":
					sql += placeholder(segment.value);
					binds.push(segment.value);
					break;
				case "ArrayHelper":
					if (segment.value.length === 0) {
						const inKeyword = emptyInKeyword.exec(sql);
						if (inKeyword === null || isInLineComment(sql, inKeyword.index)) sql += "()";
						else if (this.dialect === "pg") sql = sql.slice(0, inKeyword.index) + (inKeyword[1] ? "<> ALL('{}')" : "= ANY('{}')");
						else sql += "(SELECT NULL WHERE 1=0)";
						break;
					}
					sql += `(${placeholders(segment.value)})`;
					binds.push.apply(binds, segment.value);
					break;
				case "RecordInsertHelper": {
					const keys = Object.keys(segment.value[0]);
					if (opts.onInsert) {
						const values = new Array(segment.value.length);
						let placeholders = "";
						for (let i = 0; i < segment.value.length; i++) {
							const row = new Array(keys.length);
							values[i] = row;
							placeholders += i === 0 ? "(" : ",(";
							for (let j = 0; j < keys.length; j++) {
								const key = keys[j];
								const value = segment.value[i][key];
								const primitive = extractPrimitive(value, opts.onCustom, placeholderNoIncrement, withoutTransform);
								row[j] = primitive;
								placeholders += j === 0 ? placeholder(value) : `,${placeholder(value)}`;
							}
							placeholders += ")";
						}
						const [s, b] = opts.onInsert(keys.map((_) => opts.onIdentifier(_, withoutTransform)), placeholders, values, typeof segment.returningIdentifier === "string" ? [segment.returningIdentifier, []] : segment.returningIdentifier ? this.compile(segment.returningIdentifier, withoutTransform, placeholder) : void 0);
						sql += s;
						binds.push.apply(binds, b);
					} else {
						let placeholders = "";
						for (let i = 0; i < segment.value.length; i++) {
							placeholders += i === 0 ? "(" : ",(";
							for (let j = 0; j < keys.length; j++) {
								const value = segment.value[i][keys[j]];
								const primitive = extractPrimitive(value, opts.onCustom, placeholderNoIncrement, withoutTransform);
								binds.push(primitive);
								placeholders += j === 0 ? placeholder(value) : `,${placeholder(value)}`;
							}
							placeholders += ")";
						}
						sql += `${generateColumns(keys, opts.onIdentifier, withoutTransform)} VALUES ${placeholders}`;
						if (typeof segment.returningIdentifier === "string") sql += ` RETURNING ${segment.returningIdentifier}`;
						else if (segment.returningIdentifier) {
							sql += " RETURNING ";
							const [s, b] = this.compile(segment.returningIdentifier, withoutTransform, placeholder);
							sql += s;
							binds.push.apply(binds, b);
						}
					}
					break;
				}
				case "RecordUpdateHelperSingle": {
					let keys = Object.keys(segment.value);
					if (segment.omit.length > 0) keys = keys.filter((key) => !segment.omit.includes(key));
					if (opts.onRecordUpdateSingle) {
						const [s, b] = opts.onRecordUpdateSingle(keys.map((_) => opts.onIdentifier(_, withoutTransform)), keys.map((key) => extractPrimitive(segment.value[key], opts.onCustom, placeholderNoIncrement, withoutTransform)), typeof segment.returningIdentifier === "string" ? [segment.returningIdentifier, []] : segment.returningIdentifier ? this.compile(segment.returningIdentifier, withoutTransform, placeholder) : void 0);
						sql += s;
						binds.push.apply(binds, b);
					} else {
						for (let i = 0, len = keys.length; i < len; i++) {
							const column = opts.onIdentifier(keys[i], withoutTransform);
							if (i === 0) sql += `${column} = ${placeholder(segment.value[keys[i]])}`;
							else sql += `, ${column} = ${placeholder(segment.value[keys[i]])}`;
							binds.push(extractPrimitive(segment.value[keys[i]], opts.onCustom, placeholderNoIncrement, withoutTransform));
						}
						if (typeof segment.returningIdentifier === "string") {
							if (this.dialect === "mssql") sql += ` OUTPUT ${segment.returningIdentifier === "*" ? "INSERTED.*" : segment.returningIdentifier}`;
							else sql += ` RETURNING ${segment.returningIdentifier}`;
						} else if (segment.returningIdentifier) {
							sql += this.dialect === "mssql" ? " OUTPUT " : " RETURNING ";
							const [s, b] = this.compile(segment.returningIdentifier, withoutTransform, placeholder);
							sql += s;
							binds.push.apply(binds, b);
						}
					}
					break;
				}
				case "RecordUpdateHelper": {
					const keys = Object.keys(segment.value[0]);
					const values = new Array(segment.value.length);
					let placeholders = "";
					for (let i = 0; i < segment.value.length; i++) {
						const row = new Array(keys.length);
						values[i] = row;
						placeholders += i === 0 ? "(" : ",(";
						for (let j = 0; j < keys.length; j++) {
							const key = keys[j];
							const value = segment.value[i][key];
							row[j] = extractPrimitive(value, opts.onCustom, placeholderNoIncrement, withoutTransform);
							placeholders += j === 0 ? placeholder(value) : `,${placeholder(value)}`;
						}
						placeholders += ")";
					}
					const [s, b] = opts.onRecordUpdate(placeholders, opts.onIdentifier(segment.alias, true), generateColumns(keys, opts.onIdentifier, withoutTransform), values, typeof segment.returningIdentifier === "string" ? [segment.returningIdentifier, []] : segment.returningIdentifier ? this.compile(segment.returningIdentifier, withoutTransform, placeholder) : void 0);
					sql += s;
					binds.push.apply(binds, b);
					break;
				}
				case "Custom": {
					const [s, b] = opts.onCustom(segment, placeholder, withoutTransform);
					sql += s;
					binds.push.apply(binds, b);
					break;
				}
			}
		}
		const result = [sql, binds];
		if (placeholderOverride !== void 0) return result;
		cache.set(statement, result);
		return result;
	},
	get withoutTransform() {
		const self = Object.create(CompilerProto);
		Object.assign(self, this, { disableTransforms: true });
		return self;
	}
};
const makeCompilerSqlite = (transform) => makeCompiler({
	dialect: "sqlite",
	placeholder(_) {
		return "?";
	},
	onIdentifier: transform ? function(value, withoutTransform) {
		return withoutTransform ? escapeSqlite(value) : escapeSqlite(transform(value));
	} : escapeSqlite,
	onRecordUpdate() {
		return ["", []];
	},
	onCustom() {
		return ["", []];
	}
});
function defaultEscape(c) {
	const re = new RegExp(c, "g");
	const double = c + c;
	const dot = c + "." + c;
	return function(str) {
		return c + str.replace(re, double).replace(/\./g, dot) + c;
	};
}
const defaultTransforms = (transformer, nested = true) => {
	const transformValue = (value) => {
		if (Array.isArray(value)) {
			if (value.length === 0 || value[0]?.constructor !== Object) return value;
			return array(value);
		} else if (value?.constructor === Object) return transformObject(value);
		return value;
	};
	const transformObject = (obj) => {
		const newObj = {};
		for (const key of Object.keys(obj)) assignProperty(newObj, transformer(key), transformValue(obj[key]));
		return newObj;
	};
	const transformArrayNested = (rows) => {
		const newRows = new Array(rows.length);
		for (let i = 0, len = rows.length; i < len; i++) {
			const row = rows[i];
			if (Array.isArray(row)) newRows[i] = transformArrayNested(row);
			else if (row === null || typeof row !== "object") newRows[i] = row;
			else {
				const obj = {};
				for (const [key, value] of Object.entries(row)) assignProperty(obj, transformer(key), transformValue(value));
				newRows[i] = obj;
			}
		}
		return newRows;
	};
	const transformArray = (rows) => {
		const newRows = new Array(rows.length);
		for (let i = 0, len = rows.length; i < len; i++) {
			const row = rows[i];
			if (Array.isArray(row)) newRows[i] = transformArray(row);
			else if (row === null || typeof row !== "object") newRows[i] = row;
			else {
				const obj = {};
				for (const [key, value] of Object.entries(row)) assignProperty(obj, transformer(key), value);
				newRows[i] = obj;
			}
		}
		return newRows;
	};
	const array = nested ? transformArrayNested : transformArray;
	return {
		value: transformValue,
		object: transformObject,
		array
	};
};
const spanTarget = (spanAttributes) => {
	const namespace = spanAttribute(spanAttributes, "db.namespace");
	if (isNonEmptyString(namespace)) return namespace;
	const address = spanAttribute(spanAttributes, "server.address");
	if (isNonEmptyString(address)) {
		const port = spanAttribute(spanAttributes, "server.port");
		return port === void 0 ? address : `${address}:${port}`;
	}
};
const spanName = (spanAttributes) => {
	const target = spanTarget(spanAttributes);
	if (target !== void 0) return target;
	const system = spanAttribute(spanAttributes, "db.system.name");
	return isNonEmptyString(system) ? system : "sql.execute";
};
const ATTR_DB_QUERY_TEXT = "db.query.text";
const ATTR_SQL_METHOD = "effect.sql.method";
const ATTR_DB_OPERATION_NAME$1 = "db.operation.name";
const ATTR_DB_OPERATION_BATCH_SIZE = "db.operation.batch.size";
const spanAttribute = (spanAttributes, key) => {
	for (let i = spanAttributes.length - 1; i >= 0; i--) if (spanAttributes[i][0] === key) return spanAttributes[i][1];
};
const isNonEmptyString = (u) => typeof u === "string" && u.length > 0;
const makeUnsafe = (segments, acquirer, compiler, spanAttributes, transformRows, borrower, sql) => {
	const self = Object.create(StatementProto);
	self.segments = segments;
	self.acquirer = acquirer;
	self.compiler = compiler;
	self.spanAttributes = spanAttributes;
	self.transformRows = transformRows;
	self.borrower = borrower;
	self.sql = sql;
	return self;
};
const StatementProto = {
	[FragmentTypeId]: FragmentTypeId,
	withConnection(operation, f, withoutTransform = false) {
		return withFiber$1((fiber) => useSpan(fiber.getRef(SpanNameGenerator)(this.spanAttributes), { kind: "client" }, (span) => this.withConnectionSpan(operation, f, withoutTransform, span)));
	},
	withConnectionSpan(operation, f, withoutTransform, span) {
		return withStatement(this, span, (statement, fiber) => {
			const [sql, params] = statement.compile(withoutTransform);
			for (const [key, value] of this.spanAttributes) span.attribute(key, value);
			span.attribute(ATTR_SQL_METHOD, operation);
			span.attribute(ATTR_DB_QUERY_TEXT, sql);
			return runOnConnection(fiber, span, this.acquirer, this.borrower, (connection) => f(connection, sql, params));
		});
	},
	get withoutTransform() {
		return this.withConnection("executeWithoutTransform", (connection, sql, params) => connection.execute(sql, params, void 0), true);
	},
	get raw() {
		return this.withConnection("executeRaw", (connection, sql, params) => connection.executeRaw(sql, params), true);
	},
	get stream() {
		const self = this;
		return unwrap$1(flatMap$1(withFiber$1((fiber) => makeSpanScoped(fiber.getRef(SpanNameGenerator)(self.spanAttributes), { kind: "client" })), (span) => withStatement(self, span, (statement, fiber) => {
			const [sql, params] = statement.compile();
			for (const [key, value] of self.spanAttributes) span.attribute(key, value);
			span.attribute(ATTR_SQL_METHOD, "executeStream");
			span.attribute(ATTR_DB_QUERY_TEXT, sql);
			const propagate = fiber.cache.tracerEnabled && fiber.getRef(SpanPropagationEnabled);
			const clock = propagate ? waitClock(fiber) : void 0;
			const acquire = map$6(self.acquirer, (connection) => {
				if (clock !== void 0) recordConnectionWait(span, clock);
				return connection.executeStream(sql, params, self.transformRows);
			});
			return propagate ? succeed$4(provideService$1(unwrap$1(acquire), ParentSpan, span)) : acquire;
		})));
	},
	get values() {
		return this.withConnection("executeValues", (connection, sql, params) => connection.executeValues(sql, params));
	},
	get valuesUnprepared() {
		return this.withConnection("executeValuesUnprepared", (connection, sql, params) => connection.executeValuesUnprepared(sql, params));
	},
	get unprepared() {
		const self = this;
		return self.withConnection("executeUnprepared", (connection, sql, params) => connection.executeUnprepared(sql, params, self.transformRows));
	},
	...Prototype$1({
		label: "Statement",
		evaluate(fiber) {
			const span = makeSpanUnsafe(fiber, fiber.getRef(SpanNameGenerator)(this.spanAttributes), { kind: "client" });
			const clock = fiber.getRef(Clock);
			const timingEnabled = fiber.getRef(TracerTimingEnabled$1);
			return onExit(this.withConnectionSpan("execute", (connection, sql, params) => connection.execute(sql, params, this.transformRows), false, span), (exit) => endSpan(span, exit, clock, timingEnabled));
		}
	}),
	compile(withoutTransform) {
		return this.compiler.compile(this, withoutTransform ?? false);
	},
	toJSON() {
		const [sql, params] = this.compile();
		return {
			_id: "Statement",
			segments: this.segments,
			sql,
			params
		};
	}
};
const runOnConnection = (fiber, span, acquirer, borrower, f) => {
	const propagate = fiber.cache.tracerEnabled && fiber.getRef(SpanPropagationEnabled);
	const clock = propagate ? waitClock(fiber) : void 0;
	const run = clock === void 0 ? f : (connection) => suspend$1(() => {
		recordConnectionWait(span, clock);
		return f(connection);
	});
	const execute = borrower === void 0 ? scoped(flatMap$1(acquirer, run)) : borrower(run);
	return propagate ? provideService(execute, ParentSpan, span) : execute;
};
const applyTransformer = (self, transform, fiber, span) => transform(self, self.sql ?? make$2(self.acquirer, self.compiler, self.spanAttributes, self.transformRows, self.borrower), fiber, span);
const withStatement = (self, span, f) => withFiber$1((fiber) => {
	const transform = fiber.getRef(CurrentTransformer);
	if (transform === void 0) return f(self, fiber);
	return flatMap$1(applyTransformer(self, transform, fiber, span), (statement) => f(statement, fiber));
});
const executeBatch = (statements, acquirer, borrower, spanAttributes) => {
	if (statements.length === 0) return succeed$4([]);
	const isBatch = statements.length > 1;
	const target = spanTarget(spanAttributes);
	const name = !isBatch ? spanName(spanAttributes) : target === void 0 ? "BATCH" : `BATCH ${target}`;
	return useSpan(name, { kind: "client" }, (span) => withFiber$1((fiber) => {
		const transform = fiber.getRef(CurrentTransformer);
		const impls = statements;
		const resolved = transform === void 0 ? succeed$4(impls) : forEach(impls, (statement) => applyTransformer(statement, transform, fiber, span));
		return flatMap$1(resolved, (statements) => {
			const compiled = statements.map((statement) => statement.compile());
			for (const [key, value] of spanAttributes) span.attribute(key, value);
			span.attribute(ATTR_SQL_METHOD, "executeBatch");
			if (isBatch) {
				span.attribute(ATTR_DB_OPERATION_NAME$1, "BATCH");
				span.attribute(ATTR_DB_OPERATION_BATCH_SIZE, statements.length);
			}
			span.attribute(ATTR_DB_QUERY_TEXT, compiled.map(([sql]) => sql).join("; "));
			return runOnConnection(fiber, span, acquirer, borrower, (connection) => connection.executeBatch === void 0 ? forEach(compiled, ([sql, params], index) => connection.execute(sql, params, statements[index].transformRows)) : map$6(connection.executeBatch(compiled), (results) => results.map((rows, index) => {
				const transformRows = statements[index].transformRows;
				return transformRows === void 0 ? rows : transformRows(rows);
			})));
		});
	}));
};
const isSegment = (u) => hasProperty(u, SegmentTypeId);
function convertLiteralOrFragment(clause) {
	if (typeof clause === "string") return [literal(clause)];
	return clause.segments;
}
const makePlaceholdersArray = (evaluate) => (values) => {
	if (values.length === 0) return "";
	let result = evaluate(values[0]);
	for (let i = 1; i < values.length; i++) result += `,${evaluate(values[i])}`;
	return result;
};
const generateColumns = (keys, escape, withoutTransform) => {
	if (keys.length === 0) return "()";
	let str = `(${escape(keys[0], withoutTransform)}`;
	for (let i = 1; i < keys.length; i++) str += `,${escape(keys[i], withoutTransform)}`;
	return str + ")";
};
const extractPrimitive = (value, onCustom, placeholder, withoutTransform) => {
	if (value === void 0) return null;
	else if (isFragment(value)) {
		const head = value.segments[0];
		if (head._tag === "Custom") return onCustom(head, placeholder, withoutTransform)[1][0] ?? null;
		else if (head._tag === "Parameter") return head.value;
		return null;
	}
	return value;
};
const escapeSqlite = defaultEscape("\"");
function in_() {
	if (arguments.length === 1) return arrayHelper(arguments[0]);
	const column = arguments[0];
	const values = arguments[1];
	return values.length === 0 ? neverFragment : fragment([
		identifier(column),
		literal(" IN "),
		arrayHelper(values)
	]);
}
const neverFragment = fragment([literal("1=0")]);
const emptyInKeyword = /\b(NOT\s+)?IN\s*$/i;
const isInLineComment = (sql, index) => sql.lastIndexOf("--", index) > sql.lastIndexOf("\n", index);
const TypeId$1 = "~effect/sql/SqlClient";
const SqlClient = Service("effect/sql/SqlClient");
let clientIdCounter = 0;
let transactionSemaphoreIdCounter = 0;
const ATTR_DB_OPERATION_NAME = "db.operation.name";
const make$1 = fnUntraced(function* (options) {
	const transactionService = options.transactionService ?? TransactionConnection(clientIdCounter++);
	const isTransaction = options.isTransaction;
	const endedByDatabase = (conn) => {
		const open = isTransaction === void 0 || isTransaction(conn);
		return open === true ? void 0 : open === false ? transactionEnded : fail$2(open);
	};
	const transactionConnection = (transaction) => hasEnded(afterCommitBuffers.get(transaction)) ? transactionEnded : endedByDatabase(transaction[0]) ?? succeed$4(transaction[0]);
	const getConnection = flatMap$1(serviceOption(transactionService), match$2({
		onNone: () => options.acquirer,
		onSome: transactionConnection
	}));
	const beginTransaction = options.beginTransaction ?? "BEGIN";
	const commit = options.commit ?? "COMMIT";
	const savepoint = options.savepoint ?? ((name) => `SAVEPOINT ${name}`);
	const releaseSavepoint = options.releaseSavepoint;
	const rollback = options.rollback ?? "ROLLBACK";
	const rollbackWith = typeof rollback === "string" ? (conn) => unprepared(conn, rollback) : rollback;
	const rollbackSavepoint = options.rollbackSavepoint ?? ((name) => `ROLLBACK TO SAVEPOINT ${name}`);
	const transactionAcquirer = options.transactionAcquirer ?? options.acquirer;
	const unprepared = (conn, sql) => conn.executeUnprepared(sql, [], void 0);
	const control = options.prepareTransactionControls === true ? (conn, sql) => conn.execute(sql, [], void 0) : unprepared;
	const cleanup = isTransaction ? (conn, sql) => isTransaction(conn) === true ? unprepared(conn, sql) : void_$3 : unprepared;
	const withTransaction = makeWithTransaction({
		transactionService,
		spanAttributes: options.spanAttributes,
		acquireConnection: (restore) => restore(transactionAcquirer),
		begin: options.begin ?? ((conn, statement) => statement === void 0 ? control(conn, beginTransaction) : unprepared(conn, statement)),
		savepoint: (conn, id) => endedByDatabase(conn) ?? control(conn, savepoint(`effect_sql_${id}`)),
		releaseSavepoint: releaseSavepoint ? (conn, id) => cleanup(conn, releaseSavepoint(`effect_sql_${id}`)) : void 0,
		commit: typeof commit === "string" ? (conn) => control(conn, commit) : commit,
		onCommitFailure: options.onCommitFailure,
		rollback: (conn) => endedByDatabase(conn) ? void_$3 : rollbackWith(conn),
		rollbackSavepoint: (conn, id) => cleanup(conn, rollbackSavepoint(`effect_sql_${id}`))
	});
	const afterCommit = makeAfterCommit(transactionService);
	const reactivity = yield* Reactivity;
	const borrower = options.borrower === void 0 ? void 0 : (f) => flatMap$1(serviceOption(transactionService), match$2({
		onNone: () => options.borrower(f),
		onSome: (transaction) => flatMap$1(transactionConnection(transaction), f)
	}));
	const client = Object.assign(make$2(getConnection, options.compiler, options.spanAttributes, options.transformRows, borrower), {
		[TypeId$1]: TypeId$1,
		safe: void 0,
		withTransaction,
		transactionService,
		afterCommit,
		batch: (statements) => executeBatch(statements, getConnection, borrower, options.spanAttributes),
		reserve: transactionAcquirer,
		driver: options.driver,
		withoutTransforms() {
			const statement = make$2(getConnection, options.compiler.withoutTransform, options.spanAttributes, void 0, borrower);
			const client = Object.assign(statement, {
				...this,
				...statement
			});
			client.safe = client;
			client.withoutTransforms = () => client;
			return client;
		},
		reactive: options.reactiveQueue ? (keys, effect) => options.reactiveQueue(keys, effect).pipe(map$6(fromQueue), unwrap$1) : reactivity.stream,
		reactiveMailbox: options.reactiveQueue ?? reactivity.query
	});
	client.safe = client;
	return client;
});
const makeSqliteAcquirers = (options) => {
	const { isTransaction, semaphore } = options;
	let poisoned;
	const poison = (cause) => poisoned = new SqlError({ reason: new ConnectionError({
		message: "SQLite connection cannot be reused after failed COMMIT cleanup",
		operation: "rollback",
		cause
	}) });
	const rollback = (conn) => {
		if (isTransaction) return isTransaction(conn) ? asVoid(conn.executeUnprepared("ROLLBACK", [], void 0)) : void_$3;
		return conn.executeUnprepared("ROLLBACK", [], void 0).pipe(asVoid, catchIf(isNoTransactionError, () => void_$3));
	};
	const available = flatMap$1(options.connection, (conn) => {
		if (poisoned === void 0) return succeed$4(conn);
		return matchCauseEffect(rollback(conn), {
			onFailure: (cause) => fail$2(poison(cause)),
			onSuccess: () => {
				poisoned = void 0;
				return succeed$4(conn);
			}
		});
	});
	const lease = uninterruptibleMask$1((restore) => andThen(restore(semaphore.takeScoped(1)), available));
	return {
		acquirer: lease,
		borrower: (f) => semaphore.withPermit(flatMap$1(available, f)),
		transactionAcquirer: lease,
		onCommitFailure: (conn) => tapCause(rollback(conn), (cause) => sync$1(() => poison(cause))),
		isTransaction: isTransaction && ((conn) => isTransaction(conn))
	};
};
const isNoTransactionError = (error) => {
	const cause = error.reason.cause;
	const message = typeof cause === "string" ? cause : hasProperty(cause, "message") && typeof cause.message === "string" ? cause.message : "";
	return /no transaction is active/i.test(message);
};
const failuresToDefects = (cause) => fromReasons(cause.reasons.map((reason) => isFailReason(reason) ? makeDieReason(reason.error).annotate(reasonAnnotations(reason)) : reason));
const afterCommitBuffers = new WeakMap();
const hasEnded = (buffer) => {
	for (; buffer !== void 0; buffer = buffer.parent) if (!buffer.open) return true;
	return false;
};
const transactionEnded = suspend$1(() => fail$2(new SqlError({ reason: new UnknownError({
	cause: void 0,
	message: "SqlClient: the transaction has already ended"
}) })));
const activeTransactionConnection = (transaction) => hasEnded(afterCommitBuffers.get(transaction)) ? transactionEnded : succeed$4(transaction[0]);
const runAfterCommit = (effect) => ignoreCause(effect, {
	log: "Unhandled",
	message: "Unhandled error in SqlClient.afterCommit callback"
});
const makeAfterCommit = (transactionService) => (effect) => withFiber$1((fiber) => {
	const transaction = getOrUndefined(fiber.context, transactionService);
	const buffer = transaction && afterCommitBuffers.get(transaction);
	if (buffer === void 0) return runAfterCommit(effect);
	if (hasEnded(buffer)) return die(new Error("SqlClient.afterCommit: the transaction has already ended"));
	buffer.callbacks.push(provideContext(effect, omit$1(transactionService)(fiber.context)));
	return void_$3;
});
const makeWithTransaction = (options) => {
	const transactionSemaphore = Service(`effect/sql/SqlClient/TransactionSemaphore/${transactionSemaphoreIdCounter++}`);
	const afterCommit = makeAfterCommit(options.transactionService);
	const target = spanTarget(options.spanAttributes);
	const deferInvalidations = (reactivity) => {
		const invalidate = (keys) => afterCommit(sync$1(() => reactivity.invalidateUnsafe(keys)));
		return {
			...reactivity,
			invalidate,
			mutation: (keys, effect) => tap(effect, invalidate(keys))
		};
	};
	return (effect) => uninterruptibleMask$1((restore) => useSpan("sql.transaction", { kind: "internal" }, (span) => withFiber$1((fiber) => {
		for (const [key, value] of options.spanAttributes) span.attribute(key, value);
		const services = fiber.context;
		const reactivity = getOrUndefined(services, Reactivity);
		const waitedClock = fiber.cache.tracerEnabled && fiber.getRef(SpanPropagationEnabled) ? waitClock(fiber) : void 0;
		const control = (operation, effect) => useSpan(target === void 0 ? operation : `${operation} ${target}`, {
			kind: "client",
			parent: span
		}, (controlSpan) => {
			for (const [key, value] of options.spanAttributes) controlSpan.attribute(key, value);
			controlSpan.attribute(ATTR_DB_OPERATION_NAME, operation);
			return effect;
		});
		const parent = getOrUndefined(services, options.transactionService);
		const scope = parent === void 0 ? makeUnsafe$4() : void 0;
		const conn = scope === void 0 ? suspend$1(() => activeTransactionConnection(parent)) : provide(options.acquireConnection(restore), scope).pipe(provideService(ParentSpan, span), map$6((conn) => {
			if (waitedClock !== void 0) recordConnectionWait(span, waitedClock);
			return conn;
		}));
		const id = parent === void 0 ? 0 : parent[1] + 1;
		const buffer = {
			callbacks: [],
			parent: parent === void 0 ? void 0 : afterCommitBuffers.get(parent),
			open: true
		};
		let committed = false;
		const rollback = (conn) => orDie(control("ROLLBACK", options.rollback(conn)));
		const start = (conn) => id === 0 ? onInterrupt(control("BEGIN", options.begin(conn, fiber.getRef(BeginTransaction), restore)), () => rollback(conn)) : control("SAVEPOINT", options.savepoint(conn, id));
		const transaction = flatMap$1(conn, (conn) => start(conn).pipe(flatMap$1(() => {
			const level = [conn, id];
			afterCommitBuffers.set(level, buffer);
			const transactionContext = services.pipe(add(options.transactionService, level), add(CurrentTransactionService, options.transactionService), reactivity ? add(Reactivity, deferInvalidations(reactivity)) : identity, add(transactionSemaphore, makeUnsafe$2(1)), add(ParentSpan, span));
			return onExitPrimitive$1(updateContext$1(restore(effect), (current) => current === services ? transactionContext : merge$1(current, transactionContext)), (exit) => {
				buffer.open = false;
				if (hasEnded(buffer.parent)) return isSuccess(exit) ? transactionEnded : exit;
				let effect;
				if (isSuccess(exit)) {
					if (id === 0) {
						const onCommitFailure = options.onCommitFailure;
						const commit = control("COMMIT", options.commit(conn));
						effect = onCommitFailure ? catchCause(commit, (commitCause) => matchCauseEffect(control("ROLLBACK", onCommitFailure(conn)), {
							onFailure: (cleanupCause) => failCause$1(failuresToDefects(combine$1(commitCause, cleanupCause))),
							onSuccess: () => failCause$1(commitCause)
						})) : commit;
					} else effect = void_$3;
				} else effect = id > 0 ? orDie(control("ROLLBACK TO SAVEPOINT", options.rollbackSavepoint(conn, id))) : rollback(conn);
				if (id > 0 && options.releaseSavepoint) {
					const release = orDie(control("RELEASE SAVEPOINT", options.releaseSavepoint(conn, id)));
					effect = flatMap$1(effect, () => hasEnded(buffer.parent) ? void_$3 : release);
				}
				return flatMap$1(effect, () => {
					committed = isSuccess(exit);
					return exit;
				});
			}, true);
		})));
		const owned = scope === void 0 ? transaction : onExitPrimitive$1(transaction, (exit) => close(scope, exit), true);
		const settled = onExitPrimitive$1(owned, () => {
			if (!committed || buffer.callbacks.length === 0) return;
			if (buffer.parent !== void 0) {
				buffer.parent.callbacks.push(...buffer.callbacks);
				return;
			}
			return forEach(buffer.callbacks, runAfterCommit, { discard: true });
		}, true);
		return id === 0 ? settled : restore(getUnsafe(services, transactionSemaphore).withPermit(uninterruptible(settled)));
	})));
};
const TransactionConnection = (clientId) => Service(`effect/sql/SqlClient/TransactionConnection/${clientId}`);
const SafeIntegers = Reference("effect/sql/SqlClient/SafeIntegers", { defaultValue: () => false });
const BeginTransaction = Reference("effect/sql/SqlClient/BeginTransaction", { defaultValue: () => void 0 });
const match = dual(2, (self, { onDefined, onUndefined }) => self === void 0 ? onUndefined() : onDefined(self));
const TypeId = "~effect/persistence/KeyValueStore";
const ErrorTypeId = "~effect/persistence/KeyValueStore/KeyValueStoreError";
var KeyValueStoreError = class extends TaggedError$1("KeyValueStoreError") {
	[ErrorTypeId] = ErrorTypeId;
};
const KeyValueStore = Service("effect/persistence/KeyValueStore");
const make = (options) => KeyValueStore.of({
	[TypeId]: TypeId,
	has: (key) => map$6(options.get(key), isNotUndefined),
	isEmpty: map$6(options.size, (size) => size === 0),
	clearPrefix: (prefix) => prefix.length === 0 ? options.clear : flatMap$1(options.keys, (keys) => forEach(keys, (key) => key.startsWith(prefix) ? options.remove(key) : void_$3, { discard: true })),
	modify: (key, f) => flatMap$1(options.get(key), (o) => {
		if (o === void 0) return undefined_$1;
		const newValue = f(o);
		return as(options.set(key, newValue), newValue);
	}),
	modifyUint8Array: (key, f) => flatMap$1(options.getUint8Array(key), (o) => {
		if (o === void 0) return undefined_$1;
		const newValue = f(o);
		return as(options.set(key, newValue), newValue);
	}),
	...options
});
const utf8Decoder = new TextDecoder("utf-8", { ignoreBOM: true });
const escapeLike = (prefix) => `${prefix.replace(/[!%_[\]]/g, "!$&")}%`;
const layerSql = (options = {}) => effect(KeyValueStore)(gen(function* () {
	const sql = (yield* SqlClient).withoutTransforms();
	const tableName = options.table ?? "effect_key_value_store";
	const table = sql(tableName);
	yield* sql.onDialectOrElse({
		mysql: () => sql`
          CREATE TABLE IF NOT EXISTS ${table} (
            id VARCHAR(191) PRIMARY KEY,
            value BLOB NOT NULL,
            value_type SMALLINT NOT NULL
          )
        `,
		pg: () => sql`
          CREATE TABLE IF NOT EXISTS ${table} (
            id TEXT PRIMARY KEY,
            value BYTEA NOT NULL,
            value_type SMALLINT NOT NULL
          )
        `,
		mssql: () => sql`
          IF NOT EXISTS (SELECT * FROM sysobjects WHERE name=${tableName} AND xtype='U')
          CREATE TABLE ${table} (
            id NVARCHAR(450) PRIMARY KEY,
            value VARBINARY(MAX) NOT NULL,
            value_type SMALLINT NOT NULL
          )
        `,
		orElse: () => sql`
          CREATE TABLE IF NOT EXISTS ${table} (
            id TEXT PRIMARY KEY,
            value BLOB NOT NULL,
            value_type INTEGER NOT NULL
          )
        `
	}).pipe(orDie);
	const upsert = sql.onDialectOrElse({
		pg: () => (entry) => sql`
          INSERT INTO ${table} (id, value, value_type) VALUES (${entry.id}, ${entry.value}, ${entry.value_type})
          ON CONFLICT (id) DO UPDATE SET value=EXCLUDED.value, value_type=EXCLUDED.value_type
        `.unprepared,
		mysql: () => (entry) => sql`
          INSERT INTO ${table} (id, value, value_type) VALUES (${entry.id}, ${entry.value}, ${entry.value_type})
          ON DUPLICATE KEY UPDATE value=VALUES(value), value_type=VALUES(value_type)
        `,
		mssql: () => (entry) => sql`
          MERGE ${table} AS target
          USING (SELECT ${entry.id} AS id, ${entry.value} AS value, ${entry.value_type} AS value_type) AS source
          ON target.id = source.id
          WHEN MATCHED THEN UPDATE SET value = source.value, value_type = source.value_type
          WHEN NOT MATCHED THEN INSERT (id, value, value_type)
          VALUES (source.id, source.value, source.value_type);
        `,
		orElse: () => (entry) => sql`
          INSERT INTO ${table} (id, value, value_type) VALUES (${entry.id}, ${entry.value}, ${entry.value_type})
          ON CONFLICT(id) DO UPDATE SET value=excluded.value, value_type=excluded.value_type
        `.unprepared
	});
	const deleteByPrefix = sql.onDialectOrElse({
		orElse: () => (prefix) => sql`DELETE FROM ${table} WHERE substr(id, 1, length(${prefix})) = ${prefix}`,
		pg: () => (prefix) => sql`DELETE FROM ${table} WHERE id LIKE ${escapeLike(prefix)} ESCAPE '!'`,
		mysql: () => (prefix) => {
			const pattern = escapeLike(prefix);
			return sql`DELETE FROM ${table} WHERE id LIKE ${pattern} ESCAPE '!' AND CONVERT(id USING utf8mb4) COLLATE utf8mb4_bin LIKE ${pattern} ESCAPE '!'`;
		},
		mssql: () => (prefix) => {
			const pattern = escapeLike(prefix);
			return sql`DELETE FROM ${table} WHERE id LIKE ${pattern} ESCAPE '!' AND id COLLATE Latin1_General_100_BIN2 LIKE ${pattern} ESCAPE '!'`;
		}
	});
	const encoder = new TextEncoder();
	const ValueTypeString = 0;
	const ValueTypeUint8Array = 1;
	return make({
		get: (key) => sql`SELECT value, value_type FROM ${table} WHERE id = ${key}`.pipe(mapError((cause) => new KeyValueStoreError({
			method: "get",
			key,
			message: `Unable to get item with key ${key}`,
			cause
		})), flatMap$1((rows) => {
			if (rows.length === 0) return undefined_$1;
			const row = rows[0];
			switch (row.value_type) {
				case ValueTypeString: return succeed$4(utf8Decoder.decode(row.value));
				case ValueTypeUint8Array: return succeed$4(encode(row.value));
				default: return fail$2(new KeyValueStoreError({
					method: "get",
					key,
					message: `Invalid stored value type for key ${key}: ${row.value_type}`
				}));
			}
		})),
		getUint8Array: (key) => sql`SELECT value, value_type FROM ${table} WHERE id = ${key}`.pipe(mapError((cause) => new KeyValueStoreError({
			method: "getUint8Array",
			key,
			message: `Unable to get item with key ${key}`,
			cause
		})), flatMap$1((rows) => {
			if (rows.length === 0) return undefined_$1;
			const row = rows[0];
			switch (row.value_type) {
				case ValueTypeString: return succeed$4(row.value);
				case ValueTypeUint8Array: return succeed$4(row.value);
				default: return fail$2(new KeyValueStoreError({
					method: "getUint8Array",
					key,
					message: `Invalid stored value type for key ${key}: ${row.value_type}`
				}));
			}
		})),
		set: (key, value) => upsert({
			id: key,
			value: typeof value === "string" ? encoder.encode(value) : value,
			value_type: typeof value === "string" ? ValueTypeString : ValueTypeUint8Array
		}).pipe(mapError((cause) => new KeyValueStoreError({
			method: "set",
			key,
			message: `Unable to set item with key ${key}`,
			cause
		})), asVoid),
		remove: (key) => sql`DELETE FROM ${table} WHERE id = ${key}`.pipe(mapError((cause) => new KeyValueStoreError({
			method: "remove",
			key,
			message: `Unable to remove item with key ${key}`,
			cause
		})), asVoid),
		clear: sql`DELETE FROM ${table}`.pipe(mapError((cause) => new KeyValueStoreError({
			method: "clear",
			message: `Unable to clear storage`,
			cause
		})), asVoid),
		clearPrefix: (prefix) => deleteByPrefix(prefix).pipe(mapError((cause) => new KeyValueStoreError({
			method: "clearPrefix",
			key: prefix,
			message: `Unable to clear items with prefix ${prefix}`,
			cause
		})), asVoid),
		size: sql`SELECT COUNT(*) as count FROM ${table}`.pipe(mapError((cause) => new KeyValueStoreError({
			method: "size",
			message: `Unable to get size`,
			cause
		})), map$6((rows) => rows.length === 0 ? 0 : Number(rows[0].count))),
		keys: sql`SELECT id FROM ${table}`.pipe(mapError((cause) => new KeyValueStoreError({
			method: "keys",
			message: `Unable to get keys`,
			cause
		})), map$6((rows) => rows.map((row) => row.id)))
	});
}));
const SchemaStoreTypeId = "~effect/persistence/KeyValueStore/SchemaStore";
const toSchemaStore = dual(2, (self, schema) => {
	const jsonSchema = fromJsonString(toCodecJson(schema));
	const decode = decodeEffect(jsonSchema);
	const encode = encodeEffect(jsonSchema);
	const get = (key) => flatMap$1(self.get(key), match({
		onUndefined: () => succeedNone$1,
		onDefined: (value) => asSome$1(decode(value))
	}));
	const set = (key, value) => flatMap$1(encode(value), (json) => self.set(key, json));
	const modify = (key, f) => flatMap$1(get(key), (o) => {
		if (isNone(o)) return succeedNone$1;
		const newValue = f(o.value);
		return as(set(key, newValue), some(newValue));
	});
	return {
		[SchemaStoreTypeId]: SchemaStoreTypeId,
		get,
		set,
		modify,
		remove: self.remove,
		clear: self.clear,
		size: self.size,
		keys: self.keys,
		has: self.has,
		isEmpty: self.isEmpty
	};
});
export { Union as $, encode as $t, BooleanLiterals as A, keys as An, empty as At, Never as B, fromRecordUnsafe as Bt, option as C, Clock as Cn, toJsonSchemaDocument as Ct, Any as D, fromEntries as Dn, defaultParseOptions as Dt, withDefault as E, filter as En, unixPathAddress as Et, FalseLiterals as F, stripSearchAndHash as Ft, String$2 as G, remove as Gt, NullOr as H, isRedactedName$1 as Ht, Finite as I, unwrap as It, TaggedError as J, setAll$1 as Jt, StringFromUriComponent as K, retryAfterDelay as Kt, Int$1 as L, CurrentRedactedNames$1 as Lt, Defect as M, mapKeys as Mn, redactUrl as Mt, Error$1 as N, toEntries as Nn, setAll as Nt, ArraySchema as O, get$1 as On, defaultFormatter as Ot, Exit as P, values as Pn, fromBody as Pt, UndefinedOr as Q, fromSetCookie as Qt, Literal as R, empty$1 as Rt, map as S, sumAll as Sn, toCodecStringTree as St, schema as T, monotonicTimeNanos as Tn, inetAddressFromIpString as Tt, Number$1 as U, merge as Ut, NonEmptyArray as V, get as Vt, Record$1 as W, parseRetryAfter as Wt, Tuple as X, make$11 as Xt, TrueLiterals as Y, isRedacted as Yt, Uint8Array$1 as Z, value as Zt, NonEmptyString as _, trim as _n, makeFilter as _t, SqlClient as a, isEmpty as an, decodeSync as at, URL$1 as b, multiply as bn, tag as bt, defaultTransforms as c, length as cn, encodeEffect as ct, classifySqliteError as d, slice as dn, encodeUnknownOption as dt, make$15 as en, Unknown as et, layer as f, split$1 as fn, fromJsonString as ft, Literals as g, toLowerCase as gn, make$6 as gt, Int as h, takeRight as hn, isSchema as ht, SafeIntegers as i, indexOf as in, decodeEffect as it, Class as j, map$1 as jn, fromInput as jt, Boolean$1 as k, isEmptyRecord as kn, CurrentRedactedNames as kt, makeCompilerSqlite as l, match$1 as ln, encodeSync as lt, Boolean as m, takeLeft as mn, isBetween as mt, layerSql as n, endsWith as nn, check as nt, make$1 as o, isNonEmpty$1 as on, decodeUnknownEffect as ot, Array$1 as p, startsWith as pn, is as pt, Struct as q, set as qt, toSchemaStore as r, includes as rn, declare as rt, makeSqliteAcquirers as s, lastIndexOf as sn, decodeUnknownOption as st, KeyValueStore as t, makeUnsafe$2 as tn, Void as tt, SqlError as u, replaceAll as un, encodeUnknownEffect as ut, Record as v, trimStart as vn, optional as vt, orElse as w, currentTimeMillis as wn, withDecodingDefaultKey as wt, all as x, round as xn, toCodecJson as xt, String$1 as y, max as yn, optionalKey as yt, Literals$1 as z, fromInput$1 as zt };
