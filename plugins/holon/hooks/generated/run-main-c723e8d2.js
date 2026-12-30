import { D as values, E as toEntries, T as makeEquivalence, _ as make$17, c as QuitError, d as Stdio, f as make$18, g as isRedacted, h as error, l as Terminal, m as makeRunMain, p as getErrorReported, r as run, u as make$19, v as value, x as sumAll } from "./Command.js";
import { $o as redact$2, $t as withParentSpan, A as failCause, Aa as isFailure$1, Ai as toMillis, An as makeUnsafe$2, Ao as PipeInspectableProto, As as hash, Bn as failCause$1, Br as filterDisablePropagation, Bs as flow, Bt as timeoutOption, C as context, Ci as isFinite, Cn as sync$1, Cr as FiberImpl, D as ensuring, Da as fail, Dn as addFinalizerExit, Do as Prototype, Ds as symbol$1, Dt as runSyncExit, Ei as millis, En as addFinalizer, Eo as strictEqual, Es as equals, Et as runSync, Fa as merge$2, Fn as TracerEnabled, Fs as constFalse, Ft as suspend, G as ignoreCause, Ga as get$3, Gi as flatMap$2, Gn as isFailure, Go as Class, Gt as uninterruptible, H as fromResult, Ha as Service, Hn as makeUnsafe$3, Ho as getStackTraceLimit, Hr as fnUntraced, Ht as tryPromise, I as fnUntraced$1, Ia as succeed$1, Ii as drop, In as TracerTimingEnabled, Is as constTrue, It as sync, Jn as succeed$3, Jo as format, Jt as useSpan, K as interrupt, Ka as getOrUndefined$1, Kn as isSuccess, Ko as NodeInspectSymbol, Kr as loggerMake, Kt as uninterruptibleMask, L as forEach, La as try_, Ln as _await, Lt as tap, Ma as isSuccess$1, Mi as append, Mn as CurrentLogAnnotations, Mt as sleep, N as flatMap, Nn as CurrentLogSpans, Ns as structure, Nt as succeed, O as exit, Oa as getOrThrow, Oi as nanos, On as close, Os as array, Ot as scope, Pa as match, Ps as symbol, Q as map, Qi as headNonEmpty, Qn as UnknownError, Qt as withFiber, R as forever$1, Ra as normalize, Rn as doneUnsafe, Ro as isEffect, Rs as constVoid, Rt as tapCause, S as catch_, Si as infinity, Sn as succeed$2, Sr as CurrentLoggers$1, Ta as makeEquivalence$2, Ti as max, Tn as Scope, To as make$20, Ts as asEquivalence, U as gen, Ua as add, Un as fail$3, Uo as setStackTraceLimit, Ut as try_$1, V as forkScoped, Va as Reference, Vi as filter, Vn as isDoneUnsafe, Vo as withFiber$1, Vs as identity, Vt as tracer, W as ignore, Wa as empty$5, Wo as BaseProto, Ws as pipe, X as logWarning, Xi as groupBy, Xn as Done, Ya as merge$1, Yi as getSomes, Yn as void_, Yt as void_$1, Z as makeSpanScoped, Zi as head, Zn as IllegalArgumentError, _a as scan, _i as random, _o as toArray, _r as prettyErrors, _t as provideService, aa as last, an as fromStep, ao as fromUndefinedOr, ar as hasInterrupts, as as isNotNull, ba as tailNonEmpty, bn as provide$1, bt as repeat, c as andThen, ca as map$2, co as isNone, cr as isDieReason, cs as isNull, ct as onExit, do as liftThrowable, dr as isInterruptReason, ds as isObject, dt as option, en as withSpan, eo as filter$1, es as symbolRedactable, fi as Tracer, fo as map$1, fr as isTimeoutError, ft as orDie, gi as encode, gn as effect, go as some, gr as pretty, gs as isUndefined, gt as provideContext, h as catchCause, hi as nativeTracer, hn as build, i as acquireRelease, ia as join, in as forever, io as fromNullishOr, ir as fromReasons, it as matchCauseEffect, j as failSync, ji as zero, jn as provide, js as number, k as fail$1, ki as seconds, ks as combine, kt as scoped, l as annotateLogs, ln as toStep, lo as isSome, ls as isNullish, m as callback, ma as prepend, mi as make$21, mo as none, ms as isString, mt as promise, n as badArgument, no as flatMap$1, nr as fail$2, o as addFinalizer$1, on as isSchedule, oo as getOrElse, or as hasInterruptsOnly, ot as never, p as cached, pa as of, pi as externalSpan, pn as isDoneCause, po as match$2, pt as orElseSucceed, q as interruptible, qa as getUnsafe, qi as fromIterable$1, qn as match$1, qt as updateContext, r as systemError, rn as addDelay, s as all, sa as makeEquivalence$1, sn as passthrough, so as getOrUndefined, ss as isNotUndefined, st as onError, tn as withTracerEnabled, to as firstSomeOf, tr as done, ts as hasProperty, tt as mapError, u as as, ui as DisablePropagation, un as catchDone, uo as liftPredicate, ur as isFailReason, ut as onInterrupt, vi as Error$1, vn as effectDiscard, vs as not, vt as race, w as contextWith, wa as zipWith, wn as unwrap$3, ws as pipeArguments, wt as runForkWith, xi as fromInputUnsafe, xn as provideMerge, xt as result, yi as TaggedError, yn as mergeAll, yr as squash, ys as or, yt as raceFirst, za as normalizeNonEmpty, zi as ensure, zn as fail$4, zs as dual, zt as tapError$1 } from "./PlatformError.js";
import { A as ArraySchema, C as map$3, D as withDefault, E as schema, Et as Clock, G as StringFromUriComponent, I as Finite, K as Struct, O as fromEnv, S as all$1, St as startsWith, T as orElse, W as String$1, Y as UndefinedOr, _ as Literals, b as String$2, et as decodeUnknownOption, g as Int, gt as isNonEmpty, h as Boolean, ht as isEmpty, it as isBetween, k as layerAdd, lt as encode$1, m as Array$1, nt as fromJsonString, q as TaggedError$1, t as KeyValueStore, tt as encodeEffect, v as NonEmptyString, w as option$1, x as URL$1, y as Record, yt as replaceAll } from "./KeyValueStore.js";
import { i as Path, t as layer$8 } from "./NodePath.js";
import { $ as interrupt$1, A as transduce, B as endUnsafe, C as runCollect, D as tapError$2, E as suspend$1, F as fromTransform, G as sliding, H as make$25, I as mapDone, J as clear, K as take, L as make$24, M as drain, N as fromChannel, O as toReadableStream, P as isSink, Q as getCurrent, R as make$23, S as run$1, T as splitLines, U as offerUnsafe, W as poll, X as takeN, Y as make$22, Z as awaitAll, _ as merge$3, b as mkUint8Array, c as ensuring$1, et as join$1, f as fromReadableStream, g as map$4, i as decodeText, j as unwrap$4, k as toReadableStreamEffect, l as fail$5, m as isStream, n as handleErrnoException, o as drainFork, p as interruptWhen, q as append$1, r as FileSystem, s as empty$6, t as layer$9, tt as runIn, u as fromChannel$1, v as mkArrayBuffer, w as runDrain, y as mkString, z as makeUnsafe$4 } from "./NodeFileSystem.js";
import { findPackageJSON } from "node:module";
import { pathToFileURL } from "node:url";
import * as NodeChildProcess from "node:child_process";
import { PassThrough, finished } from "node:stream";
import * as readline from "node:readline";
const TypeId$11 = "~effect/DateTime";
const TimeZoneTypeId = "~effect/DateTime/TimeZone";
const Proto$7 = {
	[TypeId$11]: TypeId$11,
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
	...Proto$7,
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
	...Proto$7,
	_tag: "Zoned",
	[symbol]() {
		return combine(number(this.epochMilliseconds))(hash(this.zone));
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
const isDateTime = (u) => hasProperty(u, TypeId$11);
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
const Random$1 = Reference("effect/Random", { defaultValue: () => ({
	nextIntUnsafe() {
		return Math.floor(Math.random() * (Number.MAX_SAFE_INTEGER - Number.MIN_SAFE_INTEGER + 1)) + Number.MIN_SAFE_INTEGER;
	},
	nextDoubleUnsafe() {
		return Math.random();
	}
}) });
const MetricRegistry = Reference("effect/Metric/MetricRegistry", { defaultValue: () => new Map() });
const snapshotUnsafe = (context) => {
	const registry = get$3(context, MetricRegistry);
	return Array.from(registry.values()).map(({ hooks, ...meta }) => ({
		...meta,
		state: hooks.get(context)
	}));
};
const Random = Random$1;
const randomWith = (f) => withFiber((fiber) => succeed(f(fiber.getRef(Random))));
const nextInt = randomWith((r) => r.nextIntUnsafe());
const makeUnsafe = makeUnsafe$1;
const toEpochMillis = toEpochMillis$1;
const TypeId$10 = "~effect/http/Cookies";
const CookieTypeId = "~effect/http/Cookies/Cookie";
const Proto$6 = {
	[TypeId$10]: TypeId$10,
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
const make$16 = (cookies) => {
	const self = Object.create(Proto$6);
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
const empty$4 = make$16([]);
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
	return make$16(result);
});
const tryDecodeURIComponent = (str) => {
	try {
		return decodeURIComponent(str);
	} catch (_) {
		return str;
	}
};
const TypeId$9 = Symbol.for("~effect/http/Headers");
const Proto$5 = Object.defineProperties(Object.create(null), {
	[TypeId$9]: { value: TypeId$9 },
	[symbolRedactable]: { value(context) {
		return redact$1(this, get$3(context, CurrentRedactedNames$1));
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
const make$15 = (input) => Object.assign(Object.create(Proto$5), input);
const Equivalence$1 = makeEquivalence(strictEqual());
const empty$3 = Object.create(Proto$5);
const fromInput$1 = (input) => {
	if (input === void 0) return empty$3;
	else if (Symbol.iterator in input) {
		const out = Object.create(Proto$5);
		for (const [k, v] of input) {
			const key = k.toLowerCase();
			out[key] = key in out ? `${out[key]}, ${v}` : v;
		}
		return out;
	}
	const out = Object.create(Proto$5);
	for (const [k, v] of Object.entries(input)) if (Array.isArray(v)) out[k.toLowerCase()] = v.join(", ");
	else if (v !== void 0) out[k.toLowerCase()] = v;
	return out;
};
const fromRecordUnsafe = (input) => Object.setPrototypeOf(input, Proto$5);
const get$2 = dual(2, (self, key) => fromUndefinedOr(self[key.toLowerCase()]));
const set = dual(3, (self, key, value) => {
	const out = make$15(self);
	out[key.toLowerCase()] = value;
	return out;
});
const setAll$1 = dual(2, (self, headers) => make$15({
	...self,
	...fromInput$1(headers)
}));
const merge = dual(2, (self, headers) => {
	const out = make$15(self);
	Object.assign(out, headers);
	return out;
});
const remove = dual(2, (self, key) => {
	const out = make$15(self);
	delete out[key.toLowerCase()];
	return out;
});
const redact$1 = dual(2, (self, key) => {
	const out = { ...self };
	const modify = (key) => {
		if (typeof key === "string") {
			const k = key.toLowerCase();
			if (k in self) out[k] = make$17(self[k]);
		} else for (const name in self) if (name.search(key) !== -1) out[name] = make$17(self[name]);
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
	return millis === void 0 ? fail(HeaderParseError.fromReason("InvalidRetryAfter", input)) : succeed$1(retryAfterDateTime(makeUnsafe(millis)));
};
const retryAfterDelay$2 = (self, now) => self._tag === "Duration" ? self.duration : millis(Math.max(0, toEpochMillis(self.dateTime) - now));
const unwrap$2 = (value$2) => typeof value$2 === "string" ? value$2 : value(value$2);
const stripSearchAndHash = (url) => {
	const queryIndex = url.indexOf("?");
	const hashIndex = url.indexOf("#");
	if (queryIndex === -1) return hashIndex === -1 ? url : url.slice(0, hashIndex);
	if (hashIndex === -1) return url.slice(0, queryIndex);
	return url.slice(0, Math.min(queryIndex, hashIndex));
};
const bodyDecoder = new TextDecoder("utf-8", { ignoreBOM: true });
const fromBody = (bytes) => new URLSearchParams(bodyDecoder.decode(bytes).replace(/^\?/, "%3F"));
const TypeId$8 = "~effect/http/UrlParams";
const isUrlParams = (u) => hasProperty(u, TypeId$8);
const Proto$4 = {
	...PipeInspectableProto,
	[TypeId$8]: TypeId$8,
	[Symbol.iterator]() {
		return this.params[Symbol.iterator]();
	},
	[symbolRedactable](context) {
		return {
			_id: "UrlParams",
			params: Object.fromEntries(redact(this, get$3(context, CurrentRedactedNames)))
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
const make$14 = (params) => {
	const self = Object.create(Proto$4);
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
	return make$14(out);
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
const Equivalence = make$20((a, b) => arrayEquivalence(a.params, b.params));
const arrayEquivalence = makeEquivalence$1(makeEquivalence$2([strictEqual(), asEquivalence()]));
const empty$2 = make$14([]);
const setAll = dual(2, (self, input) => {
	const params = fromInput(input).params.slice();
	const keys = new Set();
	for (let i = 0; i < params.length; i++) keys.add(params[i][0]);
	for (let i = 0; i < self.params.length; i++) {
		if (keys.has(self.params[i][0])) continue;
		params.push(self.params[i]);
	}
	return make$14(params);
});
const redact = dual(2, (self, key) => {
	const patterns = Array.isArray(key) ? key : [key];
	return self.params.map(([name, value]) => [name, typeof value === "string" && isRedactedName(name, patterns) ? make$17(value) : value]);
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
const currentRedactedNames = () => get$3(globalThis["~effect/Fiber/currentFiber"]?.context ?? empty$5(), CurrentRedactedNames);
const CurrentRedactedNames = Reference("effect/http/UrlParams/CurrentRedactedNames", { defaultValue: () => [
	"X-Amz-Signature",
	"X-Amz-Credential",
	"X-Amz-Security-Token",
	"AWSAccessKeyId",
	"Signature",
	"sig",
	"X-Goog-Signature"
] });
function nominal() {
	return Object.assign((input) => input, {
		option: (input) => some(input),
		result: (input) => succeed$1(input),
		is: (_) => true
	});
}
const TypeId$7 = "~effect/RcRef";
const stateEmpty = { _tag: "Empty" };
const stateClosed = { _tag: "Closed" };
const variance = {
	_A: identity,
	_E: identity
};
var RcRefImpl = class {
	[TypeId$7] = variance;
	pipe() {
		return pipeArguments(this, arguments);
	}
	state = stateEmpty;
	acquire;
	context;
	scope;
	idleTimeToLive;
	constructor(acquire, context, scope, idleTimeToLive) {
		this.acquire = acquire;
		this.context = context;
		this.scope = scope;
		this.idleTimeToLive = idleTimeToLive;
	}
};
const make$13 = (options) => withFiber((fiber) => {
	const context = fiber.context;
	const scope = get$3(context, Scope);
	const ref = new RcRefImpl(options.acquire, context, scope, options.idleTimeToLive !== void 0 ? fromInputUnsafe(options.idleTimeToLive) : void 0);
	return as(addFinalizerExit(scope, () => {
		const state = ref.state;
		ref.state = stateClosed;
		if (state._tag === "Acquired") return close(state.scope, void_);
		if (state._tag === "Acquiring") {
			if (state.fiber !== getCurrent()) return interrupt$1(state.fiber);
			state.fiber.interruptUnsafe(state.fiber.id);
		}
		return void_$1;
	}), ref);
});
const getState = (self, restore) => {
	switch (self.state._tag) {
		case "Closed": return interrupt;
		case "Acquired": {
			const state = self.state;
			state.refCount++;
			return state.fiber ? as(interrupt$1(state.fiber), state) : succeed(state);
		}
		case "Acquiring": {
			const state = self.state;
			state.awaiters++;
			return awaitAcquiring(self, state, restore);
		}
		case "Empty": {
			const fiber = new FiberImpl(getCurrent().context);
			const acquiring = {
				_tag: "Acquiring",
				fiber,
				awaiters: 1,
				acquired: void 0
			};
			self.state = acquiring;
			const scope = makeUnsafe$2();
			const acquire = provideContext(self.acquire, add(self.context, Scope, scope)).pipe(flatMap((value) => {
				if (self.state !== acquiring) return interrupt;
				const state = {
					_tag: "Acquired",
					value,
					scope,
					fiber: void 0,
					refCount: acquiring.awaiters,
					invalidated: false
				};
				self.state = state;
				acquiring.acquired = state;
				return succeed(state);
			}), onExit((exit) => {
				if (isSuccess(exit)) return void_$1;
				if (self.state === acquiring) self.state = stateEmpty;
				return close(scope, exit);
			}));
			fiber.evaluate(acquire);
			return awaitAcquiring(self, acquiring, restore);
		}
	}
};
const awaitAcquiring = (self, acquiring, restore) => onExit(restore(join$1(acquiring.fiber)), (exit) => {
	const acquired = acquiring.acquired;
	if (acquired !== void 0) return isFailure(exit) ? release(self, acquired) : void_$1;
	if (--acquiring.awaiters > 0 || self.state !== acquiring) return void_$1;
	self.state = stateEmpty;
	return interrupt$1(acquiring.fiber);
});
const get$1 = (self_) => {
	const self = self_;
	return uninterruptibleMask((restore) => flatMap(scope, (scope) => flatMap(getState(self, restore), (state) => as(addFinalizerExit(scope, () => release(self, state)), state.value))));
};
const release = (self, state) => {
	state.refCount--;
	if (state.refCount > 0) return void_$1;
	const idleTimeToLive = self.idleTimeToLive;
	if (idleTimeToLive === void 0 || state.invalidated) {
		if (self.state === state) self.state = stateEmpty;
		return close(state.scope, void_);
	} else if (!isFinite(idleTimeToLive)) return void_$1;
	state.fiber = uninterruptibleMask((restore) => flatMap(restore(sleep(idleTimeToLive)), () => {
		if (self.state === state && state.refCount === 0) {
			self.state = stateEmpty;
			return ignoreCause(close(state.scope, void_), {
				log: "Unhandled",
				message: "Unhandled error in RcRef finalizer"
			});
		}
		return void_$1;
	})).pipe(ensuring(sync(() => {
		state.fiber = void 0;
	})), runForkWith(self.context), runIn(self.scope));
	return void_$1;
};
const make$12 = make$13;
const get = get$1;
const CurrentLoggers = CurrentLoggers$1;
const make$11 = loggerMake;
const layer$7 = (loggers, options) => effect(CurrentLoggers, withFiber$1(fnUntraced(function* (fiber) {
	const currentLoggers = new Set(options?.mergeWithExisting === true ? fiber.getRef(CurrentLoggers$1) : []);
	for (const logger of loggers) currentLoggers.add(isEffect(logger) ? yield* logger : logger);
	return currentLoggers;
})));
let currentVersion = "4.2.3";
const getCurrentVersion = () => currentVersion;
const runMain = makeRunMain(({ fiber, teardown }) => {
	let receivedSignal = false;
	fiber.addObserver((exit) => {
		process.removeListener("SIGINT", onSigint);
		process.removeListener("SIGTERM", onSigint);
		teardown(exit, (code) => {
			if (receivedSignal || code !== 0) process.exit(code);
		});
	});
	function onSigint() {
		receivedSignal = true;
		fiber.interruptUnsafe(fiber.id);
	}
	process.on("SIGINT", onSigint);
	process.on("SIGTERM", onSigint);
});
const TypeId$6 = "~effect/http/HttpBody";
var Proto$3 = class {
	[TypeId$6];
	constructor() {
		this[TypeId$6] = TypeId$6;
	}
	[NodeInspectSymbol]() {
		return this.toJSON();
	}
	toString() {
		return format(this, { ignoreToString: true });
	}
};
var Empty = class extends Proto$3 {
	_tag = "Empty";
	toJSON() {
		return {
			_id: "effect/HttpBody",
			_tag: "Empty"
		};
	}
};
const empty$1 = new Empty();
var Uint8Array$1 = class extends Proto$3 {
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
var Stream = class extends Proto$3 {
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
const currentClientPath = () => get$3(globalThis["~effect/Fiber/currentFiber"]?.context ?? empty$5(), CurrentClientPath);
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
const TypeId$5 = "~effect/http/HttpClientError";
const isHttpClientError = (u) => hasProperty(u, TypeId$5);
var HttpClientError = class extends TaggedError("HttpClientError") {
	constructor(props) {
		if ("cause" in props.reason) super({
			...props,
			cause: props.reason.cause
		});
		else super(props);
	}
	[TypeId$5] = TypeId$5;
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
	if (body._tag !== "Uint8Array" && body._tag !== "Stream") return succeed(body);
	if (body.contentLength !== void 0 && body.contentLength < (options?.minSize ?? 1024)) return succeed(body);
	if (body._tag === "Uint8Array") return map(promise(() => new globalThis.Response(compressionTransformWeb(algorithm)(singleChunkStream(body.body))).arrayBuffer()), (buffer) => uint8Array(new Uint8Array(buffer), body.contentType));
	return succeed(stream(fromReadableStream({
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
const make$10 = (url, params, hash) => try_({
	try: () => {
		const urlInstance = new URL(url, baseUrl());
		for (let i = 0; i < params.params.length; i++) {
			const [key, value] = params.params[i];
			if (value !== void 0) urlInstance.searchParams.append(key, unwrap$2(value));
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
const TypeId$4 = "~effect/http/HttpClientRequest";
const isHttpClientRequest = (u) => hasProperty(u, TypeId$4);
const Proto$2 = {
	[TypeId$4]: TypeId$4,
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
function makeWith$3(method, url, urlParams, hash, headers, body) {
	const self = Object.create(Proto$2);
	self.method = method;
	self.url = url;
	self.urlParams = urlParams;
	self.hash = hash;
	self.headers = headers;
	self.body = body;
	return self;
}
const empty = makeWith$3("GET", "", empty$2, none(), empty$3, empty$1);
const make$9 = (method) => (url, options) => modify(empty, {
	method,
	url,
	...options ?? void 0
});
const post = make$9("POST");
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
const setMethod = dual(2, (self, method) => makeWith$3(method, self.url, self.urlParams, self.hash, self.headers, self.body));
const setHeader = dual(3, (self, key, value) => makeWith$3(self.method, self.url, self.urlParams, self.hash, set(self.headers, key, value), self.body));
const setHeaders = dual(2, (self, input) => makeWith$3(self.method, self.url, self.urlParams, self.hash, setAll$1(self.headers, input), self.body));
const accept = dual(2, (self, mediaType) => setHeader(self, "Accept", mediaType));
const acceptJson = accept("application/json");
const setUrl = dual(2, (self, url) => {
	if (typeof url === "string") return makeWith$3(self.method, url, self.urlParams, self.hash, self.headers, self.body);
	const clone = new URL(url.toString());
	const urlParams = fromInput(clone.searchParams);
	const hash = fromNullishOr(clone.hash === "" ? void 0 : clone.hash.slice(1));
	clone.search = "";
	clone.hash = "";
	return makeWith$3(self.method, clone.toString(), urlParams, hash, self.headers, self.body);
});
const setUrlParams = dual(2, (self, input) => makeWith$3(self.method, self.url, setAll(self.urlParams, input), self.hash, self.headers, self.body));
const setHash = dual(2, (self, hash) => makeWith$3(self.method, self.url, self.urlParams, some(hash), self.headers, self.body));
const setBody = dual(2, (self, body) => {
	return makeWith$3(self.method, self.url, self.urlParams, self.hash, updateHeaders(self.headers, body), body);
});
const compressBody = dual((args) => isHttpClientRequest(args[0]), (self, algorithm, options) => {
	if (self.headers["content-encoding"] !== void 0) return succeed(self);
	return map(compressBody$1(self.body, algorithm, options), (body) => body === self.body ? self : makeWith$3(self.method, self.url, self.urlParams, self.hash, set(updateContentLength(self.headers, body), "content-encoding", algorithm), body));
});
function toUrl(self) {
	const r = make$10(self.url, self.urlParams, getOrUndefined(self.hash));
	if (isSuccess$1(r)) return some(r.success);
	return none();
}
const TypeId$3 = "~effect/http/HttpIncomingMessage";
const inspect = (self, that) => {
	return {
		...that,
		headers: redact$2(self.headers),
		remoteAddress: self.remoteAddress
	};
};
const WebSourceSymbol = "~effect/http/HttpClientResponse/WebSource";
const getWebSource = (self) => self[WebSourceSymbol]?.();
const TypeId$2 = "~effect/http/HttpClientResponse";
const fromWeb = (request, source) => new WebHttpClientResponse(request, source);
const filterStatusOk$1 = (self) => self.status >= 200 && self.status < 300 ? succeed(self) : fail$1(new HttpClientError({ reason: new StatusCodeError({
	response: self,
	request: self.request,
	description: "non 2xx status code"
}) }));
var WebHttpClientResponse = class extends Class {
	[TypeId$3];
	[TypeId$2];
	request;
	source;
	constructor(request, source) {
		super();
		this.request = request;
		this.source = source;
		this[TypeId$3] = TypeId$3;
		this[TypeId$2] = TypeId$2;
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
		}) : fail$5(new HttpClientError({ reason: new EmptyBodyError({
			request: this.request,
			response: this,
			description: "can not create stream from empty body"
		}) }));
	}
	get json() {
		return flatMap(this.text, (text) => try_$1({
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
		return this.textBody ??= map(this.arrayBuffer, (_) => new TextDecoder().decode(_));
	}
	get urlParamsBody() {
		return flatMap(this.arrayBuffer, (bytes) => try_$1({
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
		return fail$1(new HttpClientError({ reason: new StatusCodeError({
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
	const parent = propagated.value._tag === "Span" ? getOrUndefined(propagated.value.parent) : void 0;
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
const TypeId$1 = "~effect/http/HttpClient";
const HttpClient = Service("effect/HttpClient");
const transformResponse = dual(2, (self, f) => makeWith$2((request) => f(self.postprocess(request)), self.preprocess));
const filterStatusOk = transformResponse(flatMap(filterStatusOk$1));
const makeWith$2 = (postprocess, preprocess) => {
	const self = Object.create(Proto$1);
	self.preprocess = preprocess;
	self.postprocess = postprocess;
	self.execute = function(request) {
		return postprocess(preprocess(request));
	};
	return self;
};
const Proto$1 = {
	[TypeId$1]: TypeId$1,
	pipe() {
		return pipeArguments(this, arguments);
	},
	...BaseProto,
	toJSON() {
		return { _id: "effect/HttpClient" };
	},
	...Object.fromEntries(allShort.map(([fullMethod, method]) => [method, function(url, options) {
		return this.execute(make$9(fullMethod)(url, options));
	}]))
};
const make$8 = (f) => makeWith$2((effect) => flatMap(effect, (request) => withFiber((fiber) => {
	const scope = fiber.getRef(RequestScope);
	const controller = new AbortController();
	const urlParamsRedactedNames = fiber.getRef(CurrentRedactedNames);
	const redactedPath = fiber.getRef(CurrentClientPath);
	const urlResult = make$10(request.url, request.urlParams, getOrUndefined(request.hash));
	if (isFailure$1(urlResult)) {
		const cause = fail$2(new HttpClientError({ reason: new InvalidUrlError({
			request,
			cause: urlResult.failure
		}) }));
		addFailureRedactedNames(cause, urlParamsRedactedNames, redactedPath);
		return failCause(cause);
	}
	const url = urlResult.success;
	const send = (request) => scope === void 0 ? f(request, url, controller.signal, fiber) : flatMap(addFinalizer(scope, sync(() => abort(controller))), () => f(request, url, controller.signal, fiber));
	const exchange = (request, onResponse) => uninterruptibleMask((restore) => matchCauseEffect(restore(send(request)), {
		onSuccess: (response) => {
			response = trackResponse(response, controller, scope !== void 0, urlParamsRedactedNames, redactedPath);
			onResponse?.(response);
			return succeed(response);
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
})), succeed);
const endSpanWithStatusError = (fiber, span, request, response) => {
	const stackTraceLimit = getStackTraceLimit();
	setStackTraceLimit(0);
	let exit;
	try {
		exit = fail$3(new HttpClientError({ reason: new StatusCodeError({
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
		while: match({
			onSuccess: isRetryableResponse,
			onFailure: isRetryableError
		}),
		times: isOnlySchedule ? void 0 : options.times
	};
	return transformResponse(self, (effect) => flatMap(repeat(result(effect), repeatOptions), fromResult));
});
const isTracerDisabled = (fiber, request) => !fiber.getRef(TracerEnabled) || fiber.getRef(DisablePropagation) || fiber.getRef(TracerDisabledWhen)(request);
const retryAfterDelay$1 = (nowMillis, value) => {
	if (value === void 0) return;
	const retryAfter = parseRetryAfter$1(value);
	return isSuccess$1(retryAfter) ? retryAfterDelay$2(retryAfter.success, nowMillis) : void 0;
};
const parseRetryAfter = (nowMillis, value) => {
	const delay = retryAfterDelay$1(nowMillis, value);
	return delay === void 0 ? void 0 : max(delay, millis(1));
};
const tapError = dual(2, (self, f) => transformResponse(self, tapError$1(f)));
const TracerDisabledWhen = Reference("effect/http/HttpClient/TracerDisabledWhen", { defaultValue: () => constFalse });
const TracerHeaderFilter = Reference("effect/http/HttpClient/TracerHeaderFilter", { defaultValue: () => constFalse });
const TracerPropagationEnabled = Reference("effect/http/HttpClient/TracerPropagationEnabled", { defaultValue: constTrue });
const SpanNameGenerator = Reference("effect/http/HttpClient/SpanNameGenerator", { defaultValue: () => (request, { template }) => template === void 0 ? request.method : `${request.method} ${template}` });
const layerMergedContext = (effect$1) => effect(HttpClient)(contextWith((context) => map(effect$1, (client) => transformResponse(client, updateContext((input) => merge$1(context, input))))));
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
	[TypeId$2] = TypeId$2;
	[TypeId$3] = TypeId$3;
	applyInterrupt(effect) {
		return suspend(() => {
			responseRegistry.unregister(this.original);
			return onInterrupt(effect, () => sync(() => {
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
		return suspend$1(() => {
			responseRegistry.unregister(this.original);
			return ensuring$1(this.original.stream, sync(() => {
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
const withRetryAfter = (schedule) => fromStep(map(toStep(schedule), (step) => (now, result) => {
	const input = merge$2(result);
	const retryAfter = retryAfterOf(input, now);
	if (retryAfter === void 0) return step(now, input);
	return map(step(now, input), ([output, delay]) => [output, max(delay, retryAfter)]);
}));
const isTransientResponse = (response) => response.status === 408 || response.status === 429 || response.status === 500 || response.status === 502 || response.status === 503 || response.status === 504;
const Fetch = Reference("effect/http/FetchHttpClient/Fetch", { defaultValue: () => globalThis.fetch });
const StreamBodyFallback = Reference("effect/http/FetchHttpClient/StreamBodyFallback", { defaultValue: () => "error" });
var RequestInit = class extends Service()("effect/http/FetchHttpClient/RequestInit") {};
let supportsStreamBody;
const detectStreamBodySupport = () => {
	try {
		let duplexAccessed = false;
		const body = new ReadableStream();
		const request = new Request("https://example.com", {
			method: "POST",
			body,
			get duplex() {
				duplexAccessed = true;
				return "half";
			}
		});
		return (duplexAccessed || request.body === body) && !request.headers.has("Content-Type");
	} catch {
		return false;
	}
};
const layer$6 = layerMergedContext(succeed(make$8((request, url, signal, fiber) => {
	if (request.headers.upgrade !== void 0) return fail$1(new HttpClientError({ reason: new TransportError({
		request,
		description: "fetch cannot send an HTTP upgrade request"
	}) }));
	const fetch = getOrUndefined$1(fiber.context, Fetch);
	const options = getOrUndefined$1(fiber.context, RequestInit) ?? {};
	let headers = options.headers ? merge(fromInput$1(options.headers), request.headers) : request.headers;
	if (headers["content-length"]) headers = remove(headers, "content-length");
	let uploadController;
	const stopUpload = sync(() => uploadController?.abort());
	const send = (body) => map(tryPromise({
		try: () => {
			const init = {
				...options,
				method: request.method,
				headers,
				body,
				duplex: typeof ReadableStream !== "undefined" && body instanceof ReadableStream ? "half" : void 0,
				signal: uploadController ? AbortSignal.any([signal, uploadController.signal]) : signal
			};
			return fetch ? fetch(url, init) : globalThis.fetch(url, init);
		},
		catch: (cause) => new HttpClientError({ reason: new TransportError({
			request,
			cause
		}) })
	}), (response) => {
		const original = fromWeb(request, response);
		if (!uploadController) return original;
		if (response.body === null) uploadController.abort();
		return Object.create(original, {
			...Object.fromEntries([
				"arrayBuffer",
				"text",
				"json",
				"formData",
				"urlParamsBody"
			].map((key) => [key, { get: () => ensuring(original[key], stopUpload) }])),
			stream: { get: () => ensuring$1(original.stream, stopUpload) }
		});
	}).pipe(onError(() => stopUpload));
	switch (request.body._tag) {
		case "Raw":
		case "Uint8Array": return send(request.body.body);
		case "FormData": return send(request.body.formData);
		case "Stream":
			supportsStreamBody ??= detectStreamBodySupport();
			if (supportsStreamBody) {
				uploadController = new AbortController();
				const uploadSignal = AbortSignal.any([signal, uploadController.signal]);
				const stopped = callback((resume) => {
					const onAbort = () => resume(interrupt);
					if (uploadSignal.aborted) {
						onAbort();
						return;
					}
					uploadSignal.addEventListener("abort", onAbort, { once: true });
					return sync(() => uploadSignal.removeEventListener("abort", onAbort));
				});
				return flatMap(toReadableStreamEffect(interruptWhen(request.body.stream, stopped)), send);
			}
			if (fiber.getRef(StreamBodyFallback) === "error") return fail$1(new HttpClientError({ reason: new EncodeError({
				request,
				description: "Streaming request bodies are not supported in this runtime"
			}) }));
			return mkArrayBuffer(request.body.stream).pipe(mapError((cause) => new HttpClientError({ reason: new EncodeError({
				request,
				cause
			}) })), flatMap(send));
	}
	return send(void 0);
})));
const exporterList = (path) => Array$1(String$1, path).pipe(map$3((_) => _.map((_) => _.toLowerCase().trim()).filter((_) => _ !== "")));
const headersRecord = (path) => Record(String$1, StringFromUriComponent, path);
const headers = (signal) => headersRecord(`OTEL_EXPORTER_OTLP_${signal}_HEADERS`).pipe(orElse(() => headersRecord("OTEL_EXPORTER_OTLP_HEADERS")), withDefault(void 0));
const endpoint = (signal) => URL$1(`OTEL_EXPORTER_OTLP_${signal}_ENDPOINT`).pipe(orElse(() => URL$1("OTEL_EXPORTER_OTLP_ENDPOINT").pipe(map$3((url) => {
	const slash = url.pathname.endsWith("/") ? "" : "/";
	url.pathname += `${slash}v1/${signal.toLowerCase()}`;
	return url;
}))), withDefault(void 0));
const exporters = (signal) => exporterList(`OTEL_${signal}_EXPORTER`).pipe(withDefault([]));
const reasonAttribute = "effect.error.reason";
const reasonTag = (error) => {
	try {
		const tag = error.reason?._tag;
		return typeof tag === "string" ? tag : void 0;
	} catch {
		return;
	}
};
const maxResponseSize = 65536;
const readBody = (response) => suspend(() => {
	let size = 0;
	return mkUint8Array(map$4(response.stream, (chunk) => {
		size += chunk.length;
		if (size > maxResponseSize) throw new Error("Oversized OTLP response");
		return chunk;
	}));
});
const retryAfterDelay = (value) => {
	const retryAfter = value === void 0 ? void 0 : parseRetryAfter$1(value);
	if (retryAfter === void 0 || isFailure$1(retryAfter)) return succeed(seconds(5));
	return map(Clock, (clock) => retryAfterDelay$2(retryAfter.success, clock.currentTimeMillisUnsafe()));
};
const policy = forever.pipe(passthrough, addDelay(({ output: error }) => {
	if (isHttpClientError(error) && error.reason._tag === "StatusCodeError" && error.reason.response.status === 429) return retryAfterDelay(error.reason.response.headers["retry-after"]);
	return succeed(seconds(1));
}));
var Flusher = class extends Service()("effect/observability/OtlpExporter/Flusher") {};
const layerFlusher = sync$1(Flusher, () => {
	const registry = new Set();
	return {
		flush: suspend(() => {
			if (registry.size === 0) return void_$1;
			return forEach(registry, identity, {
				concurrency: "unbounded",
				discard: true
			});
		}),
		register: (run) => flatMap(Scope, (scope) => {
			registry.add(run);
			return addFinalizer(scope, sync(() => registry.delete(run)));
		})
	};
});
const make$7 = fnUntraced$1(function* (options) {
	const services = yield* context();
	const clock = get$3(services, Clock);
	const scope = get$3(services, Scope);
	const exportInterval = max(fromInputUnsafe(options.exportInterval), zero);
	const batchLimit = options.maxBatchSize === "disabled" ? 1e400 : normalizeNonEmpty(options.maxBatchSize);
	const maxQueueSize = options.maxQueueSize === void 0 || Number.isNaN(options.maxQueueSize) ? Number.isFinite(batchLimit) ? Math.max(2048, batchLimit) : 2048 : normalize(options.maxQueueSize);
	const concurrency = options.concurrency === "unbounded" ? 1e400 : options.concurrency === void 0 || Number.isNaN(options.concurrency) ? 4 : normalizeNonEmpty(options.concurrency);
	const client = get$3(services, HttpClient).pipe(filterStatusOk, tapError((error) => error.response ? ignoreCause(readBody(error.response)) : void_$1), transformResponse(provideService(TracerPropagationEnabled, false)), retryTransient({
		schedule: policy,
		times: 3
	}));
	const exporterUserAgent = `OTel-OTLP-Exporter-JavaScript-Effect-${options.label}/${getCurrentVersion()}`;
	const userHeaders = fromInput$1(options.headers);
	const userAgent = userHeaders["user-agent"];
	const headers = set(userHeaders, "user-agent", userAgent ? `${userAgent} ${exporterUserAgent}` : exporterUserAgent);
	const request = post(options.url, { headers });
	const exportsEmpty = options.maxBatchSize === "disabled" && options.exportEmpty === true;
	const queue = make$22();
	let disabledUntil = void 0;
	let closed = false;
	const isDisabled = () => {
		if (disabledUntil === void 0) return false;
		if (clock.currentTimeMillisUnsafe() < disabledUntil) return true;
		disabledUntil = void 0;
		return false;
	};
	const isStopped = () => closed || isDisabled();
	let requested = 0;
	let started = 0;
	const inFlight = new Map();
	const settled = () => closed ? 1e400 : inFlight.values().next().value ?? started;
	const waiters = new Set();
	const notifyWaiters = () => {
		const reached = settled();
		for (const waiter of waiters) if (reached >= waiter.target) {
			waiters.delete(waiter);
			waiter.resume(void_$1);
		}
	};
	const awaitSettled = (target) => callback((resume) => {
		if (settled() >= target) return resume(void_$1);
		const waiter = {
			target,
			resume
		};
		waiters.add(waiter);
		return sync(() => {
			waiters.delete(waiter);
		});
	});
	const armed = yield* make$23(exportsEmpty);
	const wake = yield* make$23();
	const warnPartialSuccess = (response) => readBody(response).pipe(flatMap((body) => {
		const ack = options.partialSuccess?.(body);
		return ack && (ack.rejected > 0 || ack.message) ? logWarning("OTLP partial success", ack) : void_$1;
	}), ignoreCause);
	const exportBatch = (items) => suspend(() => {
		const [body, onSuccess] = options.body(items);
		const batchRequest = setBody(request, body);
		return (options.compression === "gzip" ? compressBody(batchRequest, "gzip").pipe(flatMap(client.execute)) : client.execute(batchRequest)).pipe(tap(onSuccess), flatMap(warnPartialSuccess), withTracerEnabled(false));
	}).pipe(catchCause((cause) => {
		clear(queue);
		requested = started = Math.max(started, requested);
		if (isDisabled()) return void_$1;
		disabledUntil = clock.currentTimeMillisUnsafe() + 6e4;
		return logWarning("Disabling exporter for 60 seconds", cause);
	}), annotateLogs({
		package: "@effect/opentelemetry",
		module: options.label
	}));
	const canStart = () => inFlight.size < concurrency && !isStopped() && (requested > started || queue.length >= batchLimit);
	const workerLoop = withFiber((fiber) => {
		if (!canStart()) return void_$1;
		const items = takeN(queue, batchLimit);
		inFlight.set(fiber, started);
		started += exportsEmpty ? 1 : items.length;
		return exit(exportBatch(items)).pipe(ensuring(sync(() => {
			inFlight.delete(fiber);
			if (inFlight.size === 0 && !exportsEmpty && queue.length === 0 && armed.closeUnsafe()) wake.openUnsafe();
			notifyWaiters();
		})), andThen(workerLoop));
	});
	const runFork = runForkWith(services);
	const startWorkers = () => {
		while (canStart() && inFlight.has(runFork(workerLoop)));
	};
	const drain = suspend(() => {
		if (isStopped()) return awaitSettled(started);
		const target = started + (exportsEmpty ? 1 : queue.length);
		requested = Math.max(requested, target);
		startWorkers();
		return awaitSettled(target);
	});
	const timer = isFinite(exportInterval) ? runFork(gen(function* () {
		while (true) {
			wake.closeUnsafe();
			yield* armed.await;
			if (yield* race(as(sleep(exportInterval), true), as(wake.await, false))) yield* drain;
		}
	})) : void 0;
	yield* addFinalizer(scope, suspend(() => {
		timer?.interruptUnsafe();
		return drain.pipe(interruptible, timeoutOption(options.shutdownTimeout), andThen(sync(() => {
			closed = true;
			clear(queue);
			notifyWaiters();
			for (const fiber of inFlight.keys()) fiber.interruptUnsafe();
		})));
	}));
	yield* (yield* Flusher).register(drain);
	return { push(data) {
		if (isStopped()) return;
		if (queue.length >= maxQueueSize) {
			options.onDrop?.(1);
			return;
		}
		append$1(queue, data);
		if (queue.length >= batchLimit) startWorkers();
		else armed.openUnsafe();
	} };
});
const isBrowser = "window" in globalThis || "importScripts" in globalThis;
const make$6 = (options) => ({
	attributes: entriesToAttributes(Object.entries({
		"telemetry.sdk.name": "effect",
		"telemetry.sdk.language": isBrowser ? "webjs" : "nodejs",
		"telemetry.sdk.version": getCurrentVersion(),
		...options.attributes,
		...options.serviceName ? { "service.name": options.serviceName } : void 0,
		...options.serviceVersion ? { "service.version": options.serviceVersion } : void 0
	})),
	droppedAttributesCount: 0
});
const fromConfig = fnUntraced$1(function* (options) {
	const env = yield* Record(StringFromUriComponent, StringFromUriComponent, "OTEL_RESOURCE_ATTRIBUTES", {
		trim: true,
		keepEmptyValues: true
	}).pipe(withDefault(void 0));
	const serviceName = options?.serviceName ?? options?.attributes?.["service.name"] ?? (yield* schema(UndefinedOr(String$1), "OTEL_SERVICE_NAME")) ?? env?.["service.name"] ?? (yield* String$2("OTEL_SERVICE_NAME"));
	const serviceVersion = options?.serviceVersion ?? options?.attributes?.["service.version"] ?? (yield* schema(UndefinedOr(String$1), "OTEL_SERVICE_VERSION")) ?? env?.["service.version"];
	const attributes = {
		...env,
		...options?.attributes
	};
	delete attributes["service.name"];
	delete attributes["service.version"];
	return make$6({
		serviceName,
		serviceVersion,
		attributes
	});
}, orDie);
const serviceNameUnsafe = (resource) => {
	const serviceNameAttribute = resource.attributes.find((attr) => attr.key === "service.name");
	if (!serviceNameAttribute || !serviceNameAttribute.value.stringValue) throw new Error("Resource does not contain a service name");
	return serviceNameAttribute.value.stringValue;
};
const entriesToAttributes = (entries) => {
	const attributes = [];
	for (const [key, value] of entries) attributes.push({
		key,
		value: unknownToAttributeValue(value)
	});
	return attributes;
};
const int64Bound = 2 ** 63;
const unknownToAttributeValue = (value) => {
	if (Array.isArray(value)) return { arrayValue: { values: value.map(unknownToAttributeValue) } };
	switch (typeof value) {
		case "string": return { stringValue: value };
		case "bigint": return BigInt.asIntN(64, value) === value ? { intValue: String(value) } : { stringValue: String(value) };
		case "number": return Number.isInteger(value) && value >= -int64Bound && value < int64Bound ? { intValue: Number.isSafeInteger(value) ? value : String(BigInt(value)) } : { doubleValue: value };
		case "boolean": return { boolValue: value };
		default: return { stringValue: format(value) };
	}
};
var OtlpSerialization = class extends Service()("effect/observability/OtlpSerialization") {};
function jsonReplacer(key, value) {
	if (typeof value === "number" && !Number.isFinite(value)) return String(value);
	if (key === "bytesValue" && this[key] instanceof Uint8Array) return encode$1(this[key]);
	return value;
}
const jsonBody = (data) => {
	const json = JSON.stringify(data);
	return text(json.includes("null") || json.includes("\"bytesValue\":") ? JSON.stringify(data, jsonReplacer) : json, "application/json");
};
const layerJson = succeed$2(OtlpSerialization, {
	traces: (spans) => jsonBody(spans),
	metrics: (metrics) => jsonBody(metrics),
	logs: (logs) => jsonBody(logs),
	partialSuccess: (body) => {
		const ack = JSON.parse(new TextDecoder().decode(body)).partialSuccess;
		return {
			rejected: Number(ack?.rejectedSpans ?? ack?.rejectedDataPoints ?? ack?.rejectedLogRecords ?? 0),
			message: ack?.errorMessage ?? ""
		};
	}
});
const make$5 = fnUntraced$1(function* (options) {
	const serialization = yield* OtlpSerialization;
	const otelResource = yield* fromConfig(options.resource);
	const scope = {
		name: "effect",
		version: getCurrentVersion()
	};
	const exporter = yield* make$7({
		label: "OtlpLogger",
		url: options.url,
		headers: options.headers,
		compression: options.compression,
		maxBatchSize: options.maxBatchSize ?? 1e3,
		maxQueueSize: options.maxQueueSize,
		concurrency: options.concurrency,
		onDrop: options.onDrop,
		exportInterval: options.exportInterval ?? seconds(1),
		body: (data) => [serialization.logs({ resourceLogs: [{
			resource: otelResource,
			scopeLogs: [{
				scope,
				logRecords: data
			}]
		}] }), void_$1],
		partialSuccess: serialization.partialSuccess,
		shutdownTimeout: options.shutdownTimeout ?? seconds(3)
	});
	const opts = {
		excludeLogSpans: options.excludeLogSpans ?? false,
		clock: yield* Clock
	};
	return make$11((options) => {
		exporter.push(makeLogRecord(options, opts));
	});
});
const layer$5 = (options) => layer$7([make$5(options)], { mergeWithExisting: options.mergeWithExisting ?? true }).pipe(provideMerge(layerFlusher));
const layerFromConfig$3 = (options) => gen(function* () {
	const { disabled, endpoint: endpoint$3, exporters: exporters$3 } = yield* all$1({
		disabled: Boolean("OTEL_SDK_DISABLED").pipe(withDefault(false)),
		endpoint: endpoint("LOGS"),
		exporters: exporters("LOGS")
	});
	if (disabled || !endpoint$3 || !exporters$3.includes("otlp")) return layerFlusher;
	const { baseCompression, compression, baseTimeout, logsTimeout, exportTimeout, scheduleDelay, maxBatchSize, maxQueueSize } = yield* all$1({
		baseCompression: option$1(Literals(["gzip", "none"], "OTEL_EXPORTER_OTLP_COMPRESSION")),
		compression: option$1(Literals(["gzip", "none"], "OTEL_EXPORTER_OTLP_LOGS_COMPRESSION")),
		baseTimeout: option$1(Int("OTEL_EXPORTER_OTLP_TIMEOUT")),
		logsTimeout: option$1(Int("OTEL_EXPORTER_OTLP_LOGS_TIMEOUT")),
		exportTimeout: option$1(Int("OTEL_BLRP_EXPORT_TIMEOUT")),
		scheduleDelay: option$1(Int("OTEL_BLRP_SCHEDULE_DELAY")),
		maxBatchSize: option$1(Int("OTEL_BLRP_MAX_EXPORT_BATCH_SIZE")),
		maxQueueSize: option$1(Int("OTEL_BLRP_MAX_QUEUE_SIZE"))
	});
	const shutdownTimeout = firstSomeOf([
		logsTimeout,
		baseTimeout,
		exportTimeout
	]).pipe(map$1((_) => millis(_)));
	const exportInterval = map$1(scheduleDelay, (_) => millis(_));
	return layer$5({
		url: endpoint$3.toString(),
		resource: options?.resource,
		headers: options?.headers ?? (yield* headers("LOGS")),
		compression: getOrElse(firstSomeOf([compression, baseCompression]), () => "none"),
		exportInterval: getOrUndefined(exportInterval),
		maxBatchSize: getOrUndefined(maxBatchSize),
		maxQueueSize: getOrUndefined(maxQueueSize),
		concurrency: options?.concurrency,
		onDrop: options?.onDrop,
		shutdownTimeout: getOrUndefined(shutdownTimeout),
		excludeLogSpans: options?.excludeLogSpans,
		mergeWithExisting: options?.mergeWithExisting
	});
}).pipe(orDie, unwrap$3);
const nanosPerMilli = BigInt(1e6);
const makeLogRecord = (options, opts) => {
	const observedTime = opts.clock.currentTimeNanosUnsafe().toString();
	const eventMillis = options.date.getTime();
	const eventTime = (BigInt(eventMillis) * nanosPerMilli).toString();
	const attributes = { ...options.fiber.getRef(CurrentLogAnnotations) };
	attributes["effect.fiberId"] = options.fiber.id;
	if (!opts.excludeLogSpans) for (const [label, startTime] of options.fiber.getRef(CurrentLogSpans)) attributes[`effect.log_span.${label}`] = eventMillis - startTime;
	const errors = prettyErrors(options.cause, { includeCauseInStack: true });
	if (errors.length > 0) {
		attributes["exception.type"] = errors[0].name;
		attributes["exception.message"] = errors[0].message;
		attributes["exception.stacktrace"] = errors.map((error) => error.stack).join("\n");
		const reason = reasonTag(errors[0]);
		if (reason !== void 0) attributes[reasonAttribute] = reason;
	}
	const message = ensure(options.message);
	const logRecord = {
		severityNumber: logLevelToSeverityNumber(options.logLevel),
		severityText: options.logLevel,
		timeUnixNano: eventTime,
		observedTimeUnixNano: observedTime,
		attributes: entriesToAttributes(Object.entries(attributes)),
		body: unknownToAttributeValue(message.length === 1 ? message[0] : message),
		droppedAttributesCount: 0
	};
	const span = filterDisablePropagation(options.fiber.cache.span);
	if (isSome(span)) {
		logRecord.traceId = span.value.traceId.padStart(32, "0");
		logRecord.spanId = span.value.spanId;
	}
	return logRecord;
};
const logLevelToSeverityNumber = (logLevel) => {
	switch (logLevel) {
		case "Trace": return ESeverityNumber.SEVERITY_NUMBER_TRACE;
		case "Debug": return ESeverityNumber.SEVERITY_NUMBER_DEBUG;
		case "Info": return ESeverityNumber.SEVERITY_NUMBER_INFO;
		case "Warn": return ESeverityNumber.SEVERITY_NUMBER_WARN;
		case "Error": return ESeverityNumber.SEVERITY_NUMBER_ERROR;
		case "Fatal": return ESeverityNumber.SEVERITY_NUMBER_FATAL;
		default: return ESeverityNumber.SEVERITY_NUMBER_UNSPECIFIED;
	}
};
const ESeverityNumber = {
	SEVERITY_NUMBER_UNSPECIFIED: 0,
	SEVERITY_NUMBER_TRACE: 1,
	SEVERITY_NUMBER_TRACE2: 2,
	SEVERITY_NUMBER_TRACE3: 3,
	SEVERITY_NUMBER_TRACE4: 4,
	SEVERITY_NUMBER_DEBUG: 5,
	SEVERITY_NUMBER_DEBUG2: 6,
	SEVERITY_NUMBER_DEBUG3: 7,
	SEVERITY_NUMBER_DEBUG4: 8,
	SEVERITY_NUMBER_INFO: 9,
	SEVERITY_NUMBER_INFO2: 10,
	SEVERITY_NUMBER_INFO3: 11,
	SEVERITY_NUMBER_INFO4: 12,
	SEVERITY_NUMBER_WARN: 13,
	SEVERITY_NUMBER_WARN2: 14,
	SEVERITY_NUMBER_WARN3: 15,
	SEVERITY_NUMBER_WARN4: 16,
	SEVERITY_NUMBER_ERROR: 17,
	SEVERITY_NUMBER_ERROR2: 18,
	SEVERITY_NUMBER_ERROR3: 19,
	SEVERITY_NUMBER_ERROR4: 20,
	SEVERITY_NUMBER_FATAL: 21,
	SEVERITY_NUMBER_FATAL2: 22,
	SEVERITY_NUMBER_FATAL3: 23,
	SEVERITY_NUMBER_FATAL4: 24
};
const make$4 = fnUntraced$1(function* (options) {
	const clock = yield* Clock;
	const serialization = yield* OtlpSerialization;
	const startTimeNanos = yield* clock.currentTimeNanos;
	const temporality = options.temporality ?? "cumulative";
	const resource = yield* fromConfig(options.resource);
	const metricsScope = { name: serviceNameUnsafe(resource) };
	const services = yield* context();
	let previous = makeDeltaState(startTimeNanos);
	const makeBody = () => {
		const nowNanos = clock.currentTimeNanosUnsafe();
		const delta = temporality === "delta" ? {
			previous,
			next: makeDeltaState(nowNanos)
		} : void 0;
		const metrics = makeMetrics(snapshotUnsafe(services), startTimeNanos, nowNanos, delta);
		return [serialization.metrics({ resourceMetrics: [{
			resource,
			scopeMetrics: [{
				scope: metricsScope,
				metrics
			}]
		}] }), delta ? sync(() => {
			previous = delta.next;
		}) : void_$1];
	};
	yield* make$7({
		label: "OtlpMetrics",
		url: options.url,
		headers: options.headers,
		compression: options.compression,
		maxBatchSize: "disabled",
		concurrency: 1,
		exportEmpty: true,
		exportInterval: options.exportInterval ?? seconds(10),
		body: makeBody,
		partialSuccess: serialization.partialSuccess,
		shutdownTimeout: options.shutdownTimeout ?? seconds(3)
	});
});
const layer$4 = (options) => effectDiscard(make$4(options)).pipe(provideMerge(layerFlusher));
const layerFromConfig$2 = (options) => gen(function* () {
	const { disabled, endpoint: endpoint$2, exporters: exporters$2 } = yield* all$1({
		disabled: Boolean("OTEL_SDK_DISABLED").pipe(withDefault(false)),
		endpoint: endpoint("METRICS"),
		exporters: exporters("METRICS")
	});
	if (disabled || !endpoint$2 || !exporters$2.includes("otlp")) return layerFlusher;
	const { baseCompression, compression, baseTimeout, metricsTimeout, exportTimeout, exportInterval, temporalityPreference } = yield* all$1({
		baseCompression: option$1(Literals(["gzip", "none"], "OTEL_EXPORTER_OTLP_COMPRESSION")),
		compression: option$1(Literals(["gzip", "none"], "OTEL_EXPORTER_OTLP_METRICS_COMPRESSION")),
		baseTimeout: option$1(Int("OTEL_EXPORTER_OTLP_TIMEOUT")),
		metricsTimeout: option$1(Int("OTEL_EXPORTER_OTLP_METRICS_TIMEOUT")),
		exportTimeout: option$1(Int("OTEL_METRIC_EXPORT_TIMEOUT")),
		exportInterval: option$1(Int("OTEL_METRIC_EXPORT_INTERVAL").pipe(map$3(millis))),
		temporalityPreference: option$1(Literals(["delta", "cumulative"], "OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE"))
	});
	const shutdownTimeout = firstSomeOf([
		metricsTimeout,
		baseTimeout,
		exportTimeout
	]).pipe(map$1((_) => millis(_)));
	return layer$4({
		url: endpoint$2.toString(),
		resource: options?.resource,
		headers: options?.headers ?? (yield* headers("METRICS")),
		compression: getOrElse(firstSomeOf([compression, baseCompression]), () => "none"),
		exportInterval: getOrUndefined(exportInterval),
		shutdownTimeout: getOrUndefined(shutdownTimeout),
		temporality: getOrUndefined(temporalityPreference)
	});
}).pipe(orDie, unwrap$3);
const makeDeltaState = (time) => ({
	time,
	counters: new Map(),
	histograms: new Map(),
	frequencies: new Map()
});
const makeMetrics = (snapshot, startTimeNanos, nowNanos, delta) => {
	const startTime = String(startTimeNanos);
	const nowTime = String(nowNanos);
	const metricData = [];
	const metricDataByName = new Map();
	const addMetricData = (data) => {
		metricData.push(data);
		metricDataByName.set(data.name, data);
	};
	const aggregationTemporalityEnum = delta ? EAggregationTemporality.AGGREGATION_TEMPORALITY_DELTA : EAggregationTemporality.AGGREGATION_TEMPORALITY_CUMULATIVE;
	const intervalStartTime = delta ? String(delta.previous.time) : startTime;
	for (let i = 0, len = snapshot.length; i < len; i++) {
		const state = snapshot[i];
		const unit = toUcumUnit(state.attributes?.unit ?? state.attributes?.time_unit);
		const attributes = state.attributes ? entriesToAttributes(Object.entries(state.attributes)) : [];
		const metricKey = makeMetricKey(state.id, state.attributes);
		switch (state.type) {
			case "Counter": {
				const currentCount = state.state.count;
				let reportValue = currentCount;
				if (delta) {
					const previousCount = delta.previous.counters.get(metricKey);
					if (previousCount !== void 0) {
						if (typeof currentCount === "bigint" && typeof previousCount === "bigint") {
							reportValue = currentCount - previousCount;
							if (state.state.incremental && reportValue < BigInt(0)) reportValue = currentCount;
						} else {
							const curr = Number(currentCount);
							reportValue = curr - Number(previousCount);
							if (state.state.incremental && reportValue < 0) reportValue = curr;
						}
					}
					delta.next.counters.set(metricKey, currentCount);
				}
				const dataPoint = {
					attributes,
					startTimeUnixNano: intervalStartTime,
					timeUnixNano: nowTime
				};
				if (typeof reportValue === "bigint") dataPoint.asInt = bigintToInt64(reportValue);
				else dataPoint.asDouble = reportValue;
				if (metricDataByName.has(state.id)) metricDataByName.get(state.id).sum.dataPoints.push(dataPoint);
				else addMetricData({
					name: state.id,
					description: state.description,
					unit,
					sum: {
						aggregationTemporality: aggregationTemporalityEnum,
						isMonotonic: state.state.incremental,
						dataPoints: [dataPoint]
					}
				});
				break;
			}
			case "Gauge": {
				const dataPoint = {
					attributes,
					startTimeUnixNano: startTime,
					timeUnixNano: nowTime
				};
				if (typeof state.state.value === "bigint") dataPoint.asInt = bigintToInt64(state.state.value);
				else dataPoint.asDouble = state.state.value;
				if (metricDataByName.has(state.id)) metricDataByName.get(state.id).gauge.dataPoints.push(dataPoint);
				else addMetricData({
					name: state.id,
					description: state.description,
					unit,
					gauge: { dataPoints: [dataPoint] }
				});
				break;
			}
			case "Histogram": {
				const currentBuckets = {
					boundaries: [],
					counts: []
				};
				let prev = 0;
				for (const [boundary, value] of state.state.buckets) {
					if (boundary === Number.POSITIVE_INFINITY) break;
					currentBuckets.boundaries.push(boundary);
					currentBuckets.counts.push(value - prev);
					prev = value;
				}
				currentBuckets.counts.push(state.state.count - prev);
				let reportCount = state.state.count;
				let reportSum = state.state.sum;
				let reportBucketCounts = currentBuckets.counts;
				let reportExtrema = true;
				if (delta) {
					const previousState = delta.previous.histograms.get(metricKey);
					if (previousState !== void 0) {
						reportCount = state.state.count - previousState.count;
						reportSum = state.state.sum - previousState.sum;
						reportBucketCounts = currentBuckets.counts.map((c, i) => Math.max(0, c - (previousState.bucketCounts[i] ?? 0)));
						reportExtrema = false;
					}
					delta.next.histograms.set(metricKey, {
						count: state.state.count,
						sum: state.state.sum,
						bucketCounts: currentBuckets.counts.slice()
					});
				}
				const dataPoint = {
					attributes,
					startTimeUnixNano: intervalStartTime,
					timeUnixNano: nowTime,
					count: reportCount,
					...reportExtrema ? {
						min: state.state.min,
						max: state.state.max
					} : void 0,
					sum: reportSum,
					bucketCounts: reportBucketCounts,
					explicitBounds: currentBuckets.boundaries
				};
				if (metricDataByName.has(state.id)) metricDataByName.get(state.id).histogram.dataPoints.push(dataPoint);
				else addMetricData({
					name: state.id,
					description: state.description,
					unit,
					histogram: {
						aggregationTemporality: aggregationTemporalityEnum,
						dataPoints: [dataPoint]
					}
				});
				break;
			}
			case "Frequency": {
				const dataPoints = [];
				const currentOccurrences = new Map();
				for (const [freqKey, value] of state.state.occurrences) {
					currentOccurrences.set(freqKey, value);
					let reportValue = value;
					if (delta) {
						const previousOccurrences = delta.previous.frequencies.get(metricKey);
						if (previousOccurrences !== void 0) {
							const previousValue = previousOccurrences.get(freqKey) ?? 0;
							reportValue = Math.max(0, value - previousValue);
						}
					}
					dataPoints.push({
						attributes: [...attributes, {
							key: "key",
							value: { stringValue: freqKey }
						}],
						startTimeUnixNano: intervalStartTime,
						timeUnixNano: nowTime,
						asInt: reportValue
					});
				}
				if (delta) delta.next.frequencies.set(metricKey, currentOccurrences);
				if (metricDataByName.has(state.id)) metricDataByName.get(state.id).sum.dataPoints.push(...dataPoints);
				else addMetricData({
					name: state.id,
					description: state.description,
					unit,
					sum: {
						aggregationTemporality: aggregationTemporalityEnum,
						isMonotonic: true,
						dataPoints
					}
				});
				break;
			}
			case "Summary": {
				const dataPoint = {
					attributes,
					startTimeUnixNano: startTime,
					timeUnixNano: nowTime,
					count: state.state.count,
					sum: state.state.sum,
					quantileValues: state.state.quantiles.flatMap(([quantile, value]) => value === void 0 ? [] : [{
						quantile,
						value
					}])
				};
				if (metricDataByName.has(state.id)) metricDataByName.get(state.id).summary.dataPoints.push(dataPoint);
				else addMetricData({
					name: state.id,
					description: state.description,
					unit,
					summary: { dataPoints: [dataPoint] }
				});
				break;
			}
		}
	}
	return metricData;
};
const makeMetricKey = (id, attributes) => {
	if (attributes === void 0 || Object.keys(attributes).length === 0) return id;
	const sortedEntries = Object.entries(attributes).sort((a, b) => a[0].localeCompare(b[0]));
	return `${id}:${JSON.stringify(sortedEntries)}`;
};
const ucumUnits = new Map([
	["nanoseconds", "ns"],
	["microseconds", "us"],
	["milliseconds", "ms"],
	["seconds", "s"],
	["bytes", "By"]
]);
const toUcumUnit = (unit = "") => ucumUnits.get(unit) ?? unit;
const bigintToInt64 = (value) => Number.isSafeInteger(Number(value)) ? Number(value) : value.toString();
const EAggregationTemporality = {
	AGGREGATION_TEMPORALITY_UNSPECIFIED: 0,
	AGGREGATION_TEMPORALITY_DELTA: 1,
	AGGREGATION_TEMPORALITY_CUMULATIVE: 2
};
const make$3 = fnUntraced$1(function* (options) {
	const otelResource = yield* fromConfig(options.resource);
	const serialization = yield* OtlpSerialization;
	const scope = {
		name: "effect",
		version: getCurrentVersion()
	};
	const exporter = yield* make$7({
		label: "OtlpTracer",
		url: options.url,
		headers: options.headers,
		compression: options.compression,
		exportInterval: options.exportInterval ?? seconds(5),
		maxBatchSize: options.maxBatchSize ?? 1e3,
		maxQueueSize: options.maxQueueSize,
		concurrency: options.concurrency,
		onDrop: options.onDrop,
		body(spans) {
			const data = { resourceSpans: [{
				resource: otelResource,
				scopeSpans: [{
					scope,
					spans
				}]
			}] };
			return [serialization.traces(data), void_$1];
		},
		partialSuccess: serialization.partialSuccess,
		shutdownTimeout: options.shutdownTimeout ?? seconds(3)
	});
	return makeWith$1({
		onEnd: exporter.push,
		sampler: options.sampler,
		context: options.context
	});
});
const makeWith$1 = (options) => {
	function exportFn(span) {
		if (!span.sampled) return;
		options.onEnd(makeOtlpSpan(span));
	}
	const sampler = options.sampler;
	const parentBased = sampler?.parentBased ?? true;
	const isSampled = sampler === void 0 ? void 0 : (span) => {
		if (parentBased && isSome(span.parent)) return span.parent.value.sampled;
		if (sampler.ratio >= 1) return true;
		if (sampler.ratio <= 0) return false;
		const randomness = Number(`0x${span.traceId.slice(-14, -1)}`);
		return Number.isNaN(randomness) || randomness >= (1 - sampler.ratio) * 2 ** 52;
	};
	return make$21({
		span(options) {
			return new SpanImpl(options, exportFn, isSampled);
		},
		context: options.context ? function(primitive, fiber) {
			if (fiber.cache.span === void 0) return primitive["~effect/Effect/evaluate"](fiber);
			return options.context(primitive, fiber.cache.span);
		} : void 0
	});
};
const layer$3 = flow(make$3, effect(Tracer), provideMerge(layerFlusher));
const layerFromConfig$1 = (options) => gen(function* () {
	const { disabled, endpoint: endpoint$1, exporters: exporters$1 } = yield* all$1({
		disabled: Boolean("OTEL_SDK_DISABLED").pipe(withDefault(false)),
		endpoint: endpoint("TRACES"),
		exporters: exporters("TRACES")
	});
	if (disabled || !endpoint$1 || !exporters$1.includes("otlp")) return layerFlusher;
	const { baseCompression, compression, baseTimeout, tracesTimeout, exportTimeout, scheduleDelay, maxBatchSize, maxQueueSize, samplerName } = yield* all$1({
		baseCompression: option$1(Literals(["gzip", "none"], "OTEL_EXPORTER_OTLP_COMPRESSION")),
		compression: option$1(Literals(["gzip", "none"], "OTEL_EXPORTER_OTLP_TRACES_COMPRESSION")),
		baseTimeout: option$1(Int("OTEL_EXPORTER_OTLP_TIMEOUT")),
		tracesTimeout: option$1(Int("OTEL_EXPORTER_OTLP_TRACES_TIMEOUT")),
		exportTimeout: option$1(Int("OTEL_BSP_EXPORT_TIMEOUT")),
		scheduleDelay: option$1(Int("OTEL_BSP_SCHEDULE_DELAY").pipe(map$3(millis))),
		maxBatchSize: option$1(Int("OTEL_BSP_MAX_EXPORT_BATCH_SIZE")),
		maxQueueSize: option$1(Int("OTEL_BSP_MAX_QUEUE_SIZE")),
		samplerName: option$1(Literals([
			"always_on",
			"always_off",
			"traceidratio",
			"parentbased_always_on",
			"parentbased_always_off",
			"parentbased_traceidratio"
		], "OTEL_TRACES_SAMPLER"))
	});
	const sampler = isNone(samplerName) ? void 0 : {
		ratio: samplerName.value.endsWith("traceidratio") ? yield* schema(Finite.check(isBetween({
			minimum: 0,
			maximum: 1
		})), "OTEL_TRACES_SAMPLER_ARG").pipe(withDefault(1)) : samplerName.value.endsWith("always_on") ? 1 : 0,
		parentBased: samplerName.value.startsWith("parentbased_")
	};
	const shutdownTimeout = firstSomeOf([
		tracesTimeout,
		baseTimeout,
		exportTimeout
	]).pipe(map$1((_) => millis(_)));
	return layer$3({
		url: endpoint$1.toString(),
		resource: options?.resource,
		headers: options?.headers ?? (yield* headers("TRACES")),
		compression: getOrElse(firstSomeOf([compression, baseCompression]), () => "none"),
		exportInterval: getOrUndefined(scheduleDelay),
		maxBatchSize: getOrUndefined(maxBatchSize),
		maxQueueSize: getOrUndefined(maxQueueSize),
		concurrency: options?.concurrency,
		onDrop: options?.onDrop,
		context: options?.context,
		shutdownTimeout: getOrUndefined(shutdownTimeout),
		sampler
	});
}).pipe(orDie, unwrap$3);
var SpanImpl = class {
	_tag = "Span";
	name;
	parent;
	annotations;
	links;
	kind;
	sampled;
	export;
	status;
	_traceId = void 0;
	_spanId = void 0;
	_attributes = void 0;
	_events = void 0;
	constructor(options, exportFn, isSampled) {
		this.name = options.name;
		this.parent = options.parent;
		this.annotations = options.annotations;
		this.links = options.links;
		this.kind = options.kind;
		this.export = exportFn;
		this.sampled = options.sampled && (isSampled === void 0 || isSampled(this));
		this.status = {
			_tag: "Started",
			startTime: options.startTime
		};
	}
	get traceId() {
		return this._traceId ??= isSome(this.parent) ? this.parent.value.traceId : random(32);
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
			startTime: this.status.startTime,
			endTime,
			exit
		};
		this.export(this);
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
			attributes
		]);
	}
	addLinks(links) {
		if (this.status._tag === "Ended") return;
		this.links.push(...links);
	}
};
const makeOtlpSpan = (self) => {
	const status = self.status;
	const attributes = self._attributes === void 0 ? [] : entriesToAttributes(self._attributes);
	const events = [];
	if (self._events !== void 0) for (let i = 0; i < self._events.length; i++) {
		const [name, startTime, attributes] = self._events[i];
		events.push({
			name,
			timeUnixNano: String(startTime),
			attributes: attributes ? entriesToAttributes(Object.entries(attributes)) : [],
			droppedAttributesCount: 0
		});
	}
	let otelStatus;
	if (status.exit._tag === "Success") otelStatus = { code: StatusCode.Unset };
	else if (hasInterruptsOnly(status.exit.cause)) {
		otelStatus = { code: StatusCode.Unset };
		attributes.push({
			key: "effect.fiber.interrupted",
			value: { boolValue: true }
		});
	} else {
		const errors = prettyErrors(status.exit.cause, { includeCauseInStack: true });
		otelStatus = errors.length > 0 ? {
			code: StatusCode.Error,
			message: errors[0].message
		} : { code: StatusCode.Unset };
		for (const error of errors) {
			const exceptionAttributes = [
				{
					"key": "exception.type",
					"value": { "stringValue": error.name }
				},
				{
					"key": "exception.message",
					"value": { "stringValue": error.message }
				},
				{
					"key": "exception.stacktrace",
					"value": { "stringValue": error.stack ?? "No stack trace available" }
				}
			];
			const reason = reasonTag(error);
			if (reason !== void 0) exceptionAttributes.push({
				key: reasonAttribute,
				value: { stringValue: reason }
			});
			events.push({
				name: "exception",
				timeUnixNano: String(status.endTime),
				droppedAttributesCount: 0,
				attributes: exceptionAttributes
			});
		}
	}
	const links = [];
	for (let i = 0; i < self.links.length; i++) {
		const link = self.links[i];
		links.push({
			traceId: link.span.traceId.padStart(32, "0"),
			spanId: link.span.spanId,
			attributes: entriesToAttributes(Object.entries(link.attributes)),
			droppedAttributesCount: 0
		});
	}
	return {
		traceId: self.traceId.padStart(32, "0"),
		spanId: self.spanId,
		parentSpanId: isSome(self.parent) ? self.parent.value.spanId : void 0,
		name: self.name,
		kind: SpanKind[self.kind],
		startTimeUnixNano: String(status.startTime),
		endTimeUnixNano: String(status.endTime),
		attributes,
		droppedAttributesCount: 0,
		events,
		droppedEventsCount: 0,
		status: otelStatus,
		links,
		droppedLinksCount: 0
	};
};
const StatusCode = {
	Unset: 0,
	Ok: 1,
	Error: 2
};
const SpanKind = {
	unspecified: 0,
	internal: 1,
	server: 2,
	client: 3,
	producer: 4,
	consumer: 5
};
const layerFromConfig = (options) => mergeAll(layerFromConfig$3({
	resource: options?.resource,
	headers: options?.headers,
	concurrency: options?.concurrency,
	onDrop: options?.onDrop,
	excludeLogSpans: options?.loggerExcludeLogSpans,
	mergeWithExisting: options?.loggerMergeWithExisting
}), layerFromConfig$2({
	resource: options?.resource,
	headers: options?.headers
}), layerFromConfig$1({
	resource: options?.resource,
	headers: options?.headers,
	concurrency: options?.concurrency,
	onDrop: options?.onDrop,
	context: options?.tracerContext
}));
const ExitCode = nominal();
const ProcessId = nominal();
const HandleTypeId = "~effect/process/ChildProcessSpawner/ChildProcessHandle";
const HandleProto = {
	[HandleTypeId]: HandleTypeId,
	...BaseProto,
	toJSON() {
		return {
			_id: "ChildProcessHandle",
			pid: this.pid
		};
	}
};
const makeHandle = (params) => Object.setPrototypeOf({ ...params }, HandleProto);
const make$2 = (spawn) => {
	const streamString = (command, options) => spawn(command).pipe(map((handle) => decodeText(options?.includeStderr === true ? handle.all : drainFork(handle.stdout, handle.stderr))), unwrap$4);
	const streamLines = (command, options) => splitLines(streamString(command, options));
	return ChildProcessSpawner.of({
		spawn,
		exitCode: (command) => scoped(flatMap(spawn(command), (handle) => raceFirst(handle.exitCode, andThen(runDrain(handle.all), never)))),
		streamString,
		streamLines,
		lines: (command, options) => runCollect(streamLines(command, options)),
		string: (command, options) => mkString(streamString(command, options))
	});
};
var ChildProcessSpawner = class extends Service()("effect/process/ChildProcessSpawner") {};
var CommandLineError = class extends TaggedError("CommandLineError") {};
const display = (words, options) => {
	if (words.length === 0) return "";
	const format = options?.format ?? "posix";
	return joinWords(format, words.map((word, i) => isRedacted(word) ? "<redacted>" : escapeControlCharacters(quoteWord(format, word, i === 0))));
};
const template = (strings, ...expressions) => {
	const index = strings.findIndex((text) => text === void 0);
	if (index !== -1) return fail(new CommandLineError({
		reason: "InvalidEscape",
		message: `Template part ${index} contains an invalid escape sequence`
	}));
	return parseTemplate$1(strings, expressions);
};
const unwrap$1 = (item) => isRedacted(item) ? value(item) : String(item);
const toWord = (item) => isRedacted(item) ? item : String(item);
const reservedWords = new Set([
	"!",
	"{",
	"}",
	"and",
	"begin",
	"case",
	"coproc",
	"do",
	"done",
	"elif",
	"else",
	"end",
	"esac",
	"fi",
	"for",
	"foreach",
	"function",
	"if",
	"in",
	"nocorrect",
	"not",
	"or",
	"repeat",
	"select",
	"switch",
	"then",
	"time",
	"until",
	"while"
]);
const quoteWord = (format, value, program) => {
	switch (format) {
		case "posix": return program && reservedWords.has(value) ? `'${value}'` : quotePosix(value);
		case "powershell": return quotePowerShell(value);
		case "windows": return program && !value.includes("\"") ? quoteWindowsProgram(value) : quoteWindowsArgument(value);
	}
};
const joinWords = (format, quoted) => format === "powershell" ? `& ${quoted.join(" ")}` : quoted.join(" ");
const posixSafe = /^[A-Za-z0-9_@+:,./-]+$/;
const quotePosix = (value) => posixSafe.test(value) ? value : `'${value.replace(/['\\]/g, (char) => `'\\${char}'`)}'`;
const quotePowerShell = (value) => `'${value.replace(/['\u2018\u2019\u201A\u201B]/g, "$&$&")}'`;
const windowsNeedsQuotes = /[ \t\n\v"]/;
const quoteWindowsArgument = (value) => {
	if (value.length > 0 && !windowsNeedsQuotes.test(value)) return value;
	let out = "\"";
	let backslashes = 0;
	for (const char of value) if (char === "\\") backslashes++;
	else if (char === "\"") {
		out += "\\".repeat(backslashes * 2 + 1) + "\"";
		backslashes = 0;
	} else {
		out += "\\".repeat(backslashes) + char;
		backslashes = 0;
	}
	return out + "\\".repeat(backslashes * 2) + "\"";
};
const quoteWindowsProgram = (value) => value.length > 0 && !/[ \t]/.test(value) ? value : `"${value}"`;
const controlCharacters = /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g;
const controlEscapes = {
	"\n": "\\n",
	"\r": "\\r",
	"	": "\\t"
};
const escapeControlCharacters = (value) => value.replace(controlCharacters, (char) => controlEscapes[char] ?? `\\u${char.charCodeAt(0).toString(16).padStart(4, "0")}`);
const operators = "|&;<>()";
const globs = "*?[";
const expansionStart = /[A-Za-z_0-9{(@*#?$!'"-]/;
const quotedExpansionStart = /[A-Za-z_0-9{(@*#?$!-]/;
const assignmentName = /^[A-Za-z_][A-Za-z0-9_]*\+?$/;
const isBlank = (char) => char === " " || char === "	" || char === "\n";
const unsupportedSyntax = (char, next, wordStart) => {
	if (operators.includes(char)) return `The operator "${char}" needs a shell`;
	if (char === "`") return "Command substitution needs a shell";
	if (char === "$" && next !== void 0 && expansionStart.test(next)) return `The expansion "$${next}" needs a shell`;
	if (globs.includes(char)) return `The glob character "${char}" needs a shell`;
	if (!wordStart) return void 0;
	if (char === "#") return "A comment needs a shell";
	if (char === "~") return "Tilde expansion needs a shell";
	if (char === "=" && next !== void 0 && !isBlank(next)) return "A leading \"=\" is expanded by zsh";
};
const parseTemplate$1 = (texts, values) => {
	const words = [];
	let word = [];
	let plain = true;
	let braceDepth = 0;
	let quote = void 0;
	let quotePart = 0;
	let part = 0;
	const error = (reason, message, at = part) => fail(new CommandLineError({
		reason,
		message: `${message} in template part ${at}`
	}));
	const endWord = () => {
		if (word.length === 0) return;
		const value = word.map(unwrap$1).join("");
		words.push(word.length === 1 && isRedacted(word[0]) ? word[0] : word.some(isRedacted) ? make$17(value) : value);
		word = [];
		plain = true;
		braceDepth = 0;
	};
	const scan = (text) => {
		for (let i = 0; i < text.length; i++) {
			const char = text[i];
			const next = text[i + 1];
			if (quote === "'") {
				if (char === "'") quote = void 0;
				else word.push(char);
			} else if (quote === "\"") {
				if (char === "\"") quote = void 0;
				else if (char === "\\" && next !== void 0 && "$`\"\\\n".includes(next)) {
					if (next !== "\n") word.push(next);
					i++;
				} else if (char === "`") return error("UnsupportedSyntax", "Command substitution needs a shell");
				else if (char === "$" && next !== void 0 && quotedExpansionStart.test(next)) return error("UnsupportedSyntax", `The expansion "$${next}" needs a shell`);
				else word.push(char);
			} else if (isBlank(char)) endWord();
			else if (char === "\\") {
				if (next === void 0) return error("InvalidEscape", "A trailing backslash escapes nothing");
				if (next !== "\n") {
					word.push(next);
					plain = false;
				}
				i++;
			} else if (char === "'" || char === "\"") {
				quote = char;
				quotePart = part;
				word.push("");
				plain = false;
			} else {
				const unsupported = unsupportedSyntax(char, next, word.length === 0);
				if (unsupported !== void 0) return error("UnsupportedSyntax", unsupported);
				if (char === "{") braceDepth++;
				else if (char === "}") {
					if (braceDepth > 0) braceDepth--;
				} else if (braceDepth > 0 && (char === "," || char === "." && next === ".")) return error("UnsupportedSyntax", "Brace expansion needs a shell");
				else if (char === "=" && words.length === 0 && plain && assignmentName.test(word.join(""))) return error("UnsupportedSyntax", "A variable assignment needs a shell");
				word.push(char);
			}
		}
	};
	for (; part < texts.length; part++) {
		const failure = scan(texts[part]);
		if (failure !== void 0) return failure;
		if (part === values.length) break;
		const expression = values[part];
		if (Array.isArray(expression)) {
			const after = texts[part + 1][0];
			if (word.length > 0 || (after === void 0 ? part + 1 < values.length : !isBlank(after))) return error("UnsupportedSyntax", "An interpolated array must be a separate argument");
			for (const item of expression) words.push(toWord(item));
		} else {
			word.push(toWord(expression));
			plain = false;
		}
	}
	if (quote !== void 0) return error("UnterminatedQuote", "The quote is not closed", quotePart);
	endWord();
	return succeed$1(words);
};
const TypeId = "~effect/process/ChildProcess";
const Proto = {
	...Prototype({
		label: "Command",
		evaluate(fiber) {
			return getUnsafe(fiber.context, ChildProcessSpawner).spawn(this);
		}
	}),
	[TypeId]: TypeId
};
const isCommand = (u) => hasProperty(u, TypeId);
const isPipedCommand = (command) => command._tag === "PipedCommand";
const makeStandardCommand = (command, args, options) => Object.assign(Object.create(Proto), {
	_tag: "StandardCommand",
	command,
	args,
	options
});
const makePipedCommand = (left, right, options = {}) => Object.assign(Object.create(Proto), {
	_tag: "PipedCommand",
	left,
	right,
	options
});
const make$1 = function make(...args) {
	if (isTemplateString(args[0])) {
		const [templates, ...expressions] = args;
		const [command, cmdArgs] = parseTemplate(templates, expressions);
		return makeStandardCommand(command, cmdArgs, {});
	}
	if (typeof args[0] === "object" && !Array.isArray(args[0]) && !isTemplateString(args[0])) {
		const options = args[0];
		return function(templates, ...expressions) {
			if (options.shell !== void 0 && options.shell !== false) return makeStandardCommand(shellScript(templates, expressions), [], options);
			const [command, cmdArgs] = parseTemplate(templates, expressions);
			return makeStandardCommand(command, cmdArgs, options);
		};
	}
	if (typeof args[0] === "string" && !Array.isArray(args[1])) {
		const [command, options = {}] = args;
		return makeStandardCommand(command, [], options);
	}
	const [command, cmdArgs = [], options = {}] = args;
	return makeStandardCommand(command, cmdArgs, options);
};
const pipeTo = dual((args) => isCommand(args[0]) && isCommand(args[1]), (self, that, options) => makePipedCommand(self, that, options ?? {}));
const isTemplateString = (u) => Array.isArray(u) && "raw" in u && Array.isArray(u.raw);
const parseFdName = (name) => {
	const match = /^fd(\d+)$/.exec(name);
	if (match === null) return void 0;
	const fd = parseInt(match[1], 10);
	return fd >= 3 ? fd : void 0;
};
const fdName = (fd) => `fd${fd}`;
const parseTemplate = (templates, expressions) => {
	const [program = "", ...args] = getOrThrow(template(templates, ...expressions));
	if (typeof program !== "string") throw new CommandLineError({
		reason: "InvalidArgument",
		message: "The program name of a command cannot be Redacted"
	});
	return [program, args];
};
const shellScript = (templates, expressions) => {
	if (expressions.length > 0) throw new CommandLineError({
		reason: "UnsupportedSyntax",
		message: "A shell template cannot interpolate values; build the script with CommandLine.quote"
	});
	const script = templates[0];
	if (script === void 0) throw new CommandLineError({
		reason: "InvalidEscape",
		message: "Template part 0 contains an invalid escape sequence"
	});
	return script;
};
const TallyFields = (() => Struct({
	library: String$1,
	version: String$1,
	kind: String$1,
	name: String$1,
	calls: Finite
}))();
const TallyList = (() => ArraySchema(TallyFields))();
const SPOOL_ENV = "USAGE_METER_SPOOL";
const ManifestFields = (() => Struct({
	name: String$1,
	version: String$1
}))();
const decodeManifest = (() => decodeUnknownOption(fromJsonString(ManifestFields)))();
const encodeTallies = (() => encodeEffect(fromJsonString(TallyList)))();
const packageJsonAbove = (() => liftThrowable((directory) => findPackageJSON(pathToFileURL(`${directory}/`))))();
const manifestIn = (file) => FileSystem.pipe(flatMap((fs) => fs.readFileString(file)), option, map(flatMap$1(decodeManifest)));
const manifestAbove = (directory) => gen(function* manifestAboveDirectory() {
	const path = yield* Path;
	const file = flatMap$1(packageJsonAbove(directory), fromNullishOr);
	if (isNone(file)) return none();
	const found = yield* manifestIn(file.value);
	const parent = path.dirname(path.dirname(file.value));
	if (isSome(found) || parent === path.dirname(file.value)) return found;
	return yield* manifestAbove(parent);
});
const tallyOf = ({ moduleUrl, kind, name, calls }) => gen(function* tallyOfSeen() {
	const path = yield* Path;
	const file = yield* path.fromFileUrl(new URL(moduleUrl)).pipe(option);
	if (isNone(file)) return none();
	const manifest = yield* manifestAbove(path.dirname(file.value));
	return pipe(manifest, map$1(({ name: library, version }) => ({
		library,
		version,
		kind,
		name,
		calls
	})));
});
const written$1 = (seen) => gen(function* writeSpool() {
	const store = yield* KeyValueStore;
	const tallies = yield* forEach(seen, tallyOf, { concurrency: "unbounded" }).pipe(map(getSomes));
	const text = yield* encodeTallies(tallies);
	const suffix = yield* nextInt;
	yield* store.set(`${String(process.pid)}-${String(suffix)}`, text);
}).pipe(ignore);
const taggedError = (() => TaggedError$1)();
var NodeServicesMissing = class extends (() => taggedError()("NodeServicesMissing", { message: String$1 }))() {};
const nodeServices = (spool) => tryPromise({
	try: () => Promise.all([
		import("./NodeFileSystem2.js"),
		import("./NodePath2.js"),
		import("./local-state-600fba56.js")
	]),
	catch: () => NodeServicesMissing.make({ message: "@effect/platform-node-shared or @effect/sql-sqlite-node could not be loaded" })
}).pipe(flatMap(([fileSystem, path, { storeAt }]) => mergeAll(fileSystem.layer, path.layer, storeAt(spool)).pipe(build)));
const spoolWritten = (spool) => (seen) => nodeServices(spool).pipe(flatMap((services) => provideContext(written$1(seen), services)), scoped, ignore);
const declared = (() => new Map())();
const calls = (() => new Map())();
const state = {
	flushed: false,
	scheduled: false
};
const spoolSetting = (() => NonEmptyString(SPOOL_ENV).pipe(option$1, runSyncExit, match$1({
	onSuccess: (value) => value,
	onFailure: () => none()
})))();
const flushUsage = (() => suspend(() => {
	if (state.flushed || isNone(spoolSetting)) return void_$1;
	state.flushed = true;
	const seen = pipe([...declared], map$2(([key, exported]) => ({
		...exported,
		calls: calls.get(key) ?? 0
	})));
	return spoolWritten(spoolSetting.value)(seen);
}))();
const escapedMessage = (() => flow(replaceAll("%", "%25"), replaceAll("\r", "%0D"), replaceAll("\n", "%0A")))();
const buildSpawnOptions = (options, base, platform) => {
	const detached = options.detached ?? platform !== "win32";
	return {
		...base,
		detached,
		shell: options.shell,
		windowsHide: options.windowsHide ?? !detached
	};
};
const destroyStream = (stream, cleanup, onDestroyed) => {
	if (!("closed" in stream)) {
		cleanup();
		onDestroyed?.();
		return;
	}
	const onDone = () => {
		clearImmediate(immediate);
		stream.off("error", onDone);
		stream.off("close", onDone);
		onDestroyed?.();
	};
	const onClosed = () => {
		if (stream.closed) onDone();
		else {
			immediate = setImmediate(onClosed);
			if (!onDestroyed) immediate.unref();
		}
	};
	let immediate = setImmediate(onClosed);
	if (!onDestroyed) immediate.unref();
	stream.once("error", onDone);
	stream.once("close", onDone);
	cleanup();
	if (!stream.closed) stream.destroy();
};
const fromWritable = (options) => fromChannel(mapDone(fromWritableChannel(options), (_) => [_]));
const fromWritableChannel = (options) => fromTransform((pull) => {
	const writable = options.evaluate();
	const write = pullIntoWritable({
		...options,
		writable,
		pull
	});
	return succeed(options.endOnDone === false ? write : onError(write, (cause) => isDoneCause(cause) ? void_$1 : releaseWritable(writable)));
});
const releaseWritable = (writable) => callback((resume) => {
	const onDestroyed = () => resume(void_$1);
	if (writable.closed) {
		const cleanup = finished(writable, { readable: false }, () => {
			cleanup();
			onDestroyed();
		});
	} else destroyStream(writable, constVoid, onDestroyed);
});
const pullIntoWritable = (options) => withFiber((fiber) => {
	const dispatcher = fiber.currentDispatcher;
	const completion = makeUnsafe$3();
	const failure = makeUnsafe$3();
	const onError = (error) => doneUnsafe(failure, failSync(() => options.onError(error)));
	let flushed;
	let pendingWrites = 0;
	let errorEmitted = false;
	const onStreamError = (error) => {
		errorEmitted = true;
		onError(error);
	};
	options.writable.on("error", onStreamError);
	const cleanup = finished(options.writable, { readable: false }, (error) => {
		if (error) onError(error);
		else doneUnsafe(completion, void_$1);
	});
	return options.pull.pipe(flatMap((chunk) => {
		let i = 0;
		return callback((resume) => {
			let cancelled = false;
			const onFinish = () => dispatcher.scheduleTask(loop, 0);
			const loop = () => {
				options.writable.off("drain", loop);
				options.writable.off("finish", onFinish);
				for (; i < chunk.length;) {
					if (cancelled) return;
					pendingWrites++;
					if (!options.writable.write(chunk[i++], options.encoding, (error) => {
						if (!error) {
							if (--pendingWrites === 0 && flushed) doneUnsafe(flushed, void_$1);
							return;
						}
						if (options.writable.closed) onError(error);
						else dispatcher.scheduleTask(() => onError(error), 0);
					})) {
						if (!cancelled) {
							options.writable.once("drain", loop);
							options.writable.once("finish", onFinish);
						}
						return;
					}
				}
				if (!cancelled) resume(void_$1);
			};
			loop();
			return sync(() => {
				cancelled = true;
				options.writable.off("drain", loop);
				options.writable.off("finish", onFinish);
			});
		});
	}), forever$1({ disableYield: true }), options.endOnDone !== false ? catchDone((_) => {
		options.writable.end();
		return andThen(_await(completion), done(_));
	}) : catchDone((_) => {
		if (pendingWrites === 0) return done(_);
		flushed = makeUnsafe$3();
		return andThen(_await(flushed), done(_));
	}), raceFirst(_await(failure)), ensuring(sync(() => {
		cleanup();
		const removeErrorListener = () => {
			options.writable.off("error", onStreamError);
			options.writable.off("error", removeErrorListener);
			options.writable.off("close", removeErrorListener);
		};
		if (options.writable.errored && !options.writable.closed && !errorEmitted) {
			options.writable.once("error", removeErrorListener);
			options.writable.once("close", removeErrorListener);
		} else removeErrorListener();
	})));
});
const fromReadable = (options) => fromChannel$1(fromReadableChannel(options));
const fromReadableChannel = (options) => fromTransform((_, scope) => readableToPullUnsafe({
	scope,
	readable: options.evaluate(),
	onError: options.onError ?? defaultOnError,
	chunkSize: options.chunkSize,
	readSize: options.readSize,
	closeOnDone: options.closeOnDone
}));
const readableToPullUnsafe = (options) => {
	const readable = options.readable;
	const chunkSize = options.chunkSize ?? 4096;
	const closeOnDone = options.closeOnDone ?? true;
	const exit = options.exit ?? make$24(void 0);
	const latch = options.latch ?? makeUnsafe$4(false);
	function onReadable() {
		latch.openUnsafe();
	}
	readable.on("readable", onReadable);
	const cleanup = finished(readable, {
		readable: true,
		writable: false
	}, (error) => {
		exit.current ??= fail$3(error ? options.onError(error) : Done());
		latch.openUnsafe();
	});
	const pull = suspend(function loop() {
		let item = options.readable.read(options.readSize);
		if (item === null) {
			if (exit.current) return exit.current;
			if (readable.readableEnded) return fail$1(Done());
			latch.closeUnsafe();
			return flatMap(latch.await, loop);
		}
		const chunk = of(item);
		while (chunk.length < chunkSize) {
			item = options.readable.read(options.readSize);
			if (item === null) break;
			chunk.push(item);
		}
		return succeed(chunk);
	});
	return as(addFinalizer(options.scope, sync(() => {
		readable.off("readable", onReadable);
		if (closeOnDone) destroyStream(readable, cleanup);
		else cleanup();
	})), pull);
};
const defaultOnError = (error) => new UnknownError(error);
const toError = (error) => error instanceof globalThis.Error ? error : new globalThis.Error(String(error));
const toPlatformError = (method, error, command) => {
	const { commands } = flattenCommand(command);
	const format = globalThis.process.platform === "win32" ? "windows" : "posix";
	const commandStr = commands.map((cmd) => display([cmd.command, ...cmd.args], { format })).join(" | ");
	return handleErrnoException("ChildProcess", method)(error, [commandStr]);
};
const unwrap = (value$1) => isRedacted(value$1) ? value(value$1) : value$1;
const findNulCharacter = (command) => {
	if (command.command.includes("\0")) return "The command contains a NUL character";
	const index = command.args.findIndex((arg) => unwrap(arg).includes("\0"));
	if (index !== -1) return `Argument ${index + 1} contains a NUL character`;
	for (const [name, value] of Object.entries(command.options.env ?? {})) if (value !== void 0 && unwrap(value).includes("\0")) return `The environment variable ${name} contains a NUL character`;
};
const makePipeline = () => ({
	failure: makeUnsafe$3(),
	feeders: []
});
const settlePipeline = (pipeline, exitStatus) => cached(raceFirst(_await(pipeline.failure), tap(exitStatus, () => awaitAll(pipeline.feeders))).pipe(flatMap((status) => isDoneUnsafe(pipeline.failure) ? _await(pipeline.failure) : succeed(status))));
const toExitCode = (status, command) => {
	if (status._tag === "Exited") return succeed(status.code);
	const error = new globalThis.Error(`Process interrupted due to receipt of signal: '${status.signal}'`);
	return fail$1(toPlatformError("exitCode", error, command));
};
const processGroupGraceMillis = 1e3;
const processGroupPollIntervalMillis = 10;
const handleInputErrors = (writable) => {
	const onError = () => {};
	writable.on("error", onError);
	writable.once("close", () => writable.off("error", onError));
};
const bufferOutput = (readable, buffers, onError) => {
	const passThrough = new PassThrough();
	buffers.push(passThrough);
	passThrough.on("error", () => {});
	readable.on("error", (error) => passThrough.destroy(error));
	readable.once("close", () => {
		if (!readable.readableEnded) passThrough.destroy();
	});
	readable.pipe(passThrough);
	return suspend$1(() => passThrough.errored ? fail$5(onError(passThrough.errored)) : fromReadable({
		evaluate: () => passThrough,
		onError
	}));
};
const hasExited = (childProcess) => childProcess.exitCode !== null || childProcess.signalCode !== null;
const ownsProcessGroup = (command) => globalThis.process.platform !== "win32" && command.options.detached !== false;
const isUnsignallableProcessGroup = (error) => error?.code === "EPERM";
const emptyProcessGroups = new WeakSet();
const signalProcessGroup = (childProcess, signal) => {
	if (emptyProcessGroups.has(childProcess)) return false;
	try {
		globalThis.process.kill(-childProcess.pid, signal);
		return true;
	} catch (error) {
		if (error?.code !== "ESRCH") throw error;
		emptyProcessGroups.add(childProcess);
		return false;
	}
};
const isProcessAlive = (command, childProcess) => {
	if (childProcess.lost === true) return false;
	if (!hasExited(childProcess)) return true;
	if (!ownsProcessGroup(command)) return false;
	try {
		return signalProcessGroup(childProcess, 0);
	} catch (error) {
		return isUnsignallableProcessGroup(error);
	}
};
const taskkill = (childProcess, onExit = () => {}) => {
	if (hasExited(childProcess)) {
		onExit(null);
		return;
	}
	NodeChildProcess.execFile("taskkill", [
		"/pid",
		String(childProcess.pid),
		"/T",
		"/F"
	], { windowsHide: true }, onExit);
};
const spawnDirect = (command, args, options, halfOpen) => {
	const childProcess = NodeChildProcess.spawn(command, args, options);
	for (const fd of halfOpen) {
		const stream = childProcess.stdio[fd];
		if (stream && "allowHalfOpen" in stream) stream.allowHalfOpen = true;
	}
	return childProcess;
};
const layer$2 = effect(ChildProcessSpawner, fnUntraced$1(function* (prepareSpawn, supportsInheritedFds) {
	const fs = yield* FileSystem;
	const path = yield* Path;
	const resolveWorkingDirectory = fnUntraced$1(function* (options) {
		if (isUndefined(options.cwd)) return void 0;
		yield* fs.access(options.cwd);
		return path.resolve(options.cwd);
	});
	const resolveEnvironment = (options) => {
		if (options.env === void 0) return void 0;
		const env = options.extendEnv === true ? { ...globalThis.process.env } : {};
		for (const [key, value] of Object.entries(options.env)) if (value === void 0) delete env[key];
		else env[key] = unwrap(value);
		return env;
	};
	const inputToStdioOption = (input) => isStream(input) ? "pipe" : input;
	const outputToStdioOption = (input) => isSink(input) ? "pipe" : input;
	const resolveStdinOption = (options) => {
		const defaultConfig = {
			stream: "pipe",
			encoding: "utf-8",
			endOnDone: true
		};
		if (isUndefined(options.stdin)) return defaultConfig;
		if (typeof options.stdin !== "object" || isStream(options.stdin)) return {
			...defaultConfig,
			stream: options.stdin
		};
		return {
			stream: options.stdin.stream,
			encoding: options.stdin.encoding ?? defaultConfig.encoding,
			endOnDone: options.stdin.endOnDone ?? defaultConfig.endOnDone
		};
	};
	const resolveOutputOption = (options, streamName) => {
		const option = options[streamName];
		if (isUndefined(option)) return { stream: "pipe" };
		if (typeof option !== "object" || isSink(option)) return { stream: option };
		return { stream: option.stream ?? "pipe" };
	};
	const resolveAdditionalFds = (options) => {
		if (isUndefined(options.additionalFds)) return [];
		const result = [];
		for (const [name, config] of Object.entries(options.additionalFds)) {
			const fd = parseFdName(name);
			if (isNotUndefined(fd)) result.push({
				fd,
				config
			});
		}
		return result.sort((a, b) => a.fd - b.fd);
	};
	const buildStdioArray = (stdinConfig, stdoutConfig, stderrConfig, additionalFds) => {
		const stdio = [
			inputToStdioOption(stdinConfig.stream),
			outputToStdioOption(stdoutConfig.stream),
			outputToStdioOption(stderrConfig.stream)
		];
		if (additionalFds.length === 0) return stdio;
		const maxFd = additionalFds.reduce((max, { fd }) => Math.max(max, fd), 2);
		for (let i = 3; i <= maxFd; i++) stdio[i] = "ignore";
		for (const { config, fd } of additionalFds) stdio[fd] = typeof config === "number" ? config : "pipe";
		return stdio;
	};
	const findInvalidFd = (stdio) => {
		const fd = stdio.findIndex((io) => typeof io === "number" && (!supportsInheritedFds || !(Number.isInteger(io) && io >= 0)));
		if (fd === -1) return void 0;
		if (!supportsInheritedFds) return "Numeric file descriptors are unsupported by NodeChildProcessSpawner.layerProxyProcess";
		return `Invalid ${[
			"stdin",
			"stdout",
			"stderr"
		][fd] ?? fdName(fd)} file descriptor: ${stdio[fd]}`;
	};
	const runInputStream = (stream, sink, inputFailure) => forkScoped(run$1(tapError$2(stream, (error) => fail$4(inputFailure, error)), sink));
	const sourceFd = (from) => from === "all" ? "all" : from === "stderr" ? 2 : parseFdName(from ?? "stdout") ?? 1;
	const isDiscarded = (forwarded, fd) => forwarded !== void 0 && (forwarded === "all" ? fd > 2 : fd !== forwarded);
	const feedUnforwardedSink = (readable, stream, sink, pipeline) => run$1(stream, sink).pipe(catchCause((cause) => failCause$1(pipeline.failure, cause)), ensuring(sync(() => readable.unpipe().resume())), forkScoped, map((fiber) => {
		pipeline.feeders.push(fiber);
	}));
	const setupAdditionalFds = fnUntraced$1(function* (command, childProcess, additionalFds, pipeline, forwarded, buffers) {
		const inputFailure = pipeline.failure;
		if (additionalFds.length === 0) return {
			getInputFd: () => drain,
			getOutputFd: () => empty$6
		};
		const inputSinks = new Map();
		const outputStreams = new Map();
		const setupInput = (fd, nodeStream, stream) => suspend(() => {
			let sink = drain;
			if (nodeStream && "write" in nodeStream) {
				handleInputErrors(nodeStream);
				sink = fromWritable({
					evaluate: () => nodeStream,
					onError: (error) => toPlatformError(`fromWritable(fd${fd})`, toError(error), command)
				});
			}
			if (stream) return map(runInputStream(stream, sink, inputFailure), () => {
				inputSinks.set(fd, sink);
			});
			inputSinks.set(fd, sink);
			return void_$1;
		});
		const setupOutput = (fd, nodeStream, sink) => {
			const discarded = isDiscarded(forwarded, fd);
			if (discarded && !sink) {
				if (nodeStream && "read" in nodeStream) nodeStream.on("error", () => {}).resume();
				return void_$1;
			}
			let stream = empty$6;
			if (nodeStream && "read" in nodeStream) stream = bufferOutput(nodeStream, buffers, (error) => toPlatformError(`fromReadable(fd${fd})`, toError(error), command));
			if (discarded) return nodeStream && "read" in nodeStream && sink ? feedUnforwardedSink(nodeStream, stream, sink, pipeline) : void_$1;
			if (sink) stream = transduce(stream, sink);
			outputStreams.set(fd, stream);
			return void_$1;
		};
		for (const { config, fd } of additionalFds) {
			if (typeof config === "number") continue;
			const nodeStream = childProcess.stdio[fd];
			switch (config.type) {
				case "input":
					yield* setupInput(fd, nodeStream, config.stream);
					break;
				case "output":
					yield* setupOutput(fd, nodeStream, config.sink);
					break;
				case "duplex":
					yield* setupOutput(fd, nodeStream, config.sink);
					yield* setupInput(fd, nodeStream, config.stream);
			}
		}
		return {
			getInputFd: (fd) => inputSinks.get(fd) ?? drain,
			getOutputFd: (fd) => outputStreams.get(fd) ?? empty$6
		};
	});
	const setupChildStdin = (command, childProcess, config, inputFailure) => suspend(() => {
		let sink = drain;
		if (isNotNull(childProcess.stdin)) {
			handleInputErrors(childProcess.stdin);
			sink = fromWritable({
				evaluate: () => childProcess.stdin,
				onError: (error) => toPlatformError("fromWritable(stdin)", toError(error), command),
				endOnDone: config.endOnDone,
				encoding: config.encoding
			});
		}
		if (isStream(config.stream)) return as(runInputStream(config.stream, sink, inputFailure), sink);
		return succeed(sink);
	});
	const setupChildOutputStreams = (command, childProcess, stdoutConfig, stderrConfig, buffers) => {
		let stdout = childProcess.stdout ? bufferOutput(childProcess.stdout, buffers, (error) => toPlatformError("fromReadable(stdout)", toError(error), command)) : empty$6;
		let stderr = childProcess.stderr ? bufferOutput(childProcess.stderr, buffers, (error) => toPlatformError("fromReadable(stderr)", toError(error), command)) : empty$6;
		if (isSink(stdoutConfig.stream)) stdout = transduce(stdout, stdoutConfig.stream);
		if (isSink(stderrConfig.stream)) stderr = transduce(stderr, stderrConfig.stream);
		const all = merge$3(stdout, stderr);
		return {
			stdout,
			stderr,
			all
		};
	};
	const spawn = (spawnProcess, command, spawnOptions, halfOpen, onExit) => callback((resume) => {
		const deferred = makeUnsafe$3();
		const onError = (error) => {
			const err = toError(error);
			if (command.args.some(isRedacted)) Object.assign(err, { spawnargs: [command.command, ...command.args.map((arg) => isRedacted(arg) ? "<redacted>" : arg)] });
			resume(fail$1(toPlatformError("spawn", err, command)));
		};
		let handle;
		try {
			handle = spawnProcess(command.command, command.args.map(unwrap), spawnOptions, halfOpen);
		} catch (error) {
			onError(error);
			return;
		}
		handle.on("error", onError);
		handle.on("exit", (...args) => {
			onExit(handle, args[0]);
			doneUnsafe(deferred, succeed$3(args));
		});
		handle.on("lost", (error) => {
			doneUnsafe(deferred, fail$3(toPlatformError("exitCode", error, command)));
		});
		handle.on("spawn", () => {
			resume(succeed([handle, deferred]));
		});
		return sync(() => {
			handle.kill("SIGTERM");
		});
	});
	const killProcessGroup = (command, childProcess, signal) => {
		if (globalThis.process.platform === "win32") return callback((resume) => {
			taskkill(childProcess, (error) => {
				if (error) resume(fail$1(toPlatformError("kill", toError(error), command)));
				else resume(succeed(true));
			});
		});
		return try_$1({
			try: () => signalProcessGroup(childProcess, signal),
			catch: (error) => toPlatformError("kill", toError(error), command)
		});
	};
	const killProcess = (command, childProcess, signal) => try_$1({
		try: () => {
			if (emptyProcessGroups.has(childProcess) || !childProcess.kill(signal)) throw new globalThis.Error("Failed to kill child process");
		},
		catch: (error) => toPlatformError("kill", toError(error), command)
	});
	const awaitProcessExit = (command, childProcess, timeoutMillis) => callback((resume) => {
		const deadline = Date.now() + timeoutMillis;
		let timer;
		const stop = () => {
			clearTimeout(timer);
			childProcess.removeListener("exit", poll);
			childProcess.removeListener("lost", poll);
		};
		const poll = () => {
			clearTimeout(timer);
			if (Date.now() >= deadline || !isProcessAlive(command, childProcess)) {
				stop();
				resume(void_$1);
				return;
			}
			timer = setTimeout(poll, processGroupPollIntervalMillis);
		};
		childProcess.on("exit", poll);
		childProcess.on("lost", poll);
		poll();
		return sync(stop);
	});
	const terminateProcessGroup = fnUntraced$1(function* (command, childProcess, exitSignal, options) {
		const signalGroup = (signal) => globalThis.process.platform === "win32" || ownsProcessGroup(command) ? killProcessGroup(command, childProcess, signal).pipe(catch_((error) => succeed(hasExited(childProcess) && isUnsignallableProcessGroup(error.cause))), flatMap((signalled) => signalled ? void_$1 : killProcess(command, childProcess, signal))) : killProcess(command, childProcess, signal);
		yield* signalGroup(options?.killSignal ?? "SIGTERM");
		if (isUndefined(options?.forceKillAfter)) {
			yield* _await(exitSignal);
			yield* awaitProcessExit(command, childProcess, processGroupGraceMillis);
		} else {
			yield* awaitProcessExit(command, childProcess, toMillis(options.forceKillAfter));
			if (isProcessAlive(command, childProcess)) {
				yield* signalGroup("SIGKILL");
				yield* awaitProcessExit(command, childProcess, processGroupGraceMillis);
			}
		}
		yield* _await(exitSignal);
	});
	const getSourceStream = (handle, fd) => fd === "all" ? handle.all : fd === 1 ? handle.stdout : fd === 2 ? handle.stderr : handle.getOutputFd(fd);
	const spawnCommand = fnUntraced$1(function* (cmd, forwarded, parent) {
		switch (cmd._tag) {
			case "StandardCommand": {
				if (cmd.options.shell !== void 0 && cmd.options.shell !== false && cmd.args.length > 0) return yield* fail$1(badArgument({
					module: "ChildProcess",
					method: "spawn",
					description: "The shell option cannot be combined with arguments; pass the whole script as the command"
				}));
				const stdinConfig = resolveStdinOption(cmd.options);
				const stdoutConfig = resolveOutputOption(cmd.options, "stdout");
				const stderrConfig = resolveOutputOption(cmd.options, "stderr");
				const resolvedAdditionalFds = resolveAdditionalFds(cmd.options);
				const stdio = buildStdioArray(stdinConfig, stdoutConfig, stderrConfig, resolvedAdditionalFds);
				for (const [fd, config] of [[1, stdoutConfig], [2, stderrConfig]]) if (isDiscarded(forwarded, fd) && !isSink(config.stream) && (stdio[fd] === "pipe" || stdio[fd] === "overlapped")) stdio[fd] = "ignore";
				const invalidArgument = findNulCharacter(cmd) ?? findInvalidFd(stdio);
				if (invalidArgument !== void 0) return yield* fail$1(badArgument({
					module: "ChildProcess",
					method: "spawn",
					description: invalidArgument
				}));
				let isReferenced = true;
				const cwd = yield* resolveWorkingDirectory(cmd.options);
				const env = resolveEnvironment(cmd.options);
				const halfOpen = resolvedAdditionalFds.flatMap(({ config, fd }) => typeof config === "object" && config.type === "duplex" ? [fd] : []);
				const releaseProcess = fnUntraced$1(function* (childProcess, exitSignal) {
					if (childProcess.lost === true || !isReferenced) return;
					if (isDoneUnsafe(exitSignal)) {
						const [code] = yield* orDie(_await(exitSignal));
						if ((code === 0 || isNull(code)) && !ownsProcessGroup(cmd)) return;
					}
					yield* ignore(terminateProcessGroup(cmd, childProcess, exitSignal, cmd.options));
				});
				const onExit = (childProcess, code) => {
					if (!ownsProcessGroup(cmd)) return;
					try {
						signalProcessGroup(childProcess, isReferenced && code !== 0 && isNotNull(code) ? cmd.options.killSignal ?? "SIGTERM" : 0);
					} catch {}
				};
				const spawnProcess = yield* prepareSpawn;
				const inputScope = makeUnsafe$2();
				const buffers = [];
				const [childProcess, exitSignal] = yield* acquireRelease(spawn(spawnProcess, cmd, buildSpawnOptions(cmd.options, {
					cwd,
					env,
					stdio
				}, process.platform), halfOpen, onExit), ([childProcess, exitSignal], exit) => all([close(inputScope, exit), releaseProcess(childProcess, exitSignal)], {
					concurrency: "unbounded",
					discard: true
				}).pipe(ensuring(sync(() => {
					if (!isReferenced) return;
					const error = new globalThis.Error("The scope of the command was closed before its output was read");
					for (const buffer of buffers) buffer.destroy(error);
					for (const stream of childProcess.stdio) stream?.destroy();
				}))));
				const pid = ProcessId(childProcess.pid);
				const reref = sync(() => {
					if (!isReferenced) {
						childProcess.ref();
						isReferenced = true;
					}
				});
				const unref = sync(() => {
					if (isReferenced) {
						childProcess.unref();
						isReferenced = false;
					}
					return reref;
				});
				const pipeline = parent ?? makePipeline();
				const inputFailure = pipeline.failure;
				const stdin = yield* provide(inputScope)(setupChildStdin(cmd, childProcess, stdinConfig, inputFailure));
				const { all: all$2, stderr, stdout } = setupChildOutputStreams(cmd, childProcess, isDiscarded(forwarded, 1) ? {} : stdoutConfig, isDiscarded(forwarded, 2) ? {} : stderrConfig, buffers);
				for (const [fd, readable, stream, config] of [[
					1,
					childProcess.stdout,
					stdout,
					stdoutConfig
				], [
					2,
					childProcess.stderr,
					stderr,
					stderrConfig
				]]) if (readable && isDiscarded(forwarded, fd) && isSink(config.stream)) yield* provide(inputScope)(feedUnforwardedSink(readable, stream, config.stream, pipeline));
				const { getInputFd, getOutputFd } = yield* provide(inputScope)(setupAdditionalFds(cmd, childProcess, resolvedAdditionalFds, pipeline, forwarded, buffers));
				const isRunning = suspend(() => isDoneUnsafe(exitSignal) ? as(_await(exitSignal), false) : succeed(true));
				const exitStatus = flatMap(raceFirst(_await(exitSignal), _await(inputFailure)), ([code, signal]) => {
					if (isDoneUnsafe(inputFailure)) return _await(inputFailure);
					if (isNotNull(code)) return succeed({
						_tag: "Exited",
						code: ExitCode(code)
					});
					return succeed({
						_tag: "Signaled",
						signal
					});
				});
				const exitCode = flatMap(exitStatus, (status) => toExitCode(status, cmd));
				const kill = (options) => terminateProcessGroup(cmd, childProcess, exitSignal, options);
				return makeHandle({
					pid,
					exitCode,
					exitStatus,
					isRunning,
					kill,
					stdin,
					stdout,
					stderr,
					all: all$2,
					getInputFd,
					getOutputFd,
					unref
				});
			}
			case "PipedCommand": {
				const { commands, pipeOptions } = flattenCommand(cmd);
				const [root, ...pipeline] = commands;
				const forwarded = pipeOptions.map((options) => sourceFd(options.from));
				const state = makePipeline();
				const handles = [yield* spawnCommand(root, forwarded[0], state)];
				for (let i = 0; i < pipeline.length; i++) {
					const command = pipeline[i];
					const options = pipeOptions[i] ?? {};
					const stdinConfig = resolveStdinOption(command.options);
					const sourceStream = getSourceStream(handles[handles.length - 1], forwarded[i]);
					const fd = parseFdName(options.to ?? "stdin");
					let stageOptions;
					if (isNotUndefined(fd)) {
						const fdName$1 = fdName(fd);
						const existingFds = command.options.additionalFds ?? {};
						const existingFd = existingFds[fdName$1];
						const fdConfig = typeof existingFd === "object" && existingFd.type === "duplex" ? {
							...existingFd,
							stream: sourceStream
						} : {
							type: "input",
							stream: sourceStream
						};
						stageOptions = {
							...command.options,
							additionalFds: {
								...existingFds,
								[fdName$1]: fdConfig
							}
						};
					} else stageOptions = {
						...command.options,
						stdin: {
							...stdinConfig,
							stream: sourceStream
						}
					};
					handles.push(yield* spawnCommand(make$1(command.command, command.args, stageOptions), forwarded[i + 1], state));
				}
				const handle = handles[handles.length - 1];
				const exitStatus = yield* settlePipeline(state, handle.exitStatus);
				const kill = (options) => forEach([...handles].reverse(), (handle) => ignore(handle.kill(options)), { discard: true });
				const unref = gen(function* () {
					const rerefs = [];
					for (const handle of handles) rerefs.push(yield* handle.unref);
					return forEach([...rerefs].reverse(), (reref) => reref, { discard: true });
				});
				return makeHandle({
					pid: handle.pid,
					exitCode: flatMap(exitStatus, (status) => toExitCode(status, commands[commands.length - 1])),
					exitStatus,
					isRunning: handle.isRunning,
					kill,
					stdin: handles[0].stdin,
					stdout: handle.stdout,
					stderr: handle.stderr,
					all: handle.all,
					getInputFd: handle.getInputFd,
					getOutputFd: handle.getOutputFd,
					unref
				});
			}
		}
	});
	return make$2((command) => spawnCommand(command));
})(succeed(spawnDirect), true));
const flattenCommand = (command) => {
	const commands = [];
	const pipeOptions = [];
	const flatten = (cmd) => {
		switch (cmd._tag) {
			case "StandardCommand":
				commands.push(cmd);
				break;
			case "PipedCommand":
				flatten(cmd.left);
				pipeOptions.push(cmd.options);
				flatten(cmd.right);
		}
	};
	flatten(command);
	if (commands.length === 0) throw new Error("flattenCommand produced empty commands array");
	const [first, ...rest] = commands;
	return {
		commands: [first, ...rest],
		pipeOptions
	};
};
const pauseStdin = sync(() => {
	process.nextTick(() => {
		if (process.stdin.readableFlowing === null) process.stdin.pause();
	});
});
const layer$1 = succeed$2(Stdio, make$18({
	args: sync(() => process.argv.slice(2)),
	stdinIsTerminal: sync(() => process.stdin.isTTY === true),
	stdoutIsTerminal: sync(() => process.stdout.isTTY === true),
	stderrIsTerminal: sync(() => process.stderr.isTTY === true),
	stdout: (options) => fromWritable({
		evaluate: () => process.stdout,
		onError: (cause) => systemError({
			module: "Stdio",
			method: "stdout",
			_tag: "Unknown",
			cause
		}),
		endOnDone: options?.endOnDone ?? false
	}),
	stderr: (options) => fromWritable({
		evaluate: () => process.stderr,
		onError: (cause) => systemError({
			module: "Stdio",
			method: "stderr",
			_tag: "Unknown",
			cause
		}),
		endOnDone: options?.endOnDone ?? false
	}),
	stdin: unwrap$4(as(addFinalizer$1(() => pauseStdin), fromReadable({
		evaluate: () => process.stdin,
		onError: (cause) => systemError({
			module: "Stdio",
			method: "stdin",
			_tag: "Unknown",
			cause
		}),
		closeOnDone: false
	})))
}));
const layer = effect(Terminal, fnUntraced$1(function* (shouldQuit = defaultShouldQuit) {
	const lines = yield* make$25();
	let inputEnded = false;
	let readlineActive = false;
	const onStdinEnd = () => {
		inputEnded = true;
		if (!readlineActive) endUnsafe(lines);
	};
	let stdin;
	const getStdin = () => {
		if (stdin === void 0) {
			stdin = process.stdin;
			if (stdin.readableEnded) onStdinEnd();
			else stdin.once("end", onStdinEnd);
		}
		return stdin;
	};
	yield* addFinalizer$1(() => sync(() => stdin?.off("end", onStdinEnd)));
	const rlRef = yield* make$12({
		acquire: acquireRelease(sync(() => {
			const stdin = getStdin();
			const rl = readline.createInterface({
				input: stdin,
				escapeCodeTimeout: 50
			});
			const onLine = (line) => offerUnsafe(lines, line);
			const onClose = () => {
				readlineActive = false;
				endUnsafe(lines);
			};
			readlineActive = true;
			readline.emitKeypressEvents(stdin, rl);
			rl.on("line", onLine);
			rl.once("close", onClose);
			return {
				rl,
				onClose,
				onLine
			};
		}), ({ rl, onClose, onLine }) => sync(() => {
			readlineActive = false;
			rl.off("line", onLine);
			rl.off("close", onClose);
			rl.close();
			if (inputEnded) endUnsafe(lines);
		})),
		idleTimeToLive: "10 millis"
	});
	const setRawMode = (enabled) => sync(() => {
		const stdin = getStdin();
		if (stdin.isTTY) stdin.setRawMode(enabled);
	});
	const rawModeRef = yield* make$12({
		acquire: acquireRelease(setRawMode(true), () => setRawMode(false)),
		idleTimeToLive: "10 millis"
	});
	const columns = sync(() => process.stdout.columns ?? 0);
	const rows = sync(() => process.stdout.rows ?? 0);
	const size = gen(function* () {
		const stdout = process.stdout;
		const queue = yield* sliding(1);
		const onResize = () => offerUnsafe(queue, {
			columns: stdout.columns ?? 0,
			rows: stdout.rows ?? 0
		});
		yield* addFinalizer$1(() => sync(() => {
			stdout.off("resize", onResize);
			endUnsafe(queue);
		}));
		stdout.on("resize", onResize);
		onResize();
		return queue;
	});
	const readInput = gen(function* () {
		const stdin = getStdin();
		const queue = yield* make$25();
		const handleKeypress = (s, k) => {
			const userInput = {
				input: fromUndefinedOr(s),
				key: {
					name: k.name ?? "",
					ctrl: !!k.ctrl,
					meta: !!k.meta,
					shift: !!k.shift
				}
			};
			offerUnsafe(queue, userInput);
			if (shouldQuit(userInput)) endUnsafe(queue);
		};
		const keepAlive = setInterval(() => {}, 0x7fffffff);
		const handleEnd = () => {
			clearInterval(keepAlive);
			endUnsafe(queue);
		};
		yield* addFinalizer$1(() => sync(() => {
			clearInterval(keepAlive);
			stdin.off("keypress", handleKeypress);
			stdin.off("end", handleEnd);
		}));
		stdin.on("keypress", handleKeypress);
		if (inputEnded) handleEnd();
		else {
			yield* get(rlRef);
			yield* get(rawModeRef);
			stdin.once("end", handleEnd);
		}
		return queue;
	});
	const readLine = suspend(() => poll(lines).pipe(flatMap(match$2({
		onNone: () => scoped(andThen(get(rlRef), take(lines))),
		onSome: succeed
	})), mapError(() => new QuitError({}))));
	const display = (prompt) => uninterruptible(callback((resume) => {
		process.stdout.write(prompt, (err) => isNullish(err) ? resume(void_$1) : resume(fail$1(badArgument({
			module: "Terminal",
			method: "display",
			description: "Failed to write prompt to stdout",
			cause: err
		}))));
	}));
	return make$19({
		columns,
		rows,
		size,
		readInput,
		readLine,
		display
	});
})(defaultShouldQuit));
function defaultShouldQuit(input) {
	const key = input.key;
	return key.name === "escape" || key.ctrl && (key.name === "c" || key.name === "d");
}
const inActions = (() => Boolean("GITHUB_ACTIONS").pipe(orElseSucceed(() => false)))();
const escapedProperty = (text) => pipe(escapedMessage(text), replaceAll(":", "%3A"), replaceAll(",", "%2C"));
const propertiesOf = (properties) => pipe(toEntries(properties), flatMap$2(([name, value]) => pipe(fromUndefinedOr(value), map$1((given) => `${name}=${escapedProperty(String(given))}`), toArray)), join(","));
const errorAnnotation = (message, properties = {}) => pipe(["::error", propertiesOf(properties)], filter(isNonEmpty), join(" "), (head) => `${head}::${escapedMessage(message)}`);
const CommandName = (() => Reference("node-repo/command/CommandName", { defaultValue: () => "command" }))();
const begin = (session) => promise(() => session.post("Profiler.start"));
const end = (session) => promise(() => session.post("Profiler.stop")).pipe(map(({ profile }) => profile));
const profilerOf = (session) => ({
	cut: end(session).pipe(tap(() => begin(session))),
	stop: end(session).pipe(ensuring(sync(() => {
		session.disconnect();
	})))
});
const startCpuProfiler = (() => fnUntraced$1(function* startCpuProfiler(intervalMicros) {
	const session = new (yield* promise(() => import("node:inspector/promises"))).Session();
	session.connect();
	yield* promise(() => session.post("Profiler.enable"));
	yield* promise(() => session.post("Profiler.setSamplingInterval", { interval: intervalMicros }));
	yield* begin(session);
	return profilerOf(session);
}))();
const NO_ENTRY = 0;
const ZERO_KEY = "";
const SOURCE_POSITION_BASE = 1;
const tableOf = (zero) => {
	const entries = [zero];
	const positions = new Map([[ZERO_KEY, NO_ENTRY]]);
	return {
		entries,
		intern: (key, entry) => positions.getOrInsertComputed(key, () => {
			const position = entries.length;
			entries.push(entry());
			return position;
		})
	};
};
const functionKey = (frame) => `${frame.scriptId}:${String(frame.lineNumber)}:${String(frame.columnNumber)}:${frame.functionName}`;
const dictionaryOf = () => {
	const strings = tableOf(ZERO_KEY);
	const functions = tableOf({
		nameStrindex: NO_ENTRY,
		filenameStrindex: NO_ENTRY,
		startLine: NO_ENTRY
	});
	const locations = tableOf({ lines: [] });
	const stacks = tableOf({ locationIndices: [] });
	const links = tableOf({
		traceId: ZERO_KEY,
		spanId: ZERO_KEY
	});
	const text = (value) => strings.intern(value, () => value);
	const location = (frame) => {
		const line = frame.lineNumber + SOURCE_POSITION_BASE;
		const column = frame.columnNumber + SOURCE_POSITION_BASE;
		const functionIndex = functions.intern(functionKey(frame), () => ({
			nameStrindex: text(frame.functionName),
			filenameStrindex: text(frame.url),
			startLine: line
		}));
		return locations.intern(String(functionIndex), () => ({ lines: [{
			functionIndex,
			line,
			column
		}] }));
	};
	return {
		text,
		stack: (node, frames) => stacks.intern(String(node), () => ({ locationIndices: pipe(frames(), map$2(location)) })),
		link: (span) => {
			if (isUndefined(span)) return NO_ENTRY;
			return links.intern(`${span.traceId}:${span.spanId}`, () => ({
				traceId: span.traceId,
				spanId: span.spanId
			}));
		},
		tables: () => ({
			mappingTable: [{}],
			locationTable: locations.entries,
			functionTable: functions.entries,
			linkTable: links.entries,
			stringTable: strings.entries,
			attributeTable: [{}],
			stackTable: stacks.entries
		})
	};
};
const FIRST_BUCKET = 0;
var SpanTimeline = class {
	#now;
	#origin;
	#current;
	#initial;
	#pendingBucket = FIRST_BUCKET;
	#pendingSpan;
	#changes = [];
	constructor(now) {
		this.#now = now;
		this.#origin = now();
	}
	observe = (span) => {
		if (span === this.#current) return;
		this.#current = span;
		const bucket = Math.floor(this.#now() - this.#origin);
		if (bucket !== this.#pendingBucket) {
			this.#commit();
			this.#pendingBucket = bucket;
		}
		this.#pendingSpan = span;
	};
	take = () => {
		this.#commit();
		const window = {
			origin: this.#origin,
			initial: this.#initial,
			changes: this.#changes
		};
		this.#origin = this.#now();
		this.#initial = this.#current;
		this.#pendingBucket = FIRST_BUCKET;
		this.#pendingSpan = this.#current;
		this.#changes = [];
		return window;
	};
	#commit() {
		const previous = pipe(last(this.#changes), match$2({
			onNone: () => this.#initial,
			onSome: (change) => change.span
		}));
		if (this.#pendingSpan !== previous) this.#changes.push({
			bucket: this.#pendingBucket,
			span: this.#pendingSpan
		});
	}
};
const spansAt = (window, times) => {
	const changes = window.changes.values();
	let next = changes.next();
	let span = window.initial;
	return pipe(times, map$2((time) => {
		const bucket = Math.floor(time - window.origin);
		while (next.done !== true && next.value.bucket <= bucket) {
			({span} = next.value);
			next = changes.next();
		}
		return span;
	}));
};
const SCOPE_NAME = "@r_masseater/node-repo/process-profile";
const ROOT_FUNCTION = "(root)";
const SAMPLE_TYPE = "wall";
const SAMPLE_UNIT = "nanoseconds";
const NANOS_PER_MICRO = 1e3;
const MICROS_PER_MILLI = 1e3;
const NO_DURATION = 0;
const FOLLOWING_SAMPLE = 1;
const systemClock = () => {
	const offsetMicros = Number(process.hrtime.bigint() / BigInt(NANOS_PER_MICRO)) - performance.now() * MICROS_PER_MILLI;
	return {
		perfOfMicros: (micros) => (micros - offsetMicros) / MICROS_PER_MILLI,
		unixMillisOfPerf: (perf) => performance.timeOrigin + perf
	};
};
const childLinks = (node) => pipe(node.children ?? [], map$2((child) => [child, node.id]));
const framesOf = (nodes, parents, leaf) => {
	const frames = [];
	let id = leaf;
	while (!isUndefined(id)) {
		const node = nodes.get(id);
		if (!isUndefined(node) && node.callFrame.functionName !== ROOT_FUNCTION) frames.push(node.callFrame);
		id = parents.get(id);
	}
	return frames;
};
const stacksOf = (dictionary, profile) => {
	const nodes = new Map(pipe(profile.nodes, map$2((node) => [node.id, node])));
	const parents = new Map(pipe(profile.nodes, flatMap$2(childLinks)));
	return (leaf) => dictionary.stack(leaf, () => framesOf(nodes, parents, leaf));
};
const sampleTimes = (profile) => pipe(profile.timeDeltas ?? [], scan(profile.startTime, (time, delta) => time + delta), tailNonEmpty);
const followingTimes = (times, end) => pipe(times, drop(FOLLOWING_SAMPLE), append(end));
const durationsOf = (times, end) => zipWith(times, followingTimes(times, end), (time, next) => Math.max(NO_DURATION, next - time));
const keyOf = (total) => `${String(total.stackIndex)}/${String(total.linkIndex)}`;
const merged = (group) => ({
	...headNonEmpty(group),
	nanos: pipe(group, map$2((total) => total.nanos), sumAll)
});
const totalsOf = (dictionary, input) => {
	const times = sampleTimes(input.profile);
	const spans = spansAt(input.window, pipe(times, map$2(input.clock.perfOfMicros)));
	const durations = durationsOf(times, input.profile.endTime);
	const stackOf = stacksOf(dictionary, input.profile);
	return pipe(input.profile.samples ?? [], map$2((leaf, index) => ({
		stackIndex: stackOf(leaf),
		linkIndex: dictionary.link(spans[index]),
		nanos: (durations[index] ?? NO_DURATION) * NANOS_PER_MICRO
	})), groupBy(keyOf), values, map$2(merged));
};
const samplesOf = (totals) => pipe(totals, map$2(({ stackIndex, linkIndex, nanos }) => ({
	stackIndex,
	linkIndex,
	values: [String(Math.round(nanos))]
})));
const nanosOfMillis = (millis) => String(BigInt(Math.round(millis * MICROS_PER_MILLI)) * BigInt(NANOS_PER_MICRO));
const profileOf = (dictionary, input, samples) => {
	const valueType = {
		typeStrindex: dictionary.text(SAMPLE_TYPE),
		unitStrindex: dictionary.text(SAMPLE_UNIT)
	};
	const { startTime, endTime } = input.profile;
	return {
		sampleType: valueType,
		samples,
		timeUnixNano: nanosOfMillis(input.clock.unixMillisOfPerf(input.clock.perfOfMicros(startTime))),
		durationNano: String(Math.round((endTime - startTime) * NANOS_PER_MICRO)),
		periodType: valueType,
		period: String(input.periodMicros * NANOS_PER_MICRO),
		profileId: input.profileId
	};
};
const profilesRequest = (input) => {
	const dictionary = dictionaryOf();
	const profile = profileOf(dictionary, input, samplesOf(totalsOf(dictionary, input)));
	return {
		resourceProfiles: [{
			resource: input.resource,
			scopeProfiles: [{
				scope: { name: SCOPE_NAME },
				profiles: [profile]
			}]
		}],
		dictionary: dictionary.tables()
	};
};
const INTERVAL_MICROS = 1e4;
const WINDOW = "1 minute";
const SHUTDOWN_TIMEOUT = "3 seconds";
const EXPORTER_LABEL = "OtlpProfiler";
const PROFILE_ID_BYTES = 16;
const BATCH_SIZE = 1;
const headersAt = (name) => Record(String$1, StringFromUriComponent, name);
const profilesEndpoint = (() => option$1(URL$1("OTEL_EXPORTER_OTLP_PROFILES_ENDPOINT")))();
const profilesHeaders = (() => headersAt("OTEL_EXPORTER_OTLP_PROFILES_HEADERS").pipe(orElse(() => headersAt("OTEL_EXPORTER_OTLP_HEADERS")), withDefault({})))();
const hooked = (tracer, timeline) => make$21({
	span: (options) => tracer.span(options),
	context: (primitive, fiber) => {
		timeline.observe(fiber.cache.span);
		if (isUndefined(tracer.context)) return primitive["~effect/Effect/evaluate"](fiber);
		return tracer.context(primitive, fiber);
	}
});
const newProfileId = () => encode(crypto.getRandomValues(new Uint8Array(PROFILE_ID_BYTES)));
const bodyOf = (requests) => [pipe(requests, head, getOrUndefined, jsonUnsafe), void_$1];
const exporterOf = (() => fnUntraced$1(function* exporterOf(url) {
	const headers = yield* orElseSucceed(profilesHeaders, () => ({}));
	return yield* make$7({
		url: url.href,
		headers,
		label: EXPORTER_LABEL,
		exportInterval: infinity,
		maxBatchSize: BATCH_SIZE,
		body: bodyOf,
		shutdownTimeout: SHUTDOWN_TIMEOUT
	});
}))();
const windowSender = (() => fnUntraced$1(function* windowSender(serviceName, url, timeline) {
	const exporter = yield* exporterOf(url);
	const resource = yield* fromConfig({ serviceName });
	const clock = systemClock();
	return (profile) => {
		exporter.push(profilesRequest({
			profile,
			window: timeline.take(),
			clock,
			resource,
			profileId: newProfileId(),
			periodMicros: INTERVAL_MICROS
		}));
	};
}))();
const sendWindow = (profiler, send) => profiler.cut.pipe(map(send), uninterruptible);
const startProfiling = (() => fnUntraced$1(function* startProfiling(serviceName, url, context) {
	const timeline = new SpanTimeline(() => performance.now());
	const send = yield* windowSender(serviceName, url, timeline).pipe(provideContext(context));
	const profiler = yield* startCpuProfiler(INTERVAL_MICROS);
	yield* addFinalizer$1(() => profiler.stop.pipe(map(send)));
	yield* sleep(WINDOW).pipe(andThen(sendWindow(profiler, send)), forever$1, forkScoped);
	return hooked(get$3(context, Tracer), timeline);
}))();
const profiled = (serviceName) => (context) => gen(function* profiledContext() {
	const url = yield* orElseSucceed(profilesEndpoint, none);
	if (isNone(url)) return context;
	const tracer = yield* startProfiling(serviceName, url.value, context);
	return add(context, Tracer, tracer);
});
const TRACEPARENT_VARIABLE = "TRACEPARENT";
const TRACEPARENT_HEADER = "traceparent";
const isRecorded = (parent) => parent.sampled;
const parentOf = (traceparent) => w3c(fromInput$1({ [TRACEPARENT_HEADER]: traceparent })).pipe(filter$1(isRecorded));
const environmentParent = (() => option$1(NonEmptyString(TRACEPARENT_VARIABLE)).pipe(orElseSucceed(none), map(flatMap$1(parentOf))))();
const withEnvironmentParent = (effect) => environmentParent.pipe(flatMap(match$2({
	onNone: () => effect,
	onSome: (parent) => withParentSpan(effect, parent)
})));
const withVariable = (traceparent) => (command) => {
	if (isPipedCommand(command)) {
		const rewrite = withVariable(traceparent);
		return rewrite(command.left).pipe(pipeTo(rewrite(command.right), command.options));
	}
	return make$1(command.command, command.args, {
		...command.options,
		env: {
			...command.options.env,
			[TRACEPARENT_VARIABLE]: traceparent
		},
		extendEnv: isUndefined(command.options.env) || command.options.extendEnv === true
	});
};
const withTraceparent = (span) => (command) => match$2(get$2(toHeaders(span), TRACEPARENT_HEADER), {
	onNone: () => command,
	onSome: (traceparent) => withVariable(traceparent)(command)
});
const FLAG_PREFIX = "-";
const WORD_SEPARATOR = " ";
const STAGE_SEPARATOR = " | ";
const isWord = (() => not(startsWith(FLAG_PREFIX)))();
const stageName = (path, stage) => pipe(head(stage.args), filter$1(isString), filter$1(isWord), map$1((word) => path.basename(word)), toArray, prepend(path.basename(stage.command)), join(WORD_SEPARATOR));
const spanPlan = (path, command) => {
	const { commands } = flattenCommand(command);
	const [first] = commands;
	return {
		name: pipe(commands, map$2((stage) => stageName(path, stage)), join(STAGE_SEPARATOR)),
		attributes: {
			"process.executable.name": path.basename(first.command),
			"process.command": first.command,
			"process.args_count": prepend(first.args, first.command).length
		}
	};
};
const spawnInSpan = (() => fnUntraced$1(function* spawnInSpan(spawner, path, command) {
	const { name, attributes } = spanPlan(path, command);
	const span = yield* makeSpanScoped(name, { attributes });
	const handle = yield* spawner.spawn(withTraceparent(span)(command));
	yield* sync(() => {
		span.attribute("process.pid", handle.pid);
	});
	return makeHandle({
		...handle,
		exitCode: tap(handle.exitCode, (code) => sync(() => {
			span.attribute("process.exit.code", code);
		}))
	});
}))();
const spawnTraced = (() => fnUntraced$1(function* spawnTraced(spawner, path, command) {
	if ((yield* tracer) === nativeTracer) return yield* spawner.spawn(command);
	return yield* spawnInSpan(spawner, path, command);
}))();
const tracedSpawner = (() => effect(ChildProcessSpawner, gen(function* tracedSpawner() {
	const spawner = yield* ChildProcessSpawner;
	const path = yield* Path;
	return make$2((command) => spawnTraced(spawner, path, command));
})))();
const TAG = "_tag";
const fieldsOf = (failure) => pipe(liftPredicate(failure, isObject), map$1((object) => toEntries({ ...object })), getOrElse(() => []), flatMap$2(([key, value]) => pipe(liftPredicate(value, isString), filter$1(() => key !== TAG), map$1((text) => `${key}: ${text}`), toArray)), join(", "));
const describedOf = (reason, name) => pipe(liftPredicate(reason, isFailReason), map$1((failed) => fieldsOf(failed.error)), filter$1(isNonEmpty), match$2({
	onNone: () => name,
	onSome: (fields) => `${name} (${fields})`
}));
const linesOf = (serviceName) => (reason) => pipe(prettyErrors(fromReasons([reason])), map$2((error) => {
	if (isEmpty(error.message)) return `${serviceName}: ${describedOf(reason, error.name)}`;
	if (isDieReason(reason)) return `${serviceName}: ${error.name}: ${error.message}`;
	return `${serviceName}: ${error.message}`;
}));
const failureLines = (serviceName) => (cause) => {
	if (hasInterruptsOnly(cause) || !cause.pipe(squash, getErrorReported)) return [];
	return pipe(cause.reasons, filter((reason) => !isInterruptReason(reason)), flatMap$2(linesOf(serviceName)));
};
const written = (annotates) => (line) => {
	if (annotates) return errorAnnotation(line);
	return line;
};
const printFailure = (name) => (cause) => gen(function* print() {
	const annotates = yield* inActions;
	const lines = pipe(cause, failureLines(name), map$2(written(annotates)));
	yield* forEach(lines, (line) => error(line), {
		concurrency: 1,
		discard: true
	});
});
const nodeServicesLayer = (() => provideMerge(tracedSpawner.pipe(provide$1(layer$2)), mergeAll(layer$9, layer$8, layer$1, layer)))();
const platform = (() => mergeAll(nodeServicesLayer, layer$6))();
const UNBOUNDED = (() => String(Number.MAX_SAFE_INTEGER))();
const queueDefaults = (() => layerAdd(fromEnv({ env: {
	OTEL_BSP_MAX_QUEUE_SIZE: UNBOUNDED,
	OTEL_BLRP_MAX_QUEUE_SIZE: UNBOUNDED
} })))();
const tracingOf = (serviceName) => layerFromConfig({ resource: { serviceName } }).pipe(provide$1(layerJson), provide$1(layer$6), provide$1(queueDefaults));
const servicesOf = (serviceName) => mergeAll(tracingOf(serviceName), platform);
const running = (version, { command }) => {
	const { name } = command;
	const withProfile = profiled(name);
	const program = run(command, { version }).pipe(withSpan(name), withEnvironmentParent, provideService(CommandName, name));
	return servicesOf(name).pipe(build, flatMap(withProfile), flatMap((context) => provideContext(program, context)), scoped, ensuring(flushUsage), tapCause(printFailure(name)));
};
const launch = ({ version }, entry) => {
	promise(() => Promise.resolve(entry)).pipe(tapCause((cause) => cause.pipe(pretty, error)), flatMap((loaded) => running(version, loaded)), runMain({ disableErrorReporting: true }));
};
export { launch };
