import { E as suspend, K as take, O as toReadableStream, c as ensuring, f as fromReadableStream, l as fail } from "./NodeFileSystem.js";
import { $ as map$2, A as failCause, Aa as Reference, Ao as withFiber, As as identity, At as scoped, Bt as tapError$1, C as context, Ca as match$3, Ci as taggedEnum, Cs as symbol, D as ensuring$1, Do as isEffect, Dr as LogToStderr$1, Ds as constVoid, Dt as runSync, Ea as try_, Fa as getOrUndefined, Fo as NodeInspectSymbol, Gi as fromIterable$1, Gr as fnUntraced, Gt as tryPromise, H as fromResult, Hi as findFirstIndex, Ho as redact$2, I as fnUntraced$1, It as suspend$1, J as isEffect$1, Ja as getOrElse, K as interrupt, Ka as fromNullishOr, Kn as fail$4, Kt as try_$1, La as make$12, Ln as MinimumLogLevel, Lo as format, Lt as sync$1, Mi as seconds, Mo as setStackTraceLimit, N as flatMap$1, Na as empty$6, No as BaseProto, Ns as pipe, Oi as max, Os as dual, Pa as get$2, Po as Class, Pt as succeed$2, Qt as void_, Ra as merge$1, Ri as empty$7, Rn as TracerEnabled, Si as TaggedError, Sr as squash, Ss as structure, St as result, Ta as succeed$1, Tr as CurrentLoggers$1, Ts as constTrue, U as gen, Ui as findLast, Uo as symbolRedactable, Ur as filterDisablePropagation, Va as exists, Vi as findFirst, Wo as hasProperty, X as logError, Xa as isNone, Xo as isNotUndefined, Xt as updateContext, Ya as getOrUndefined$1, Yn as isSuccess, Yr as loggerMake, Yt as uninterruptibleMask, Za as isSome, Zt as useSpan, _ as catchFilter, _s as array, _t as provideContext, aa as match, ar as fail$3, at as matchCauseEffect, b as catchTag, bs as number, bt as raceFirst, c as andThen, ca as reduce, ci as sync, cn as fromStep, cr as hasInterrupts, cs as or, dt as onInterrupt, ea as isReadonlyArrayNonEmpty, er as IllegalArgumentError, fn as toStep, ga as fail$1, gi as externalSpan, go as Prototype, gs as symbol$1, gt as provide$1, ho as strictEqual, hr as isTimeoutError, hs as equals, ht as promise, ia as map$3, io as some, it as match$2, ja as Service, ji as nanos, jo as getStackTraceLimit, k as fail$2, ki as millis, kn as addFinalizer, ln as isSchedule, lr as hasInterruptsOnly, ls as assignProperty, mo as make$11, ms as asEquivalence, nn as withParentSpan, no as none, nt as mapError, p as cached, pi as DisablePropagation, po as Tuple, pr as isFailReason, ps as pipeArguments, pt as orDie, qa as fromUndefinedOr, ra as makeEquivalence$2, rs as isString, sn as forever, tn as withFiber$1, to as match$1, ts as isObjectKeyword, us as ownEnumerableKeys, vs as combine$1, vt as provideService, w as contextWith, wa as merge$2, wr as ConsoleRef, ws as constFalse, wt as runFork, x as catchTags, xa as isSuccess$1, xi as Error$1, xr as reasonAnnotations, xt as repeat, ya as isFailure, yn as effect, yo as PipeInspectableProto, ys as hash, zn as TracerTimingEnabled, zt as tapCause } from "./PlatformError.js";
import { A as ArraySchema, Ct as Clock, F as FalseLiterals, K as TaggedError$1, M as BooleanLiterals, N as Defect, P as Error$2, Q as decodeUnknownEffect, R as Literal, U as String$4, Y as Union, Z as decodeEffect, at as optional$2, ct as toCodecJson, lt as toCodecStringTree, nt as is, ot as optionalKey, q as TrueLiterals, st as tag, tt as fromJsonString } from "./KeyValueStore.js";
const makeEquivalence$1 = Tuple;
const empty$5 = () => ({});
const collect = dual(2, (self, f) => {
	const out = [];
	for (const key of keys(self)) out.push(f(key, self[key]));
	return out;
});
const toEntries = collect((key, value) => [key, value]);
const has = dual(2, (self, key) => Object.hasOwn(self, key));
const get$1 = dual(2, (self, key) => Object.hasOwn(self, key) ? some(self[key]) : none());
const filter = dual(2, (self, predicate) => {
	const out = empty$5();
	for (const key of keys(self)) {
		const value = self[key];
		if (predicate(value, key)) assignProperty(out, key, value);
	}
	return out;
});
const getSomes = (self) => {
	const out = empty$5();
	for (const key of keys(self)) {
		const option = self[key];
		if (isSome(option)) assignProperty(out, key, option.value);
	}
	return out;
};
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
const TypeId$16 = "~effect/DateTime";
const TimeZoneTypeId = "~effect/DateTime/TimeZone";
const Proto$10 = {
	[TypeId$16]: TypeId$16,
	pipe() {
		return pipeArguments(this, arguments);
	},
	[NodeInspectSymbol]() {
		return this.toString();
	},
	toJSON() {
		return toDateUtc(this).toJSON();
	}
};
const ProtoUtc = {
	...Proto$10,
	_tag: "Utc",
	[symbol]() {
		return number(this.epochMilliseconds);
	},
	[symbol$1](that) {
		return isDateTime(that) && that._tag === "Utc" && this.epochMilliseconds === that.epochMilliseconds;
	},
	toString() {
		return `DateTime.Utc(${toDateUtc(this).toJSON()})`;
	}
};
const ProtoZoned = {
	...Proto$10,
	_tag: "Zoned",
	[symbol]() {
		return combine$1(number(this.epochMilliseconds))(hash(this.zone));
	},
	[symbol$1](that) {
		return isDateTime(that) && that._tag === "Zoned" && this.epochMilliseconds === that.epochMilliseconds && equals(this.zone, that.zone);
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
const isDateTime = (u) => hasProperty(u, TypeId$16);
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
const makeUnsafe$1 = (input) => {
	if (isDateTime(input)) return input;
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
const toDateUtc = (self) => new Date(self.epochMilliseconds);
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
const Number$2 = globalThis.Number;
const sumAll = (collection) => {
	let out = 0;
	for (const n of collection) out += n;
	return out;
};
const round = dual(2, (self, precision) => {
	if (precision > 0 && Number$2.isInteger(precision) && Number$2.isInteger(self)) return self;
	const factor = Math.pow(10, precision);
	return Math.round(self * factor) / factor;
});
const makeUnsafe = makeUnsafe$1;
const toEpochMillis = toEpochMillis$1;
const TypeId$15 = "~effect/http/Cookies";
const CookieTypeId = "~effect/http/Cookies/Cookie";
const Proto$9 = {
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
const make$10 = (cookies) => {
	const self = Object.create(Proto$9);
	self.cookies = cookies;
	return self;
};
const fromIterable = (cookies) => setAllCookie(empty$4, cookies);
const fromSetCookie = (headers) => {
	const arrayHeaders = typeof headers === "string" ? [headers] : headers;
	const cookies = [];
	for (const header of arrayHeaders) {
		const cookie = parseSetCookie(header.trim());
		if (cookie) cookies.push(cookie);
	}
	return fromIterable(cookies);
};
const cookieDateDelimiterRegExp = /[\t\x20-\x2f\x3b-\x40\x5b-\x60\x7b-\x7e]+/;
const cookieTimeRegExp = /^(\d{1,2}):(\d{1,2}):(\d{1,2})(?!\d)/;
const cookieDayRegExp = /^\d{1,2}(?!\d)/;
const cookieYearRegExp = /^\d{2,4}(?!\d)/;
const cookieMonths = [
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
const parseCookieDate = (input) => {
	let time = null;
	let day = -1;
	let month = -1;
	let year = -1;
	for (const token of input.split(cookieDateDelimiterRegExp)) {
		if (time === null && (time = cookieTimeRegExp.exec(token)) !== null) continue;
		if (day === -1 && cookieDayRegExp.test(token)) {
			day = parseInt(token, 10);
			continue;
		}
		if (month === -1 && (month = cookieMonths.indexOf(token.slice(0, 3).toLowerCase())) !== -1) continue;
		if (year === -1 && cookieYearRegExp.test(token)) year = parseInt(token, 10);
	}
	if (time === null || day === -1 || month === -1 || year === -1) return;
	if (year < 100) year += year < 70 ? 2e3 : 1900;
	const [hour, minute, second] = time.slice(1).map(Number);
	if (year < 1601 || hour > 23 || minute > 59 || second > 59) return;
	const date = new Date(Date.UTC(year, month, day, hour, minute, second));
	return date.getUTCDate() === day ? date : void 0;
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
				const date = parseCookieDate(value);
				if (date !== void 0) options.expires = date;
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
const empty$4 = make$10([]);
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
	return make$10(result);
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
const stringOrRedacted = (val) => typeof val === "string" ? val : value$1(val);
const TypeId$14 = "~effect/Redacted";
const isRedacted = (u) => hasProperty(u, TypeId$14);
const make$9 = (value, options) => {
	const self = Object.create(Proto$8);
	if (options?.label) self.label = options.label;
	redactedRegistry.set(self, value);
	return self;
};
const Proto$8 = {
	[TypeId$14]: { _A: (_) => _ },
	label: void 0,
	...PipeInspectableProto,
	toJSON() {
		return this.toString();
	},
	toString() {
		return `<redacted${isString(this.label) ? ":" + this.label : ""}>`;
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
const Proto$7 = Object.defineProperties(Object.create(null), {
	[TypeId$13]: { value: TypeId$13 },
	[symbolRedactable]: { value(context) {
		return redact$1(this, get$2(context, CurrentRedactedNames$1));
	} },
	toJSON: { value() {
		return redact$2(this);
	} },
	[symbol$1]: { value(that) {
		return Equivalence$1(this, that);
	} },
	[symbol]: { value() {
		return structure(this);
	} },
	toString: { value: BaseProto.toString },
	[NodeInspectSymbol]: { value: BaseProto[NodeInspectSymbol] }
});
const make$8 = (input) => Object.assign(Object.create(Proto$7), input);
const Equivalence$1 = makeEquivalence(strictEqual());
const empty$3 = Object.create(Proto$7);
const fromInput$1 = (input) => {
	if (input === void 0) return empty$3;
	else if (Symbol.iterator in input) {
		const out = Object.create(Proto$7);
		for (const [k, v] of input) {
			const key = k.toLowerCase();
			out[key] = key in out ? `${out[key]}, ${v}` : v;
		}
		return out;
	}
	const out = Object.create(Proto$7);
	for (const [k, v] of Object.entries(input)) if (Array.isArray(v)) out[k.toLowerCase()] = v.join(", ");
	else if (v !== void 0) out[k.toLowerCase()] = v;
	return out;
};
const fromRecordUnsafe = (input) => Object.setPrototypeOf(input, Proto$7);
const get = dual(2, (self, key) => fromUndefinedOr(self[key.toLowerCase()]));
const set = dual(3, (self, key, value) => {
	const out = make$8(self);
	out[key.toLowerCase()] = value;
	return out;
});
const setAll$1 = dual(2, (self, headers) => make$8({
	...self,
	...fromInput$1(headers)
}));
const merge = dual(2, (self, headers) => {
	const out = make$8(self);
	Object.assign(out, headers);
	return out;
});
const remove = dual(2, (self, key) => {
	const out = make$8(self);
	delete out[key.toLowerCase()];
	return out;
});
const redact$1 = dual(2, (self, key) => {
	const out = { ...self };
	const modify = (key) => {
		if (typeof key === "string") {
			const k = key.toLowerCase();
			if (k in self) out[k] = make$9(self[k]);
		} else for (const name in self) if (name.search(key) !== -1) out[name] = make$9(self[name]);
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
var HeaderParseErrorReason = class extends Error$1 {};
var HeaderParseError = class HeaderParseError extends TaggedError("HeaderParseError") {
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
const parseRetryAfter$1 = (input) => {
	const trimmed = input.trim();
	if (wholeSeconds.test(trimmed)) {
		const seconds$1 = Number(trimmed);
		const duration = Number.isSafeInteger(seconds$1 * 1e3) ? seconds(seconds$1) : nanos(BigInt(trimmed) * nanosPerSecond);
		return succeed$1({
			_tag: "Duration",
			duration
		});
	}
	const millis = httpDateToMillis(trimmed);
	return millis === void 0 ? fail$1(HeaderParseError.fromReason("InvalidRetryAfter", input)) : succeed$1(retryAfterDateTime(makeUnsafe(millis)));
};
const retryAfterDelay$1 = (self, now) => self._tag === "Duration" ? self.duration : millis(Math.max(0, toEpochMillis(self.dateTime) - now));
const unwrap = (value$3) => typeof value$3 === "string" ? value$3 : value(value$3);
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
const Proto$6 = {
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
		return Equivalence(this, that);
	},
	[symbol]() {
		return array(this.params.flat());
	}
};
const make$7 = (params) => {
	const self = Object.create(Proto$6);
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
	return make$7(out);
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
const Equivalence = make$11((a, b) => arrayEquivalence(a.params, b.params));
const arrayEquivalence = makeEquivalence$2(makeEquivalence$1([strictEqual(), asEquivalence()]));
const empty$2 = make$7([]);
const setAll = dual(2, (self, input) => {
	const params = fromInput(input).params.slice();
	const keys = new Set();
	for (let i = 0; i < params.length; i++) keys.add(params[i][0]);
	for (let i = 0; i < self.params.length; i++) {
		if (keys.has(self.params[i][0])) continue;
		params.push(self.params[i]);
	}
	return make$7(params);
});
const redact = dual(2, (self, key) => {
	const patterns = Array.isArray(key) ? key : [key];
	return self.params.map(([name, value]) => [name, typeof value === "string" && isRedactedName(name, patterns) ? make$9(value) : value]);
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
const currentRedactedNames = () => get$2(globalThis["~effect/Fiber/currentFiber"]?.context ?? empty$6(), CurrentRedactedNames);
const CurrentRedactedNames = Reference("effect/http/UrlParams/CurrentRedactedNames", { defaultValue: () => [
	"X-Amz-Signature",
	"X-Amz-Credential",
	"X-Amz-Security-Token",
	"AWSAccessKeyId",
	"Signature",
	"sig",
	"X-Goog-Signature"
] });
const Console = ConsoleRef;
const consoleWith = (f) => withFiber((fiber) => f(fiber.getRef(Console)));
const error = (...args) => consoleWith((console) => sync(() => {
	console.error(...args);
}));
const log = (...args) => consoleWith((console) => sync(() => {
	console.log(...args);
}));
const CurrentLoggers = CurrentLoggers$1;
const LogToStderr = LogToStderr$1;
const make$6 = loggerMake;
const layer = (loggers, options) => effect(CurrentLoggers, withFiber(fnUntraced(function* (fiber) {
	const currentLoggers = new Set(options?.mergeWithExisting === true ? fiber.getRef(CurrentLoggers$1) : []);
	for (const logger of loggers) currentLoggers.add(isEffect(logger) ? yield* logger : logger);
	return currentLoggers;
})));
var InterruptExitCode = class extends Service()("effect/Runtime/InterruptExitCode") {};
const defaultTeardown = (exit, onExit) => {
	if (isSuccess(exit)) return onExit(0);
	if (hasInterruptsOnly(exit.cause)) {
		let code = -1e400;
		for (const reason of exit.cause.reasons) {
			const annotated = getOrUndefined(reasonAnnotations(reason), InterruptExitCode);
			if (annotated === void 0) return onExit(130);
			code = Math.max(code, annotated);
		}
		return onExit(code);
	}
	return onExit(getErrorExitCode(squash(exit.cause)));
};
const makeRunMain = (f) => dual((args) => isEffect$1(args[0]), (effect, options) => {
	const main = options?.disableErrorReporting === true ? effect : tapCause(effect, (cause) => {
		if (hasInterruptsOnly(cause)) return void_;
		return getErrorReported(squash(cause)) ? logError(cause) : void_;
	});
	const teardown = options?.teardown ?? defaultTeardown;
	runFork(withFiber$1((fiber) => {
		try {
			const keepAlive = globalThis.setInterval(constVoid, 0x7fffffff);
			fiber.addObserver(() => {
				clearInterval(keepAlive);
			});
		} catch {}
		f({
			fiber,
			teardown
		});
		return main;
	}));
});
const errorExitCode = "~effect/Runtime/errorExitCode";
const getErrorExitCode = (u) => {
	if (typeof u === "object" && u !== null && "~effect/Runtime/errorExitCode" in u) {
		const code = u[errorExitCode];
		if (typeof code === "number") return code;
	}
	return 1;
};
const errorReported = "~effect/Runtime/errorReported";
const getErrorReported = (u) => {
	if (typeof u === "object" && u !== null && "~effect/Runtime/errorReported" in u) {
		const isReported = u[errorReported];
		if (typeof isReported === "boolean") return isReported;
	}
	return true;
};
const TypeId$11 = "~effect/Stdio";
const Stdio = Service(TypeId$11);
const make$5 = (options) => ({
	[TypeId$11]: TypeId$11,
	stdinIsTerminal: succeed$2(false),
	stdoutIsTerminal: succeed$2(false),
	stderrIsTerminal: succeed$2(false),
	...options
});
const TypeId$10 = "~effect/Terminal";
const QuitErrorTypeId = "~effect/Terminal/QuitError";
var QuitError = class extends Error$2("QuitError")({ _tag: tag("QuitError") }) {
	[QuitErrorTypeId] = QuitErrorTypeId;
};
const isQuitError = (u) => hasProperty(u, QuitErrorTypeId);
const Terminal = Service("effect/Terminal");
const make$4 = (impl) => Terminal.of({
	...impl,
	[TypeId$10]: TypeId$10
});
const TypeId$9 = "~effect/cli/CliError";
const isCliError = (u) => hasProperty(u, TypeId$9);
const userMessage = "~effect/cli/CliError/userMessage";
const getUserMessage = (error) => "~effect/cli/CliError/userMessage" in error && typeof error["~effect/cli/CliError/userMessage"] === "string" ? error[userMessage] : void 0;
var UnrecognizedOption = class extends TaggedError$1(`${TypeId$9}/UnrecognizedOption`)("UnrecognizedOption", {
	option: String$4,
	command: optional$2(ArraySchema(String$4)),
	suggestions: ArraySchema(String$4)
}) {
	[TypeId$9] = TypeId$9;
	get message() {
		const suggestionText = this.suggestions.length > 0 ? `\n\n  Did you mean this?\n    ${this.suggestions.join("\n    ")}` : "";
		return (this.command ? `Unrecognized flag: ${this.option} in command ${this.command.join(" ")}` : `Unrecognized flag: ${this.option}`) + suggestionText;
	}
};
var DuplicateOption = class extends TaggedError$1(`${TypeId$9}/DuplicateOption`)("DuplicateOption", {
	option: String$4,
	parentCommand: String$4,
	childCommand: String$4
}) {
	[TypeId$9] = TypeId$9;
	get message() {
		return `Duplicate flag name "${this.option}" in parent command "${this.parentCommand}" and subcommand "${this.childCommand}". Parent will always claim this flag (Mode A semantics). Consider renaming one of them to avoid confusion.`;
	}
};
var MissingOption = class extends TaggedError$1(`${TypeId$9}/MissingOption`)("MissingOption", { option: String$4 }) {
	[TypeId$9] = TypeId$9;
	get message() {
		return `Missing required flag: --${this.option}`;
	}
};
var MissingArgument = class extends TaggedError$1(`${TypeId$9}/MissingArgument`)("MissingArgument", { argument: String$4 }) {
	[TypeId$9] = TypeId$9;
	get message() {
		return `Missing required argument: ${this.argument}`;
	}
};
var UnexpectedArgument = class extends TaggedError$1(`${TypeId$9}/UnexpectedArgument`)("UnexpectedArgument", { arguments: ArraySchema(String$4) }) {
	[TypeId$9] = TypeId$9;
	get message() {
		return `Unexpected positional ${this.arguments.length === 1 ? "argument" : "arguments"}: ${this.arguments.map((value) => JSON.stringify(value)).join(", ")}`;
	}
};
var InvalidValue = class extends TaggedError$1(`${TypeId$9}/InvalidValue`)("InvalidValue", {
	option: String$4,
	value: String$4,
	expected: String$4,
	kind: Union([Literal("flag"), Literal("argument")])
}) {
	[TypeId$9] = TypeId$9;
	get message() {
		const expectation = this.expected.startsWith("Expected ") || this.expected.startsWith("Expected:") ? this.expected : `Expected: ${this.expected}`;
		if (this.kind === "argument") return `Invalid value for argument <${this.option}>: "${this.value}". ${expectation}`;
		if (this.value.length === 0) return `Missing value for flag --${this.option}. ${expectation}`;
		return `Invalid value for flag --${this.option}: "${this.value}". ${expectation}`;
	}
};
var UnknownSubcommand = class extends TaggedError$1(`${TypeId$9}/UnknownSubcommand`)("UnknownSubcommand", {
	subcommand: String$4,
	parent: optional$2(ArraySchema(String$4)),
	suggestions: ArraySchema(String$4)
}) {
	[TypeId$9] = TypeId$9;
	get message() {
		const suggestionText = this.suggestions.length > 0 ? `\n\n  Did you mean this?\n    ${this.suggestions.join("\n    ")}` : "";
		return this.parent ? `Unknown subcommand "${this.subcommand}" for "${this.parent.join(" ")}"${suggestionText}` : `Unknown subcommand "${this.subcommand}"${suggestionText}`;
	}
};
var ValidationError = class extends TaggedError$1(`${TypeId$9}/ValidationError`)("ValidationError", { message: String$4 }) {
	[TypeId$9] = TypeId$9;
};
var UserError = class extends TaggedError$1(`${TypeId$9}/UserError`)("UserError", {
	cause: Defect(),
	userMessage: optionalKey(String$4)
}) {
	[TypeId$9] = TypeId$9;
	[errorReported] = true;
	get message() {
		if (this.userMessage) return this.userMessage;
		if (typeof this.cause === "string" && this.cause) return this.cause;
		if (this.cause instanceof Error && this.cause.message) return this.cause.message;
		return "An error occurred";
	}
	get [userMessage]() {
		return this.message;
	}
};
const NonShowHelpErrors = Union([
	UnrecognizedOption,
	DuplicateOption,
	MissingOption,
	MissingArgument,
	UnexpectedArgument,
	InvalidValue,
	UnknownSubcommand,
	ValidationError,
	UserError
]);
var ShowHelp = class extends TaggedError$1(`${TypeId$9}/ShowHelp`)("ShowHelp", {
	commandPath: ArraySchema(String$4),
	errors: ArraySchema(NonShowHelpErrors)
}) {
	[TypeId$9] = TypeId$9;
	[errorExitCode] = this.errors.length ? 1 : 0;
	[errorReported] = false;
	get message() {
		return "Help requested";
	}
};
const Proto$5 = { ["~effect/cli/Primitive"]: { _A: identity } };
const isTrueLiteral = is(TrueLiterals);
const isFalseLiteral = is(FalseLiterals);
const isBoolean = (p) => p._tag === "Boolean";
const makePrimitive = (tag, parse) => Object.assign(Object.create(Proto$5), {
	_tag: tag,
	parse
});
const makeSchemaPrimitive = (tag, schema) => {
	const toCodecStringTree$1 = toCodecStringTree(schema);
	const decode = decodeUnknownEffect(toCodecStringTree$1);
	return makePrimitive(tag, (value) => mapError(decode(value), (error) => error.message));
};
const Boolean$2 = makeSchemaPrimitive("Boolean", BooleanLiterals);
const String$3 = makePrimitive("String", (value) => succeed$2(value));
const Choice = (choices) => {
	const choiceMap = new Map(choices);
	const validChoices = choices.map(([key]) => format(key)).join(" | ");
	const primitive = makePrimitive("Choice", (value) => {
		if (choiceMap.has(value)) return succeed$2(choiceMap.get(value));
		return fail$2(validChoices);
	});
	return Object.assign(primitive, {
		choiceMap,
		choiceKeys: choices.map(([key]) => key)
	});
};
const getTypeName = (primitive) => {
	switch (primitive._tag) {
		case "Boolean": return "boolean";
		case "String": return "string";
		case "Int": return "integer";
		case "Finite": return "number";
		case "Date": return "date";
		case "Path": return "path";
		case "Choice": return "choice";
		case "Redacted": return "string";
		case "FileText": return "file";
		case "FileParse": return "file";
		case "FileSchema": return "file";
		case "KeyValuePair": return "key=value";
		case "Never": return "none";
		default: return "value";
	}
};
const getChoiceKeys = (primitive) => primitive._tag === "Choice" ? primitive.choiceKeys : void 0;
const getChoiceKey = (primitive, value) => {
	const choiceMap = primitive.choiceMap;
	if (primitive._tag !== "Choice" || choiceMap === void 0) return void 0;
	for (const [key, choice] of choiceMap) if (choice === value) return key;
};
const getPathType = (primitive) => primitive._tag === "Path" ? primitive.pathType : void 0;
const ESC = "\x1B[";
const SEP = ";";
const reset = `${ESC}0m`;
const bold = `${ESC}1m`;
const italicized = `${ESC}3m`;
const underlined = `${ESC}4m`;
const strikethrough = `${ESC}9m`;
const cursorShow = `${ESC}?25h`;
const cursorHide = `${ESC}?25l`;
const eraseLine = `${ESC}2K`;
const red = `${ESC}31m`;
const green = `${ESC}32m`;
const magenta = `${ESC}35m`;
const white = `${ESC}37m`;
const blackBright = `${ESC}90m`;
const cyanBright = `${ESC}96m`;
const annotate = (colors, text, ...styles) => {
	if (!colors) return text;
	return `${styles.flat().join("")}${text}${reset}`;
};
const detectColors = () => {
	const globalProcess = globalThis.process;
	return typeof globalProcess === "object" && globalProcess !== null && typeof globalProcess.stdout === "object" && globalProcess.stdout !== null && globalProcess.stdout.isTTY === true && !globalProcess.env?.NO_COLOR;
};
const combine = (...styles) => styles;
const cursorTo = (column, row) => {
	if (row === void 0) return `${ESC}${Math.max(column + 1, 0)}G`;
	return `${ESC}${row + 1}${SEP}${Math.max(column + 1, 0)}H`;
};
const cursorDown = (lines = 1) => {
	return `${ESC}${lines}B`;
};
const cursorMove = (column, row = 0) => {
	let command = "";
	if (row < 0) command += `${ESC}${-row}A`;
	if (row > 0) command += `${ESC}${row}B`;
	if (column > 0) command += `${ESC}${column}C`;
	if (column < 0) command += `${ESC}${-column}D`;
	return command;
};
const eraseLines = (rows) => {
	let command = "";
	for (let i = 0; i < rows; i++) command += `${ESC}2K` + (i < rows - 1 ? `${ESC}1A` : "");
	if (rows > 0) command += `${ESC}G`;
	return command;
};
const TypeId$8 = "~effect/cli/Prompt";
const defaultTheme = {
	prefix: "?",
	arrowUp: "\u2191",
	arrowDown: "\u2193",
	checkboxOn: "\u2612",
	checkboxOff: "\u2610",
	tick: "\u2714",
	ellipsis: "\u2026",
	pointerSmall: "\u203A",
	pointer: "\u276F",
	descriptionSeparator: "- ",
	passwordMask: "*",
	toggleSeparator: "/",
	primaryColor: cyanBright,
	mutedColor: blackBright,
	successColor: green,
	errorColor: red,
	submittedColor: white
};
const windowsTheme = {
	...defaultTheme,
	checkboxOn: "[*]",
	checkboxOff: "[ ]",
	tick: "\u221A",
	ellipsis: "...",
	pointerSmall: "\u00BB",
	pointer: ">"
};
const makeTheme = (options) => ({
	...process.platform === "win32" ? windowsTheme : defaultTheme,
	...options,
	colors: options?.colors ?? detectColors()
});
const Theme = Reference("effect/cli/Prompt/Theme", { defaultValue: makeTheme });
const getTheme = (options) => map$2(Theme, (theme) => ({
	...theme,
	...options.theme
}));
const annotateErrorLine = (theme, line) => annotate(theme.colors, line, combine(italicized, theme.errorColor));
const annotateSymbol = (theme, symbol, ...styles) => symbol.length === 0 ? "" : annotate(theme.colors, symbol, ...styles);
const separateSymbol = (symbol, text) => symbol.length === 0 ? text : symbol + " " + text;
const renderPagingPrefix = (theme, showArrowUp, showArrowDown) => {
	const width = Math.max(theme.arrowUp.length, theme.arrowDown.length);
	if (showArrowUp) return theme.arrowUp.padEnd(width);
	if (showArrowDown) return theme.arrowDown.padEnd(width);
	return " ".repeat(width);
};
const Confirm = (options) => {
	const opts = {
		initial: false,
		...options,
		label: {
			confirm: "yes",
			deny: "no",
			...options.label
		},
		placeholder: {
			defaultConfirm: "(Y/n)",
			defaultDeny: "(y/N)",
			...options.placeholder
		}
	};
	const initialState = { value: opts.initial };
	return Custom(initialState, {
		render: handleConfirmRender(opts),
		process: (input) => handleConfirmProcess(input, opts.initial),
		clear: handleConfirmClear(opts)
	});
};
const Custom = (initialState, ...args) => {
	const [events, handlers] = args.length === 1 ? [void 0, args[0]] : [args[0], args[1]];
	const op = Object.create(proto);
	op._tag = "Loop";
	op.initialState = initialState;
	op.render = handlers.render;
	op.process = handlers.process;
	op.clear = handlers.clear;
	op.events = events;
	return op;
};
const Date$1 = (options) => {
	const opts = {
		initial: new globalThis.Date(),
		dateMask: "YYYY-MM-DD HH:mm:ss",
		validate: succeed$2,
		...options,
		locales: {
			...defaultLocales,
			...options.locales
		}
	};
	const dateParts = makeDateParts(opts.dateMask, opts.initial, opts.locales);
	const initialState = {
		dateParts,
		typed: "",
		cursor: dateParts.findIndex((part) => !part.isToken()),
		value: opts.initial,
		error: none()
	};
	return Custom(initialState, {
		render: handleDateRender(opts),
		process: handleDateProcess(opts),
		clear: handleDateClear(opts)
	});
};
const flatMap = dual(2, (self, f) => {
	const op = Object.create(proto);
	op._tag = "OnSuccess";
	op.prompt = self;
	op.onSuccess = f;
	return op;
});
const Number$1 = (options) => {
	const opts = {
		default: 0,
		min: globalThis.Number.NEGATIVE_INFINITY,
		max: globalThis.Number.POSITIVE_INFINITY,
		incrementBy: 1,
		decrementBy: 1,
		precision: 2,
		validate: (n) => {
			if (n < opts.min) return fail$2(`${n} must be greater than or equal to ${opts.min}`);
			if (n > opts.max) return fail$2(`${n} must be less than or equal to ${opts.max}`);
			return succeed$2(n);
		},
		...options
	};
	const initialValue = options.default === void 0 ? "" : `${opts.default}`;
	const initialState = {
		cursor: initialValue.length,
		value: initialValue,
		error: none()
	};
	return Custom(initialState, {
		render: handleRenderFloat(opts),
		process: handleProcessFloat(opts),
		clear: handleNumberClear(opts)
	});
};
const Int = (options) => {
	const opts = {
		default: 0,
		min: globalThis.Number.NEGATIVE_INFINITY,
		max: globalThis.Number.POSITIVE_INFINITY,
		incrementBy: 1,
		decrementBy: 1,
		validate: (n) => {
			if (n < opts.min) return fail$2(`${n} must be greater than or equal to ${opts.min}`);
			if (n > opts.max) return fail$2(`${n} must be less than or equal to ${opts.max}`);
			return succeed$2(n);
		},
		...options
	};
	const initialValue = options.default === void 0 ? "" : `${opts.default}`;
	const initialState = {
		cursor: initialValue.length,
		value: initialValue,
		error: none()
	};
	return Custom(initialState, {
		render: handleRenderInteger(opts),
		process: handleProcessInteger(opts),
		clear: handleNumberClear(opts)
	});
};
const map$1 = dual(2, (self, f) => flatMap(self, (a) => succeed(f(a))));
const Password = (options) => basePrompt(options, "password").pipe(map$1(make$9));
const run$2 = fnUntraced$1(function* (self) {
	const terminal = yield* Terminal;
	const input = yield* cached(terminal.readInput);
	return yield* runWithInput(self, terminal, input);
}, mapError(() => new QuitError({})), scoped);
const getSelectInitialIndex = (choices) => {
	let initialIndex = 0;
	let seenSelected = -1;
	for (let i = 0; i < choices.length; i++) if (choices[i].selected === true) {
		if (seenSelected !== -1) throw new Error("InvalidArgumentException: only a single choice can be selected by default for Prompt.Select");
		seenSelected = i;
	}
	if (seenSelected !== -1) initialIndex = seenSelected;
	return initialIndex;
};
const Select = (options) => {
	const opts = {
		maxPerPage: 10,
		...options
	};
	const initialIndex = getSelectInitialIndex(opts.choices);
	return Custom(initialIndex, {
		render: handleSelectRender(opts),
		process: handleSelectProcess(opts),
		clear: handleSelectClear(opts)
	});
};
const succeed = (value) => {
	const op = Object.create(proto);
	op._tag = "Succeed";
	op.value = value;
	return op;
};
const String$2 = (options) => basePrompt(options, "text");
const Toggle = (options) => {
	const opts = {
		initial: false,
		active: "on",
		inactive: "off",
		...options
	};
	return Custom(opts.initial, {
		render: handleToggleRender(opts),
		process: handleToggleProcess,
		clear: () => handleToggleClear(opts)
	});
};
const proto = {
	...Prototype({
		label: "Prompt",
		evaluate() {
			return run$2(this);
		}
	}),
	[TypeId$8]: { _Output: (_) => _ }
};
const runWithInput = (prompt, terminal, input) => suspend$1(() => {
	const op = prompt;
	switch (op._tag) {
		case "Loop": return flatMap$1(input, (queue) => runLoop(op, terminal, queue));
		case "OnSuccess": return flatMap$1(runWithInput(op.prompt, terminal, input), (a) => runWithInput(op.onSuccess(a), terminal, input));
		case "Succeed": return succeed$2(op.value);
	}
});
const runLoop = fnUntraced$1(function* (loop, terminal, input) {
	let state = isEffect$1(loop.initialState) ? yield* loop.initialState : loop.initialState;
	let action = Action$1.NextFrame({ state });
	let clear = "";
	while (true) {
		const msg = yield* loop.render(state, action);
		yield* orDie(terminal.display(clear + msg));
		clear = "";
		if (loop.events) {
			const takeInput = take(input).pipe(map$2((input) => ({
				_tag: "Input",
				input
			})));
			const result = yield* raceFirst(takeInput, take(loop.events).pipe(map$2((value) => ({
				_tag: "Event",
				value
			}))));
			action = yield* loop.process(result, state);
		} else {
			const result = yield* take(input);
			action = yield* loop.process(result, state);
		}
		switch (action._tag) {
			case "Beep": continue;
			case "NextFrame":
				clear = yield* loop.clear(state, action);
				state = action.state;
				continue;
			case "Submit": {
				clear = yield* loop.clear(state, action);
				const msg = yield* loop.render(state, action);
				yield* orDie(terminal.display(clear + msg));
				return action.value;
			}
		}
	}
}, (effect, _, terminal) => ensuring$1(effect, orDie(terminal.display(cursorShow))));
const Action$1 = taggedEnum();
const eraseText = (text, columns) => {
	if (columns === 0) return eraseLine + cursorTo(0);
	let rows = 0;
	const lines = text.split(NEWLINE_REGEXP);
	for (const line of lines) rows += 1 + Math.floor(Math.max(line.length - 1, 0) / columns);
	return eraseLines(rows);
};
const lines = (prompt, columns) => {
	const lines = prompt.split(NEWLINE_REGEXP);
	return columns === 0 ? lines.length : pipe(map$3(lines, (line) => Math.ceil(line.length / columns)), reduce(0, (left, right) => left + right));
};
const clearOutputWithError = (outputText, columns, errorText) => {
	if (errorText !== void 0 && errorText.length > 0) return cursorDown(lines(errorText, columns)) + eraseText(`\n${errorText}`, columns) + eraseText(outputText, columns);
	return eraseText(outputText, columns);
};
const renderBeep = "\x07";
const NEWLINE_REGEXP = /\r?\n/;
const handleConfirmClear = (options) => {
	return fnUntraced$1(function* (state, _) {
		const columns = yield* (yield* Terminal).columns;
		const figures = yield* getTheme(options);
		const confirmMessage = state.value ? options.placeholder.defaultConfirm : options.placeholder.defaultDeny;
		const promptText = renderPrompt(confirmMessage, options.message, figures.prefix, figures.pointerSmall, figures, { plain: true });
		return eraseText(promptText, columns) + (eraseLine + "\x1B[G");
	});
};
const renderConfirmNextFrame = fnUntraced$1(function* (state, options) {
	const figures = yield* getTheme(options);
	const leadingSymbol = annotateSymbol(figures, figures.prefix, figures.primaryColor);
	const trailingSymbol = annotateSymbol(figures, figures.pointerSmall, figures.mutedColor);
	const confirmMessage = state.value ? options.placeholder.defaultConfirm : options.placeholder.defaultDeny;
	const confirm = annotate(figures.colors, confirmMessage, figures.mutedColor);
	const promptMsg = renderPrompt(confirm, options.message, leadingSymbol, trailingSymbol, figures);
	return cursorHide + promptMsg;
});
const renderConfirmSubmission = fnUntraced$1(function* (value, options) {
	const figures = yield* getTheme(options);
	const leadingSymbol = annotateSymbol(figures, figures.tick, figures.successColor);
	const trailingSymbol = annotateSymbol(figures, figures.ellipsis, figures.mutedColor);
	const confirmMessage = value ? options.label.confirm : options.label.deny;
	return renderPrompt(confirmMessage, options.message, leadingSymbol, trailingSymbol, figures) + "\n";
});
const handleConfirmRender = (options) => {
	return (_, action) => {
		return Action$1.$match(action, {
			Beep: () => succeed$2(renderBeep),
			NextFrame: ({ state }) => renderConfirmNextFrame(state, options),
			Submit: ({ value }) => renderConfirmSubmission(value, options)
		});
	};
};
const TRUE_VALUE_REGEXP = /^y|t$/;
const FALSE_VALUE_REGEXP = /^n|f$/;
const handleConfirmProcess = (input, defaultValue) => {
	const value = getOrElse(input.input, () => "");
	if (input.key.name === "enter" || input.key.name === "return") return succeed$2(Action$1.Submit({ value: defaultValue }));
	if (TRUE_VALUE_REGEXP.test(value.toLowerCase())) return succeed$2(Action$1.Submit({ value: true }));
	if (FALSE_VALUE_REGEXP.test(value.toLowerCase())) return succeed$2(Action$1.Submit({ value: false }));
	return succeed$2(Action$1.Beep());
};
const handleDateClear = (options) => {
	return fnUntraced$1(function* (state, _) {
		const columns = yield* (yield* Terminal).columns;
		const figures = yield* getTheme(options);
		const resetCurrentLine = eraseLine + "\x1B[G";
		const parts = reduce(state.dateParts, "", (doc, part) => doc + part.toString());
		const promptText = renderPrompt(parts, options.message, figures.prefix, figures.pointerSmall, figures, { plain: true });
		const errorText = isSome(state.error) ? match(state.error.value.split(NEWLINE_REGEXP), {
			onEmpty: () => "",
			onNonEmpty: (errorLines) => separateSymbol(figures.pointerSmall, errorLines.join("\n"))
		}) : "";
		return clearOutputWithError(promptText, columns, errorText) + resetCurrentLine;
	});
};
const renderDateError = (state, pointer, theme) => {
	if (isSome(state.error)) {
		const errorLines = state.error.value.split(NEWLINE_REGEXP);
		if (isReadonlyArrayNonEmpty(errorLines)) {
			const prefix = annotateSymbol(theme, pointer, theme.errorColor);
			const lines = map$3(errorLines, (str) => annotateErrorLine(theme, str));
			return "\x1B[s\n" + separateSymbol(prefix, lines.join("\n")) + "\x1B[u";
		}
	}
	return "";
};
const renderParts = (state, theme, submitted = false) => {
	return reduce(state.dateParts, "", (doc, part, currentIndex) => {
		const partDoc = part.toString();
		if (currentIndex === state.cursor && !submitted) {
			const annotation = combine(underlined, theme.primaryColor);
			return doc + annotate(theme.colors, partDoc, annotation);
		}
		return doc + partDoc;
	});
};
const renderDateNextFrame = fnUntraced$1(function* (state, options) {
	const figures = yield* getTheme(options);
	const leadingSymbol = annotateSymbol(figures, figures.prefix, figures.primaryColor);
	const trailingSymbol = annotateSymbol(figures, figures.pointerSmall, figures.mutedColor);
	const parts = renderParts(state, figures);
	const promptMsg = renderPrompt(parts, options.message, leadingSymbol, trailingSymbol, figures);
	const errorMsg = renderDateError(state, figures.pointerSmall, figures);
	return cursorHide + promptMsg + errorMsg;
});
const renderDateSubmission = fnUntraced$1(function* (state, options) {
	const figures = yield* getTheme(options);
	const leadingSymbol = annotateSymbol(figures, figures.tick, figures.successColor);
	const trailingSymbol = annotateSymbol(figures, figures.ellipsis, figures.mutedColor);
	const parts = renderParts(state, figures, true);
	return renderPrompt(parts, options.message, leadingSymbol, trailingSymbol, figures) + "\n";
});
const processUp = (state) => {
	state.dateParts[state.cursor].increment();
	return Action$1.NextFrame({ state: {
		...state,
		typed: ""
	} });
};
const processDown = (state) => {
	state.dateParts[state.cursor].decrement();
	return Action$1.NextFrame({ state: {
		...state,
		typed: ""
	} });
};
const processDateCursorLeft = (state) => {
	const previous = state.dateParts[state.cursor].previousPart();
	if (isSome(previous)) return Action$1.NextFrame({ state: {
		...state,
		typed: "",
		cursor: state.dateParts.indexOf(previous.value)
	} });
	return Action$1.Beep();
};
const processDateCursorRight = (state) => {
	const next = state.dateParts[state.cursor].nextPart();
	if (isSome(next)) return Action$1.NextFrame({ state: {
		...state,
		typed: "",
		cursor: state.dateParts.indexOf(next.value)
	} });
	return Action$1.Beep();
};
const processDateNext = (state) => {
	const next = state.dateParts[state.cursor].nextPart();
	const cursor = match$1(next, {
		onNone: () => state.dateParts.findIndex((part) => !part.isToken()),
		onSome: (next) => state.dateParts.indexOf(next)
	});
	return Action$1.NextFrame({ state: {
		...state,
		typed: "",
		cursor
	} });
};
const defaultDateProcessor = (value, state) => {
	if (/\d/.test(value)) {
		const typed = state.typed + value;
		state.dateParts[state.cursor].setValue(typed);
		return Action$1.NextFrame({ state: {
			...state,
			typed
		} });
	}
	return Action$1.Beep();
};
const defaultLocales = {
	months: [
		"January",
		"February",
		"March",
		"April",
		"May",
		"June",
		"July",
		"August",
		"September",
		"October",
		"November",
		"December"
	],
	monthsShort: [
		"Jan",
		"Feb",
		"Mar",
		"Apr",
		"May",
		"Jun",
		"Jul",
		"Aug",
		"Sep",
		"Oct",
		"Nov",
		"Dec"
	],
	weekdays: [
		"Sunday",
		"Monday",
		"Tuesday",
		"Wednesday",
		"Thursday",
		"Friday",
		"Saturday"
	],
	weekdaysShort: [
		"Sun",
		"Mon",
		"Tue",
		"Wed",
		"Thu",
		"Fri",
		"Sat"
	]
};
const handleDateRender = (options) => {
	return (state, action) => {
		return Action$1.$match(action, {
			Beep: () => succeed$2(renderBeep),
			NextFrame: ({ state }) => renderDateNextFrame(state, options),
			Submit: () => renderDateSubmission(state, options)
		});
	};
};
const handleDateProcess = (options) => {
	return (input, state) => {
		switch (input.key.name) {
			case "left": return succeed$2(processDateCursorLeft(state));
			case "right": return succeed$2(processDateCursorRight(state));
			case "k":
			case "up": return succeed$2(processUp(state));
			case "j":
			case "down": return succeed$2(processDown(state));
			case "tab": return succeed$2(processDateNext(state));
			case "enter":
			case "return": return match$2(options.validate(state.value), {
				onFailure: (error) => Action$1.NextFrame({ state: {
					...state,
					error: some(error)
				} }),
				onSuccess: (value) => Action$1.Submit({ value })
			});
			default: return succeed$2(defaultDateProcessor(getOrElse(input.input, () => ""), state));
		}
	};
};
const DATE_PART_REGEXP = /\\(.)|"((?:\\["\\]|[^"])+)"|(D[Do]?|d{3,4}|d)|(M{1,4})|(YY(?:YY)?)|([aA])|([Hh]{1,2})|(m{1,2})|(s{1,2})|(S{1,4})|./g;
const regExpGroups = {
	1: ({ token, ...opts }) => new Token({
		token: token.replace(/\\(.)/g, "$1"),
		...opts
	}),
	2: (opts) => new Day(opts),
	3: (opts) => new Month(opts),
	4: (opts) => new Year(opts),
	5: (opts) => new Meridiem(opts),
	6: (opts) => new Hours(opts),
	7: (opts) => new Minutes(opts),
	8: (opts) => new Seconds(opts),
	9: (opts) => new Milliseconds(opts)
};
const makeDateParts = (dateMask, date, locales) => {
	const parts = [];
	let result = null;
	while (result = DATE_PART_REGEXP.exec(dateMask)) {
		const match = result.shift();
		const index = result.findIndex((group) => group !== void 0);
		if (index in regExpGroups) {
			const token = result[index] || match;
			parts.push(regExpGroups[index]({
				token,
				date,
				parts,
				locales
			}));
		} else parts.push(new Token({
			token: result[index] || match,
			date,
			parts,
			locales
		}));
	}
	const orderedParts = parts.reduce((array, element) => {
		const lastElement = array[array.length - 1];
		if (element.isToken() && lastElement !== void 0 && lastElement.isToken()) lastElement.setValue(element.token);
		else array.push(element);
		return array;
	}, empty$7());
	parts.splice(0, parts.length, ...orderedParts);
	return parts;
};
var DatePart = class {
	token;
	date;
	parts;
	locales;
	constructor(params) {
		this.token = params.token;
		this.locales = params.locales;
		this.date = params.date || new globalThis.Date();
		this.parts = params.parts || [this];
	}
	isToken() {
		return false;
	}
	nextPart() {
		const currentPartIndex = getOrElse(findFirstIndex(this.parts, (part) => part === this), () => 0);
		return findFirst(this.parts.slice(currentPartIndex + 1), (part) => !part.isToken());
	}
	previousPart() {
		const currentPartIndex = findFirstIndex(this.parts, (part) => part === this);
		if (isSome(currentPartIndex)) return findLast(this.parts.slice(0, currentPartIndex.value), (part) => !part.isToken());
		return none();
	}
	toString() {
		return globalThis.String(this.date);
	}
};
var Token = class extends DatePart {
	increment() {}
	decrement() {}
	setValue(value) {
		this.token = this.token + value;
	}
	isToken() {
		return true;
	}
	toString() {
		return this.token;
	}
};
var Milliseconds = class extends DatePart {
	increment() {
		this.date.setMilliseconds(this.date.getMilliseconds() + 1);
	}
	decrement() {
		this.date.setMilliseconds(this.date.getMilliseconds() - 1);
	}
	setValue(value) {
		this.date.setMilliseconds(globalThis.Number.parseInt(value.slice(-this.token.length)));
	}
	toString() {
		return `${this.date.getMilliseconds()}`.padStart(4, "0").substring(0, this.token.length);
	}
};
var Seconds = class extends DatePart {
	increment() {
		this.date.setSeconds(this.date.getSeconds() + 1);
	}
	decrement() {
		this.date.setSeconds(this.date.getSeconds() - 1);
	}
	setValue(value) {
		this.date.setSeconds(globalThis.Number.parseInt(value.slice(-2)));
	}
	toString() {
		const seconds = `${this.date.getSeconds()}`;
		return this.token.length > 1 ? seconds.padStart(2, "0") : seconds;
	}
};
var Minutes = class extends DatePart {
	increment() {
		this.date.setMinutes(this.date.getMinutes() + 1);
	}
	decrement() {
		this.date.setMinutes(this.date.getMinutes() - 1);
	}
	setValue(value) {
		this.date.setMinutes(globalThis.Number.parseInt(value.slice(-2)));
	}
	toString() {
		const minutes = `${this.date.getMinutes()}`;
		return this.token.length > 1 ? minutes.padStart(2, "0") : minutes;
	}
};
var Hours = class extends DatePart {
	increment() {
		this.date.setHours(this.date.getHours() + 1);
	}
	decrement() {
		this.date.setHours(this.date.getHours() - 1);
	}
	setValue(value) {
		this.date.setHours(globalThis.Number.parseInt(value.slice(-2)));
	}
	toString() {
		const hours = /h/.test(this.token) ? this.date.getHours() % 12 || 12 : this.date.getHours();
		return this.token.length > 1 ? `${hours}`.padStart(2, "0") : `${hours}`;
	}
};
var Day = class extends DatePart {
	increment() {
		this.date.setDate(this.date.getDate() + 1);
	}
	decrement() {
		this.date.setDate(this.date.getDate() - 1);
	}
	setValue(value) {
		this.date.setDate(globalThis.Number.parseInt(value.slice(-2)));
	}
	toString() {
		const date = this.date.getDate();
		const day = this.date.getDay();
		switch (this.token) {
			case "DD": return `${date}`.padStart(2, "0");
			case "Do": return `${date}${this.ordinalIndicator(date)}`;
			case "d": return `${day + 1}`;
			case "ddd": return this.locales.weekdaysShort[day];
			case "dddd": return this.locales.weekdays[day];
			default: return `${date}`;
		}
	}
	ordinalIndicator(day) {
		if (day >= 11 && day <= 13) return "th";
		switch (day % 10) {
			case 1: return "st";
			case 2: return "nd";
			case 3: return "rd";
			default: return "th";
		}
	}
};
var Month = class extends DatePart {
	increment() {
		this.date.setMonth(this.date.getMonth() + 1);
	}
	decrement() {
		this.date.setMonth(this.date.getMonth() - 1);
	}
	setValue(value) {
		const month = globalThis.Number.parseInt(value.slice(-2)) - 1;
		this.date.setMonth(month < 0 ? 0 : month);
	}
	toString() {
		const month = this.date.getMonth();
		switch (this.token.length) {
			case 2: return `${month + 1}`.padStart(2, "0");
			case 3: return this.locales.monthsShort[month];
			case 4: return this.locales.months[month];
			default: return `${month + 1}`;
		}
	}
};
var Year = class extends DatePart {
	increment() {
		this.date.setFullYear(this.date.getFullYear() + 1);
	}
	decrement() {
		this.date.setFullYear(this.date.getFullYear() - 1);
	}
	setValue(value) {
		this.date.setFullYear(globalThis.Number.parseInt(value.slice(-4)));
	}
	toString() {
		const year = `${this.date.getFullYear()}`.padStart(4, "0");
		return this.token.length === 2 ? year.slice(-2) : year;
	}
};
var Meridiem = class extends DatePart {
	increment() {
		this.date.setHours((this.date.getHours() + 12) % 24);
	}
	decrement() {
		this.increment();
	}
	setValue(_value) {}
	toString() {
		const meridiem = this.date.getHours() >= 12 ? "pm" : "am";
		return /A/.test(this.token) ? meridiem.toUpperCase() : meridiem;
	}
};
const renderPrompt = (confirm, message, leadingSymbol, trailingSymbol, theme, options) => {
	const prefix = leadingSymbol.length === 0 ? "" : leadingSymbol + " ";
	const renderLine = (line) => {
		let output = prefix + line;
		if (trailingSymbol.length > 0) output += " " + trailingSymbol;
		if (confirm.length > 0) output += " " + confirm;
		else if (trailingSymbol.length > 0) output += " ";
		return output;
	};
	return match(message.split(NEWLINE_REGEXP), {
		onEmpty: () => renderLine(""),
		onNonEmpty: (promptLines) => {
			const lines = options?.plain === true ? promptLines : map$3(promptLines, (line) => annotate(theme.colors, line, bold));
			return renderLine(lines.join("\n"));
		}
	});
};
const renderChoiceDescription = (choice, isActive, theme, renderOptions) => {
	if (!choice.disabled && choice.description && isActive) {
		const text = theme.descriptionSeparator + choice.description;
		return renderOptions?.plain === true ? text : annotate(theme.colors, text, theme.mutedColor);
	}
	return "";
};
const handleNumberClear = (options) => {
	return fnUntraced$1(function* (state, _) {
		const columns = yield* (yield* Terminal).columns;
		const figures = yield* getTheme(options);
		const resetCurrentLine = eraseLine + "\x1B[G";
		const errorText = renderNumberError(state, figures.pointerSmall, figures, { plain: true });
		const promptText = renderNumberOutput(state, figures.prefix, figures.pointerSmall, options, figures, { plain: true });
		return clearOutputWithError(promptText, columns, errorText) + resetCurrentLine;
	});
};
const renderNumberInput = (state, submitted, theme, renderOptions) => {
	const value = state.value === "" ? "" : `${state.value}`;
	if (submitted || renderOptions?.plain === true) return value;
	const annotation = isSome(state.error) ? theme.errorColor : combine(underlined, theme.primaryColor);
	return annotate(theme.colors, value, annotation);
};
const renderNumberError = (state, pointer, theme, renderOptions) => {
	if (isSome(state.error)) return match(state.error.value.split(NEWLINE_REGEXP), {
		onEmpty: () => "",
		onNonEmpty: (errorLines) => {
			if (renderOptions?.plain === true) return separateSymbol(pointer, errorLines.join("\n"));
			const prefix = annotateSymbol(theme, pointer, theme.errorColor);
			const lines = map$3(errorLines, (str) => annotateErrorLine(theme, str));
			return "\x1B[s\n" + separateSymbol(prefix, lines.join("\n")) + "\x1B[u";
		}
	});
	return "";
};
const renderNumberOutput = (state, leadingSymbol, trailingSymbol, options, theme, renderOptions, submitted = false) => {
	const value = renderNumberInput(state, submitted, theme, renderOptions);
	return renderPrompt(value, options.message, leadingSymbol, trailingSymbol, theme, renderOptions);
};
const renderNumberNextFrame = fnUntraced$1(function* (state, options) {
	const figures = yield* getTheme(options);
	const leadingSymbol = annotateSymbol(figures, figures.prefix, figures.primaryColor);
	const trailingSymbol = annotateSymbol(figures, figures.pointerSmall, figures.mutedColor);
	const errorMsg = renderNumberError(state, figures.pointerSmall, figures);
	return renderNumberOutput(state, leadingSymbol, trailingSymbol, options, figures) + errorMsg;
});
const renderNumberSubmission = fnUntraced$1(function* (nextState, options) {
	const figures = yield* getTheme(options);
	const leadingSymbol = annotateSymbol(figures, figures.tick, figures.successColor);
	const trailingSymbol = annotateSymbol(figures, figures.ellipsis, figures.mutedColor);
	return renderNumberOutput(nextState, leadingSymbol, trailingSymbol, options, figures, void 0, true) + "\n";
});
const processNumberBackspace = (state) => {
	if (state.value.length <= 0) return succeed$2(Action$1.Beep());
	const value = state.value.slice(0, state.value.length - 1);
	return succeed$2(Action$1.NextFrame({ state: {
		...state,
		value,
		error: none()
	} }));
};
const processNumberClear = (state) => succeed$2(Action$1.NextFrame({ state: {
	...state,
	cursor: 0,
	value: "",
	error: none()
} }));
const formatNumberInput = (value) => Object.is(value, -0) ? "-0" : `${value}`;
const defaultIntProcessor = (input, state) => {
	if (state.value.length === 0 && input === "-") return succeed$2(Action$1.NextFrame({ state: {
		...state,
		value: "-",
		error: none()
	} }));
	const parsed = globalThis.Number.parseInt(state.value + input);
	if (globalThis.Number.isNaN(parsed)) return succeed$2(Action$1.Beep());
	else return succeed$2(Action$1.NextFrame({ state: {
		...state,
		value: formatNumberInput(parsed),
		error: none()
	} }));
};
const defaultFloatProcessor = (input, state) => {
	if (input === "." && state.value.includes(".")) return succeed$2(Action$1.Beep());
	if (state.value.length === 0 && input === "-") return succeed$2(Action$1.NextFrame({ state: {
		...state,
		value: "-",
		error: none()
	} }));
	const parsed = globalThis.Number.parseFloat(state.value + input);
	if (globalThis.Number.isNaN(parsed)) return succeed$2(Action$1.Beep());
	else return succeed$2(Action$1.NextFrame({ state: {
		...state,
		value: input === "." ? `${formatNumberInput(parsed)}.` : state.value.includes(".") && /^\d$/.test(input) ? state.value + input : formatNumberInput(parsed),
		error: none()
	} }));
};
const handleRenderInteger = (options) => {
	return (state, action) => {
		return Action$1.$match(action, {
			Beep: () => succeed$2(renderBeep),
			NextFrame: ({ state }) => renderNumberNextFrame(state, options),
			Submit: () => renderNumberSubmission(state, options)
		});
	};
};
const handleProcessInteger = (options) => {
	return (input, state) => {
		if (input.key.ctrl && input.key.name === "u") return processNumberClear(state);
		switch (input.key.name) {
			case "backspace": return processNumberBackspace(state);
			case "k":
			case "up": return succeed$2(Action$1.NextFrame({ state: {
				...state,
				value: state.value === "" || state.value === "-" ? `${options.incrementBy}` : `${globalThis.Number.parseInt(state.value) + options.incrementBy}`,
				error: none()
			} }));
			case "j":
			case "down": return succeed$2(Action$1.NextFrame({ state: {
				...state,
				value: state.value === "" || state.value === "-" ? `-${options.decrementBy}` : `${globalThis.Number.parseInt(state.value) - options.decrementBy}`,
				error: none()
			} }));
			case "enter":
			case "return": {
				const parsed = globalThis.Number.parseInt(state.value);
				if (globalThis.Number.isNaN(parsed)) return succeed$2(Action$1.NextFrame({ state: {
					...state,
					error: some("Must provide an integer value")
				} }));
				else return match$2(options.validate(parsed), {
					onFailure: (error) => Action$1.NextFrame({ state: {
						...state,
						error: some(error)
					} }),
					onSuccess: (value) => Action$1.Submit({ value })
				});
			}
			default: return defaultIntProcessor(getOrElse(input.input, () => ""), state);
		}
	};
};
const handleRenderFloat = (options) => {
	return (state, action) => {
		return Action$1.$match(action, {
			Beep: () => succeed$2(renderBeep),
			NextFrame: ({ state }) => renderNumberNextFrame(state, options),
			Submit: () => renderNumberSubmission(state, options)
		});
	};
};
const handleProcessFloat = (options) => {
	return (input, state) => {
		if (input.key.ctrl && input.key.name === "u") return processNumberClear(state);
		switch (input.key.name) {
			case "backspace": return processNumberBackspace(state);
			case "k":
			case "up": return succeed$2(Action$1.NextFrame({ state: {
				...state,
				value: state.value === "" || state.value === "-" ? `${options.incrementBy}` : `${globalThis.Number.parseFloat(state.value) + options.incrementBy}`,
				error: none()
			} }));
			case "j":
			case "down": return succeed$2(Action$1.NextFrame({ state: {
				...state,
				value: state.value === "" || state.value === "-" ? `-${options.decrementBy}` : `${globalThis.Number.parseFloat(state.value) - options.decrementBy}`,
				error: none()
			} }));
			case "enter":
			case "return": {
				const parsed = globalThis.Number.parseFloat(state.value);
				if (globalThis.Number.isNaN(parsed)) return succeed$2(Action$1.NextFrame({ state: {
					...state,
					error: some("Must provide a floating point value")
				} }));
				else return flatMap$1(sync$1(() => round(parsed, options.precision)), (rounded) => match$2(options.validate(rounded), {
					onFailure: (error) => Action$1.NextFrame({ state: {
						...state,
						error: some(error)
					} }),
					onSuccess: (value) => Action$1.Submit({ value })
				}));
			}
			default: return defaultFloatProcessor(getOrElse(input.input, () => ""), state);
		}
	};
};
const renderSelectOutput = (leadingSymbol, trailingSymbol, options, theme, renderOptions) => options.message === void 0 ? void 0 : renderPrompt("", options.message, leadingSymbol, trailingSymbol, theme, renderOptions);
const withSelectHeader = (header, body) => header === void 0 ? body : header + "\n" + body;
const renderChoicePrefix = (state, choices, toDisplay, currentIndex, figures, renderOptions) => {
	const prefix = renderPagingPrefix(figures, currentIndex === toDisplay.startIndex && toDisplay.startIndex > 0, currentIndex === toDisplay.endIndex - 1 && toDisplay.endIndex < choices.length);
	if (renderOptions?.plain === true) return state === currentIndex ? figures.pointer + prefix : prefix + " ".repeat(figures.pointer.length);
	if (choices[currentIndex].disabled) {
		const annotation = combine(bold, figures.mutedColor);
		return state === currentIndex ? annotateSymbol(figures, figures.pointer, annotation) + prefix : prefix + " ".repeat(figures.pointer.length);
	}
	return state === currentIndex ? annotateSymbol(figures, figures.pointer, figures.primaryColor) + prefix : prefix + " ".repeat(figures.pointer.length);
};
const renderChoiceTitle = (choice, isSelected, theme, renderOptions) => {
	if (renderOptions?.plain === true) return choice.title;
	const title = choice.title;
	if (isSelected) return choice.disabled ? annotate(theme.colors, title, combine(underlined, theme.mutedColor)) : annotate(theme.colors, title, combine(underlined, theme.primaryColor));
	return choice.disabled ? annotate(theme.colors, title, combine(strikethrough, theme.mutedColor)) : title;
};
const renderSelectChoices = (state, options, figures, renderOptions) => {
	const choices = options.choices;
	const toDisplay = entriesToDisplay(state, choices.length, options.maxPerPage);
	const documents = [];
	for (let index = toDisplay.startIndex; index < toDisplay.endIndex; index++) {
		const choice = choices[index];
		const isSelected = state === index;
		const prefix = renderChoicePrefix(state, choices, toDisplay, index, figures, renderOptions);
		const title = renderChoiceTitle(choice, isSelected, figures, renderOptions);
		const description = renderChoiceDescription(choice, isSelected, figures, renderOptions);
		documents.push(prefix + title + " " + description);
	}
	return documents.join("\n");
};
const renderSelectNextFrame = fnUntraced$1(function* (state, options) {
	const figures = yield* getTheme(options);
	const choices = renderSelectChoices(state, options, figures);
	const leadingSymbol = annotateSymbol(figures, figures.prefix, figures.primaryColor);
	const trailingSymbol = annotateSymbol(figures, figures.pointerSmall, figures.mutedColor);
	const promptMsg = renderSelectOutput(leadingSymbol, trailingSymbol, options, figures);
	return cursorHide + withSelectHeader(promptMsg, choices);
});
const renderSelectSubmission = fnUntraced$1(function* (state, options) {
	const figures = yield* getTheme(options);
	const selected = options.choices[state].title;
	const leadingSymbol = annotateSymbol(figures, figures.tick, figures.successColor);
	const trailingSymbol = annotateSymbol(figures, figures.ellipsis, figures.mutedColor);
	return (renderSelectOutput(leadingSymbol, trailingSymbol, options, figures) ?? leadingSymbol) + " " + annotate(figures.colors, selected, figures.submittedColor) + "\n";
});
const processSelectCursorUp = (state, choices) => {
	if (state === 0) return succeed$2(Action$1.NextFrame({ state: choices.length - 1 }));
	return succeed$2(Action$1.NextFrame({ state: state - 1 }));
};
const processSelectCursorDown = (state, choices) => {
	if (state === choices.length - 1) return succeed$2(Action$1.NextFrame({ state: 0 }));
	return succeed$2(Action$1.NextFrame({ state: state + 1 }));
};
const processSelectNext = (state, choices) => {
	return succeed$2(Action$1.NextFrame({ state: (state + 1) % choices.length }));
};
const handleSelectRender = (options) => {
	return (state, action) => {
		return Action$1.$match(action, {
			Beep: () => succeed$2(renderBeep),
			NextFrame: ({ state }) => renderSelectNextFrame(state, options),
			Submit: () => renderSelectSubmission(state, options)
		});
	};
};
const handleSelectClear = (options) => fnUntraced$1(function* (state, _) {
	const columns = yield* (yield* Terminal).columns;
	const figures = yield* getTheme(options);
	const clearPrompt = eraseLine + "\x1B[G";
	const promptText = renderSelectOutput(figures.prefix, figures.pointerSmall, options, figures, { plain: true });
	const choicesText = renderSelectChoices(state, options, figures, { plain: true });
	return eraseText(withSelectHeader(promptText, choicesText), columns) + clearPrompt;
});
const handleSelectProcess = (options) => {
	return (input, state) => {
		switch (input.key.name) {
			case "k":
			case "up": return processSelectCursorUp(state, options.choices);
			case "j":
			case "down": return processSelectCursorDown(state, options.choices);
			case "tab": return processSelectNext(state, options.choices);
			case "enter":
			case "return": {
				const selected = options.choices[state];
				if (selected.disabled) return succeed$2(Action$1.Beep());
				return succeed$2(Action$1.Submit({ value: selected.value }));
			}
			default: return succeed$2(Action$1.Beep());
		}
	};
};
const renderClearScreen = fnUntraced$1(function* (state, options) {
	const columns = yield* (yield* Terminal).columns;
	const figures = yield* getTheme(options);
	const resetCurrentLine = eraseLine + "\x1B[G";
	const errorText = renderTextError(state, figures.pointerSmall, figures, { plain: true });
	return clearOutputWithError(renderTextOutput(state, figures.prefix, figures.pointerSmall, options, figures, { plain: true }), columns, errorText) + resetCurrentLine;
});
const renderTextInput = (nextState, options, theme, submitted, renderOptions) => {
	const text = nextState.value;
	if (renderOptions?.plain === true) switch (options.type) {
		case "hidden": return "";
		case "password": return theme.passwordMask.repeat(text.length);
		case "text": return text;
	}
	if (text.length === 0) return "";
	const annotation = isSome(nextState.error) ? theme.errorColor : submitted ? theme.submittedColor : combine(underlined, theme.primaryColor);
	switch (options.type) {
		case "hidden": return "";
		case "password": return annotateSymbol(theme, theme.passwordMask.repeat(text.length), annotation);
		case "text": return annotate(theme.colors, text, annotation);
	}
};
const renderTextError = (nextState, pointer, theme, renderOptions) => {
	if (isSome(nextState.error)) return match(nextState.error.value.split(NEWLINE_REGEXP), {
		onEmpty: () => "",
		onNonEmpty: (errorLines) => {
			if (renderOptions?.plain === true) return separateSymbol(pointer, errorLines.join("\n"));
			const prefix = annotateSymbol(theme, pointer, theme.errorColor);
			const lines = map$3(errorLines, (str) => annotateErrorLine(theme, str));
			return "\x1B[s\n" + separateSymbol(prefix, lines.join("\n")) + "\x1B[u";
		}
	});
	return "";
};
const renderTextOutput = (nextState, leadingSymbol, trailingSymbol, options, theme, renderOptions, submitted = false) => {
	const value = renderTextInput(nextState, options, theme, submitted, renderOptions);
	return renderPrompt(value, options.message, leadingSymbol, trailingSymbol, theme, renderOptions);
};
const renderTextNextFrame = fnUntraced$1(function* (state, options) {
	const figures = yield* getTheme(options);
	const leadingSymbol = annotateSymbol(figures, figures.prefix, figures.primaryColor);
	const trailingSymbol = annotateSymbol(figures, figures.pointerSmall, figures.mutedColor);
	const promptMsg = renderTextOutput(state, leadingSymbol, trailingSymbol, options, figures);
	const errorMsg = renderTextError(state, figures.pointerSmall, figures);
	const cursorWidth = options.type === "password" ? figures.passwordMask.length : 1;
	const offset = (state.cursor - state.value.length) * cursorWidth;
	return promptMsg + errorMsg + cursorMove(offset);
});
const renderTextSubmission = fnUntraced$1(function* (state, options) {
	const figures = yield* getTheme(options);
	const leadingSymbol = annotateSymbol(figures, figures.tick, figures.successColor);
	const trailingSymbol = annotateSymbol(figures, figures.ellipsis, figures.mutedColor);
	return renderTextOutput(state, leadingSymbol, trailingSymbol, options, figures, void 0, true) + "\n";
});
const processTextBackspace = (state) => {
	if (state.cursor <= 0) return succeed$2(Action$1.Beep());
	const beforeCursor = state.value.slice(0, state.cursor - 1);
	const afterCursor = state.value.slice(state.cursor);
	const cursor = state.cursor - 1;
	const value = `${beforeCursor}${afterCursor}`;
	return succeed$2(Action$1.NextFrame({ state: {
		...state,
		cursor,
		value,
		error: none()
	} }));
};
const processTextClear = (state) => succeed$2(Action$1.NextFrame({ state: {
	...state,
	cursor: 0,
	value: "",
	error: none()
} }));
const processTextCursorLeft = (state) => {
	if (state.cursor <= 0) return succeed$2(Action$1.Beep());
	const cursor = state.cursor - 1;
	return succeed$2(Action$1.NextFrame({ state: {
		...state,
		cursor,
		error: none()
	} }));
};
const processTextCursorRight = (state) => {
	if (state.cursor >= state.value.length) return succeed$2(Action$1.Beep());
	const cursor = Math.min(state.cursor + 1, state.value.length);
	return succeed$2(Action$1.NextFrame({ state: {
		...state,
		cursor,
		error: none()
	} }));
};
const processTextCursorStart = (state) => succeed$2(Action$1.NextFrame({ state: {
	...state,
	cursor: 0,
	error: none()
} }));
const processTextCursorEnd = (state) => succeed$2(Action$1.NextFrame({ state: {
	...state,
	cursor: state.value.length,
	error: none()
} }));
const processTab = (state, options) => {
	if (state.value === options.default) return succeed$2(Action$1.Beep());
	const value = state.value.length === 0 ? options.default : state.value;
	return succeed$2(Action$1.NextFrame({ state: {
		...state,
		value,
		cursor: value.length,
		error: none()
	} }));
};
const defaultTextProcessor = (input, state) => {
	const value = `${state.value.slice(0, state.cursor)}${input}${state.value.slice(state.cursor)}`;
	const cursor = state.cursor + input.length;
	return succeed$2(Action$1.NextFrame({ state: {
		...state,
		cursor,
		value,
		error: none()
	} }));
};
const handleTextRender = (options) => {
	return (state, action) => {
		return Action$1.$match(action, {
			Beep: () => succeed$2(renderBeep),
			NextFrame: ({ state }) => renderTextNextFrame(state, options),
			Submit: () => renderTextSubmission(state, options)
		});
	};
};
const handleTextProcess = (options) => {
	return (input, state) => {
		if (input.key.ctrl) switch (input.key.name) {
			case "u": return processTextClear(state);
			case "a": return processTextCursorStart(state);
			case "e": return processTextCursorEnd(state);
			default: return succeed$2(Action$1.Beep());
		}
		switch (input.key.name) {
			case "backspace": return processTextBackspace(state);
			case "left": return processTextCursorLeft(state);
			case "right": return processTextCursorRight(state);
			case "home": return processTextCursorStart(state);
			case "end": return processTextCursorEnd(state);
			case "enter":
			case "return": {
				const value = state.value;
				return match$2(options.validate(value), {
					onFailure: (error) => Action$1.NextFrame({ state: {
						...state,
						value,
						error: some(error)
					} }),
					onSuccess: (value) => Action$1.Submit({ value })
				});
			}
			case "tab": return processTab(state, options);
			default: return defaultTextProcessor(getOrElse(input.input, () => ""), state);
		}
	};
};
const handleTextClear = (options) => {
	return (state, _) => {
		return renderClearScreen(state, options);
	};
};
const basePrompt = (options, type) => {
	const opts = {
		default: "",
		type,
		validate: succeed$2,
		...options
	};
	const initialState = {
		cursor: opts.default.length,
		value: opts.default,
		error: none()
	};
	return Custom(initialState, {
		render: handleTextRender(opts),
		process: handleTextProcess(opts),
		clear: handleTextClear(opts)
	});
};
const handleToggleClear = fnUntraced$1(function* (options) {
	const columns = yield* (yield* Terminal).columns;
	const figures = yield* getTheme(options);
	const clearPrompt = eraseLine + "\x1B[G";
	const toggleText = options.active + " " + separateSymbol(figures.toggleSeparator, options.inactive);
	const promptText = renderPrompt(toggleText, options.message, figures.prefix, figures.pointerSmall, figures, { plain: true });
	return eraseText(promptText, columns) + clearPrompt;
});
const renderToggle = (value, options, theme, submitted = false) => {
	const separator = annotateSymbol(theme, theme.toggleSeparator, theme.mutedColor);
	const selectedAnnotation = combine(underlined, submitted ? theme.submittedColor : theme.primaryColor);
	const inactive = value ? options.inactive : annotate(theme.colors, options.inactive, selectedAnnotation);
	return (value ? annotate(theme.colors, options.active, selectedAnnotation) : options.active) + " " + separateSymbol(separator, inactive);
};
const renderToggleNextFrame = fnUntraced$1(function* (state, options) {
	const figures = yield* getTheme(options);
	const leadingSymbol = annotateSymbol(figures, figures.prefix, figures.primaryColor);
	const trailingSymbol = annotateSymbol(figures, figures.pointerSmall, figures.mutedColor);
	const toggle = renderToggle(state, options, figures);
	const promptMsg = renderPrompt(toggle, options.message, leadingSymbol, trailingSymbol, figures);
	return cursorHide + promptMsg;
});
const renderToggleSubmission = fnUntraced$1(function* (value, options) {
	const figures = yield* getTheme(options);
	const leadingSymbol = annotateSymbol(figures, figures.tick, figures.successColor);
	const trailingSymbol = annotateSymbol(figures, figures.ellipsis, figures.mutedColor);
	const toggle = renderToggle(value, options, figures, true);
	return renderPrompt(toggle, options.message, leadingSymbol, trailingSymbol, figures) + "\n";
});
const activate = succeed$2(Action$1.NextFrame({ state: true }));
const deactivate = succeed$2(Action$1.NextFrame({ state: false }));
const handleToggleRender = (options) => {
	return (state, action) => {
		switch (action._tag) {
			case "Beep": return succeed$2(renderBeep);
			case "NextFrame": return renderToggleNextFrame(state, options);
			case "Submit": return renderToggleSubmission(state, options);
		}
	};
};
const handleToggleProcess = (input, state) => {
	switch (input.key.name) {
		case "0":
		case "j":
		case "delete":
		case "right":
		case "down": return deactivate;
		case "1":
		case "k":
		case "left":
		case "up": return activate;
		case " ":
		case "tab": return state ? deactivate : activate;
		case "enter":
		case "return": return succeed$2(Action$1.Submit({ value: state }));
		default: return succeed$2(Action$1.Beep());
	}
};
const entriesToDisplay = (cursor, total, maxVisible) => {
	const max = maxVisible === void 0 ? total : maxVisible;
	let startIndex = Math.min(total - max, cursor - Math.floor(max / 2));
	if (startIndex < 0) startIndex = 0;
	const endIndex = Math.min(startIndex + max, total);
	return {
		startIndex,
		endIndex
	};
};
const TerminalCapabilities = Reference("effect/cli/TerminalCapabilities", { defaultValue: () => fromProcess() });
const isPresent = (value) => value !== void 0 && value.length > 0;
const isForcingColor = (value) => isPresent(value) && value !== "0" && value.toLowerCase() !== "false";
const detect = (input) => {
	if (input.term === "dumb") return {
		canColor: false,
		canAnimate: false,
		canPrompt: false
	};
	return {
		canColor: !isPresent(input.noColor) && (isForcingColor(input.forceColor) || input.stdoutIsTerminal),
		canAnimate: input.stdoutIsTerminal,
		canPrompt: input.stdinIsTerminal && input.stdoutIsTerminal
	};
};
const fromProcess = () => {
	const process = globalThis.process;
	return detect({
		noColor: process?.env?.NO_COLOR,
		forceColor: process?.env?.FORCE_COLOR,
		term: process?.env?.TERM,
		stdinIsTerminal: process?.stdin?.isTTY === true,
		stdoutIsTerminal: process?.stdout?.isTTY === true
	});
};
const TypeId$7 = "~effect/cli/Param";
const argumentKind = "argument";
const flagKind = "flag";
const Proto$4 = {
	[TypeId$7]: { _A: identity },
	pipe() {
		return pipeArguments(this, arguments);
	}
};
const isParam = (u) => hasProperty(u, TypeId$7);
const isFlagParam = (single) => single.kind === "flag";
const makeSingle = (params) => {
	const parse = (args) => params.kind === "argument" ? parsePositional(params.name, params.primitiveType, args) : parseFlag(params.name, params.primitiveType, args);
	return Object.setPrototypeOf({
		_tag: "Single",
		...params,
		description: params.description ?? none(),
		aliases: params.aliases ?? [],
		hidden: params.hidden ?? false,
		annotations: params.annotations ?? empty$6(),
		parse
	}, Proto$4);
};
const String$1 = (kind, name) => makeSingle({
	name,
	primitiveType: String$3,
	kind
});
const Boolean$1 = (kind, name) => makeSingle({
	name,
	primitiveType: Boolean$2,
	kind
});
const ChoiceWithValue$1 = (kind, name, choices) => makeSingle({
	name,
	primitiveType: Choice(choices),
	kind
});
const FLAG_DASH_REGEXP = /^-+/;
const withAlias$1 = dual(2, (self, alias) => {
	return transformSingle(self, (single) => makeSingle({
		...single,
		aliases: [...single.aliases, alias.replace(FLAG_DASH_REGEXP, "")]
	}));
});
const withDescription$1 = dual(2, (self, description) => {
	return transformSingle(self, (single) => makeSingle({
		...single,
		description: some(description)
	}));
});
const map = dual(2, (self, f) => {
	const parse = (args) => map$2(self.parse(args), ([operands, value]) => [operands, f(value)]);
	return Object.assign(Object.create(Proto$4), {
		_tag: "Map",
		kind: self.kind,
		param: self,
		f,
		parse
	});
});
const transform = (self, f, alternatives = [], fallback, preservesValue) => {
	const alternativeParsers = alternatives.map((alternative) => () => alternative().parse);
	return Object.assign(Object.create(Proto$4), {
		_tag: "Transform",
		kind: self.kind,
		param: self,
		alternatives,
		f,
		fallback,
		preservesValue,
		parse: f(self.parse, alternativeParsers)
	});
};
const optional$1 = (param) => {
	const parse = (args) => param.parse(args).pipe(map$2(([leftover, value]) => [leftover, some(value)]), catchTags({
		MissingOption: () => succeed$2([args.arguments, none()]),
		MissingArgument: () => succeed$2([args.arguments, none()])
	}));
	return Object.assign(Object.create(Proto$4), {
		_tag: "Optional",
		kind: param.kind,
		param,
		parse
	});
};
const withDefault$1 = dual(2, (self, defaultValue) => {
	if (!isEffect$1(defaultValue)) return transform(optional$1(self), (parse) => (args) => map$2(parse(args), ([leftover, value]) => [leftover, getOrElse(value, () => defaultValue)]), [], {
		_tag: "Default",
		value: defaultValue
	});
	return transform(optional$1(self), (parse) => (args) => flatMap$1(parse(args), ([leftover, value]) => match$1(value, {
		onNone: () => map$2(defaultValue, (b) => [leftover, b]),
		onSome: (a) => succeed$2([leftover, a])
	})), [], { _tag: "DefaultEffect" });
});
const variadic = (self, options) => {
	const single = getUnderlyingSingleOrThrow(self);
	const parse = (args) => {
		if (single.kind === "argument") return parsePositionalVariadic(self, single, args, options);
		else return parseOptionVariadic(self, single, args, options);
	};
	return Object.assign(Object.create(Proto$4), {
		_tag: "Variadic",
		kind: self.kind,
		param: self,
		min: fromUndefinedOr(options?.min),
		max: fromUndefinedOr(options?.max),
		parse
	});
};
const withMetavar$1 = dual(2, (self, metavar) => transformSingle(self, (single) => makeSingle({
	...single,
	typeName: metavar
})));
const parsePositional = fnUntraced$1(function* (name, primitiveType, args) {
	if (args.arguments.length === 0) return yield* new MissingArgument({ argument: name });
	const arg = args.arguments[0];
	const value = yield* mapError(primitiveType.parse(arg), (error) => new InvalidValue({
		option: name,
		value: arg,
		expected: error,
		kind: "argument"
	}));
	return [args.arguments.slice(1), value];
});
const parseFlag = fnUntraced$1(function* (name, primitiveType, args) {
	const providedValues = args.flags[name];
	if (providedValues === void 0 || providedValues.length === 0) return yield* new MissingOption({ option: name });
	if (providedValues.length > 1) return yield* new InvalidValue({
		option: name,
		value: `${providedValues.length} occurrences`,
		expected: "at most 1 value",
		kind: "flag"
	});
	const arg = providedValues[0];
	const value = yield* mapError(primitiveType.parse(arg), (error) => new InvalidValue({
		option: name,
		value: arg,
		expected: error,
		kind: "flag"
	}));
	return [args.arguments, value];
});
const parsePositionalVariadic = fnUntraced$1(function* (self, single, args, options) {
	const results = [];
	const minValue = options?.min ?? 0;
	const maxValue = options?.max ?? Number.POSITIVE_INFINITY;
	let count = 0;
	let currentArgs = args.arguments;
	while (currentArgs.length > 0 && count < maxValue) {
		const [remainingArgs, value] = yield* self.parse({
			flags: args.flags,
			arguments: currentArgs
		});
		results.push(value);
		currentArgs = remainingArgs;
		count++;
	}
	if (count < minValue) return yield* count === 0 ? new MissingArgument({ argument: single.name }) : new InvalidValue({
		option: single.name,
		value: `${count} values`,
		expected: `at least ${minValue} value${minValue === 1 ? "" : "s"}`,
		kind: single.kind
	});
	return [currentArgs, results];
});
const parseOptionVariadic = fnUntraced$1(function* (self, single, args, options) {
	const results = [];
	const values = [single.name, ...single.aliases].flatMap((name) => args.flags[name] ?? []);
	const count = values.length;
	if (isNotUndefined(options?.min) && count < options.min) return yield* count === 0 ? new MissingOption({ option: single.name }) : new InvalidValue({
		option: single.name,
		value: `${count} occurrences`,
		expected: `at least ${options.min} value${options.min === 1 ? "" : "s"}`,
		kind: single.kind
	});
	if (isNotUndefined(options?.max) && count > options.max) return yield* new InvalidValue({
		option: single.name,
		value: `${count} occurrences`,
		expected: `at most ${options.max} value${options.max === 1 ? "" : "s"}`,
		kind: single.kind
	});
	for (const value of values) {
		const [, parsedValue] = yield* self.parse({
			flags: { [single.name]: [value] },
			arguments: []
		});
		results.push(parsedValue);
	}
	return [args.arguments, results];
});
const matchParam = (param, patterns) => {
	const p = param;
	switch (p._tag) {
		case "Single": return patterns.Single(p);
		case "Map": return patterns.Map(p);
		case "Transform": return patterns.Transform(p);
		case "Optional": return patterns.Optional(p);
		case "Variadic": return patterns.Variadic(p);
	}
};
const transformSingle = (param, f) => {
	return matchParam(param, {
		Single: (single) => f(single),
		Map: (mapped) => map(transformSingle(mapped.param, f), mapped.f),
		Transform: (mapped) => transform(transformSingle(mapped.param, f), mapped.f, mapped.alternatives.map((alternative) => () => transformSingle(alternative(), f)), mapped.fallback, mapped.preservesValue),
		Optional: (p) => optional$1(transformSingle(p.param, f)),
		Variadic: (p) => variadic(transformSingle(p.param, f), {
			min: getOrUndefined$1(p.min),
			max: getOrUndefined$1(p.max)
		})
	});
};
const extractSingleParams = (param) => {
	return matchParam(param, {
		Single: (single) => [single],
		Map: (mapped) => extractSingleParams(mapped.param),
		Transform: (mapped) => [...extractSingleParams(mapped.param), ...mapped.alternatives.flatMap((alternative) => extractSingleParams(alternative()))],
		Optional: (optional) => extractSingleParams(optional.param),
		Variadic: (variadic) => extractSingleParams(variadic.param)
	});
};
const collectEntries = (param) => {
	const entries = [];
	const visit = (node, state) => {
		switch (node._tag) {
			case "Single":
				entries.push({
					single: node,
					required: !state.omittable,
					fallbacks: [...state.fallbacks].reverse(),
					variadic: state.variadic,
					defaultValue: state.defaultValue
				});
				return;
			case "Map": return visit(node.param, {
				...state,
				defaultValue: void 0
			});
			case "Transform": {
				const transform = node;
				const fallback = transform.fallback;
				let next = state;
				let inner = transform.param;
				if (state.variadic === void 0) {
					if (fallback === void 0) {
						if (transform.preservesValue !== true) next = {
							...state,
							defaultValue: void 0
						};
					} else if (fallback._tag === "Config" || fallback._tag === "Prompt") next = {
						...state,
						fallbacks: [...state.fallbacks, fallback]
					};
					else {
						inner = inner.param;
						next = {
							...state,
							omittable: true,
							fallbacks: [...state.fallbacks, fallback],
							defaultValue: fallback._tag === "Default" ? fallback.value : void 0
						};
					}
				}
				visit(inner, next);
				for (const alternative of transform.alternatives) visit(alternative(), next);
				return;
			}
			case "Optional": {
				const optional = node;
				if (state.variadic !== void 0) return visit(optional.param, state);
				return visit(optional.param, {
					...state,
					omittable: true,
					defaultValue: void 0
				});
			}
			case "Variadic": {
				const variadic = node;
				if (state.variadic !== void 0) return visit(variadic.param, state);
				const min = getOrUndefined$1(variadic.min);
				return visit(variadic.param, {
					omittable: state.omittable || min === void 0 || min <= 0,
					fallbacks: state.fallbacks,
					variadic: {
						min,
						max: getOrUndefined$1(variadic.max)
					},
					defaultValue: void 0
				});
			}
		}
	};
	visit(param, {
		omittable: false,
		fallbacks: [],
		variadic: void 0,
		defaultValue: void 0
	});
	return entries;
};
const getUnderlyingSingleOrThrow = (param) => {
	const singles = extractSingleParams(param);
	if (singles.length === 0) throw new Error("No Single param found in param structure");
	if (singles.length > 1) throw new Error(`Multiple Single params found: ${singles.map((s) => s.name).join(", ")}`);
	return singles[0];
};
const getParamMetadata = (param) => {
	const metadata = collectParamMetadata(param);
	return {
		...metadata,
		isRequired: !metadata.isOptional && (!metadata.isVariadic || exists(metadata.variadicMin, (min) => min > 0))
	};
};
const collectParamMetadata = (param) => matchParam(param, {
	Single: () => ({
		isOptional: false,
		isVariadic: false,
		variadicMin: none(),
		variadicMax: none()
	}),
	Map: (mapped) => collectParamMetadata(mapped.param),
	Transform: (mapped) => collectParamMetadata(mapped.param),
	Optional: (optional) => ({
		...collectParamMetadata(optional.param),
		isOptional: true
	}),
	Variadic: (variadic) => ({
		...collectParamMetadata(variadic.param),
		isVariadic: true,
		variadicMin: variadic.min,
		variadicMax: variadic.max
	})
});
const Formatter = Reference("effect/cli/CliOutput", { defaultValue: () => defaultFormatter() });
const defaultPresenter = { present: fnUntraced$1(function* (event) {
	const context$1 = yield* context();
	const formatter = getOrUndefined(context$1, Formatter) ?? defaultFormatter({ colors: get$2(context$1, TerminalCapabilities).canColor });
	switch (event._tag) {
		case "Help": return yield* log(formatter.formatHelpDoc(event.helpDoc));
		case "InvalidInvocation":
			yield* log(formatter.formatHelpDoc(event.helpDoc));
			return yield* error(formatter.formatErrors(event.errors));
		case "Version": return yield* log(formatter.formatVersion(event.name, event.version));
	}
}) };
const Presenter = Reference("effect/cli/CliOutput/Presenter", { defaultValue: () => defaultPresenter });
const escapeControlCharacters = (text) => text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, (character) => `\\x${character.charCodeAt(0).toString(16).padStart(2, "0")}`);
const defaultFormatter = (options) => {
	const useColor = options?.colors ?? detectColors();
	const helpOptions = {
		inheritedFlags: options?.inheritedFlags ?? "full",
		globalFlags: options?.globalFlags ?? "full"
	};
	const colors = useColor ? {
		bold: (text) => `\x1b[1m${text}\x1b[0m`,
		dim: (text) => `\x1b[2m${text}\x1b[0m`,
		cyan: (text) => `\x1b[36m${text}\x1b[0m`,
		green: (text) => `\x1b[32m${text}\x1b[0m`,
		blue: (text) => `\x1b[34m${text}\x1b[0m`,
		yellow: (text) => `\x1b[33m${text}\x1b[0m`,
		magenta: (text) => `\x1b[35m${text}\x1b[0m`
	} : {
		bold: (text) => text,
		dim: (text) => text,
		cyan: (text) => text,
		green: (text) => text,
		blue: (text) => text,
		yellow: (text) => text,
		magenta: (text) => text
	};
	const reset = useColor ? "\x1B[0m" : "";
	const red = useColor ? "\x1B[31m" : "";
	const bold = useColor ? "\x1B[1m" : "";
	return {
		formatHelpDoc: (doc) => formatHelpDocImpl(doc, colors, helpOptions),
		formatCliError: (error) => escapeControlCharacters(error.message),
		formatError: (error) => {
			return `\n${bold}${red}ERROR${reset}\n  ${escapeControlCharacters(error.message)}${reset}`;
		},
		formatErrors: (errors) => {
			if (errors.length === 0) return "";
			if (errors.length === 1) return `\n${bold}${red}ERROR${reset}\n  ${escapeControlCharacters(errors[0].message)}${reset}`;
			const grouped = new Map();
			for (const error of errors) {
				const tag = error._tag ?? "Error";
				const group = grouped.get(tag) ?? [];
				group.push(error);
				grouped.set(tag, group);
			}
			const sections = [];
			sections.push(`\n${bold}${red}ERRORS${reset}`);
			for (const [, group] of grouped) for (const error of group) sections.push(`  ${escapeControlCharacters(error.message)}${reset}`);
			return sections.join("\n");
		},
		formatVersion: (name, version) => `${colors.bold(name)} ${colors.dim("v")}${colors.bold(version)}`
	};
};
const stripAnsi = (text) => {
	return text.replace(/\u001B\[[0-9;]*m/g, "");
};
let graphemeSegmenter;
const zeroWidthCodePoints = /[\p{Mark}\p{Control}\p{Default_Ignorable_Code_Point}]/gu;
const emojiPresentation = /\p{Emoji_Presentation}/u;
const isFullWidthCodePoint = (codePoint) => {
	if (codePoint < 4352) return false;
	return codePoint <= 4447 || codePoint === 9001 || codePoint === 9002 || codePoint >= 11904 && codePoint <= 12350 || codePoint >= 12352 && codePoint <= 42191 || codePoint >= 44032 && codePoint <= 55203 || codePoint >= 63744 && codePoint <= 64255 || codePoint >= 65040 && codePoint <= 65049 || codePoint >= 65072 && codePoint <= 65135 || codePoint >= 65280 && codePoint <= 65376 || codePoint >= 65504 && codePoint <= 65510 || codePoint >= 110592 && codePoint <= 111359 || codePoint >= 127488 && codePoint <= 127569 || codePoint >= 131072 && codePoint <= 262141;
};
const graphemeWidth = (grapheme) => {
	const visible = grapheme.replace(zeroWidthCodePoints, "");
	if (visible.length === 0) return 0;
	if (emojiPresentation.test(grapheme) || grapheme.includes("\uFE0F")) return 2;
	return isFullWidthCodePoint(visible.codePointAt(0)) ? 2 : 1;
};
const displayWidth = (text) => {
	graphemeSegmenter ??= new Intl.Segmenter(void 0, { granularity: "grapheme" });
	let length = 0;
	for (const { segment } of graphemeSegmenter.segment(stripAnsi(text))) length += graphemeWidth(segment);
	return length;
};
const pad = (s, width) => {
	const actualLength = displayWidth(s);
	const padding = Math.max(0, width - actualLength);
	return s + " ".repeat(padding);
};
const renderTable = (rows, widthCap) => {
	const maxColumn = Math.max(...rows.map((r) => displayWidth(r.left))) + 4;
	const col = widthCap === void 0 ? maxColumn : Math.min(maxColumn, widthCap);
	return rows.map(({ left, right }) => `  ${pad(left, Math.max(col, displayWidth(left) + 1))}${right}`).join("\n");
};
const formatSubcommandName = (name, alias) => alias ? `${name}, ${alias}` : name;
const defaultSuffix = (value) => {
	switch (typeof value) {
		case "string": return `(default: ${JSON.stringify(value)})`;
		case "number":
		case "boolean":
		case "bigint": return `(default: ${value})`;
		default: return;
	}
};
const withSuffix = (description, suffix, colors) => {
	const text = getOrElse(description, () => "");
	if (suffix === void 0) return text;
	return text === "" ? colors.dim(suffix) : `${text} ${colors.dim(suffix)}`;
};
const formatHelpDocImpl = (doc, colors, options) => {
	const sections = [];
	if (doc.description) {
		sections.push(colors.bold("DESCRIPTION"));
		sections.push(`  ${doc.description}`);
		sections.push("");
	}
	sections.push(colors.bold("USAGE"));
	sections.push(`  ${colors.cyan(doc.usage)}`);
	sections.push("");
	if (doc.args && doc.args.length > 0) {
		sections.push(colors.bold("ARGUMENTS"));
		const argRows = doc.args.map((arg) => {
			let name = arg.name;
			if (arg.variadic) name += "...";
			const nameType = `${colors.green(name)} ${colors.dim(arg.type)}`;
			const suffix = defaultSuffix(arg.defaultValue) ?? (arg.required ? void 0 : "(optional)");
			return {
				left: nameType,
				right: withSuffix(arg.description, suffix, colors)
			};
		});
		sections.push(renderTable(argRows, 25));
		sections.push("");
	}
	const renderFlags = (title, flags) => {
		sections.push(colors.bold(title));
		sections.push(renderTable(flags.map((flag) => {
			return {
				left: [`--${flag.name}`, ...flag.aliases].map(colors.green).join(", ") + (flag.type !== "boolean" ? ` ${colors.dim(flag.type)}` : ""),
				right: withSuffix(flag.description, flag.type === "boolean" && flag.defaultValue === false ? void 0 : defaultSuffix(flag.defaultValue), colors)
			};
		})));
		sections.push("");
	};
	const summaries = [];
	const renderFlagSection = (title, flags, mode, summaryPath) => {
		if (!flags || flags.length === 0 || mode === "none") return;
		if (mode === "summary" && summaryPath && summaryPath.length > 0) summaries.push(`Run '${summaryPath.join(" ")} --help' for ${title.toLowerCase()}`);
		else renderFlags(title, flags);
	};
	if (doc.flags.length > 0) renderFlags("FLAGS", doc.flags);
	const commandPath = doc.commandPath;
	renderFlagSection("INHERITED FLAGS", doc.inheritedFlags, options.inheritedFlags, commandPath?.slice(0, -1));
	const globalFlagsScope = doc.globalFlagsScope ?? commandPath?.slice(0, 1);
	const declaresGlobalFlags = commandPath === void 0 || globalFlagsScope?.length === commandPath.length;
	renderFlagSection("GLOBAL FLAGS", doc.globalFlags, declaresGlobalFlags ? "full" : options.globalFlags, globalFlagsScope);
	if (summaries.length > 0) sections.push(...summaries, "");
	if (doc.subcommands && doc.subcommands.length > 0) {
		const ungrouped = doc.subcommands.find((group) => group.group === void 0);
		if (ungrouped) {
			sections.push(colors.bold("SUBCOMMANDS"));
			sections.push(renderTable(ungrouped.commands.map((sub) => ({
				left: colors.cyan(formatSubcommandName(sub.name, sub.alias)),
				right: sub.shortDescription ?? sub.description
			})), 20));
			if (doc.subcommands.length > 1) sections.push("");
		}
		for (const group of doc.subcommands) {
			if (group.group === void 0) continue;
			sections.push(colors.bold(`${group.group}:`));
			sections.push(renderTable(group.commands.map((sub) => ({
				left: colors.cyan(formatSubcommandName(sub.name, sub.alias)),
				right: sub.shortDescription ?? sub.description
			})), 20));
			sections.push("");
		}
	}
	if (doc.examples && doc.examples.length > 0) {
		sections.push(colors.bold("EXAMPLES"));
		let first = true;
		let previousHadDescription = false;
		for (const example of doc.examples) {
			if (example.description) {
				if (!first) sections.push("");
				sections.push(`  ${colors.dim(`# ${example.description}`)}`);
			} else if (previousHadDescription) sections.push("");
			sections.push(`  ${colors.cyan(example.command)}`);
			first = false;
			previousHadDescription = !!example.description;
		}
		sections.push("");
	}
	if (sections[sections.length - 1] === "") sections.pop();
	return sections.join("\n");
};
const ConfigInternalTypeId = "~effect/cli/Command/Config/Internal";
const parseConfig = (config) => {
	const orderedParams = [];
	const flags = [];
	const args = [];
	function parse(config) {
		const tree = Object.create(null);
		for (const key of ownEnumerableKeys(config)) tree[key] = parseValue(config[key]);
		return tree;
	}
	function parseValue(value) {
		if (Array.isArray(value)) return {
			_tag: "Array",
			children: value.map((v) => parseValue(v))
		};
		else if (isParam(value)) {
			const index = orderedParams.length;
			orderedParams.push(value);
			if (value.kind === "argument") args.push(value);
			else flags.push(value);
			return {
				_tag: "Param",
				index
			};
		} else return {
			_tag: "Nested",
			tree: parse(value)
		};
	}
	return {
		[ConfigInternalTypeId]: ConfigInternalTypeId,
		flags,
		arguments: args,
		orderedParams,
		tree: parse(config)
	};
};
const emptyConfig = parseConfig({});
const reconstructTree = (tree, results) => {
	const output = {};
	for (const key of ownEnumerableKeys(tree)) assignProperty(output, key, nodeValue(tree[key]));
	return output;
	function nodeValue(node) {
		switch (node._tag) {
			case "Param": return results[node.index];
			case "Array": return node.children.map((child) => nodeValue(child));
			case "Nested": return reconstructTree(node.tree, results);
		}
	}
};
const TypeId$6 = "~effect/cli/Command";
const toImpl = (self) => self;
const Proto$3 = { ...Prototype({
	label: "Command",
	evaluate() {
		return toImpl(this).service;
	}
}) };
const makeCommand = (options) => {
	const config = options.config;
	const contextConfig = options.contextConfig ?? emptyConfig;
	const service = options.service ?? Service(`~effect/cli/Command/${options.name}`);
	const annotations = options.annotations ?? empty$6();
	const globalFlags = options.globalFlags ?? [];
	const subcommands = options.subcommands ?? [];
	const resolveExamples = options.resolveExamples ?? noExamples;
	const handle = (input, commandPath) => isNotUndefined(options.handle) ? options.handle(input, commandPath) : fail$2(new ShowHelp({
		commandPath,
		errors: []
	}));
	const parse = options.parse ?? makeParser(config);
	const parseContext = options.parseContext ?? makeParser(contextConfig, { allowLeftovers: true });
	const buildHelpDoc = (commandPath) => {
		const args = [];
		const flags = [];
		let usage = commandPath.length > 0 ? commandPath.join(" ") : options.name;
		if (subcommands.some((group) => group.commands.some((c) => !c.unlisted))) usage += " <subcommand>";
		usage += " [flags]";
		for (const arg of config.arguments) {
			const names = [];
			let required = true;
			for (const entry of collectEntries(arg)) {
				const { single } = entry;
				const doc = {
					name: single.name,
					type: single.typeName ?? getTypeName(single.primitiveType),
					description: single.description,
					required: entry.required,
					variadic: entry.variadic !== void 0,
					...toHelpDefault(entry)
				};
				args.push(doc);
				names.push(doc.variadic ? `<${doc.name}...>` : `<${doc.name}>`);
				required &&= doc.required;
			}
			const position = names.join(" | ");
			usage += " " + (required ? names.length > 1 ? `(${position})` : position : `[${position}]`);
		}
		for (const option of config.flags) for (const entry of collectEntries(option)) {
			if (entry.single.hidden) continue;
			flags.push(toFlagDoc(entry));
		}
		const subcommandDocs = [];
		for (const group of subcommands) {
			const visible = group.commands.filter((c) => !c.unlisted);
			if (visible.length === 0) continue;
			subcommandDocs.push({
				group: group.group,
				commands: map$3(visible, (subcommand) => ({
					name: subcommand.name,
					alias: subcommand.alias,
					shortDescription: subcommand.shortDescription,
					description: subcommand.description ?? ""
				}))
			});
		}
		const examples = resolveExamples(commandPath);
		return {
			description: options.description ?? "",
			usage,
			flags,
			annotations,
			...args.length > 0 && { args },
			...subcommandDocs.length > 0 && { subcommands: subcommandDocs },
			...examples.length > 0 && { examples }
		};
	};
	return Object.assign(Object.create(Proto$3), {
		[TypeId$6]: TypeId$6,
		name: options.name,
		examples: resolveExamples([options.name]),
		resolveExamples,
		annotations,
		globalFlags,
		subcommands,
		unlisted: options.unlisted ?? false,
		config,
		contextConfig,
		service,
		parse,
		parseContext,
		handle,
		buildHelpDoc,
		...isNotUndefined(options.description) ? { description: options.description } : {},
		...isNotUndefined(options.shortDescription) ? { shortDescription: options.shortDescription } : {},
		...isNotUndefined(options.alias) ? { alias: options.alias } : {}
	});
};
const noExamples = () => [];
const toFlagDoc = (entry) => {
	const { single } = entry;
	const formattedAliases = single.aliases.map((alias) => alias.length === 1 ? `-${alias}` : `--${alias}`);
	const type = single.typeName ?? getTypeName(single.primitiveType);
	return {
		name: single.name,
		aliases: formattedAliases,
		type: single.optionalValue === void 0 ? type : `[=${type}]`,
		description: appendChoiceKeys(single.description, getChoiceKeys(single.primitiveType)),
		required: single.primitiveType._tag !== "Boolean" && entry.required,
		...toHelpDefault(entry)
	};
};
const toHelpDefault = (entry) => {
	if (entry.defaultValue === void 0) return void 0;
	const primitive = entry.single.primitiveType;
	switch (primitive._tag) {
		case "Redacted":
		case "FileText":
		case "FileParse":
		case "FileSchema": return;
		case "Choice": {
			const key = getChoiceKey(primitive, entry.defaultValue);
			return key === void 0 ? void 0 : { defaultValue: key };
		}
		default: return { defaultValue: entry.defaultValue };
	}
};
const appendChoiceKeys = (description, choiceKeys) => {
	if (choiceKeys === void 0 || choiceKeys.length === 0) return description;
	const choiceSuffix = `(choices: ${choiceKeys.join(", ")})`;
	return match$1(description, {
		onNone: () => some(choiceSuffix),
		onSome: (value) => some(`${value} ${choiceSuffix}`)
	});
};
const makeParser = (cfg, options) => fnUntraced$1(function* (input) {
	const parsedArgs = {
		flags: input.flags,
		arguments: input.arguments
	};
	const [remainingArguments, values] = yield* parseParams(parsedArgs, cfg.orderedParams);
	if (options?.allowLeftovers !== true && remainingArguments.length > 0) return yield* new UnexpectedArgument({ arguments: remainingArguments });
	return reconstructTree(cfg.tree, values);
});
const parseParams = fnUntraced$1(function* (parsedArgs, params) {
	const results = [];
	let currentArguments = parsedArgs.arguments;
	for (const option of params) {
		const [remainingArguments, parsed] = yield* option.parse({
			flags: parsedArgs.flags,
			arguments: currentArguments
		});
		results.push(parsed);
		currentArguments = remainingArguments;
	}
	return [currentArguments, results];
});
const dedupeGlobalFlags = (flags) => {
	const seen = new Set();
	const deduped = [];
	for (const flag of flags) {
		if (seen.has(flag)) continue;
		seen.add(flag);
		deduped.push(flag);
	}
	return deduped;
};
const getCommandsForCommandPath = (command, commandPath) => {
	const commands = [command];
	let currentCommand = command;
	for (let i = 1; i < commandPath.length; i++) {
		const subcommandName = commandPath[i];
		let subcommand = void 0;
		for (const group of currentCommand.subcommands) {
			subcommand = group.commands.find((sub) => sub.name === subcommandName);
			if (subcommand) break;
		}
		if (!subcommand) break;
		commands.push(subcommand);
		currentCommand = subcommand;
	}
	return commands;
};
const getGlobalFlagsForCommandPath = (command, commandPath, builtIns) => {
	const declared = getCommandsForCommandPath(command, commandPath).flatMap((current) => toImpl(current).globalFlags);
	return dedupeGlobalFlags([...builtIns, ...declared]);
};
const collectDeclaredGlobalFlags = (command) => {
	const collected = [];
	const visit = (current) => {
		const impl = toImpl(current);
		for (const flag of impl.globalFlags) collected.push(flag);
		for (const group of current.subcommands) for (const subcommand of group.commands) visit(subcommand);
	};
	visit(command);
	return dedupeGlobalFlags(collected);
};
const getInheritedFlagsForCommandPath = (commands, currentFlags) => {
	if (commands.length <= 1) return [];
	const seen = new Set(currentFlags.map((flag) => flag.name));
	const inheritedFlags = [];
	for (const ancestor of commands.slice(0, -1)) {
		const ancestorImpl = toImpl(ancestor);
		for (const flag of ancestorImpl.contextConfig.flags) for (const entry of collectEntries(flag)) {
			const { single } = entry;
			if (seen.has(single.name)) continue;
			if (single.hidden) continue;
			seen.add(single.name);
			inheritedFlags.push(toFlagDoc(entry));
		}
	}
	return inheritedFlags;
};
const getGlobalFlagsForCommandTree = (command, builtIns) => dedupeGlobalFlags([...builtIns, ...collectDeclaredGlobalFlags(command)]);
const getHelpForCommandPath = (command, commandPath, builtIns) => gen(function* () {
	const commands = getCommandsForCommandPath(command, commandPath);
	const currentCommand = commands.length > 0 ? commands[commands.length - 1] : command;
	const baseDoc = toImpl(currentCommand).buildHelpDoc(commandPath);
	const inheritedFlags = getInheritedFlagsForCommandPath(commands, baseDoc.flags);
	const flags = getGlobalFlagsForCommandPath(command, commandPath, builtIns);
	const globalFlagDocs = [];
	for (const flag of flags) for (const entry of collectEntries(flag.flag)) {
		if (entry.single.hidden) continue;
		globalFlagDocs.push({
			...toFlagDoc(flag._tag === "Action" ? {
				...entry,
				defaultValue: void 0
			} : entry),
			required: false
		});
	}
	let scopeLength = 1;
	for (let i = commands.length - 1; i > 0; i--) if (toImpl(commands[i]).globalFlags.length > 0) {
		scopeLength = i + 1;
		break;
	}
	return {
		...baseDoc,
		inheritedFlags,
		globalFlags: globalFlagDocs,
		globalFlagsScope: commandPath.slice(0, scopeLength),
		commandPath
	};
});
const levenshtein = (a, b) => {
	const m = a.length;
	const n = b.length;
	const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
	for (let i = 0; i <= m; i++) dp[i][0] = i;
	for (let j = 0; j <= n; j++) dp[0][j] = j;
	for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
		const cost = a[i - 1] === b[j - 1] ? 0 : 1;
		dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
	}
	return dp[m][n];
};
const suggest = (input, candidates) => {
	const distances = candidates.map((c) => [levenshtein(input, c), c]).filter(([d]) => d <= 2).sort(([a], [b]) => a - b);
	if (distances.length === 0) return [];
	const minDistance = distances[0][0];
	return distances.filter(([d]) => d === minDistance).map(([, c]) => c);
};
function lex(argv) {
	const endIndex = argv.indexOf("--");
	if (endIndex === -1) return {
		tokens: lexTokens(argv),
		trailingOperands: []
	};
	return {
		tokens: lexTokens(argv.slice(0, endIndex)),
		trailingOperands: argv.slice(endIndex + 1)
	};
}
const formatToken = (token) => {
	if (token._tag === "Value") return token.value;
	const flag = token._tag === "ShortOption" && negativeNumberRegex.test(token.raw) ? `--${token.flag}` : token.raw;
	return token.value === void 0 ? flag : `${flag}=${token.value}`;
};
const negativeNumberRegex = /^-(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;
const lexTokens = (args) => args.map(lexToken);
const lexToken = (arg) => {
	const isLong = arg.startsWith("--");
	const equalIndex = arg.indexOf("=");
	const raw = equalIndex === -1 ? arg : arg.slice(0, equalIndex);
	const name = raw.slice(isLong ? 2 : 1);
	if (!arg.startsWith("-") || name === "" || /\s/.test(name) || negativeNumberRegex.test(arg)) return {
		_tag: "Value",
		value: arg
	};
	const inline = equalIndex === -1 ? void 0 : { value: arg.slice(equalIndex + 1) };
	return isLong ? {
		_tag: "LongOption",
		name,
		raw,
		...inline
	} : {
		_tag: "ShortOption",
		flag: name,
		raw,
		...inline
	};
};
const splitCluster = (token) => {
	if (token._tag !== "ShortOption" || token.flag.length === 1) return void 0;
	const flags = Array.from(token.flag);
	if (flags.length === 1) return void 0;
	return flags.map((flag, i) => ({
		_tag: "ShortOption",
		flag,
		raw: `-${flag}`,
		...i === flags.length - 1 && token.value !== void 0 && { value: token.value }
	}));
};
const getCommandPath = (parsedInput) => match$1(parsedInput.subcommand, {
	onNone: () => [],
	onSome: (subcommand) => [subcommand.name, ...getCommandPath(subcommand.parsedInput)]
});
const parseArgs = (lexResult, command, commandPath = []) => gen(function* () {
	const { tokens, trailingOperands: afterEndOfOptions } = lexResult;
	const newCommandPath = [...commandPath, command.name];
	const result = scanCommandLevel(tokens, makeCommandContext(command, newCommandPath));
	if (result._tag === "Leaf") return {
		flags: result.flags,
		arguments: [...result.arguments, ...afterEndOfOptions],
		subcommand: none(),
		...result.errors.length > 0 && { errors: result.errors }
	};
	const subLex = {
		tokens: result.childTokens,
		trailingOperands: afterEndOfOptions
	};
	const subParsed = yield* parseArgs(subLex, result.sub, newCommandPath);
	const allErrors = [...result.errors, ...subParsed.errors ?? []];
	return {
		flags: result.flags,
		arguments: [],
		subcommand: some({
			name: result.sub.name,
			parsedInput: subParsed
		}),
		...allErrors.length > 0 && { errors: allErrors }
	};
});
const getSelectedCommandTokens = (tokens, command) => {
	const result = scanCommandLevel(tokens, makeCommandContext(command, []));
	return result._tag === "Leaf" ? tokens : getSelectedCommandTokens(result.childTokens, result.sub);
};
const makeCursor = (tokens, registries = [], taken) => {
	let i = 0;
	let cluster = [];
	let clusterIndex = 0;
	const next = () => {
		if (clusterIndex < cluster.length) return cluster[clusterIndex++];
		if (i >= tokens.length) return void 0;
		const token = tokens[i++];
		const flags = splitCluster(token);
		if (!flags?.every((flag) => resolveFromRegistries(flag, registries) !== void 0)) return token;
		cluster = flags;
		clusterIndex = 1;
		return flags[0];
	};
	return {
		peek: () => cluster[clusterIndex] ?? tokens[i],
		take: () => {
			const token = next();
			if (token !== void 0) taken?.push(token);
			return token;
		},
		rest: () => cluster.slice(clusterIndex).concat(tokens.slice(i))
	};
};
const negatedName$1 = (param) => !isBoolean(param.primitiveType) || param.negation === false ? void 0 : param.negation ?? `no-${param.name}`;
const createFlagRegistry = (params) => {
	const index = new Map();
	const negations = new Map();
	for (const param of params) {
		if (index.has(param.name)) throw new Error(`Duplicate flag name "${param.name}" in command definition`);
		index.set(param.name, param);
		for (const alias of param.aliases) {
			if (index.has(alias)) throw new Error(`Duplicate flag/alias "${alias}" in command definition (conflicts with "${index.get(alias).name}")`);
			index.set(alias, param);
		}
		const negation = negatedName$1(param);
		if (negation !== void 0) {
			if (negations.has(negation)) throw new Error(`Duplicate negation "${negation}" in command definition (conflicts with "${negations.get(negation).name}")`);
			negations.set(negation, param);
		}
	}
	return {
		params,
		index,
		negations
	};
};
const buildSubcommandIndex = (subcommands) => {
	const index = new Map();
	const setKey = (key, command) => {
		const existing = index.get(key);
		if (existing && existing !== command) throw new Error(`Duplicate subcommand name/alias "${key}" in command definition (conflicts with "${existing.name}")`);
		index.set(key, command);
	};
	for (const group of subcommands) for (const subcommand of group.commands) {
		setKey(subcommand.name, subcommand);
		if (subcommand.alias && subcommand.alias !== subcommand.name) setKey(subcommand.alias, subcommand);
	}
	return index;
};
const createEmptyFlagMap = (params) => Object.fromEntries(params.map((p) => [p.name, []]));
const createFlagAccumulator = (params) => {
	const map = createEmptyFlagMap(params);
	return {
		add: (name, raw) => {
			if (raw !== void 0) map[name].push(raw);
		},
		merge: (from) => {
			for (const key in from) {
				const values = from[key];
				if (values?.length) for (let i = 0; i < values.length; i++) map[key].push(values[i]);
			}
		},
		snapshot: () => map
	};
};
const isFlagToken = (t) => t._tag === "LongOption" || t._tag === "ShortOption";
const getFlagName = (t) => t._tag === "LongOption" ? t.name : t.flag;
const resolveFlag = (token, registry) => {
	if (splitCluster(token) !== void 0) return void 0;
	const tokenName = getFlagName(token);
	const direct = registry.index.get(tokenName);
	if (direct && direct.name === tokenName) return {
		param: direct,
		negated: false
	};
	const negated = token._tag === "LongOption" ? registry.negations.get(token.name) : void 0;
	if (negated) return {
		param: negated,
		negated: true
	};
	if (direct) return {
		param: direct,
		negated: false
	};
};
const invalidNegatedFlagValue = (token, spec, value) => new InvalidValue({
	option: spec.name,
	value,
	expected: `omit the value and use ${token.raw} by itself to set --${spec.name} to false`,
	kind: "flag"
});
const missingFlagValue = (spec) => {
	const choices = getChoiceKeys(spec.primitiveType);
	return new InvalidValue({
		option: spec.name,
		value: "",
		expected: choices === void 0 ? spec.typeName ?? getTypeName(spec.primitiveType) : choices.join(" | "),
		kind: "flag"
	});
};
const asBooleanLiteral = (token) => token?._tag === "Value" && (isTrueLiteral(token.value) || isFalseLiteral(token.value)) ? token.value : void 0;
const consumeFlagValue = (cursor, token, spec, negated = false) => {
	const consumed = consumeFlagValueWithTokens(cursor, token, spec, negated);
	switch (consumed._tag) {
		case "Value": return {
			_tag: "Value",
			value: consumed.value
		};
		case "Error": return {
			_tag: "Error",
			error: consumed.error
		};
	}
};
const consumeFlagValueWithTokens = (cursor, token, spec, negated = false) => {
	if (negated) {
		if (token.value !== void 0) return {
			_tag: "Error",
			error: invalidNegatedFlagValue(token, spec, token.value),
			tokens: []
		};
		const literal = spec.optionalValue === void 0 ? asBooleanLiteral(cursor.peek()) : void 0;
		if (literal !== void 0) {
			const literalToken = cursor.take();
			return {
				_tag: "Error",
				error: invalidNegatedFlagValue(token, spec, literal),
				tokens: literalToken === void 0 ? [] : [literalToken]
			};
		}
		return {
			_tag: "Value",
			value: "false",
			tokens: []
		};
	}
	if (token.value !== void 0) return {
		_tag: "Value",
		value: token.value,
		tokens: []
	};
	if (spec.optionalValue !== void 0) return {
		_tag: "Value",
		value: spec.optionalValue,
		tokens: []
	};
	if (isBoolean(spec.primitiveType)) {
		const literal = asBooleanLiteral(cursor.peek());
		const literalToken = literal !== void 0 ? cursor.take() : void 0;
		return {
			_tag: "Value",
			value: literal ?? "true",
			tokens: literalToken === void 0 ? [] : [literalToken]
		};
	}
	const next = cursor.peek();
	if (next?._tag === "Value") {
		const valueToken = cursor.take();
		return {
			_tag: "Value",
			value: next.value,
			tokens: valueToken === void 0 ? [] : [valueToken]
		};
	}
	return {
		_tag: "Error",
		error: missingFlagValue(spec),
		tokens: []
	};
};
const consumeKnownFlags = (tokens, registry) => {
	const flagMap = createEmptyFlagMap(registry.params);
	const remainder = [];
	const errors = [];
	const cursor = makeCursor(tokens);
	for (let t = cursor.take(); t; t = cursor.take()) {
		if (!isFlagToken(t)) {
			remainder.push(t);
			continue;
		}
		const resolved = resolveFlag(t, registry);
		if (!resolved) {
			remainder.push(t);
			continue;
		}
		const consumed = consumeFlagValue(cursor, t, resolved.param, resolved.negated);
		if (consumed._tag === "Error") {
			errors.push(consumed.error);
			continue;
		}
		if (consumed.value !== void 0) flagMap[resolved.param.name].push(consumed.value);
	}
	return {
		flagMap,
		remainder,
		errors
	};
};
const extractFlagParams = (command) => {
	return toImpl(command).config.flags.flatMap(extractSingleParams).filter(isFlagParam);
};
const extractContextFlagParams = (command) => {
	return toImpl(command).contextConfig.flags.flatMap(extractSingleParams).filter(isFlagParam);
};
const resolveFromRegistries = (token, registries) => {
	for (const registry of registries) {
		const resolved = resolveFlag(token, registry);
		if (resolved !== void 0) return resolved;
	}
};
const preserveFlag = (remainder, cursor, token, resolved) => {
	remainder.push(token);
	const consumed = consumeFlagValueWithTokens(cursor, token, resolved.param, resolved.negated);
	remainder.push(...consumed.tokens);
};
const localFlagWouldPrecedeSubcommand = (token, remainingTokens, resolved, subIndex, registries) => {
	const cursor = makeCursor(remainingTokens, registries);
	consumeFlagValueWithTokens(cursor, token, resolved.param, resolved.negated);
	for (let token = cursor.take(); token; token = cursor.take()) {
		if (isFlagToken(token)) {
			const known = resolveFromRegistries(token, registries);
			if (known !== void 0) consumeFlagValueWithTokens(cursor, token, known.param, known.negated);
			continue;
		}
		if (token._tag === "Value") return subIndex.has(token.value);
	}
	return false;
};
const consumeGlobalFlags = (tokens, command, registry) => {
	const flagMap = createEmptyFlagMap(registry.params);
	const splitTokens = [];
	const remainder = [];
	const errors = [];
	const consumeLevel = (tokens, command, ignoredRegistries) => {
		const localRegistry = createFlagRegistry(extractFlagParams(command));
		const inheritedRegistry = createFlagRegistry(extractContextFlagParams(command));
		const subIndex = buildSubcommandIndex(command.subcommands);
		const registries = [
			...ignoredRegistries,
			inheritedRegistry,
			localRegistry,
			registry
		];
		const cursor = makeCursor(tokens, registries, splitTokens);
		let awaitingFirstValue = true;
		for (let token = cursor.take(); token; token = cursor.take()) {
			if (isFlagToken(token)) {
				const ignored = resolveFromRegistries(token, ignoredRegistries);
				if (ignored !== void 0) {
					preserveFlag(remainder, cursor, token, ignored);
					continue;
				}
				const inherited = resolveFlag(token, inheritedRegistry);
				if (inherited !== void 0) {
					preserveFlag(remainder, cursor, token, inherited);
					continue;
				}
				const local = resolveFlag(token, localRegistry);
				const global = resolveFlag(token, registry);
				if (local !== void 0) {
					if (global === void 0 || !awaitingFirstValue || !localFlagWouldPrecedeSubcommand(token, cursor.rest(), local, subIndex, registries)) {
						preserveFlag(remainder, cursor, token, local);
						continue;
					}
				}
				if (global !== void 0) {
					const consumed = consumeFlagValueWithTokens(cursor, token, global.param, global.negated);
					if (consumed._tag === "Error") {
						errors.push(consumed.error);
						continue;
					}
					if (consumed.value !== void 0) flagMap[global.param.name].push(consumed.value);
					continue;
				}
				remainder.push(token);
				continue;
			}
			if (token._tag === "Value" && awaitingFirstValue) {
				const sub = subIndex.get(token.value);
				if (sub !== void 0) {
					remainder.push(token);
					return consumeLevel(cursor.rest(), sub, [...ignoredRegistries, inheritedRegistry]);
				}
				awaitingFirstValue = false;
			}
			remainder.push(token);
		}
	};
	consumeLevel(tokens, command, []);
	return {
		flagMap,
		tokens: splitTokens,
		remainder,
		errors
	};
};
const createUnrecognizedFlagError = (token, params, commandPath) => {
	const printable = token._tag === "LongOption" ? `--${token.name}` : `-${token.flag}`;
	const validNames = [];
	for (const p of params) {
		if (p.hidden) continue;
		validNames.push(p.name);
		const negation = negatedName$1(p);
		if (negation !== void 0) validNames.push(negation);
		for (const alias of p.aliases) validNames.push(alias);
	}
	return new UnrecognizedOption({
		option: printable,
		suggestions: suggest(getFlagName(token), validNames).map((n) => n.length === 1 ? `-${n}` : `--${n}`),
		command: commandPath
	});
};
const createParseState = (registry) => ({
	flags: createFlagAccumulator(registry.params),
	arguments: [],
	errors: [],
	mode: { _tag: "AwaitingFirstValue" }
});
const toLeafResult = (state) => ({
	_tag: "Leaf",
	flags: state.flags.snapshot(),
	arguments: state.arguments,
	errors: state.errors
});
const resolveFirstValue = (value, cursor, context, state) => {
	const { command, commandPath, inheritedFlagRegistry, localFlagNames } = context;
	const subIndex = buildSubcommandIndex(command.subcommands);
	const sub = subIndex.get(value);
	if (sub) {
		const selectedPath = [...commandPath, sub.name];
		const parentFlags = state.flags.snapshot();
		for (const localFlagName of localFlagNames) {
			const values = parentFlags[localFlagName];
			if (values !== void 0 && values.length > 0) state.errors.push(new UnrecognizedOption({
				option: `--${localFlagName}`,
				suggestions: [],
				command: selectedPath
			}));
		}
		const tail = consumeKnownFlags(cursor.rest(), inheritedFlagRegistry);
		state.flags.merge(tail.flagMap);
		state.errors.push(...tail.errors);
		return {
			_tag: "Subcommand",
			result: {
				_tag: "Sub",
				flags: state.flags.snapshot(),
				sub,
				childTokens: tail.remainder,
				errors: state.errors
			}
		};
	}
	if (!(toImpl(command).config.arguments.length > 0) && subIndex.size > 0) {
		const visibleKeys = [];
		for (const [key, sub] of subIndex) if (!sub.unlisted) visibleKeys.push(key);
		const suggestions = suggest(value, visibleKeys);
		state.errors.push(new UnknownSubcommand({
			subcommand: value,
			parent: commandPath,
			suggestions
		}));
	}
	return { _tag: "Argument" };
};
const processFlag = (token, cursor, context, state) => {
	const { commandPath, flagRegistry } = context;
	const resolved = resolveFlag(token, flagRegistry);
	if (!resolved) {
		state.errors.push(createUnrecognizedFlagError(token, flagRegistry.params, commandPath));
		return;
	}
	const consumed = consumeFlagValue(cursor, token, resolved.param, resolved.negated);
	if (consumed._tag === "Error") {
		state.errors.push(consumed.error);
		return;
	}
	state.flags.add(resolved.param.name, consumed.value);
};
const processValue = (value, cursor, context, state) => {
	if (state.mode._tag === "AwaitingFirstValue") {
		const result = resolveFirstValue(value, cursor, context, state);
		if (result._tag === "Subcommand") return result.result;
		state.mode = { _tag: "CollectingArguments" };
	}
	state.arguments.push(value);
};
const makeCommandContext = (command, commandPath) => {
	const flagParams = extractFlagParams(command);
	const inheritedFlagParams = extractContextFlagParams(command);
	const inheritedNames = new Set(inheritedFlagParams.map((param) => param.name));
	return {
		command,
		commandPath,
		flagRegistry: createFlagRegistry(flagParams),
		inheritedFlagRegistry: createFlagRegistry(inheritedFlagParams),
		localFlagNames: flagParams.filter((param) => !inheritedNames.has(param.name)).map((param) => param.name)
	};
};
const scanCommandLevel = (tokens, context) => {
	const cursor = makeCursor(tokens);
	const state = createParseState(context.flagRegistry);
	for (let token = cursor.take(); token; token = cursor.take()) {
		if (isFlagToken(token)) {
			processFlag(token, cursor, context, state);
			continue;
		}
		if (token._tag === "Value") {
			const subResult = processValue(token.value, cursor, context, state);
			if (subResult) return subResult;
		}
	}
	return toLeafResult(state);
};
const toFlagType = (single) => {
	switch (single.primitiveType._tag) {
		case "Boolean": return { _tag: "Boolean" };
		case "Int": return { _tag: "Int" };
		case "Finite": return { _tag: "Finite" };
		case "Date": return { _tag: "Date" };
		case "Choice": return {
			_tag: "Choice",
			values: getChoiceKeys(single.primitiveType) ?? []
		};
		case "Path": return {
			_tag: "Path",
			pathType: getPathType(single.primitiveType) ?? "either"
		};
		case "FileText":
		case "FileParse":
		case "FileSchema": return {
			_tag: "Path",
			pathType: "file"
		};
		default: return { _tag: "String" };
	}
};
const toArgumentType = (single) => {
	switch (single.primitiveType._tag) {
		case "Int": return { _tag: "Int" };
		case "Finite": return { _tag: "Finite" };
		case "Date": return { _tag: "Date" };
		case "Choice": return {
			_tag: "Choice",
			values: getChoiceKeys(single.primitiveType) ?? []
		};
		case "Path": return {
			_tag: "Path",
			pathType: getPathType(single.primitiveType) ?? "either"
		};
		case "FileText":
		case "FileParse":
		case "FileSchema": return {
			_tag: "Path",
			pathType: "file"
		};
		default: return { _tag: "String" };
	}
};
const repeatableSingles = (param, repeatable) => {
	const p = param;
	switch (p._tag) {
		case "Single": return [[p, repeatable === true]];
		case "Map":
		case "Optional": return repeatableSingles(p.param, repeatable);
		case "Transform": return [...repeatableSingles(p.param, repeatable), ...p.alternatives.flatMap((alternative) => repeatableSingles(alternative(), repeatable))];
		case "Variadic": return repeatableSingles(p.param, repeatable ?? !exists(p.max, (max) => max <= 1));
	}
};
const buildResolvedFlag = (single, repeatable, registries) => {
	if (single.hidden) return void 0;
	const owns = (spelling, short, negated) => {
		const token = short ? {
			_tag: "ShortOption",
			flag: spelling,
			raw: `-${spelling}`
		} : {
			_tag: "LongOption",
			name: spelling,
			raw: `--${spelling}`
		};
		for (let i = 0; i < registries.length; i++) {
			const resolved = resolveFlag(token, registries[i]);
			if (resolved !== void 0) return i === registries.length - 1 && resolved.param === single && resolved.negated === negated;
		}
		return false;
	};
	const availablePositive = [{
		spelling: single.name,
		short: false
	}, ...single.aliases.map((alias) => ({
		spelling: alias,
		short: alias.length === 1
	}))].filter(({ short, spelling }) => owns(spelling, short, false));
	const rawNegation = negatedName$1(single);
	const availableNegation = rawNegation !== void 0 && owns(rawNegation, false, true) ? rawNegation : void 0;
	if (availablePositive.length === 0) {
		if (availableNegation === void 0) return void 0;
		return {
			name: availableNegation,
			aliases: [],
			description: isSome(single.description) ? `Disable ${single.name}` : void 0,
			type: { _tag: "Boolean" },
			optionalValue: false,
			repeatable,
			negation: false
		};
	}
	const [primary, ...rest] = availablePositive;
	const negation = availableNegation === void 0 ? rawNegation === void 0 ? single.negation : false : primary.spelling === single.name && !primary.short ? single.negation : availableNegation;
	return {
		name: primary.spelling,
		aliases: rest.map((alias) => alias.spelling),
		description: getOrUndefined$1(single.description),
		type: toFlagType(single),
		optionalValue: single.optionalValue !== void 0,
		repeatable,
		negation,
		...primary.short ? { short: true } : {}
	};
};
const buildDescriptor = (cmd, ancestorScopes, globalFlags, globalScope) => {
	const impl = toImpl(cmd);
	const config = impl.config;
	const activeGlobalFlags = dedupeGlobalFlags([...globalFlags, ...impl.globalFlags]);
	const localEntries = config.flags.flatMap((flag) => repeatableSingles(flag));
	const localRegistry = createFlagRegistry(localEntries.map(([single]) => single));
	const ancestorRegistries = ancestorScopes.map((scope) => scope.registry);
	const flags = [];
	const localRegistries = [...ancestorRegistries, localRegistry];
	for (const [single, repeatable] of localEntries) {
		const descriptor = buildResolvedFlag(single, repeatable, localRegistries);
		if (descriptor !== void 0) flags.push(descriptor);
	}
	for (let i = 0; i < ancestorScopes.length; i++) {
		const scopeRegistries = ancestorRegistries.slice(0, i + 1);
		for (const [single, repeatable] of ancestorScopes[i].entries) {
			const descriptor = buildResolvedFlag(single, repeatable, scopeRegistries);
			if (descriptor !== void 0) flags.push(descriptor);
		}
	}
	const globalRegistries = [
		...ancestorRegistries,
		localRegistry,
		globalScope.registry
	];
	for (const globalFlag of activeGlobalFlags) for (const [single, repeatable] of globalScope.entries.get(globalFlag)) {
		const descriptor = buildResolvedFlag(single, repeatable, globalRegistries);
		if (descriptor !== void 0) flags.push(descriptor);
	}
	const args = [];
	for (const arg of config.arguments) {
		const singles = extractSingleParams(arg);
		const metadata = getParamMetadata(arg);
		for (const single of singles) {
			if (single.kind !== "argument") continue;
			args.push({
				name: single.name,
				description: getOrUndefined$1(single.description),
				required: !metadata.isOptional && (!metadata.isVariadic || exists(metadata.variadicMin, (min) => min > 0)),
				variadic: metadata.isVariadic,
				type: toArgumentType(single)
			});
		}
	}
	const subcommands = [];
	const ownSharedEntries = impl.contextConfig.flags.flatMap((flag) => repeatableSingles(flag));
	const childAncestorScopes = ownSharedEntries.length > 0 ? [...ancestorScopes, {
		entries: ownSharedEntries,
		registry: createFlagRegistry(ownSharedEntries.map(([single]) => single))
	}] : ancestorScopes;
	for (const group of cmd.subcommands) for (const subcommand of group.commands) {
		if (subcommand.unlisted) continue;
		const descriptor = buildDescriptor(subcommand, childAncestorScopes, activeGlobalFlags, globalScope);
		subcommands.push(descriptor);
		if (subcommand.alias && subcommand.alias !== subcommand.name) subcommands.push({
			...descriptor,
			name: subcommand.alias
		});
	}
	return {
		name: cmd.name,
		description: cmd.shortDescription ?? cmd.description,
		flags,
		arguments: args,
		subcommands
	};
};
const fromCommand$1 = (cmd, builtIns = []) => {
	const entries = new Map(getGlobalFlagsForCommandTree(cmd, builtIns).map((flag) => [flag, repeatableSingles(flag.flag)]));
	const registry = createFlagRegistry([...entries.values()].flatMap((flagEntries) => flagEntries.map(([single]) => single)));
	return buildDescriptor(cmd, [], builtIns, {
		entries,
		registry
	});
};
const primaryFlagForm = (flag) => flag.short === true ? `-${flag.name}` : `--${flag.name}`;
const aliasForm = (alias) => alias.length === 1 ? `-${alias}` : `--${alias}`;
const takesSeparateValue = (flag) => flag.type._tag !== "Boolean" && flag.optionalValue !== true;
const negatedName = (flag) => flag.type._tag !== "Boolean" || flag.negation === false ? void 0 : flag.negation ?? (flag.short === true ? void 0 : `no-${flag.name}`);
const escapeForBash = (s) => s.replace(/'/g, "'\\''");
const sanitizeFunctionName = (s) => s.replace(/[^a-zA-Z0-9_]/g, "_");
const flagNamesForWordlist = (flag) => {
	const names = [primaryFlagForm(flag)];
	for (const alias of flag.aliases) names.push(aliasForm(alias));
	const negation = negatedName(flag);
	if (negation !== void 0) names.push(`--${negation}`);
	return names;
};
const buildFlagGroupDeclarations = (flags, lines) => {
	if (flags.length === 0) return;
	const groups = flags.map(flagNamesForWordlist);
	lines.push(`  local ${groups.map((_, index) => `_used_${index}=""`).join(" ")}`);
	lines.push(`  for ((i = 1; i < cword; i++)); do`);
	lines.push(`    case "\${words[i]%%=*}" in`);
	groups.forEach((forms, index) => {
		lines.push(`      ${forms.join("|")}) _used_${index}=1 ;;`);
	});
	lines.push(`    esac`);
	lines.push(`  done`);
	lines.push(`  local _filtered_flags=""`);
	groups.forEach((forms, index) => {
		const guard = flags[index].repeatable === true ? "" : `[[ -n "$_used_${index}" ]] || `;
		lines.push(`  ${guard}_filtered_flags+=" ${forms.join(" ")}"`);
	});
	lines.push(``);
};
const removeQuotes = (variable) => [
	`\\\\`,
	`\\"`,
	`\\'`
].map((quote) => `${variable}=\${${variable}//${quote}/}`).join("; ");
const choicesHelper = (helperName, lines) => {
	lines.push(`${helperName}()`);
	lines.push(`{`);
	lines.push(`  local _cur="$1" _word="$2"; shift 2`);
	lines.push(``);
	lines.push(`  local _head="\${_cur%"$_word"}"`);
	lines.push(`  local _open=""`);
	lines.push(`  case "$_head" in`);
	lines.push(`    *\\') _open="'" ;;`);
	lines.push(`    *\\") _open='"' ;;`);
	lines.push(`  esac`);
	lines.push(``);
	lines.push(`  local _prefix="$_cur" _committed="$_head"`);
	lines.push(`  ${removeQuotes("_prefix")}`);
	lines.push(`  ${removeQuotes("_committed")}`);
	lines.push(``);
	lines.push(`  COMPREPLY=()`);
	lines.push(`  local _choice _rest _match`);
	lines.push(`  for _choice in "$@"; do`);
	lines.push(`    [[ "$_choice" == "$_prefix"* ]] || continue`);
	lines.push(`    _rest="\${_choice#"$_committed"}"`);
	lines.push(`    case "$_open" in`);
	lines.push(`      "'")`);
	lines.push(`        if [[ "$_head" == "'" ]]; then`);
	lines.push(`          _match=\${_rest//\\'/\\'\\\\\\'\\'}`);
	lines.push(`        else`);
	lines.push(`          [[ "$_rest" == *\\'* ]] && continue`);
	lines.push(`          _match="$_rest"`);
	lines.push(`        fi`);
	lines.push(`        ;;`);
	lines.push(`      '"')`);
	lines.push(`        _match="\${_rest//\\\\/\\\\\\\\}"`);
	lines.push(`        _match="\${_match//\\$/\\\\$}"`);
	lines.push("        _match=\"${_match//\\`/\\\\\\`}\"");
	lines.push(`        _match="\${_match//\\"/\\\\\\"}"`);
	lines.push(`        ;;`);
	lines.push(`      *)`);
	lines.push(`        printf -v _match '%q' "$_rest"`);
	lines.push(`        [[ -z "$_head" && "$_match" == '~'* ]] && _match="\\\\$_match"`);
	lines.push(`        ;;`);
	lines.push(`    esac`);
	lines.push(`    [[ -n "$_open" && "$_match" == *"$_open" ]] && _match+="$_open"`);
	lines.push(`    COMPREPLY+=("$_match")`);
	lines.push(`  done`);
	lines.push(`}`);
	lines.push(``);
};
const pathsHelper = (helpers, lines) => {
	lines.push(`${helpers.paths}()`);
	lines.push(`{`);
	lines.push(`  local _kind="$1" _cur="$2" _word="$3"`);
	lines.push(``);
	lines.push(`  local _prefix="$_cur" _committed="\${_cur%"$_word"}"`);
	lines.push(`  ${removeQuotes("_prefix")}`);
	lines.push(`  ${removeQuotes("_committed")}`);
	lines.push(``);
	lines.push(`  local _typed="" _dir="$_committed" _open="" _i`);
	lines.push(`  if [[ "$_word" == */* ]]; then`);
	lines.push(`    _typed="\${_word%/*}/"`);
	lines.push(`    _dir="\${_prefix%/*}/"`);
	lines.push(`    if [[ "$_cur" == "$_word" ]]; then`);
	lines.push(`      for ((_i = 0; _i < \${#_typed}; _i++)); do`);
	lines.push(`        case "$_open\${_typed:_i:1}" in`);
	lines.push(`          \\\\|\\"\\\\) ((_i += 1)) ;;`);
	lines.push(`          \\"|\\') _open="\${_typed:_i:1}" ;;`);
	lines.push(`          \\"\\"|\\'\\') _open="" ;;`);
	lines.push(`        esac`);
	lines.push(`      done`);
	lines.push(`    fi`);
	lines.push(`  fi`);
	lines.push(``);
	lines.push(`  local _path _names=() _rest="\${_word#"$_typed"}"`);
	lines.push(`  while IFS= read -r _path; do`);
	lines.push(`    if [[ "$_path" == "$_dir"* ]]; then`);
	lines.push(`      _names+=("$_committed\${_path#"$_dir"}")`);
	lines.push(`    elif [[ -z "$_committed" ]]; then`);
	lines.push(`      _names+=("$_path")`);
	lines.push(`      _typed="" _rest="" _open=""`);
	lines.push(`    fi`);
	lines.push(`  done < <(compgen "$_kind" -- "$_prefix")`);
	lines.push(`  if [[ -n "$_open" ]]; then`);
	lines.push(`    _typed+="$_open"`);
	lines.push(`    _rest="\${_prefix##*/}"`);
	lines.push(`  fi`);
	lines.push(``);
	lines.push(`  ${helpers.choices} "\${_cur%"$_word"}$_rest" "$_rest" "\${_names[@]}"`);
	lines.push(`  for ((_i = 0; _i < \${#COMPREPLY[@]}; _i++)); do`);
	lines.push(`    COMPREPLY[_i]="$_typed\${COMPREPLY[_i]}"`);
	lines.push(`  done`);
	lines.push(`}`);
	lines.push(``);
};
const choicesCompletion = (values, helpers) => `${helpers.choices} "$cur" "$_comp_word" ${values.map((value) => `'${escapeForBash(value)}'`).join(" ")}`;
const valueCompletion = (type, helpers) => {
	switch (type._tag) {
		case "Choice": return choicesCompletion(type.values, helpers);
		case "Path": return `${helpers.paths} ${type.pathType === "directory" ? "-d" : "-f"} "$cur" "$_comp_word"`;
		default: return;
	}
};
const generateFunction$1 = (descriptor, funcName, lines, helpers, isRoot) => {
	lines.push(`${funcName}()`);
	lines.push(`{`);
	lines.push(`  local cur prev words cword i`);
	lines.push(isRoot ? `  local _command_index=0` : `  local _command_index="$1"`);
	lines.push(`  _init_completion -n "$COMP_WORDBREAKS" || return`);
	if (isRoot) lines.push(`  local _comp_word="$2"`);
	lines.push(``);
	const flagsWithValues = descriptor.flags.filter(takesSeparateValue);
	if (flagsWithValues.length > 0) {
		lines.push(`  # Flag value completions`);
		lines.push(`  case "$prev" in`);
		for (const flag of flagsWithValues) {
			const longNames = [primaryFlagForm(flag), ...flag.aliases.map(aliasForm)];
			const completion = valueCompletion(flag.type, helpers);
			if (completion) {
				lines.push(`    ${longNames.join("|")})`);
				lines.push(`      ${completion}`);
				lines.push(`      return`);
				lines.push(`      ;;`);
			}
		}
		lines.push(`  esac`);
		lines.push(``);
	}
	if (descriptor.subcommands.length > 0) {
		lines.push(`  # Subcommand dispatch`);
		lines.push(`  local cmd _skip_next=0`);
		lines.push(`  for ((i = _command_index + 1; i < cword; i++)); do`);
		lines.push(`    if (( _skip_next )); then`);
		lines.push(`      _skip_next=0`);
		lines.push(`      continue`);
		lines.push(`    fi`);
		lines.push(`    case "\${words[i]}" in`);
		for (const flag of descriptor.flags) {
			if (!takesSeparateValue(flag)) continue;
			const forms = flagNamesForWordlist(flag);
			lines.push(`      ${forms.join("|")}) _skip_next=1 ;;`);
			lines.push(`      ${forms.map((form) => `${form}=*`).join("|")}) ;;`);
		}
		for (const sub of descriptor.subcommands) {
			const subFuncName = `${funcName}_${sanitizeFunctionName(sub.name)}`;
			lines.push(`      ${sub.name})`);
			lines.push(`        ${subFuncName} "$i"`);
			lines.push(`        return`);
			lines.push(`        ;;`);
		}
		lines.push(`    esac`);
		lines.push(`  done`);
		lines.push(``);
	}
	buildFlagGroupDeclarations(descriptor.flags, lines);
	if (descriptor.flags.length > 0 || descriptor.subcommands.length > 0) {
		lines.push(`  # Complete flags (filtered) and subcommands`);
		lines.push(`  if [[ "$cur" == -* ]]; then`);
		if (descriptor.flags.length > 0) lines.push(`    COMPREPLY=( $(compgen -W "$_filtered_flags" -- "$cur") )`);
		lines.push(`    return`);
		lines.push(`  fi`);
		lines.push(``);
	}
	const argsWithCompletions = descriptor.arguments.flatMap((argument, index) => {
		const completion = valueCompletion(argument.type, helpers);
		return completion === void 0 ? [] : [{
			argument,
			completion,
			index
		}];
	});
	if (argsWithCompletions.length > 0) {
		lines.push(`  # Positional argument completions`);
		lines.push(`  local _position=0 _skip_next=0 _end_of_options=0`);
		lines.push(`  for ((i = _command_index + 1; i < cword; i++)); do`);
		lines.push(`    if (( _skip_next )); then`);
		lines.push(`      _skip_next=0`);
		lines.push(`      continue`);
		lines.push(`    fi`);
		lines.push(`    if (( _end_of_options )); then`);
		lines.push(`      ((_position += 1))`);
		lines.push(`      continue`);
		lines.push(`    fi`);
		lines.push(`    case "\${words[i]}" in`);
		lines.push(`      --) _end_of_options=1 ;;`);
		for (const flag of descriptor.flags) {
			const forms = flagNamesForWordlist(flag);
			if (!takesSeparateValue(flag)) lines.push(`      ${forms.join("|")}) ;;`);
			else {
				lines.push(`      ${forms.join("|")}) _skip_next=1 ;;`);
				lines.push(`      ${forms.map((form) => `${form}=*`).join("|")}) ;;`);
			}
		}
		lines.push(`      -*) ;;`);
		lines.push(`      *) ((_position += 1)) ;;`);
		lines.push(`    esac`);
		lines.push(`  done`);
		lines.push(`  case "$_position" in`);
		for (const { argument, completion, index } of argsWithCompletions) {
			if (argument.variadic) continue;
			lines.push(`    ${index})`);
			lines.push(`      ${completion}`);
			lines.push(`      return`);
			lines.push(`      ;;`);
		}
		lines.push(`  esac`);
		const variadic = argsWithCompletions.find(({ argument }) => argument.variadic);
		if (variadic !== void 0) {
			lines.push(`  if (( _position >= ${variadic.index} )); then`);
			lines.push(`    ${variadic.completion}`);
			lines.push(`    return`);
			lines.push(`  fi`);
		}
	} else if (descriptor.subcommands.length > 0) lines.push(`  ${choicesCompletion(descriptor.subcommands.map((s) => s.name), helpers)}`);
	lines.push(`}`);
	lines.push(``);
	for (const sub of descriptor.subcommands) generateFunction$1(sub, `${funcName}_${sanitizeFunctionName(sub.name)}`, lines, helpers, false);
};
const generate$4 = (executableName, descriptor) => {
	const lines = [];
	const safeName = sanitizeFunctionName(executableName);
	const helpers = {
		choices: `_${safeName}--choices`,
		paths: `_${safeName}--paths`
	};
	lines.push(`###-begin-${escapeForBash(executableName)}-completions-###`);
	lines.push(`#`);
	lines.push(`# Static completion script for Bash`);
	lines.push(`#`);
	lines.push(`# Installation:`);
	lines.push(`#   ${escapeForBash(executableName)} --completions bash >> ~/.bashrc`);
	lines.push(`#`);
	lines.push(``);
	lines.push(`if ! type _init_completion &>/dev/null; then`);
	lines.push(`  _init_completion()`);
	lines.push(`  {`);
	lines.push(`    COMPREPLY=()`);
	lines.push(`    local _i _j=0 _piece _line="$COMP_LINE"`);
	lines.push(`    words=("\${COMP_WORDS[0]}")`);
	lines.push(`    cword=0`);
	lines.push(`    _line="\${_line#*"\${COMP_WORDS[0]}"}"`);
	lines.push(`    for ((_i = 1; _i < \${#COMP_WORDS[@]}; _i++)); do`);
	lines.push(`      _piece="\${COMP_WORDS[_i]}"`);
	lines.push(`      if [[ "$_line" == [[:blank:]]* ]]; then`);
	lines.push(`        ((_j++))`);
	lines.push(`        words[_j]="$_piece"`);
	lines.push(`      else`);
	lines.push(`        words[_j]="\${words[_j]}$_piece"`);
	lines.push(`      fi`);
	lines.push(`      ((_i == COMP_CWORD)) && cword=$_j`);
	lines.push(`      _line="\${_line#*"$_piece"}"`);
	lines.push(`    done`);
	lines.push(`    cur="\${words[cword]}"`);
	lines.push(`    prev=""`);
	lines.push(`    ((cword > 0)) && prev="\${words[cword-1]}"`);
	lines.push(`    return 0`);
	lines.push(`  }`);
	lines.push(`fi`);
	lines.push(``);
	choicesHelper(helpers.choices, lines);
	pathsHelper(helpers, lines);
	generateFunction$1(descriptor, `_${safeName}`, lines, helpers, true);
	lines.push(`complete -F _${safeName} ${escapeForBash(executableName)}`);
	lines.push(`###-end-${escapeForBash(executableName)}-completions-###`);
	return lines.join("\n");
};
const escapeFishString = (s) => s.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
const escapeFishChoice = (s) => escapeFishString(s.replace(/[^A-Za-z0-9_.,/@%+-]/gu, "\\$&"));
const subcommandCondition = (parentPath, childSubcommandNames) => {
	if (parentPath.length === 0) {
		if (childSubcommandNames.length > 0) return `__fish_use_subcommand`;
		return ``;
	}
	const parentCondition = parentPath.map((parent) => `__fish_seen_subcommand_from ${parent}`).join("; and ");
	if (childSubcommandNames.length > 0) return `${parentCondition}; and not __fish_seen_subcommand_from ${childSubcommandNames.join(" ")}`;
	return parentCondition;
};
const flagContainsOptCondition = (flag) => {
	const optArgs = [];
	if (flag.short === true) optArgs.push(`-s ${flag.name}`);
	for (const alias of flag.aliases) if (alias.length === 1) optArgs.push(`-s ${alias}`);
	if (flag.short !== true) optArgs.push(flag.name);
	for (const alias of flag.aliases) if (alias.length > 1) optArgs.push(alias);
	const negation = negatedName(flag);
	if (negation !== void 0) optArgs.push(negation);
	return `not __fish_contains_opt ${optArgs.join(" ")}`;
};
const valueFlagDedupCondition = (flag) => {
	const forms = [primaryFlagForm(flag), ...flag.aliases.map(aliasForm)];
	return `begin; ${flagContainsOptCondition(flag)}; or contains -- (commandline -poc)[-1] ${forms.join(" ")}; end`;
};
const flagCompletionArgs = (flag) => {
	const args = [flag.short === true ? `-s ${flag.name}` : `-l ${flag.name}`];
	for (const alias of flag.aliases) if (alias.length === 1) args.push(`-s ${alias}`);
	else args.push(`-l ${alias}`);
	if (flag.description) args.push(`-d '${escapeFishString(flag.description)}'`);
	const valueArgs = takesSeparateValue(flag) ? flagValueArgs(flag.type) : void 0;
	if (valueArgs) args.push(valueArgs);
	return args;
};
const flagValueArgs = (type) => {
	switch (type._tag) {
		case "Boolean": return;
		case "Choice": return `-r -f -a '${type.values.map(escapeFishChoice).join(" ")}'`;
		case "Path":
			if (type.pathType === "directory") return `-r -F`;
			return `-r -F`;
		default: return `-r -f`;
	}
};
const argValueArgs = (type) => {
	switch (type._tag) {
		case "Choice": return `-r -f -a '${type.values.map(escapeFishChoice).join(" ")}'`;
		case "Path": return `-r -F`;
		default: return;
	}
};
const generateCompletions = (executableName, descriptor, parentPath, lines) => {
	const allSubNames = descriptor.subcommands.map((s) => s.name);
	const condition = subcommandCondition(parentPath, allSubNames);
	const conditionArg = condition ? `-n '${condition}'` : ``;
	if (!descriptor.arguments.some((a) => a.type._tag === "Path")) {
		const parts = [`complete -c ${executableName}`];
		if (conditionArg) parts.push(conditionArg);
		parts.push(`-f`);
		lines.push(parts.join(" "));
	}
	for (const sub of descriptor.subcommands) {
		const parts = [`complete -c ${executableName}`];
		if (conditionArg) parts.push(conditionArg);
		parts.push(`-f -a '${escapeFishString(sub.name)}'`);
		if (sub.description) parts.push(`-d '${escapeFishString(sub.description)}'`);
		lines.push(parts.join(" "));
	}
	for (const flag of descriptor.flags) {
		const flagCondition = [condition, flag.repeatable === true ? "" : takesSeparateValue(flag) ? valueFlagDedupCondition(flag) : flagContainsOptCondition(flag)].filter((part) => part !== "").join("; and ");
		const flagCondArg = flagCondition ? `-n '${flagCondition}'` : ``;
		const parts = [`complete -c ${executableName}`];
		if (flagCondArg) parts.push(flagCondArg);
		parts.push(...flagCompletionArgs(flag));
		lines.push(parts.join(" "));
		const negation = negatedName(flag);
		if (negation !== void 0) {
			const negParts = [`complete -c ${executableName}`];
			if (flagCondArg) negParts.push(flagCondArg);
			negParts.push(`-l ${negation}`);
			if (flag.description) negParts.push(`-d '${escapeFishString(`Disable ${flag.name}`)}'`);
			lines.push(negParts.join(" "));
		}
	}
	if (descriptor.flags.length > 0) {
		const notDash = `not string match -q -- "-*" (commandline -ct)`;
		const bareBase = condition ? `${condition}; and ${notDash}` : notDash;
		for (const flag of descriptor.flags) {
			const bareCondition = flag.repeatable === true ? bareBase : `${bareBase}; and ${flagContainsOptCondition(flag)}`;
			const negation = negatedName(flag);
			const parts = [`complete -c ${executableName}`];
			parts.push(`-n '${bareCondition}'`);
			parts.push(`-f -a '${primaryFlagForm(flag)}'`);
			if (flag.description) parts.push(`-d '${escapeFishString(flag.description)}'`);
			lines.push(parts.join(" "));
			if (negation !== void 0) {
				const negParts = [`complete -c ${executableName}`];
				negParts.push(`-n '${bareCondition}'`);
				negParts.push(`-f -a '--${negation}'`);
				if (flag.description) negParts.push(`-d '${escapeFishString(`Disable ${flag.name}`)}'`);
				lines.push(negParts.join(" "));
			}
		}
	}
	for (const arg of descriptor.arguments) {
		const valueArg = argValueArgs(arg.type);
		if (valueArg) {
			const parts = [`complete -c ${executableName}`];
			if (conditionArg) parts.push(conditionArg);
			parts.push(valueArg);
			if (arg.description) parts.push(`-d '${escapeFishString(arg.description)}'`);
			lines.push(parts.join(" "));
		}
	}
	for (const sub of descriptor.subcommands) generateCompletions(executableName, sub, [...parentPath, sub.name], lines);
};
const generate$3 = (executableName, descriptor) => {
	const lines = [];
	lines.push(`###-begin-${executableName}-completions-###`);
	lines.push(`#`);
	lines.push(`# Static completion script for Fish`);
	lines.push(`#`);
	lines.push(`# Installation:`);
	lines.push(`#   ${executableName} --completions fish > ~/.config/fish/completions/${executableName}.fish`);
	lines.push(`#`);
	lines.push(``);
	generateCompletions(executableName, descriptor, [], lines);
	lines.push(``);
	lines.push(`###-end-${executableName}-completions-###`);
	return lines.join("\n");
};
const quotePs = (s) => {
	const parts = [];
	let literal = "";
	for (let i = 0; i < s.length; i++) {
		const code = s.charCodeAt(i);
		if (code >= 32 && code < 128) {
			literal += s[i] === "'" ? "''" : s[i];
			continue;
		}
		if (literal !== "" || parts.length === 0) parts.push(`'${literal}'`);
		literal = "";
		parts.push(`[char]0x${code.toString(16).toUpperCase().padStart(4, "0")}`);
	}
	if (literal !== "" || parts.length === 0) parts.push(`'${literal}'`);
	return parts.length === 1 ? parts[0] : `(${parts.join(" + ")})`;
};
const psArray = (items) => `@(${items.map(quotePs).join(", ")})`;
const psOptional = (s) => s ? quotePs(s) : "$null";
const sanitize$1 = (s) => s.replace(/[^a-zA-Z0-9_]/g, "_");
const flagForms = (flag) => [primaryFlagForm(flag), ...flag.aliases.map(aliasForm)];
const valueFields = (type) => `values = ${psArray(type._tag === "Choice" ? type.values : [])}; pathType = ${type._tag === "Path" ? quotePs(type.pathType) : "$null"}`;
const flagEntry = (flag) => {
	const negation = negatedName(flag);
	return `@{ name = ${quotePs(flag.name)}; forms = ${psArray(flagForms(flag))}; takesValue = $${flag.type._tag !== "Boolean"}; ` + (negation === void 0 ? "" : `negation = ${quotePs(`--${negation}`)}; `) + (flag.optionalValue === true ? `optionalValue = $true; ` : "") + (flag.repeatable === true ? `repeatable = $true; ` : "") + `${valueFields(flag.type)}; description = ${psOptional(flag.description)} }`;
};
const argumentEntry = (argument) => `@{ name = ${quotePs(argument.name)}; variadic = $${argument.variadic}; ${valueFields(argument.type)}; description = ${psOptional(argument.description)} }`;
const pushList = (lines, field, entries) => {
	if (entries.length === 0) {
		lines.push(`  ${field} = @()`);
		return;
	}
	lines.push(`  ${field} = @(`);
	for (const entry of entries) lines.push(`    ${entry}`);
	lines.push(`  )`);
};
const generateContexts = (dataName, descriptor, path, lines, seen) => {
	const key = path.join(" ");
	if (seen.has(key)) return;
	seen.add(key);
	lines.push(`${dataName}[${quotePs(key)}] = @{`);
	pushList(lines, "subcommands", descriptor.subcommands.map((sub) => `@{ name = ${quotePs(sub.name)}; description = ${psOptional(sub.description)} }`));
	pushList(lines, "flags", descriptor.flags.map(flagEntry));
	pushList(lines, "arguments", descriptor.arguments.map(argumentEntry));
	lines.push(`}`);
	for (const sub of descriptor.subcommands) generateContexts(dataName, sub, [...path, sub.name], lines, seen);
};
const completer = (dataName) => String.raw`  param($wordToComplete, $commandAst, $cursorPosition)

  $spec = ${dataName}
  $results = [System.Collections.Generic.List[System.Management.Automation.CompletionResult]]::new()
  $booleanLiterals = @('true', 'yes', 'on', '1', 'y', 'false', 'no', 'off', '0', 'n')

  $index = {
    param($context)
    $lookup = [hashtable]::new([System.StringComparer]::Ordinal)
    foreach ($flag in $context.flags) {
      foreach ($form in $flag.forms) { $lookup[$form] = $flag }
      # As in the CLI parser, a one-character name also works as a short flag.
      if ($flag.name.Length -eq 1) { $lookup['-' + $flag.name] = $flag }
    }
    $lookup
  }

  $add = {
    param([string]$value, [string]$type, $tooltip, [string]$typed, [string]$textPrefix)
    if (-not $value.StartsWith($typed, [System.StringComparison]::OrdinalIgnoreCase)) { return }
    $text = $value
    if ($value -notmatch '^[\w./:%+=\\-]+$') { $text = "'" + ($value -replace "['\u2018-\u201b]", '$0$0') + "'" }
    $text = $textPrefix + $text
    $label = $value
    if (-not $label) { $label = $text }
    if (-not $tooltip) { $tooltip = $label }
    $results.Add([System.Management.Automation.CompletionResult]::new($text, $label, $type, $tooltip))
  }

  $addValues = {
    param($entry, [string]$typed, [string]$textPrefix)
    foreach ($value in $entry.values) {
      if ($textPrefix -eq '' -and (& $optionLike $value)) { continue }
      & $add $value 'ParameterValue' $entry.description $typed $textPrefix
    }
    if ($entry.pathType) {
      foreach ($file in [System.Management.Automation.CompletionCompleters]::CompleteFilename($typed)) {
        if ($entry.pathType -eq 'directory' -and $file.ResultType -ne 'ProviderContainer') { continue }
        $results.Add([System.Management.Automation.CompletionResult]::new($textPrefix + $file.CompletionText, $file.ListItemText, $file.ResultType, $file.ToolTip))
      }
    }
  }

  $addFlags = {
    param([string]$typed)
    foreach ($flag in $context.flags) {
      if (-not $flag.repeatable -and $used.ContainsKey($flag.name)) { continue }
      foreach ($form in $flag.forms) {
        & $add $form 'ParameterName' $flag.description $typed ''
      }
      if ($flag.negation) {
        $tooltip = $null
        if ($flag.description) { $tooltip = 'Disable ' + $flag.name }
        & $add $flag.negation 'ParameterName' $tooltip $typed ''
      }
    }
  }

  # As in the CLI lexer, nothing after '--' is an option, and negative numbers,
  # a lone '-' and text with whitespace before any '=' are values.
  $optionLike = {
    param([string]$word)
    -not $endOfOptions -and $word -match '^-.' -and $word -notmatch '^-[^=]*\s' -and $word -notmatch '^-(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$'
  }

  # A typed value that has no candidates completes to itself, so the engine
  # does not fall back to listing files.
  $keepTyped = {
    if ($results.Count -eq 0 -and $current) {
      $results.Add([System.Management.Automation.CompletionResult]::new($current, $current, 'ParameterValue', $current))
    }
  }

  $path = ''
  $context = $spec[$path]
  $lookup = & $index $context
  $used = [hashtable]::new([System.StringComparer]::Ordinal)
  $pending = $null
  $endOfOptions = $false
  $position = 0

  # The engine strips the quotes from a quoted word.
  $typed = [string]$wordToComplete
  if ($typed -match '^([''"])(.*?)\1?$') { $typed = $Matches[2] }
  $current = $null

  $elements = $commandAst.CommandElements
  for ($i = 1; $i -lt $elements.Count; $i++) {
    $element = $elements[$i]
    $word = $element.Extent.Text
    if ($element -is [System.Management.Automation.Language.StringConstantExpressionAst]) { $word = $element.Value }
    if ($element.Extent.EndOffset -ge $cursorPosition) {
      if ($element -is [System.Management.Automation.Language.ConstantExpressionAst] -and $element.Extent.StartOffset -le $cursorPosition) {
        $current = $element.Extent.Text
        if ($element.Extent.EndOffset -eq $cursorPosition) { $typed = $word }
      }
      break
    }

    # A flag takes the next word as its value unless it is an option or '--';
    # a boolean flag only takes a boolean literal.
    $isOption = & $optionLike $word
    if ($null -ne $pending) {
      $flag = $pending
      $pending = $null
      if ($flag.takesValue) {
        if (-not $isOption) { continue }
      } elseif ($booleanLiterals -ccontains $word) { continue }
    }
    if ($endOfOptions) { $position++; continue }
    if ($word -ceq '--') { $endOfOptions = $true; continue }

    if ($isOption) {
      $hasValue = $word.Contains('=')
      $name = $word
      if ($hasValue) { $name = $word.Substring(0, $word.IndexOf('=')) }
      if ($name.StartsWith('--')) {
        $forms = @($name)
      } else {
        # As in the CLI parser, a cluster is only split when all its flags are known.
        $forms = @(foreach ($char in $name.Substring(1).ToCharArray()) { '-' + $char })
        if (@($forms | Where-Object { -not $lookup.ContainsKey($_) }).Count -gt 0) { $forms = @() }
      }
      foreach ($form in $forms) {
        $pending = $null
        $flag = $lookup[$form]
        # As in the CLI parser, a negation wins over an alias but not over a
        # canonical name.
        if ($null -eq $flag -or $form -cne ('--' + $flag.name)) {
          $negated = $null
          foreach ($candidate in $context.flags) {
            if ($candidate.negation -ceq $form) { $negated = $candidate }
          }
          if ($null -ne $negated) {
            $used[$negated.name] = $true
            continue
          }
        }
        if ($null -eq $flag) { continue }
        $used[$flag.name] = $true
        # A flag with an optional value only takes a value attached with '='.
        if (-not $hasValue -and -not $flag.optionalValue) { $pending = $flag }
      }
      continue
    }

    if ($position -eq 0 -and $context.subcommands.name -ccontains $word) {
      if ($path) { $path = $path + ' ' + $word } else { $path = $word }
      $context = $spec[$path]
      $lookup = & $index $context
      $used = [hashtable]::new([System.StringComparer]::Ordinal)
      continue
    }
    $position++
  }

  $typedIsOption = & $optionLike $typed
  if ($null -ne $pending -and $pending.takesValue -and -not $typedIsOption) {
    & $addValues $pending $typed ''
    & $keepTyped
    return $results
  }

  if ($typedIsOption) {
    if ($typed -match '^(-[^=]+)=(.*)$') {
      $form = $Matches[1]
      $flag = $lookup[$form]
      if ($null -ne $flag -and $flag.takesValue) {
        & $addValues $flag $Matches[2] ($form + '=')
        & $keepTyped
      }
    } else {
      & $addFlags $typed
    }
    return $results
  }

  if (-not $endOfOptions -and $position -eq 0) {
    foreach ($sub in $context.subcommands) {
      & $add $sub.name 'Command' $sub.description $typed ''
    }
  }

  $arguments = $context.arguments
  if ($position -lt $arguments.Count) {
    & $addValues $arguments[$position] $typed ''
  } elseif ($arguments.Count -gt 0 -and $arguments[-1].variadic) {
    & $addValues $arguments[-1] $typed ''
  }

  if (-not $endOfOptions) {
    & $addFlags $typed
  }
  return $results`;
const generate$2 = (executableName, descriptor) => {
	const dataName = `$global:_${sanitize$1(executableName)}_Completions`;
	const lines = [];
	lines.push(`###-begin-${executableName}-completions-###`);
	lines.push(`#`);
	lines.push(`# Static completion script for PowerShell`);
	lines.push(`#`);
	lines.push(`# Installation:`);
	lines.push(`#   ${executableName} --completions powershell > ${executableName}-completion.ps1`);
	lines.push(`#   then add this line to your $PROFILE (use the full path to the file):`);
	lines.push(`#   . <PATH>\\${executableName}-completion.ps1`);
	lines.push(`#`);
	lines.push(``);
	lines.push(`${dataName} = [hashtable]::new([System.StringComparer]::Ordinal)`);
	generateContexts(dataName, descriptor, [], lines, new Set());
	lines.push(``);
	lines.push(`Register-ArgumentCompleter -Native -CommandName ${quotePs(executableName)} -ScriptBlock {`);
	lines.push(completer(dataName));
	lines.push(`}`);
	lines.push(``);
	lines.push(`###-end-${executableName}-completions-###`);
	return lines.join("\n");
};
const escapeZsh = (s) => s.replace(/\\/g, "\\\\").replace(/'/g, "'\\''").replace(/:/g, "\\:");
const escapeZshExplanation = (s) => escapeZsh(s).replace(/]/g, "\\]");
const escapeZshChoice = (s) => s.replace(/[^A-Za-z0-9_.,/@%+-]/gu, "\\$&").replace(/'/g, "'\\''");
const sanitize = (s) => s.replace(/[^a-zA-Z0-9_]/g, "_");
const allForms = (flag) => {
	const forms = [primaryFlagForm(flag)];
	for (const alias of flag.aliases) forms.push(aliasForm(alias));
	const negation = negatedName(flag);
	if (negation !== void 0) forms.push(`--${negation}`);
	return forms;
};
const valueAction = (type) => {
	switch (type._tag) {
		case "Boolean": return "";
		case "Choice": return `:value:(${type.values.map(escapeZshChoice).join(" ")})`;
		case "Path": return type.pathType === "directory" ? `:directory:_directories` : `:file:_files`;
		case "Int": return `:integer:`;
		case "Finite": return `:float:`;
		case "Date": return `:date:`;
		default: return `:value:`;
	}
};
const argAction = (type) => {
	switch (type._tag) {
		case "Choice": return `(${type.values.map(escapeZshChoice).join(" ")})`;
		case "Path": return type.pathType === "directory" ? `_directories` : `_files`;
		default: return ``;
	}
};
const flagSpecs = (flag) => {
	const specs = [];
	const desc = flag.description ? `[${escapeZshExplanation(flag.description)}]` : "";
	const optional = flag.optionalValue === true && flag.type._tag !== "Boolean";
	const valueSuffix = optional ? "=-" : "";
	const action = optional ? `:${valueAction(flag.type)}` : valueAction(flag.type);
	const excl = flag.repeatable === true ? "*" : `(${allForms(flag).join(" ")})`;
	specs.push(`'${excl}${primaryFlagForm(flag)}${valueSuffix}${desc}${action}'`);
	for (const alias of flag.aliases) specs.push(`'${excl}${aliasForm(alias)}${valueSuffix}${desc}${action}'`);
	const negation = negatedName(flag);
	if (negation !== void 0) {
		const negDesc = flag.description ? `[${escapeZshExplanation(`Disable ${flag.name}`)}]` : "";
		specs.push(`'${excl}--${negation}${negDesc}'`);
	}
	return specs;
};
const argSpec = (arg) => {
	const desc = arg.description ? escapeZsh(arg.description) : arg.name;
	const action = argAction(arg.type);
	return `'${arg.variadic ? "*" : ""}:${desc}:${action}'`;
};
const generateFunction = (descriptor, funcName, lines) => {
	lines.push(`${funcName}() {`);
	if (descriptor.subcommands.length > 0) {
		lines.push(`  local context state state_descr line`);
		lines.push(`  typeset -A opt_args`);
		lines.push(``);
		lines.push(`  local -a commands`);
		lines.push(`  commands=(`);
		for (const sub of descriptor.subcommands) {
			const desc = sub.description ? escapeZsh(sub.description) : "";
			lines.push(`    '${escapeZsh(sub.name)}:${desc}'`);
		}
		lines.push(`  )`);
		lines.push(``);
		lines.push(`  local -a specs`);
		lines.push(`  specs=(`);
		for (const flag of descriptor.flags) for (const spec of flagSpecs(flag)) lines.push(`    ${spec}`);
		if (descriptor.arguments.length > 0) {
			lines.push(`    -`);
			lines.push(`    parent-arguments`);
			for (const arg of descriptor.arguments) lines.push(`    ${argSpec(arg)}`);
			lines.push(`    -`);
			lines.push(`    subcommands`);
		}
		lines.push(`    '1:command:->command'`);
		lines.push(`    '*::arg:->args'`);
		lines.push(`  )`);
		lines.push(``);
		lines.push(`  _arguments -C "\${specs[@]}"`);
		lines.push(``);
		lines.push(`  case "$state" in`);
		lines.push(`    command)`);
		lines.push(`      _describe -t commands 'commands' commands`);
		lines.push(`      ;;`);
		lines.push(`    args)`);
		lines.push(`      case "$words[1]" in`);
		for (const sub of descriptor.subcommands) {
			const subFunc = `${funcName}_${sanitize(sub.name)}`;
			lines.push(`        ${sub.name})`);
			lines.push(`          ${subFunc}`);
			lines.push(`          ;;`);
		}
		lines.push(`      esac`);
		lines.push(`      ;;`);
		lines.push(`  esac`);
	} else {
		const allSpecs = [];
		for (const flag of descriptor.flags) allSpecs.push(...flagSpecs(flag));
		for (const arg of descriptor.arguments) allSpecs.push(argSpec(arg));
		if (allSpecs.length > 0) {
			lines.push(`  local -a specs`);
			lines.push(`  specs=(`);
			for (const spec of allSpecs) lines.push(`    ${spec}`);
			lines.push(`  )`);
			lines.push(`  _arguments "\${specs[@]}"`);
		}
	}
	lines.push(`}`);
	lines.push(``);
	for (const sub of descriptor.subcommands) generateFunction(sub, `${funcName}_${sanitize(sub.name)}`, lines);
};
const generate$1 = (executableName, descriptor) => {
	const lines = [];
	const rootFunc = `_${sanitize(executableName)}`;
	lines.push(`#compdef ${executableName}`);
	lines.push(`###-begin-${executableName}-completions-###`);
	lines.push(`#`);
	lines.push(`# Static completion script for Zsh`);
	lines.push(`#`);
	lines.push(`# Installation:`);
	lines.push(`#   ${executableName} --completions zsh > ~/.zsh/completions/_${executableName}`);
	lines.push(`#   then add ~/.zsh/completions to your fpath`);
	lines.push(`#`);
	lines.push(``);
	generateFunction(descriptor, rootFunc, lines);
	lines.push(`# Handle both direct invocation and autoload`);
	lines.push(`if [[ "\${zsh_eval_context[-1]}" == "loadautofunc" ]]; then`);
	lines.push(`  if [[ "\${funcstack[0]:-\${funcstack[1]}}" != "${rootFunc}" ]]; then`);
	lines.push(`    function -- "\${funcstack[0]:-\${funcstack[1]}}" { ${rootFunc} "$@"; }`);
	lines.push(`  fi`);
	lines.push(`  ${rootFunc} "$@"`);
	lines.push(`else`);
	lines.push(`  compdef ${rootFunc} ${executableName}`);
	lines.push(`fi`);
	lines.push(`###-end-${executableName}-completions-###`);
	return lines.join("\n");
};
const fromCommand = (command, options) => fromCommand$1(command, options?.builtIns);
const generate = (executableName, shell, descriptor) => {
	switch (shell) {
		case "bash": return generate$4(executableName, descriptor);
		case "zsh": return generate$1(executableName, descriptor);
		case "fish": return generate$3(executableName, descriptor);
		case "powershell": return generate$2(executableName, descriptor);
	}
};
const Boolean = (name) => Boolean$1(flagKind, name);
const ChoiceWithValue = (name, choices) => ChoiceWithValue$1(flagKind, name, choices);
const withAlias = dual(2, (self, alias) => withAlias$1(self, alias));
const withDescription = dual(2, (self, description) => withDescription$1(self, description));
const withMetavar = dual(2, (self, metavar) => withMetavar$1(self, metavar));
const optional = (param) => optional$1(param);
const withDefault = withDefault$1;
const Action = (options) => ({
	_tag: "Action",
	flag: options.flag,
	run: options.run
});
const Setting = (id) => (options) => {
	settingIdCounter += 1;
	const ref = Service(`effect/cli/GlobalFlag/${id}/${settingIdCounter}`);
	return Object.assign(ref, {
		_tag: "Setting",
		id,
		flag: options.flag
	});
};
let settingIdCounter = 0;
const Help = Action({
	flag: Boolean("help").pipe(withAlias("h"), withDescription("Show help information"), withDefault(false)),
	run: fnUntraced$1(function* (_, { builtIns, command, commandPath }) {
		const presenter = yield* Presenter;
		const helpDoc = yield* getHelpForCommandPath(command, commandPath, builtIns);
		yield* presenter.present({
			_tag: "Help",
			reason: "Requested",
			commandPath,
			helpDoc
		});
	})
});
const Version = Action({
	flag: Boolean("version").pipe(withAlias("v"), withDescription("Show version information"), withDefault(false)),
	run: fnUntraced$1(function* (_, { command, version }) {
		yield* (yield* Presenter).present({
			_tag: "Version",
			name: command.name,
			version
		});
	})
});
const Wizard = Action({
	flag: Boolean("wizard").pipe(withDescription("Start wizard mode for a command"), withDefault(false)),
	run: () => void_
});
const Completions = Action({
	flag: ChoiceWithValue("completions", [
		["bash", "bash"],
		["zsh", "zsh"],
		["fish", "fish"],
		["powershell", "powershell"],
		["sh", "bash"],
		["pwsh", "powershell"]
	]).pipe(optional, withMetavar("<bash|zsh|fish|powershell|sh|pwsh>"), withDescription("Print shell completion script")),
	run: fnUntraced$1(function* (shell, { builtIns, command }) {
		if (isNone(shell)) return;
		const descriptor = fromCommand(command, { builtIns });
		yield* log(generate(command.name, shell.value, descriptor));
	})
});
const LogLevel = Setting("log-level")({ flag: ChoiceWithValue("log-level", [
	["all", "All"],
	["trace", "Trace"],
	["debug", "Debug"],
	["info", "Info"],
	["warn", "Warn"],
	["warning", "Warn"],
	["error", "Error"],
	["fatal", "Fatal"],
	["none", "None"]
]).pipe(optional, withDescription("Sets the minimum log level"), withMetavar("<all|trace|debug|info|warn|warning|error|fatal|none>")) });
const BuiltIns = [
	Help,
	Version,
	Wizard,
	Completions,
	LogLevel
];
var CliConfig = class extends Reference("effect/cli/CliConfig", { defaultValue: () => defaults }) {};
const defaults = { builtIns: BuiltIns };
const resolveFormatter = contextWith((context) => succeed$2(getOrUndefined(context, Formatter) ?? defaultFormatter({ colors: get$2(context, TerminalCapabilities).canColor })));
const run$1 = fnUntraced$1(function* (command, options) {
	const commandPath = options?.commandPath ?? [command.name];
	const selected = getCommandAtPath(command, commandPath);
	const commandLine = (options?.prefix ?? commandPath).map((value) => commandLineArg(value));
	const { colors } = yield* Theme;
	yield* logCurrentCommand(commandLine, colors);
	yield* promptCommand(selected, commandLine, selected === command ? "ROOT" : selected.name, colors);
	return {
		args: commandLine.map((arg) => arg.value),
		displayArgs: commandLine.map((arg) => arg.displayValue)
	};
});
const getCommandAtPath = (command, commandPath) => {
	let current = command;
	for (const name of commandPath.slice(1)) {
		const child = current.subcommands.flatMap((group) => group.commands).find((candidate) => candidate.name === name || candidate.alias === name);
		if (child === void 0) break;
		current = child;
	}
	return current;
};
const promptCommand = fnUntraced$1(function* (command, commandLine, sectionName, colors) {
	const impl = toImpl(command);
	const visibleSubcommands = command.subcommands.flatMap((group) => group.commands.filter((child) => !child.unlisted));
	const config = visibleSubcommands.length === 0 ? impl.config : impl.contextConfig;
	if (config.flags.length > 0) {
		yield* log(renderSection(sectionName, "FLAGS", colors));
		for (const param of config.flags) commandLine.push(...yield* promptParam(param));
		if (config.arguments.length > 0 || visibleSubcommands.length > 0) yield* logCurrentCommand(commandLine, colors);
	}
	if (config.arguments.length > 0) {
		yield* log(renderSection(sectionName, "ARGUMENTS", colors));
		if (visibleSubcommands.length === 0) commandLine.push(commandLineArg("--"));
		for (const param of config.arguments) commandLine.push(...yield* promptParam(param));
		if (visibleSubcommands.length > 0) yield* logCurrentCommand(commandLine, colors);
	}
	if (visibleSubcommands.length === 0) return;
	const child = yield* run$2(Select({
		message: "Command",
		choices: visibleSubcommands.map((command) => ({
			title: command.name,
			value: command,
			...command.shortDescription !== void 0 ? { description: command.shortDescription } : command.description !== void 0 ? { description: command.description } : {}
		}))
	}));
	yield* log();
	commandLine.push(commandLineArg(child.name));
	if (hasWizardSteps(child)) yield* logCurrentCommand(commandLine, colors);
	yield* promptCommand(child, commandLine, child.name, colors);
});
const hasWizardSteps = (command) => {
	return command.subcommands.some((group) => group.commands.some((child) => !child.unlisted)) || toImpl(command).config.orderedParams.length > 0;
};
const promptParam = fnUntraced$1(function* (param) {
	const single = getUnderlyingSingleOrThrow(param);
	const metadata = getParamMetadata(param);
	if (metadata.isOptional) {
		if (!(yield* run$2(Confirm({
			message: `Set ${renderParamLabel(single)}?`,
			initial: false
		})))) {
			yield* log();
			return [];
		}
	}
	const count = !metadata.isVariadic ? 1 : yield* run$2(Int({
		message: `${renderParamLabel(single)} count`,
		default: getOrElse(metadata.variadicMin, () => 0),
		min: getOrElse(metadata.variadicMin, () => 0),
		...isSome(metadata.variadicMax) ? { max: metadata.variadicMax.value } : {}
	}));
	const values = [];
	for (let i = 0; i < count; i++) values.push(yield* promptSingle(single));
	const parsed = single.kind === "flag" ? {
		flags: { [single.name]: values.map((arg) => arg.value) },
		arguments: []
	} : {
		flags: {},
		arguments: values.map((arg) => arg.value)
	};
	yield* param.parse(parsed);
	yield* log();
	if (single.kind === "argument") return values;
	return values.flatMap((value) => single.optionalValue !== void 0 || value.value.startsWith("-") && value.value.length > 1 ? [commandLineArg(`--${single.name}=${value.value}`, `--${single.name}=${value.displayValue}`)] : [commandLineArg(`--${single.name}`), value]);
});
const promptSingle = (single) => {
	const message = renderParamMessage(single);
	switch (single.primitiveType._tag) {
		case "Boolean": return map$2(run$2(Confirm({
			message,
			label: {
				confirm: "true",
				deny: "false"
			},
			placeholder: {
				defaultConfirm: "(T/f)",
				defaultDeny: "(t/F)"
			}
		})), (value) => commandLineArg(String(value)));
		case "Choice": {
			const choices = getChoiceKeys(single.primitiveType) ?? [];
			return map$2(run$2(Select({
				message,
				choices: choices.map((choice) => ({
					title: choice,
					value: choice
				}))
			})), commandLineArg);
		}
		case "Date": return map$2(run$2(Date$1({ message })), (date) => commandLineArg(date.toISOString()));
		case "Finite": return map$2(run$2(Number$1({ message })), (value) => commandLineArg(String(value)));
		case "Int": return map$2(run$2(Int({ message })), (value) => commandLineArg(String(value)));
		case "Redacted": return map$2(run$2(Password({ message })), (value$2) => commandLineArg(value(value$2), "<redacted>"));
		default: return map$2(run$2(String$2({ message })), commandLineArg);
	}
};
const commandLineArg = (value, displayValue = value) => ({
	value,
	displayValue
});
const formatName = (single) => single.kind === "flag" ? `--${single.name}` : single.name;
const renderParamMessage = (single) => renderParamLabel(single);
const renderParamLabel = (single) => {
	const description = getOrUndefined$1(single.description)?.trim();
	const label = single.kind === "flag" && description !== void 0 && description.length <= 32 ? description : humanize(single.name);
	return single.kind === "flag" ? `${label} (${formatName(single)})` : label;
};
const humanize = (name) => {
	const words = name.split(/[-_]+/).filter((word) => word.length > 0);
	if (words.length === 0) return name;
	return [words[0][0].toUpperCase() + words[0].slice(1), ...words.slice(1)].join(" ");
};
const logCurrentCommand = (commandLine, colors) => log(renderCommandBlock("Current command", commandLine.map((arg) => arg.displayValue), colors, magenta));
const renderSection = (commandName, section, colors) => `${annotate(colors, commandName.toUpperCase(), bold, cyanBright)} ${annotate(colors, "\u00B7", blackBright)} ${annotate(colors, section, bold, white)}`;
const renderIntroduction = (name, version, summary, colors) => {
	return [
		`${annotate(colors, name, bold, cyanBright)} ${annotate(colors, `v${version}`, white)} ${annotate(colors, "\u00B7 Command wizard", bold, white)}`,
		...summary === void 0 || summary.length === 0 ? [] : [summary],
		annotate(colors, "Build a command interactively. Press Ctrl+C to cancel.", blackBright),
		""
	].join("\n");
};
const renderCompletion = (commandLine, colors) => renderCommandBlock("Command ready", commandLine, colors, cyanBright, green);
const renderQuit = (colors) => `\n${annotate(colors, "Wizard cancelled.", red)}`;
const renderCommandBlock = (label, commandLine, colors, commandColor, labelColor = white) => {
	const lines = wrapCommand(commandLine);
	return [
		annotate(colors, label, bold, labelColor),
		...lines.map((line) => annotate(colors, line, commandColor)),
		""
	].join("\n");
};
const wrapCommand = (commandLine) => {
	const width = 88;
	const firstIndent = "  $ ";
	const continuationIndent = "    ";
	const args = commandLine.map(formatShellArg);
	const lines = [];
	let current = firstIndent;
	for (const arg of args) {
		const separator = current === firstIndent || current === continuationIndent ? "" : " ";
		if (current.length + separator.length + arg.length > width && current !== firstIndent) {
			lines.push(`${current} \\`);
			current = `${continuationIndent}${arg}`;
		} else current += `${separator}${arg}`;
	}
	if (current !== firstIndent) lines.push(current);
	return lines;
};
const formatShellArg = (arg) => /^[A-Za-z0-9_./:@%+=,-]+$/.test(arg) ? arg : `'${arg.replaceAll("'", `'"'"'`)}'`;
const isCommand = (u) => hasProperty(u, TypeId$6);
const make$3 = (name, config, handler) => {
	const parsedConfig = parseConfig(config ?? {});
	return makeCommand({
		name,
		config: parsedConfig,
		...isNotUndefined(handler) ? { handle: handler } : {}
	});
};
const mapHandler = (self, f) => {
	const impl = toImpl(self);
	return makeCommand({
		...impl,
		handle: (input, path) => f(impl.handle(input, path), input)
	});
};
const provide = dual((args) => isCommand(args[0]), (self, layer, options) => mapHandler(self, (handler, input) => provide$1(handler, typeof layer === "function" ? layer(input) : layer, options)));
const getOutOfScopeGlobalFlagErrors = (allFlags, activeFlags, flagMap, commandPath) => {
	const activeSet = new Set(activeFlags);
	const errors = [];
	const seen = new Set();
	for (const flag of allFlags) {
		if (activeSet.has(flag)) continue;
		const singles = extractSingleParams(flag.flag);
		for (const single of singles) {
			const entries = flagMap[single.name];
			if (!entries || entries.length === 0) continue;
			const option = `--${single.name}`;
			if (seen.has(option)) continue;
			seen.add(option);
			errors.push(new UnrecognizedOption({
				option,
				suggestions: [],
				command: commandPath
			}));
		}
	}
	return errors;
};
const showHelp = (command, error, renderErrors) => gen(function* () {
	const { builtIns } = yield* CliConfig;
	const presenter = yield* Presenter;
	const { commandPath, errors } = error;
	const helpDoc = yield* getHelpForCommandPath(command, commandPath, builtIns);
	yield* presenter.present(renderErrors && errors.length > 0 ? {
		_tag: "InvalidInvocation",
		commandPath,
		helpDoc,
		errors
	} : {
		_tag: "Help",
		reason: "Implicit",
		commandPath,
		helpDoc
	});
});
const showUserError = (error$1, userMessage) => gen(function* () {
	const formatter = yield* resolveFormatter;
	const rendered = error$1 instanceof UserError ? error$1 : new UserError({
		cause: error$1,
		userMessage
	});
	yield* error(formatter.formatError(rendered));
	Object.assign(error$1, { [errorReported]: false });
});
const run = dual(2, (command, config) => Stdio.use(({ args }) => flatMap$1(args, (args) => runWith(command, config)(args))));
const runWith = (command, config) => {
	const commandImpl = toImpl(command);
	return fnUntraced$1(function* (args) {
		const { builtIns } = yield* CliConfig;
		const { tokens: lexedTokens, trailingOperands } = lex(args);
		const allFlags = getGlobalFlagsForCommandTree(command, builtIns);
		const allFlagParams = allFlags.flatMap((f) => extractSingleParams(f.flag));
		const globalRegistry = createFlagRegistry(allFlagParams.filter(isFlagParam));
		const { flagMap, tokens, remainder, errors: globalFlagErrors } = consumeGlobalFlags(lexedTokens, command, globalRegistry);
		const emptyArgs = {
			flags: flagMap,
			arguments: []
		};
		const parsedArgs = yield* parseArgs({
			tokens: remainder,
			trailingOperands
		}, command);
		const commandPath = [command.name, ...getCommandPath(parsedArgs)];
		const toShowHelpError = (error) => error._tag === "ShowHelp" ? error : new ShowHelp({
			commandPath,
			errors: [error]
		});
		const toShowHelp = mapError(toShowHelpError);
		const handlerCtx = {
			builtIns,
			command,
			commandPath,
			version: config.version
		};
		const activeFlags = getGlobalFlagsForCommandPath(command, commandPath, builtIns);
		const outOfScopeErrors = getOutOfScopeGlobalFlagErrors(allFlags, activeFlags, flagMap, commandPath);
		if (outOfScopeErrors.length > 0 || globalFlagErrors.length > 0) {
			const parseErrors = parsedArgs.errors ?? [];
			return yield* new ShowHelp({
				commandPath,
				errors: [
					...globalFlagErrors,
					...outOfScopeErrors,
					...parseErrors
				]
			});
		}
		for (const flag of activeFlags) {
			if (flag._tag !== "Action") continue;
			if (!extractSingleParams(flag.flag).some((s) => {
				const entries = flagMap[s.name];
				return entries !== void 0 && entries.length > 0;
			})) continue;
			const [, value] = yield* flag.flag.parse(emptyArgs).pipe(toShowHelp);
			if (flag === Wizard) {
				const { colors } = yield* Theme;
				return yield* gen(function* () {
					yield* log(renderIntroduction(command.name, config.version, command.description, colors));
					const selectedTokens = new Set(getSelectedCommandTokens(remainder, command));
					const prefix = [command.name, ...tokens.filter((token) => !selectedTokens.has(token) && !(token._tag === "LongOption" && token.name === "wizard")).map(formatToken)];
					const wizardResult = yield* run$1(command, {
						commandPath,
						prefix
					});
					yield* log(renderCompletion(wizardResult.displayArgs, colors));
					if (yield* run$2(Toggle({
						message: "Run this command?",
						initial: true,
						active: "yes",
						inactive: "no"
					}))) {
						yield* log();
						yield* runWith(command, {
							...config,
							renderErrors: false
						})(wizardResult.args.slice(1));
					}
				}).pipe(catchTag("QuitError", () => log(renderQuit(colors))));
			}
			yield* flag.run(value, handlerCtx);
			return;
		}
		if (parsedArgs.errors && parsedArgs.errors.length > 0) return yield* new ShowHelp({
			commandPath,
			errors: parsedArgs.errors
		});
		const input = yield* commandImpl.parse(parsedArgs).pipe(mapError((error) => isCliError(error) ? toShowHelpError(error) : error));
		let program = commandImpl.handle(input, [command.name]);
		const logLevel = activeFlags.includes(LogLevel) ? (yield* LogLevel.flag.parse(emptyArgs).pipe(toShowHelp))[1] : none();
		program = provideService(program, LogLevel, logLevel);
		for (const flag of activeFlags) {
			if (flag._tag !== "Setting" || flag === LogLevel) continue;
			const [, value] = yield* flag.flag.parse(emptyArgs).pipe(toShowHelp);
			program = provideService(program, flag, value);
		}
		const services = match$1(logLevel, {
			onNone: () => empty$6(),
			onSome: (level) => make$12(MinimumLogLevel, level)
		});
		yield* provideContext(program, services);
	}, catchFilter((error) => isCliError(error) && error._tag === "ShowHelp" ? succeed$1(error) : fail$1(error), (error) => andThen(showHelp(command, error, config.renderErrors !== false), fail$2(error))), catchFilter((error) => {
		if (config.renderErrors === false || !isObjectKeyword(error)) return fail$1(error);
		const userMessage = getUserMessage(error);
		return userMessage === void 0 ? fail$1(error) : succeed$1({
			error,
			userMessage
		});
	}, ({ error, userMessage }) => andThen(showUserError(error, userMessage), fail$2(error))), catchFilter((e) => isQuitError(e) ? succeed$1(e) : fail$1(e), (_) => interrupt));
};
const TypeId$5 = "~effect/http/HttpBody";
var Proto$2 = class {
	[TypeId$5];
	constructor() {
		this[TypeId$5] = TypeId$5;
	}
	[NodeInspectSymbol]() {
		return this.toJSON();
	}
	toString() {
		return format(this, { ignoreToString: true });
	}
};
var Empty = class extends Proto$2 {
	_tag = "Empty";
	toJSON() {
		return {
			_id: "effect/HttpBody",
			_tag: "Empty"
		};
	}
};
const empty$1 = new Empty();
var Uint8Array$1 = class extends Proto$2 {
	_tag = "Uint8Array";
	contentType;
	contentLength;
	text;
	_body;
	constructor(body, contentType, contentLength, text) {
		super();
		this._body = body;
		this.text = text;
		this.contentType = contentType;
		this.contentLength = contentLength;
	}
	get body() {
		return this._body ??= encodeText(this.text);
	}
	toJSON() {
		return {
			_id: "effect/HttpBody",
			_tag: "Uint8Array",
			body: this.contentType.startsWith("text/") || this.contentType.endsWith("json") ? new TextDecoder().decode(this.body) : `Uint8Array(${this.body.length})`,
			contentType: this.contentType,
			contentLength: this.contentLength
		};
	}
};
const uint8Array = (body, contentType) => new Uint8Array$1(body, contentType ?? "application/octet-stream", body.length);
const encoder = new TextEncoder();
const buffer = globalThis.Buffer;
const encodeText = buffer !== void 0 ? (body) => buffer.from(body, "utf8") : (body) => encoder.encode(body);
const text = (body, contentType) => {
	if (typeof body !== "string") body = body === void 0 ? "" : String(body);
	if (buffer !== void 0) return new Uint8Array$1(void 0, contentType ?? "text/plain", buffer.byteLength(body, "utf8"), body);
	const bytes = encoder.encode(body);
	return new Uint8Array$1(bytes, contentType ?? "text/plain", bytes.length, body);
};
const jsonUnsafe = (body, contentType) => text(JSON.stringify(body), contentType ?? "application/json");
var Stream = class extends Proto$2 {
	_tag = "Stream";
	stream;
	contentType;
	contentLength;
	constructor(stream, contentType, contentLength) {
		super();
		this.stream = stream;
		this.contentType = contentType;
		this.contentLength = contentLength;
	}
	toJSON() {
		return {
			_id: "effect/HttpBody",
			_tag: "Stream",
			contentType: this.contentType,
			contentLength: this.contentLength
		};
	}
};
const stream = (body, contentType, contentLength) => new Stream(body, contentType ?? "application/octet-stream", contentLength);
const CurrentClientPath = Reference("effect/http/internal/clientPath/CurrentClientPath", { defaultValue: () => void 0 });
const currentClientPath = () => get$2(globalThis["~effect/Fiber/currentFiber"]?.context ?? empty$6(), CurrentClientPath);
const redactClientPath = (url, path) => {
	if (path.redacted === void 0) return url;
	const head = stripSearchAndHash(url);
	const origin = /^[a-z][a-z\d+.-]*:\/\/[^/]*/i.exec(head)?.[0] ?? "";
	const pathname = head.slice(origin.length);
	if (pathname === path.redacted) return url;
	const tail = url.slice(head.length);
	return origin + (pathname === path.sent ? path.redacted : "/REDACTED") + tail;
};
const urlTemplate = (url, path) => path?.template !== void 0 && stripSearchAndHash(url).endsWith(path.path) ? path.template : void 0;
const TypeId$4 = "~effect/http/HttpClientError";
const isHttpClientError = (u) => hasProperty(u, TypeId$4);
var HttpClientError = class extends TaggedError("HttpClientError") {
	constructor(props) {
		if ("cause" in props.reason) super({
			...props,
			cause: props.reason.cause
		});
		else super(props);
	}
	[TypeId$4] = TypeId$4;
	get request() {
		return this.reason.request;
	}
	get response() {
		return "response" in this.reason ? this.reason.response : void 0;
	}
	get message() {
		return this.reason.message;
	}
	toJSON() {
		const json = super.toJSON();
		if (this.reason._tag === "InvalidUrlError") delete json.cause;
		return json;
	}
};
const formatReason = (tag) => tag.endsWith("Error") ? tag.slice(0, -5) : tag;
const formatMessage = (reason, description, info) => description ? `${reason}: ${description} (${info})` : `${reason} error (${info})`;
const responseRedactedNames = new WeakMap();
const responseRedactedPaths = new WeakMap();
const redactedUrls = new WeakMap();
const addRedactedNames = (reason, names, paths) => {
	let url = redactedUrls.get(reason);
	if (url === void 0) return;
	if (names !== void 0) url = redactUrl(url, names);
	for (const path of paths ?? []) url = redactClientPath(url, path);
	redactedUrls.set(reason, url);
};
const addResponseRedactedNames = (response, names, path) => {
	const existing = responseRedactedNames.get(response);
	responseRedactedNames.set(response, existing === void 0 ? names : [...existing, ...names]);
	if (path?.redacted !== void 0) responseRedactedPaths.set(response, [...responseRedactedPaths.get(response) ?? [], path]);
};
const addFailureRedactedNames = (cause, names, path) => {
	for (const reason of cause.reasons) if (isFailReason(reason) && isHttpClientError(reason.error)) addRedactedNames(reason.error.reason, names, path && [path]);
};
const ReasonError = (tag) => {
	class Base extends TaggedError(tag) {
		constructor(props) {
			super(props);
			const url = redactUrl(props.request.url);
			const path = currentClientPath();
			redactedUrls.set(this, path === void 0 ? url : redactClientPath(url, path));
			if (props.response !== void 0) addRedactedNames(this, responseRedactedNames.get(props.response), responseRedactedPaths.get(props.response));
		}
	}
	return Base;
};
const redactedUrl = (reason) => redactUrl(redactedUrls.get(reason) ?? reason.request.url);
const formatMethodAndUrl = (reason) => `${reason.request.method} ${redactedUrl(reason)}`;
const reasonToJSON = (reason, json) => ({
	...json,
	request: {
		_id: "HttpClientRequest",
		method: reason.request.method,
		url: redactedUrl(reason)
	},
	..."response" in reason ? { response: {
		_id: "HttpClientResponse",
		status: reason.response.status
	} } : void 0
});
var TransportError = class extends ReasonError("TransportError") {
	get methodAndUrl() {
		return formatMethodAndUrl(this);
	}
	get message() {
		return formatMessage(formatReason(this._tag), this.description, this.methodAndUrl);
	}
	toJSON() {
		return reasonToJSON(this, super.toJSON());
	}
};
var EncodeError = class extends ReasonError("EncodeError") {
	get methodAndUrl() {
		return formatMethodAndUrl(this);
	}
	get message() {
		return formatMessage(formatReason(this._tag), this.description, this.methodAndUrl);
	}
	toJSON() {
		return reasonToJSON(this, super.toJSON());
	}
};
var InvalidUrlError = class extends ReasonError("InvalidUrlError") {
	get methodAndUrl() {
		return formatMethodAndUrl(this);
	}
	get message() {
		return formatMessage(formatReason(this._tag), this.description, this.methodAndUrl);
	}
	toJSON() {
		const { cause: _, ...rest } = reasonToJSON(this, super.toJSON());
		return rest;
	}
};
var StatusCodeError = class extends ReasonError("StatusCodeError") {
	get methodAndUrl() {
		return formatMethodAndUrl(this);
	}
	get message() {
		const info = `${this.response.status} ${this.methodAndUrl}`;
		return formatMessage(formatReason(this._tag), this.description, info);
	}
	toJSON() {
		return reasonToJSON(this, super.toJSON());
	}
};
var DecodeError = class extends ReasonError("DecodeError") {
	get methodAndUrl() {
		return formatMethodAndUrl(this);
	}
	get message() {
		const info = `${this.response.status} ${this.methodAndUrl}`;
		return formatMessage(formatReason(this._tag), this.description, info);
	}
	toJSON() {
		return reasonToJSON(this, super.toJSON());
	}
};
var EmptyBodyError = class extends ReasonError("EmptyBodyError") {
	get methodAndUrl() {
		return formatMethodAndUrl(this);
	}
	get message() {
		const info = `${this.response.status} ${this.methodAndUrl}`;
		return formatMessage(formatReason(this._tag), this.description, info);
	}
	toJSON() {
		return reasonToJSON(this, super.toJSON());
	}
};
const allShort = [
	["GET", "get"],
	["POST", "post"],
	["PUT", "put"],
	["DELETE", "del"],
	["PATCH", "patch"],
	["HEAD", "head"],
	["OPTIONS", "options"],
	["TRACE", "trace"],
	["QUERY", "query"]
];
const compressionTransformWeb = (format) => (stream) => stream.pipeThrough(new CompressionStream(format));
const singleChunkStream = (data) => new ReadableStream({ start(controller) {
	controller.enqueue(data);
	controller.close();
} });
const compressBody$1 = (body, algorithm, options) => {
	if (body._tag !== "Uint8Array" && body._tag !== "Stream") return succeed$2(body);
	if (body.contentLength !== void 0 && body.contentLength < (options?.minSize ?? 1024)) return succeed$2(body);
	if (body._tag === "Uint8Array") return map$2(promise(() => new globalThis.Response(compressionTransformWeb(algorithm)(singleChunkStream(body.body))).arrayBuffer()), (buffer) => uint8Array(new Uint8Array(buffer), body.contentType));
	return succeed$2(stream(fromReadableStream({
		evaluate: () => compressionTransformWeb(algorithm)(toReadableStream(body.stream)),
		onError: identity
	}), body.contentType));
};
const updateHeaders = (headers, body) => {
	if (body._tag === "Empty" || body._tag === "FormData") return remove(remove(headers, "content-type"), "content-length");
	headers = body.contentType === void 0 ? remove(headers, "content-type") : set(headers, "content-type", body.contentType);
	return updateContentLength(headers, body);
};
const updateContentLength = (headers, body) => {
	const contentLength = body._tag === "Empty" || body._tag === "FormData" ? void 0 : body.contentLength;
	return contentLength === void 0 ? remove(headers, "content-length") : set(headers, "content-length", contentLength.toString());
};
var UrlError = class extends TaggedError("UrlError") {};
const make$2 = (url, params, hash) => try_({
	try: () => {
		const urlInstance = new URL(url, baseUrl());
		for (let i = 0; i < params.params.length; i++) {
			const [key, value] = params.params[i];
			if (value !== void 0) urlInstance.searchParams.append(key, unwrap(value));
		}
		if (hash !== void 0) urlInstance.hash = hash;
		return urlInstance;
	},
	catch: (cause) => new UrlError({ cause })
});
const baseUrl = () => {
	if ("location" in globalThis && globalThis.location !== void 0 && globalThis.location.origin !== void 0 && globalThis.location.pathname !== void 0) {
		const base = location.origin + location.pathname;
		try {
			return new URL(base).href;
		} catch {
			return;
		}
	}
};
const TypeId$3 = "~effect/http/HttpClientRequest";
const isHttpClientRequest = (u) => hasProperty(u, TypeId$3);
const Proto$1 = {
	[TypeId$3]: TypeId$3,
	...BaseProto,
	toJSON() {
		return {
			_id: "HttpClientRequest",
			method: this.method,
			url: redactUrl(this.url),
			urlParams: this.urlParams,
			hash: this.hash,
			headers: redact$2(this.headers),
			body: this.body.toJSON()
		};
	},
	pipe() {
		return pipeArguments(this, arguments);
	}
};
function makeWith$1(method, url, urlParams, hash, headers, body) {
	const self = Object.create(Proto$1);
	self.method = method;
	self.url = url;
	self.urlParams = urlParams;
	self.hash = hash;
	self.headers = headers;
	self.body = body;
	return self;
}
const empty = makeWith$1("GET", "", empty$2, none(), empty$3, empty$1);
const make$1 = (method) => (url, options) => modify(empty, {
	method,
	url,
	...options ?? void 0
});
const post = make$1("POST");
const modify = dual(2, (self, options) => {
	let result = self;
	if (options.method) result = setMethod(result, options.method);
	if (options.url) result = setUrl(result, options.url);
	if (options.headers) result = setHeaders(result, options.headers);
	if (options.urlParams) result = setUrlParams(result, options.urlParams);
	if (options.hash) result = setHash(result, options.hash);
	if (options.body) result = setBody(result, options.body);
	if (options.accept) result = accept(result, options.accept);
	if (options.acceptJson) result = acceptJson(result);
	return result;
});
const setMethod = dual(2, (self, method) => makeWith$1(method, self.url, self.urlParams, self.hash, self.headers, self.body));
const setHeader = dual(3, (self, key, value) => makeWith$1(self.method, self.url, self.urlParams, self.hash, set(self.headers, key, value), self.body));
const setHeaders = dual(2, (self, input) => makeWith$1(self.method, self.url, self.urlParams, self.hash, setAll$1(self.headers, input), self.body));
const bearerToken = dual(2, (self, token) => setHeader(self, "Authorization", `Bearer ${stringOrRedacted(token)}`));
const accept = dual(2, (self, mediaType) => setHeader(self, "Accept", mediaType));
const acceptJson = accept("application/json");
const setUrl = dual(2, (self, url) => {
	if (typeof url === "string") return makeWith$1(self.method, url, self.urlParams, self.hash, self.headers, self.body);
	const clone = new URL(url.toString());
	const urlParams = fromInput(clone.searchParams);
	const hash = fromNullishOr(clone.hash === "" ? void 0 : clone.hash.slice(1));
	clone.search = "";
	clone.hash = "";
	return makeWith$1(self.method, clone.toString(), urlParams, hash, self.headers, self.body);
});
const setUrlParams = dual(2, (self, input) => makeWith$1(self.method, self.url, setAll(self.urlParams, input), self.hash, self.headers, self.body));
const setHash = dual(2, (self, hash) => makeWith$1(self.method, self.url, self.urlParams, some(hash), self.headers, self.body));
const setBody = dual(2, (self, body) => {
	return makeWith$1(self.method, self.url, self.urlParams, self.hash, updateHeaders(self.headers, body), body);
});
const compressBody = dual((args) => isHttpClientRequest(args[0]), (self, algorithm, options) => {
	if (self.headers["content-encoding"] !== void 0) return succeed$2(self);
	return map$2(compressBody$1(self.body, algorithm, options), (body) => body === self.body ? self : makeWith$1(self.method, self.url, self.urlParams, self.hash, set(updateContentLength(self.headers, body), "content-encoding", algorithm), body));
});
const bodyJsonUnsafe = dual((args) => isHttpClientRequest(args[0]), (self, body, options) => setBody(self, jsonUnsafe(body, options?.contentType)));
function toUrl(self) {
	const r = make$2(self.url, self.urlParams, getOrUndefined$1(self.hash));
	if (isSuccess$1(r)) return some(r.success);
	return none();
}
const TypeId$2 = "~effect/http/HttpIncomingMessage";
const schemaBodyJson = (schema, options) => {
	const decode = decodeEffect(toCodecJson(schema));
	const decodeJson = options?.reviver === void 0 ? void 0 : decodeEffect(fromJsonString(toCodecJson(schema), options));
	return (self) => decodeJson === void 0 ? flatMap$1(self.json, (u) => decode(u, options)) : flatMap$1(self.text, (body) => body === "" ? flatMap$1(self.json, (u) => decode(u, options)) : decodeJson(body, options));
};
const inspect = (self, that) => {
	return {
		...that,
		headers: redact$2(self.headers),
		remoteAddress: self.remoteAddress
	};
};
const WebSourceSymbol = "~effect/http/HttpClientResponse/WebSource";
const getWebSource = (self) => self[WebSourceSymbol]?.();
const TypeId$1 = "~effect/http/HttpClientResponse";
const fromWeb = (request, source) => new WebHttpClientResponse(request, source);
const filterStatusOk$1 = (self) => self.status >= 200 && self.status < 300 ? succeed$2(self) : fail$2(new HttpClientError({ reason: new StatusCodeError({
	response: self,
	request: self.request,
	description: "non 2xx status code"
}) }));
var WebHttpClientResponse = class extends Class {
	[TypeId$2];
	[TypeId$1];
	request;
	source;
	constructor(request, source) {
		super();
		this.request = request;
		this.source = source;
		this[TypeId$2] = TypeId$2;
		this[TypeId$1] = TypeId$1;
	}
	toJSON() {
		return inspect(this, {
			_id: "HttpClientResponse",
			request: this.request.toJSON(),
			status: this.status
		});
	}
	get status() {
		return this.source.status;
	}
	get url() {
		if (this.source.url) return this.source.url.split("#")[0];
		const url = toUrl(this.request);
		if (isNone(url)) return "";
		url.value.hash = "";
		return url.value.href;
	}
	cachedHeaders;
	get headers() {
		return this.cachedHeaders ??= fromInput$1(this.source.headers);
	}
	cachedCookies;
	get cookies() {
		if (this.cachedCookies) return this.cachedCookies;
		return this.cachedCookies = fromSetCookie(this.source.headers.getSetCookie?.() ?? []);
	}
	get remoteAddress() {
		return none();
	}
	[WebSourceSymbol]() {
		return this.source;
	}
	get stream() {
		return this.source.body ? fromReadableStream({
			evaluate: () => this.source.body,
			onError: (cause) => new HttpClientError({ reason: new DecodeError({
				request: this.request,
				response: this,
				cause
			}) })
		}) : fail(new HttpClientError({ reason: new EmptyBodyError({
			request: this.request,
			response: this,
			description: "can not create stream from empty body"
		}) }));
	}
	get json() {
		return flatMap$1(this.text, (text) => try_$1({
			try: () => text === "" ? null : JSON.parse(text),
			catch: (cause) => new HttpClientError({ reason: new DecodeError({
				request: this.request,
				response: this,
				cause
			}) })
		}));
	}
	textBody;
	get text() {
		return this.textBody ??= map$2(this.arrayBuffer, (_) => new TextDecoder().decode(_));
	}
	get urlParamsBody() {
		return flatMap$1(this.arrayBuffer, (bytes) => try_$1({
			try: () => fromInput(fromBody(bytes)),
			catch: (cause) => new HttpClientError({ reason: new DecodeError({
				request: this.request,
				response: this,
				cause
			}) })
		}));
	}
	formDataBody;
	get formData() {
		return this.formDataBody ??= tryPromise({
			try: () => this.source.formData(),
			catch: (cause) => new HttpClientError({ reason: new DecodeError({
				request: this.request,
				response: this,
				cause
			}) })
		}).pipe(cached, runSync);
	}
	arrayBufferBody;
	get arrayBuffer() {
		if (this.arrayBufferBody) return this.arrayBufferBody;
		this.arrayBufferBody = tryPromise({
			try: () => this.source.arrayBuffer(),
			catch: (cause) => new HttpClientError({ reason: new DecodeError({
				request: this.request,
				response: this,
				cause
			}) })
		}).pipe(cached, runSync);
		return this.arrayBufferBody;
	}
	get upgrade() {
		return fail$2(new HttpClientError({ reason: new StatusCodeError({
			request: this.request,
			response: this,
			description: "fetch cannot hand over the connection of an HTTP upgrade"
		}) }));
	}
	pipe() {
		return pipeArguments(this, arguments);
	}
};
const toHeaders = (span) => {
	const propagated = filterDisablePropagation(span);
	if (isNone(propagated)) return empty$3;
	const { sampled, spanId, traceId } = propagated.value;
	const parent = propagated.value._tag === "Span" ? getOrUndefined$1(propagated.value.parent) : void 0;
	return fromRecordUnsafe({
		b3: `${traceId}-${spanId}-${sampled ? "1" : "0"}${parent === void 0 ? "" : `-${parent.spanId}`}`,
		traceparent: `00-${traceId.padStart(32, "0")}-${spanId}-${sampled ? "01" : "00"}`
	});
};
const w3cTraceId = /^[0-9a-f]{32}$/;
const w3cSpanId = /^[0-9a-f]{16}$/;
const w3cTraceFlags = /^[0-9a-f]{2}$/;
const w3c = (headers) => {
	if (!headers["traceparent"]) return none();
	const parts = headers["traceparent"].split("-");
	if (parts.length !== 4) return none();
	const [version, traceId, spanId, flags] = parts;
	switch (version) {
		case "00":
			if (w3cTraceId.test(traceId) === false || w3cSpanId.test(spanId) === false || w3cTraceFlags.test(flags) === false || traceId === "00000000000000000000000000000000" || spanId === "0000000000000000") return none();
			return some(externalSpan({
				traceId,
				spanId,
				sampled: (parseInt(flags, 16) & 1) === 1
			}));
		default: return none();
	}
};
const defaultPorts = {
	"http:": 80,
	"https:": 443,
	"ws:": 80,
	"wss:": 443
};
const addUrlAttributes = (span, url, redactedNames, path) => {
	const redactPath = (url) => path === void 0 ? url : redactClientPath(url, path);
	const query = redactUrl(url.search, redactedNames).slice(1);
	span.attribute("url.full", redactPath(redactUrl(url.href, redactedNames)));
	span.attribute("url.path", redactPath(url.pathname));
	if (query !== "") span.attribute("url.query", query);
	span.attribute("url.scheme", url.protocol.slice(0, -1));
	if (url.hostname !== "") {
		span.attribute("server.address", url.hostname.startsWith("[") ? url.hostname.slice(1, -1) : url.hostname);
		const port = url.port === "" ? defaultPorts[url.protocol] : Number(url.port);
		if (port !== void 0) span.attribute("server.port", port);
	}
};
const redactedNames = (urlParams, redactedNames) => {
	const keys = urlParams.params.filter(([, value]) => typeof value !== "string").map(([key]) => key);
	return keys.length === 0 ? redactedNames : [...redactedNames, ...new URLSearchParams(keys.map((key) => [key, ""])).keys()];
};
const addHeaderAttributes = (span, phase, headers, filter, redactedNames) => {
	for (const name in headers) {
		if (!filter(name, phase)) continue;
		span.attribute(`http.${phase}.header.${name}`, isRedactedName$1(name, redactedNames) ? "<redacted>" : headers[name]);
	}
};
const TypeId = "~effect/http/HttpClient";
const HttpClient = Service("effect/HttpClient");
const transformResponse = dual(2, (self, f) => makeWith((request) => f(self.postprocess(request)), self.preprocess));
const filterStatusOk = transformResponse(flatMap$1(filterStatusOk$1));
const makeWith = (postprocess, preprocess) => {
	const self = Object.create(Proto);
	self.preprocess = preprocess;
	self.postprocess = postprocess;
	self.execute = function(request) {
		return postprocess(preprocess(request));
	};
	return self;
};
const Proto = {
	[TypeId]: TypeId,
	pipe() {
		return pipeArguments(this, arguments);
	},
	...BaseProto,
	toJSON() {
		return { _id: "effect/HttpClient" };
	},
	...Object.fromEntries(allShort.map(([fullMethod, method]) => [method, function(url, options) {
		return this.execute(make$1(fullMethod)(url, options));
	}]))
};
const make = (f) => makeWith((effect) => flatMap$1(effect, (request) => withFiber$1((fiber) => {
	const scope = fiber.getRef(RequestScope);
	const controller = new AbortController();
	const urlParamsRedactedNames = fiber.getRef(CurrentRedactedNames);
	const redactedPath = fiber.getRef(CurrentClientPath);
	const urlResult = make$2(request.url, request.urlParams, getOrUndefined$1(request.hash));
	if (isFailure(urlResult)) {
		const cause = fail$3(new HttpClientError({ reason: new InvalidUrlError({
			request,
			cause: urlResult.failure
		}) }));
		addFailureRedactedNames(cause, urlParamsRedactedNames, redactedPath);
		return failCause(cause);
	}
	const url = urlResult.success;
	const send = (request) => scope === void 0 ? f(request, url, controller.signal, fiber) : flatMap$1(addFinalizer(scope, sync$1(() => abort(controller))), () => f(request, url, controller.signal, fiber));
	const exchange = (request, onResponse) => uninterruptibleMask((restore) => matchCauseEffect(restore(send(request)), {
		onSuccess: (response) => {
			response = trackResponse(response, controller, scope !== void 0, urlParamsRedactedNames, redactedPath);
			onResponse?.(response);
			return succeed$2(response);
		},
		onFailure: (cause) => {
			if (hasInterrupts(cause)) abort(controller);
			addFailureRedactedNames(cause, urlParamsRedactedNames, redactedPath);
			return failCause(cause);
		}
	}));
	if (isTracerDisabled(fiber, request)) return exchange(request);
	const template = urlTemplate(request.url, redactedPath);
	return useSpan(fiber.getRef(SpanNameGenerator)(request, { template }), { kind: "client" }, (span) => {
		span.attribute("http.request.method", request.method);
		if (template !== void 0) span.attribute("url.template", template);
		const redactedHeaderNames = fiber.getRef(CurrentRedactedNames$1);
		addUrlAttributes(span, url, redactedNames(request.urlParams, urlParamsRedactedNames), redactedPath);
		const headerFilter = fiber.getRef(TracerHeaderFilter);
		addHeaderAttributes(span, "request", request.headers, headerFilter, redactedHeaderNames);
		request = fiber.getRef(TracerPropagationEnabled) ? setHeaders(request, toHeaders(span)) : request;
		return withParentSpan(exchange(request, (response) => {
			span.attribute("http.response.status_code", response.status);
			addHeaderAttributes(span, "response", response.headers, headerFilter, redactedHeaderNames);
			if (response.status >= 400 && response.status < 600) {
				span.attribute("error.type", String(response.status));
				endSpanWithStatusError(fiber, span, request, response);
			}
		}), span, { captureStackTrace: false });
	});
})), succeed$2);
const endSpanWithStatusError = (fiber, span, request, response) => {
	const stackTraceLimit = getStackTraceLimit();
	setStackTraceLimit(0);
	let exit;
	try {
		exit = fail$4(new HttpClientError({ reason: new StatusCodeError({
			request,
			response
		}) }));
	} finally {
		setStackTraceLimit(stackTraceLimit);
	}
	span.end(fiber.getRef(TracerTimingEnabled) ? fiber.getRef(Clock).currentTimeNanosUnsafe() : BigInt(0), exit);
};
const retryTransient = dual(2, (self, options) => {
	const isOnlySchedule = isSchedule(options);
	const retryOn = isOnlySchedule ? "errors-and-responses" : options.retryOn ?? "errors-and-responses";
	const isRetryableError = retryOn === "response-only" ? constFalse : isOnlySchedule || options.while === void 0 ? isTransientError : or(isTransientError, options.while);
	const isRetryableResponse = retryOn === "errors-only" ? constFalse : isTransientResponse;
	const repeatOptions = {
		schedule: withRetryAfter(isOnlySchedule ? options : options.schedule ?? forever),
		while: match$3({
			onSuccess: isRetryableResponse,
			onFailure: isRetryableError
		}),
		times: isOnlySchedule ? void 0 : options.times
	};
	return transformResponse(self, (effect) => flatMap$1(repeat(result(effect), repeatOptions), fromResult));
});
const isTracerDisabled = (fiber, request) => !fiber.getRef(TracerEnabled) || fiber.getRef(DisablePropagation) || fiber.getRef(TracerDisabledWhen)(request);
const retryAfterDelay = (nowMillis, value) => {
	if (value === void 0) return;
	const retryAfter = parseRetryAfter$1(value);
	return isSuccess$1(retryAfter) ? retryAfterDelay$1(retryAfter.success, nowMillis) : void 0;
};
const parseRetryAfter = (nowMillis, value) => {
	const delay = retryAfterDelay(nowMillis, value);
	return delay === void 0 ? void 0 : max(delay, millis(1));
};
const tapError = dual(2, (self, f) => transformResponse(self, tapError$1(f)));
const TracerDisabledWhen = Reference("effect/http/HttpClient/TracerDisabledWhen", { defaultValue: () => constFalse });
const TracerHeaderFilter = Reference("effect/http/HttpClient/TracerHeaderFilter", { defaultValue: () => constFalse });
const TracerPropagationEnabled = Reference("effect/http/HttpClient/TracerPropagationEnabled", { defaultValue: constTrue });
const SpanNameGenerator = Reference("effect/http/HttpClient/SpanNameGenerator", { defaultValue: () => (request, { template }) => template === void 0 ? request.method : `${request.method} ${template}` });
const layerMergedContext = (effect$1) => effect(HttpClient)(contextWith((context) => map$2(effect$1, (client) => transformResponse(client, updateContext((input) => merge$1(context, input))))));
const abort = (controller) => {
	if (controller === void 0) return;
	if (typeof DOMException === "undefined") return controller.abort();
	const stackTraceLimit = getStackTraceLimit();
	setStackTraceLimit(0);
	const reason = new DOMException("This operation was aborted", "AbortError");
	setStackTraceLimit(stackTraceLimit);
	controller.abort(reason);
};
const responseRegistry = (() => {
	if ("FinalizationRegistry" in globalThis && globalThis.FinalizationRegistry) {
		const registry = new FinalizationRegistry((controller) => {
			try {
				abort(controller);
			} catch {}
		});
		return {
			register(response, controller) {
				registry.register(response, controller, response);
			},
			unregister(response) {
				registry.unregister(response);
			}
		};
	}
	const timers = new WeakMap();
	return {
		register(response, controller) {
			timers.set(response, setTimeout(() => abort(controller), 5e3));
		},
		unregister(response) {
			const timer = timers.get(response);
			if (timer === void 0) return;
			clearTimeout(timer);
			timers.delete(response);
		}
	};
})();
const RequestScope = Reference("effect/http/HttpClient/RequestScope", { defaultValue: () => void 0 });
const responseControllers = new WeakMap();
const trackResponse = (response, controller, scoped, urlParamsRedactedNames, redactedPath) => {
	addResponseRedactedNames(response, urlParamsRedactedNames, redactedPath);
	if (!scoped) {
		responseRegistry.register(response, controller);
		response = new InterruptibleResponse(response, controller);
		addResponseRedactedNames(response, urlParamsRedactedNames, redactedPath);
	}
	responseControllers.set(response, controller);
	return response;
};
var InterruptibleResponse = class {
	original;
	controller;
	constructor(original, controller) {
		this.original = original;
		this.controller = controller;
	}
	[TypeId$1] = TypeId$1;
	[TypeId$2] = TypeId$2;
	applyInterrupt(effect) {
		return suspend$1(() => {
			responseRegistry.unregister(this.original);
			return onInterrupt(effect, () => sync$1(() => {
				abort(this.controller);
			}));
		});
	}
	get request() {
		return this.original.request;
	}
	get url() {
		return this.original.url;
	}
	get status() {
		return this.original.status;
	}
	get headers() {
		return this.original.headers;
	}
	get cookies() {
		return this.original.cookies;
	}
	get remoteAddress() {
		return this.original.remoteAddress;
	}
	get formData() {
		return this.applyInterrupt(this.original.formData);
	}
	get text() {
		return this.applyInterrupt(this.original.text);
	}
	get json() {
		return this.applyInterrupt(this.original.json);
	}
	get urlParamsBody() {
		return this.applyInterrupt(this.original.urlParamsBody);
	}
	get arrayBuffer() {
		return this.applyInterrupt(this.original.arrayBuffer);
	}
	get upgrade() {
		return this.applyInterrupt(this.original.upgrade);
	}
	[WebSourceSymbol]() {
		const source = getWebSource(this.original);
		if (source !== void 0) responseRegistry.unregister(this.original);
		return source;
	}
	get stream() {
		return suspend(() => {
			responseRegistry.unregister(this.original);
			return ensuring(this.original.stream, sync$1(() => {
				abort(this.controller);
			}));
		});
	}
	toJSON() {
		return this.original.toJSON();
	}
	[NodeInspectSymbol]() {
		return this.original[NodeInspectSymbol]();
	}
	pipe() {
		return pipeArguments(this, arguments);
	}
};
const isTransientError = (error) => isTimeoutError(error) || isTransientHttpError(error);
const isTransientHttpError = (error) => isHttpClientError(error) && (error.reason._tag === "TransportError" || error.reason._tag === "StatusCodeError" && isTransientResponse(error.reason.response));
const retryAfterHeaderOf = (input) => {
	return (isHttpClientError(input) ? input.response : hasProperty(input, "~effect/http/HttpClientResponse") ? input : void 0)?.headers["retry-after"];
};
const retryAfterOf = (input, nowMillis) => parseRetryAfter(nowMillis, retryAfterHeaderOf(input));
const withRetryAfter = (schedule) => fromStep(map$2(toStep(schedule), (step) => (now, result) => {
	const input = merge$2(result);
	const retryAfter = retryAfterOf(input, now);
	if (retryAfter === void 0) return step(now, input);
	return map$2(step(now, input), ([output, delay]) => [output, max(delay, retryAfter)]);
}));
const isTransientResponse = (response) => response.status === 408 || response.status === 429 || response.status === 500 || response.status === 502 || response.status === 503 || response.status === 504;
export { filter as $, variadic as A, make$6 as B, text as C, String$1 as D, run as E, make$5 as F, parseRetryAfter$1 as G, fromInput$1 as H, getErrorReported as I, set as J, remove as K, makeRunMain as L, Terminal as M, make$4 as N, argumentKind as O, Stdio as P, sumAll as Q, LogToStderr as R, jsonUnsafe as S, provide as T, get as U, error as V, merge as W, make$9 as X, isRedacted as Y, value as Z, setBody as _, make as a, TransportError as b, transformResponse as c, fromWeb as d, get$1 as et, schemaBodyJson as f, post as g, compressBody as h, layerMergedContext as i, values as it, QuitError as j, isParam as k, toHeaders as l, bodyJsonUnsafe as m, TracerPropagationEnabled as n, keys as nt, retryTransient as o, bearerToken as p, retryAfterDelay$1 as q, filterStatusOk as r, toEntries as rt, tapError as s, HttpClient as t, getSomes as tt, w3c as u, EncodeError as v, make$3 as w, isHttpClientError as x, HttpClientError as y, layer as z };
