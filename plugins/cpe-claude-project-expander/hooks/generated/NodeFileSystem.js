import * as OS from "node:os";
import * as Crypto from "node:crypto";
import * as NFS from "node:fs";
import * as Path from "node:path";
import { $a as empty$3, $o as makePrimitive, $s as constant, A as failCause$2, Ao as String$1, B as forever, Br as endSpanUnsafe, Bt as sync$1, C as context, Co as match$1, Ct as raceFirst, D as ensuring$2, Dr as squash, Dt as runFork, E as effectify, Eo as some, Fn as addFinalizerExit, Fr as callbackNoSignal, Ft as serviceOption, Gn as _await, Go as causeFail, Gr as fiberAwaitAll, H as forkIn, Hr as exitInterrupt$1, I as flatten, In as close, Io as mapInput, Jo as exitFail, Jr as fiberRunIn, Jt as try_, Kn as doneUnsafe, Ko as evaluate$1, Kr as fiberInterrupt, Ln as forkUnsafe, Lt as succeed$2, Nr as andThen, Or as ClockRef, Ot as runForkWith, P as flatMap$1, Pn as addFinalizer, Pr as asSome, Pt as scopedWith, Qn as failCause$3, Qo as isExit, Qr as getCurrentFiber, Qs as constVoid, R as fnUntraced, Rn as makeUnsafe$2, Rs as pipeArguments, S as catch_, So as map$4, T as die$3, Ta as sort, To as orElse, Uo as PipeInspectableProto, Ur as exitVoid, Ut as tapError$2, V as forkChild, Va as isSuccess, Vo as Done, Vt as tap$1, Wo as args, Wr as exitZipRight, Xn as makeUnsafe$3, Xo as exitSucceed, Xr as flatMap, Xs as constTrue, Yo as exitFailCause, Z as isEffect, Za as Service, Zn as fail$3, Zt as uninterruptibleMask$1, _a as map$3, _n as catchDone, _r as isDone, ac as pipe, as as NodeInspectSymbol, b as catchTag, bn as isDoneCause, bs as isNotUndefined, bt as provideContext, c as andThen$1, ci as onExitUnsafe, cr as die$2, ct as matchCauseEffect, di as scopeAddFinalizer, dt as onError, ec as dual, en as void_$1, es as withFiber, f as asVoid, fi as succeed$1, fo as flatMap$2, fr as fromReasons, ft as onExit$1, gi as uninterruptibleMask, go as getOrElse, gt as orDie, h as catchCause, hi as sync, hr as isCause, i as acquireRelease, ii as makeSpanUnsafe, k as fail$2, kt as runPromise, lr as done, lt as matchEffect$1, m as callback$1, mi as suspend$2, mo as fromNullishOr, ms as hasProperty, n as badArgument, nc as identity, ni as makeLatch, nn as whileLoop, nt as map$2, os as toJson, pa as isReadonlyArrayNonEmpty, pi as succeedNone, pt as onExitPrimitive$1, qa as normalize$1, qr as fiberJoin, qt as tryPromise, r as systemError, ri as makeLatchUnsafe, s as all, si as onExitPrimitive, sn as zipWith, ss as format, u as as, ui as scope, ur as fail$4, v as catchIf, vi as void_, vn as doneExitFromCause, vt as promise, wn as effect, wo as none$1, xn as matchEffect, xt as provideService$2, y as catchReason, ya as of, yi as TracerTimingEnabled, yn as filterDone, z as forEach$1, zn as provide, zt as suspend$3 } from "./PlatformError.js";
var __defProp = Object.defineProperty;
var __exportAll = (all, flags) => {
	let target = Object.setPrototypeOf({}, null);
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!(flags & 1)) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return flags & 2 ? target : Object.preventExtensions(target);
};
const awaitAll = fiberAwaitAll;
const join$1 = fiberJoin;
const interrupt = fiberInterrupt;
const getCurrent = getCurrentFiber;
const runIn = fiberRunIn;
const Empty = Symbol.for("effect/MutableList/Empty");
const make$10 = () => ({
	head: void 0,
	tail: void 0,
	length: 0
});
const compactHead = (self) => {
	const head = self.head;
	if (head.offset >= 1024 && head === self.tail && head.mutable && (head.array.length - head.offset) * 8 <= head.offset) self.head = self.tail = {
		array: head.array.slice(head.offset),
		mutable: true,
		offset: 0,
		next: void 0
	};
};
const emptyBucket = () => ({
	array: [],
	mutable: true,
	offset: 0,
	next: void 0
});
const append = (self, message) => {
	if (!self.tail) self.head = self.tail = emptyBucket();
	else if (!self.tail.mutable) {
		self.tail.next = emptyBucket();
		self.tail = self.tail.next;
	}
	self.tail.array.push(message);
	self.length++;
};
const clear = (self) => {
	self.head = self.tail = void 0;
	self.length = 0;
};
const takeN = (self, n) => {
	n = normalize$1(n);
	if (n <= 0 || !self.head) return [];
	n = Math.min(n, self.length);
	if (n === self.length && self.head?.offset === 0 && !self.head.next) {
		const array = self.head.array;
		clear(self);
		return array;
	}
	const array = new Array(n);
	let index = 0;
	let chunk = self.head;
	while (chunk) {
		while (chunk.offset < chunk.array.length) {
			array[index++] = chunk.array[chunk.offset];
			if (chunk.mutable) chunk.array[chunk.offset] = void 0;
			chunk.offset++;
			if (index === n) {
				self.head = chunk.offset === chunk.array.length && chunk.next ? chunk.next : chunk;
				self.length -= n;
				if (self.length === 0) clear(self);
				else compactHead(self);
				return array;
			}
		}
		chunk = chunk.next;
	}
	clear(self);
	return array;
};
const takeNVoid = (self, n) => {
	n = normalize$1(n);
	if (n <= 0 || !self.head) return;
	n = Math.min(n, self.length);
	if (n === self.length && self.head?.offset === 0 && !self.head.next) {
		clear(self);
		return;
	}
	let count = 0;
	let chunk = self.head;
	while (chunk) {
		const size = chunk.array.length - chunk.offset;
		if (count + size > n) {
			chunk.offset += n - count;
			self.head = chunk;
			self.length -= n;
			compactHead(self);
			return;
		}
		count += size;
		chunk = chunk.next;
	}
	clear(self);
};
const take$1 = (self) => {
	if (!self.head) return Empty;
	const message = self.head.array[self.head.offset];
	if (self.head.mutable) self.head.array[self.head.offset] = void 0;
	self.head.offset++;
	self.length--;
	if (self.head.offset === self.head.array.length) {
		if (self.head.next) self.head = self.head.next;
		else clear(self);
	} else compactHead(self);
	return message;
};
const TypeId$9 = "~effect/Queue";
const EnqueueTypeId = "~effect/Queue/Enqueue";
const DequeueTypeId = "~effect/Queue/Dequeue";
const variance = {
	_A: identity,
	_E: identity
};
const QueueProto = {
	[TypeId$9]: variance,
	[EnqueueTypeId]: variance,
	[DequeueTypeId]: variance,
	...PipeInspectableProto,
	toJSON() {
		return {
			_id: "effect/Queue",
			state: this.state._tag,
			size: sizeUnsafe(this)
		};
	}
};
const make$9 = (options) => withFiber((fiber) => {
	const self = Object.create(QueueProto);
	self.dispatcher = fiber.currentDispatcher;
	self.capacity = options?.capacity ?? Number.POSITIVE_INFINITY;
	self.strategy = options?.strategy ?? "suspend";
	self.messages = make$10();
	self.scheduleRunning = false;
	self.state = {
		_tag: "Open",
		takers: new Set(),
		offers: new Set(),
		awaiters: new Set()
	};
	return succeed$1(self);
});
const bounded = (capacity) => make$9({ capacity });
const sliding = (capacity) => make$9({
	capacity,
	strategy: "sliding"
});
const offer = dual(2, (self, message) => self.strategy === "suspend" ? offerOrWait(self, message) : suspend$2(() => offerUnsafe(self, message) ? exitTrue : exitFalse));
const offerUnsafe = (self, message) => {
	if (self.state._tag !== "Open" || self.state.offers.size > 0) return false;
	else if (self.messages.length >= self.capacity) {
		if (self.capacity <= 0 && self.state.takers.size > (self.strategy === "sliding" ? 0 : self.messages.length)) {
			append(self.messages, message);
			if (self.strategy === "sliding") takeNVoid(self.messages, self.messages.length - self.state.takers.size);
			releaseTakers(self);
			return true;
		} else if (self.strategy === "sliding") {
			if (self.capacity > 0) {
				take$1(self.messages);
				append(self.messages, message);
			}
			return true;
		}
		return false;
	}
	append(self.messages, message);
	scheduleReleaseTaker(self);
	return true;
};
const failCause$1 = dual(2, (self, cause) => sync(() => failCauseUnsafe(self, cause)));
const failCauseUnsafe = (self, cause) => {
	if (self.state._tag !== "Open") return false;
	const exit = exitFailCause(cause);
	const fail = exitZipRight(exit, exitFailDone);
	if (self.state.offers.size === 0 && self.messages.length === 0) {
		finalize(self, fail);
		return true;
	}
	self.state = {
		...self.state,
		_tag: "Closing",
		exit: fail
	};
	scheduleReleaseTaker(self);
	return true;
};
const endUnsafe = (self) => failCauseUnsafe(self, causeFail(Done()));
const shutdown = (self) => sync(() => shutdownUnsafe(self));
const shutdownUnsafe = (self) => {
	if (self.state._tag === "Done") return false;
	clear(self.messages);
	const offers = self.state.offers;
	finalize(self, self.state._tag === "Open" ? exitInterrupt : self.state.exit);
	for (const entry of offers) resumeUnoffered(entry);
	return true;
};
const takeAll = (self) => takeBetween(self, 1, Number.POSITIVE_INFINITY);
const takeBetween = dual(3, (self, min, max) => {
	min = normalize$1(min);
	max = normalize$1(max);
	return suspendTake(() => takeBetweenUnsafe(self, min, max) ?? andThen(awaitTake(self, () => canTake(self, min)), takeBetween(self, min, max)));
});
const take = makePrimitive({
	op: "QueueTake",
	[evaluate$1](fiber) {
		const self = this[args];
		const exit = takeUnsafe(self);
		return exit !== void 0 ? exit[evaluate$1](fiber) : andThen(awaitTake(self, () => canTake(self, 1)), take(self));
	}
});
const poll = (self) => suspendTake(() => {
	const result = takeUnsafe(self);
	if (result === void 0) return succeed$1(none$1());
	if (result._tag === "Success") return succeed$1(some(result.value));
	return succeed$1(none$1());
});
const takeUnsafe = (self) => {
	if (self.state._tag === "Done") return self.state.exit;
	if (self.messages.length > 0) {
		const message = take$1(self.messages);
		releaseCapacity(self);
		return exitSucceed(message);
	} else if (self.capacity <= 0 && self.state.offers.size > 0) {
		const message = takeOfferUnsafe(self.state.offers);
		releaseCapacity(self);
		return exitSucceed(message);
	}
};
const sizeUnsafe = (self) => self.state._tag === "Done" ? 0 : self.messages.length;
const exitFalse = exitSucceed(false);
const exitTrue = exitSucceed(true);
const exitFailDone = exitFail(Done());
const exitInterrupt = exitInterrupt$1();
const releaseTakers = (self) => {
	if (self.state._tag === "Done" || self.state.takers.size === 0) return;
	for (const taker of self.state.takers) {
		if (!taker.ready()) continue;
		self.state.takers.delete(taker);
		taker.resume(exitVoid);
		if (self.messages.length === 0 && !canTakeOffer(self)) break;
	}
};
const scheduleReleaseTaker = (self) => {
	if (self.scheduleRunning || self.state._tag === "Done" || self.state.takers.size === 0) return;
	self.scheduleRunning = true;
	self.dispatcher.scheduleTask(() => {
		self.scheduleRunning = false;
		releaseTakers(self);
	}, 0);
};
const takeBetweenUnsafe = (self, min, max) => {
	if (self.state._tag === "Done") return self.state.exit;
	else if (max <= 0 || min <= 0) return exitSucceed([]);
	else if (!canTake(self, min)) return;
	const messages = self.messages.length > 0 ? takeN(self.messages, max) : [takeOfferUnsafe(self.state.offers)];
	releaseCapacity(self);
	return exitSucceed(messages);
};
const suspendTake = makePrimitive({
	op: "QueueTake",
	[evaluate$1](fiber) {
		const effect = this[args]();
		return isExit(effect) ? effect[evaluate$1](fiber) : effect;
	}
});
const canTake = (self, min) => self.messages.length >= (self.state._tag === "Closing" ? 1 : Math.min(min, Math.max(self.capacity, 1))) || canTakeOffer(self);
const canTakeOffer = (self) => self.capacity <= 0 && self.state._tag !== "Done" && self.state.offers.size > 0;
const awaitTake = (self, ready) => callbackNoSignal((resume) => {
	if (self.state._tag === "Done") return resume(self.state.exit);
	if (ready()) return resume(exitVoid);
	const taker = {
		ready,
		resume
	};
	self.state.takers.add(taker);
	return sync(() => {
		if (self.state._tag !== "Done") self.state.takers.delete(taker);
	});
}, self);
const offerOrWait = (self, message) => callbackNoSignal((resume) => offerUnsafe(self, message) ? resume(exitTrue) : waitToOffer(self, {
	_tag: "Single",
	message,
	resume
}), self);
const waitToOffer = (self, entry) => {
	if (self.state._tag !== "Open") return resumeUnoffered(entry);
	const offers = self.state.offers;
	offers.add(entry);
	return sync(() => {
		if (self.state._tag === "Done") return;
		offers.delete(entry);
		if (self.state._tag === "Closing" && offers.size === 0 && self.messages.length === 0) finalize(self, self.state.exit);
	});
};
const resumeUnoffered = (entry) => entry._tag === "Single" ? entry.resume(exitFalse) : entry.resume(exitSucceed(entry.remaining.slice(entry.offset)));
const takeOfferUnsafe = (offers) => {
	const entry = offers.values().next().value;
	if (entry._tag === "Single") {
		offers.delete(entry);
		entry.resume(exitTrue);
		return entry.message;
	}
	const message = entry.remaining[entry.offset++];
	if (entry.offset === entry.remaining.length) {
		offers.delete(entry);
		entry.resume(exitSucceed([]));
	}
	return message;
};
const releaseCapacity = (self) => {
	if (self.state._tag === "Done") return isDoneCause(self.state.exit.cause);
	else if (self.state.offers.size === 0) {
		if (self.state._tag === "Closing" && self.messages.length === 0) {
			finalize(self, self.state.exit, true);
			return isDoneCause(self.state.exit.cause);
		}
		return false;
	}
	for (const entry of self.state.offers) {
		let n = self.capacity - self.messages.length;
		if (n <= 0) break;
		else if (entry._tag === "Single") {
			append(self.messages, entry.message);
			self.state.offers.delete(entry);
			entry.resume(exitTrue);
		} else {
			for (; n > 0 && entry.offset < entry.remaining.length; n--) append(self.messages, entry.remaining[entry.offset++]);
			if (entry.offset < entry.remaining.length) break;
			self.state.offers.delete(entry);
			entry.resume(exitSucceed([]));
		}
		const state = self.state;
		if (state._tag === "Done") return isDoneCause(state.exit.cause);
	}
	scheduleReleaseTaker(self);
	return false;
};
const finalize = (self, exit, deferNotify = false) => {
	if (self.state._tag === "Done") return;
	const openState = self.state;
	self.state = {
		_tag: "Done",
		exit
	};
	if (openState.takers.size === 0 && openState.awaiters.size === 0) return;
	const notify = () => {
		for (const taker of openState.takers) taker.resume(exit);
		openState.takers.clear();
		for (const awaiter of openState.awaiters) awaiter(exit);
		openState.awaiters.clear();
	};
	if (deferNotify) self.dispatcher.scheduleTask(notify, 0);
	else notify();
};
const makeUnsafe$1 = (permits) => new SemaphoreImpl(permits);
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
		if (first === waiter) resume(void_);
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
const TypeId$8 = "~effect/Semaphore";
const withPermitsImpl = (self, n, spanName, options) => (effect) => uninterruptibleMask((restore) => takePermits(self, n, (fiber) => {
	onExitUnsafe(fiber, () => {
		self.releaseUnsafe(fiber, n);
	});
	return restore(effect);
}, restore, spanName, options));
var SemaphoreImpl = class {
	[TypeId$8] = TypeId$8;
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
		return suspend$2(() => {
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
				resume?.(void_);
			}
		}, 0);
		return this.free;
	}
	resize(permits) {
		return withFiber((fiber) => {
			this.permits = permits;
			if (this.free < 0) return void_;
			this.releaseUnsafe(fiber, 0);
			return void_;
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
const make$8 = (permits) => sync(() => new SemaphoreImpl(permits));
const BigInt$1 = globalThis.BigInt;
const toNumber = (b) => {
	if (b > BigInt$1(Number.MAX_SAFE_INTEGER) || b < BigInt$1(Number.MIN_SAFE_INTEGER)) return none$1();
	return some(Number(b));
};
const bigint0 = BigInt(0);
const bigint1 = BigInt(1);
const decimalBase = BigInt(1e3);
const binaryBase = BigInt(1024);
const decimalUnits = [
	{
		symbol: "B",
		factor: bigint1,
		names: [
			"B",
			"byte",
			"bytes"
		]
	},
	{
		symbol: "kB",
		factor: decimalBase,
		names: [
			"kB",
			"kilobyte",
			"kilobytes"
		]
	},
	{
		symbol: "MB",
		factor: decimalBase ** BigInt(2),
		names: [
			"MB",
			"megabyte",
			"megabytes"
		]
	},
	{
		symbol: "GB",
		factor: decimalBase ** BigInt(3),
		names: [
			"GB",
			"gigabyte",
			"gigabytes"
		]
	},
	{
		symbol: "TB",
		factor: decimalBase ** BigInt(4),
		names: [
			"TB",
			"terabyte",
			"terabytes"
		]
	},
	{
		symbol: "PB",
		factor: decimalBase ** BigInt(5),
		names: [
			"PB",
			"petabyte",
			"petabytes"
		]
	},
	{
		symbol: "EB",
		factor: decimalBase ** BigInt(6),
		names: [
			"EB",
			"exabyte",
			"exabytes"
		]
	},
	{
		symbol: "ZB",
		factor: decimalBase ** BigInt(7),
		names: [
			"ZB",
			"zettabyte",
			"zettabytes"
		]
	},
	{
		symbol: "YB",
		factor: decimalBase ** BigInt(8),
		names: [
			"YB",
			"yottabyte",
			"yottabytes"
		]
	},
	{
		symbol: "RB",
		factor: decimalBase ** BigInt(9),
		names: [
			"RB",
			"ronnabyte",
			"ronnabytes"
		]
	},
	{
		symbol: "QB",
		factor: decimalBase ** BigInt(10),
		names: [
			"QB",
			"quettabyte",
			"quettabytes"
		]
	}
];
const binaryUnits = [
	decimalUnits[0],
	{
		symbol: "KiB",
		factor: binaryBase,
		names: [
			"KiB",
			"kibibyte",
			"kibibytes"
		]
	},
	{
		symbol: "MiB",
		factor: binaryBase ** BigInt(2),
		names: [
			"MiB",
			"mebibyte",
			"mebibytes"
		]
	},
	{
		symbol: "GiB",
		factor: binaryBase ** BigInt(3),
		names: [
			"GiB",
			"gibibyte",
			"gibibytes"
		]
	},
	{
		symbol: "TiB",
		factor: binaryBase ** BigInt(4),
		names: [
			"TiB",
			"tebibyte",
			"tebibytes"
		]
	},
	{
		symbol: "PiB",
		factor: binaryBase ** BigInt(5),
		names: [
			"PiB",
			"pebibyte",
			"pebibytes"
		]
	},
	{
		symbol: "EiB",
		factor: binaryBase ** BigInt(6),
		names: [
			"EiB",
			"exbibyte",
			"exbibytes"
		]
	},
	{
		symbol: "ZiB",
		factor: binaryBase ** BigInt(7),
		names: [
			"ZiB",
			"zebibyte",
			"zebibytes"
		]
	},
	{
		symbol: "YiB",
		factor: binaryBase ** BigInt(8),
		names: [
			"YiB",
			"yobibyte",
			"yobibytes"
		]
	}
];
const allUnits = [...decimalUnits, ...binaryUnits.slice(1)];
const unitsByName = new Map(allUnits.flatMap((unit) => unit.names.map((name) => [name, unit])));
const make$7 = (value) => value;
const invalid = (message) => {
	throw new Error(`Invalid ByteSize: ${message}`);
};
const fromNumber = (input) => {
	if (!Number.isSafeInteger(input) || input < 0) return invalid(`expected a non-negative safe integer, received ${input}`);
	return make$7(BigInt(input));
};
const scaleDecimal = (quantity, factor) => {
	const match = /^(\d+)(?:\.(\d+))?(?:e([+-]\d+))?$/.exec(quantity);
	if (match === null) return void 0;
	const fraction = match[2] ?? "";
	const numerator = BigInt(match[1] + fraction) * factor;
	const shift = Number(match[3] ?? 0) - fraction.length;
	if (shift >= 0) return numerator * BigInt(10) ** BigInt(shift);
	const scale = BigInt(10) ** BigInt(-shift);
	return numerator % scale === bigint0 ? numerator / scale : void 0;
};
const fromStringUnsafe = (input) => {
	const match = /^\s*(\d+(?:\.\d+)?)\s*([A-Za-z]+)\s*$/.exec(input);
	if (match === null) return invalid(`unsupported syntax ${JSON.stringify(input)}`);
	const unit = unitsByName.get(match[2]);
	if (unit === void 0) return invalid(`unsupported unit ${JSON.stringify(match[2])}`);
	const value = scaleDecimal(match[1], unit.factor);
	if (value === void 0) return invalid(`${JSON.stringify(input)} does not represent an integral number of bytes`);
	return make$7(value);
};
const fromInputUnsafe = (input) => {
	switch (typeof input) {
		case "bigint":
			if (input < bigint0) return invalid(`expected a non-negative bigint, received ${input}`);
			return make$7(input);
		case "number": return fromNumber(input);
		case "string": return fromStringUnsafe(input);
	}
	return invalid(`unsupported input ${input}`);
};
const bytes = (value) => typeof value === "bigint" ? fromInputUnsafe(value) : fromNumber(value);
const makeUnsafe = makeLatchUnsafe;
const make$6 = makeLatch;
const TypeId$7 = "~effect/MutableRef";
const MutableRefProto = {
	[TypeId$7]: TypeId$7,
	...PipeInspectableProto,
	toJSON() {
		return {
			_id: "MutableRef",
			current: toJson(this.current)
		};
	}
};
const make$5 = (value) => {
	const ref = Object.create(MutableRefProto);
	ref.current = value;
	return ref;
};
const TypeId$6 = "~effect/Channel";
const isChannel = (u) => hasProperty(u, TypeId$6);
const ChannelProto = {
	[TypeId$6]: {
		_Env: identity,
		_InErr: identity,
		_InElem: identity,
		_OutErr: identity,
		_OutElem: identity
	},
	pipe() {
		return pipeArguments(this, arguments);
	}
};
const fromTransform$1 = (transform) => {
	const self = Object.create(ChannelProto);
	self.transform = (upstream, scope) => catchCause(transform(upstream, scope), (cause) => succeed$2(failCause$2(cause)));
	return self;
};
const transformPull$1 = (self, f) => fromTransform$1((upstream, scope) => flatMap$1(toTransform(self)(upstream, scope), (pull) => f(pull, scope)));
const fromPull$1 = (effect) => fromTransform$1((_, __) => effect);
const fromTransformBracket = (f) => fromTransform$1(fnUntraced(function* (upstream, scope) {
	const closableScope = forkUnsafe(scope);
	const onCause = (cause) => close(closableScope, doneExitFromCause(cause));
	const pull = yield* onError(f(upstream, scope, closableScope), onCause);
	return onError(pull, onCause);
}));
const toTransform = (channel) => channel.transform;
const asyncQueue = (scope, f, options) => make$9({
	capacity: options?.bufferSize,
	strategy: options?.strategy
}).pipe(tap$1((queue) => addFinalizer(scope, shutdown(queue))), tap$1((queue) => provide(f(queue), scope).pipe(catchCause((cause) => failCause$1(queue, cause)), forkIn(scope, { startImmediately: true }))));
const callbackArray = (f, options) => fromTransform$1((_, scope) => map$2(asyncQueue(scope, f, options), takeAll));
const suspend$1 = (evaluate) => fromTransform$1((upstream, scope) => suspend$3(() => toTransform(evaluate())(upstream, scope)));
const succeed = (value) => fromEffect(succeed$2(value));
const empty$2 = fromPull$1(succeed$2(done()));
const fail$1 = (error) => fromPull$1(succeed$2(fail$2(error)));
const failCause = (cause) => fromPull$1(failCause$2(cause));
const die$1 = (defect) => failCause(die$2(defect));
const fromEffect = (effect) => fromPull$1(sync$1(() => {
	let done$12 = false;
	return suspend$3(() => {
		if (done$12) return done();
		done$12 = true;
		return effect;
	});
}));
const fromEffectDrain = (effect) => fromPull$1(flatMap$1(effect, () => done()));
const fromQueueArray = (queue) => fromPull$1(succeed$2(takeAll(queue)));
const fromReadableStream$1 = (options) => fromTransform$1((_, scope) => readableStreamToPullUnsafe({
	scope,
	readable: options.evaluate(),
	onError: options.onError,
	releaseLockOnEnd: options.releaseLockOnEnd
}));
const readableStreamToPullUnsafe = (options) => {
	const reader = options.readable.getReader();
	const exit = options.exit ?? make$5(void 0);
	const pull = suspend$3(() => {
		if (exit.current) return exit.current;
		return matchCauseEffect(tryPromise({
			try: () => reader.read(),
			catch: options.onError
		}), {
			onFailure: (cause) => exit.current ?? failCause$2(cause),
			onSuccess: ({ done: done$11, value }) => {
				if (exit.current) return exit.current;
				return done$11 ? done() : succeed$2(of(value));
			}
		});
	});
	return as(addFinalizer(options.scope, options.releaseLockOnEnd ? sync$1(() => reader.releaseLock()) : promise(() => reader.cancel().catch((error) => reader.closed.then(() => Promise.reject(error), constVoid))).pipe(ensuring$2(sync$1(() => reader.releaseLock())))), pull);
};
const map$1 = dual(2, (self, f) => transformPull$1(self, (pull) => sync$1(() => {
	let i = 0;
	return map$2(pull, (o) => f(o, i++));
})));
const mapDone = dual(2, (self, f) => mapDoneEffect(self, (o) => succeed$2(f(o))));
const mapDoneEffect = dual(2, (self, f) => transformPull$1(self, (pull) => succeed$2(catchDone(pull, (done$13) => flatMap$1(f(done$13), done)))));
const concurrencyIsSequential = (concurrency) => concurrency === void 0 || concurrency !== "unbounded" && concurrency <= 1;
const mapEffect$1 = dual((args) => isChannel(args[0]), (self, f, options) => concurrencyIsSequential(options?.concurrency) ? mapEffectSequential(self, f) : mapEffectConcurrent(self, f, options));
const mapEffectSequential = (self, f) => fromTransform$1((upstream, scope) => {
	let i = 0;
	return map$2(toTransform(self)(upstream, scope), flatMap$1((o) => f(o, i++)));
});
const mapEffectConcurrent = (self, f, options) => fromTransformBracket(fnUntraced(function* (upstream, scope, forkedScope) {
	let i = 0;
	const pull = yield* toTransform(self)(upstream, scope);
	const concurrencyN = options.concurrency === "unbounded" ? Number.MAX_SAFE_INTEGER : Math.min(options.concurrency, Number.MAX_SAFE_INTEGER);
	const queue = yield* bounded(0);
	yield* addFinalizer(forkedScope, shutdown(queue));
	const runFork = runForkWith(yield* context());
	const trackFiber = runIn(forkedScope);
	if (options.unordered) {
		const semaphore = makeUnsafe$1(concurrencyN);
		const release = constant(semaphore.release(1));
		const handle = matchCauseEffect({
			onFailure: (cause) => flatMap$1(failCause$1(queue, cause), release),
			onSuccess: (value) => flatMap$1(offer(queue, value), release)
		});
		yield* semaphore.take(1).pipe(flatMap$1(() => pull), flatMap$1((value) => {
			const index = i++;
			trackFiber(runFork(handle(suspend$3(() => f(value, index)))));
			return void_$1;
		}), forever({ disableYield: true }), catchCause((cause) => semaphore.withPermits(concurrencyN - 1)(failCause$1(queue, cause))), forkIn(forkedScope));
	} else {
		const effects = yield* bounded(concurrencyN - 2);
		yield* addFinalizer(forkedScope, shutdown(effects));
		yield* take(effects).pipe(flatten, flatMap$1((value) => offer(queue, value)), forever({ disableYield: true }), catchCause((cause) => failCause$1(queue, cause)), forkIn(forkedScope));
		let errorCause;
		const onExit = (exit) => {
			if (exit._tag === "Success") return;
			errorCause = exit.cause;
			failCauseUnsafe(queue, exit.cause);
		};
		yield* pull.pipe(flatMap$1((value) => {
			if (errorCause) return failCause$2(errorCause);
			const index = i++;
			const fiber = runFork(suspend$3(() => f(value, index)));
			trackFiber(fiber);
			fiber.addObserver(onExit);
			return offer(effects, join$1(fiber));
		}), forever({ disableYield: true }), catchCause((cause) => offer(effects, failCause$3(cause)).pipe(andThen$1(failCause$1(effects, cause)))), forkIn(forkedScope));
	}
	return take(queue);
}));
const flattenArray = (self) => transformPull$1(self, (pull) => {
	let array;
	let index = 0;
	const pump = suspend$3(function loop() {
		if (array === void 0) return flatMap$1(pull, (array_) => {
			switch (array_.length) {
				case 0: return loop();
				case 1: return succeed$2(array_[0]);
				default:
					array = array_;
					return succeed$2(array_[index++]);
			}
		});
		const next = array[index++];
		if (index >= array.length) {
			array = void 0;
			index = 0;
		}
		return succeed$2(next);
	});
	return succeed$2(pump);
});
const tapError$1 = dual(2, (self, f) => transformPull$1(self, (pull) => succeed$2(tapError$2(pull, (err) => isDone(err) ? void_$1 : asVoid(f(err))))));
const merge$1 = dual((args) => isChannel(args[0]) && isChannel(args[1]), (left, right, options) => fromTransformBracket(fnUntraced(function* (upstream, _scope, forkedScope) {
	const strategy = options?.haltStrategy ?? "both";
	const queue = yield* bounded(0);
	yield* addFinalizer(forkedScope, shutdown(queue));
	let done = 0;
	function onExit(side, cause) {
		done++;
		if (!isDoneCause(cause)) return failCause$1(queue, cause);
		switch (strategy) {
			case "both": return done === 2 ? failCause$1(queue, cause) : void_$1;
			case "left":
			case "right": return side === strategy ? failCause$1(queue, cause) : void_$1;
			case "either": return failCause$1(queue, cause);
		}
	}
	const runSide = (side, channel, scope) => toTransform(channel)(upstream, scope).pipe(flatMap$1((pull) => pull.pipe(flatMap$1((value) => offer(queue, value)), forever)), onError((cause) => onExitPrimitive$1(doneExitFromCause(cause), (exit) => close(scope, exit)).pipe(matchCauseEffect({
		onFailure: (cause) => onExit(side, cause),
		onSuccess: () => onExit(side, cause)
	}))), forkIn(forkedScope, { startImmediately: true }));
	yield* runSide("left", left, forkUnsafe(forkedScope));
	yield* runSide("right", right, forkUnsafe(forkedScope));
	return take(queue);
})));
const mergeEffect$1 = dual(2, (self, effect) => merge$1(self, fromEffectDrain(effect), { haltStrategy: "left" }));
const splitLines$1 = () => fromTransform$1((upstream, _scope) => sync$1(() => {
	let stringBuilder = "";
	let midCRLF = false;
	let done$8 = none$1();
	function splitLinesArray(chunk) {
		const chunkBuilder = [];
		function pushLine(segment) {
			if (stringBuilder.length === 0) chunkBuilder.push(segment);
			else {
				chunkBuilder.push(stringBuilder + segment);
				stringBuilder = "";
			}
		}
		for (let i = 0; i < chunk.length; i++) {
			const str = chunk[i];
			if (str.length !== 0) {
				let from = 0;
				let indexOfCR = str.indexOf("\r");
				let indexOfLF = str.indexOf("\n");
				if (midCRLF) {
					if (indexOfLF === 0) {
						from = 1;
						indexOfLF = str.indexOf("\n", from);
					}
					midCRLF = false;
				}
				while (indexOfCR !== -1 || indexOfLF !== -1) if (indexOfCR === -1 || indexOfLF !== -1 && indexOfLF < indexOfCR) {
					pushLine(str.substring(from, indexOfLF));
					from = indexOfLF + 1;
					indexOfLF = str.indexOf("\n", from);
				} else {
					pushLine(str.substring(from, indexOfCR));
					if (str.length === indexOfCR + 1) {
						midCRLF = true;
						from = str.length;
						indexOfCR = -1;
					} else {
						from = indexOfCR + (indexOfLF === indexOfCR + 1 ? 2 : 1);
						indexOfCR = str.indexOf("\r", from);
						indexOfLF = str.indexOf("\n", from);
					}
				}
				stringBuilder = stringBuilder + str.substring(from);
			}
		}
		return isReadonlyArrayNonEmpty(chunkBuilder) ? chunkBuilder : null;
	}
	const pullOrFlush = suspend$3(() => {
		if (done$8._tag === "Some") return done(done$8.value);
		return matchEffect(upstream, {
			onSuccess: loop,
			onFailure: failCause$2,
			onDone: (leftover) => {
				done$8 = some(leftover);
				if (stringBuilder.length > 0) {
					const last = stringBuilder;
					stringBuilder = "";
					midCRLF = false;
					return succeed$2([last]);
				}
				return done(leftover);
			}
		});
	});
	function loop(chunk) {
		const lines = splitLinesArray(chunk);
		return lines !== null ? succeed$2(lines) : pullOrFlush;
	}
	return pullOrFlush;
}));
const decodeText$1 = (encoding, options) => fromTransform$1((upstream, _scope) => sync$1(() => {
	const decoder = new TextDecoder(encoding, options);
	const streamOptions = { stream: true };
	let pull = upstream.pipe(map$2(map$3((bytes) => decoder.decode(bytes, streamOptions))), catchDone((leftover) => {
		pull = done(leftover);
		const last = decoder.decode();
		return last.length > 0 ? succeed$2(of(last)) : pull;
	}));
	return suspend$3(() => pull);
}));
const pipeTo = dual(2, (self, that) => fromTransform$1((upstream, scope) => flatMap$1(toTransform(self)(upstream, scope), (upstream) => toTransform(that)(upstream, scope))));
const UpstreamFailure = Symbol.for("effect/Channel/UpstreamFailure");
const isUpstreamFailure = (reason) => {
	if (reason._tag !== "Die") return false;
	try {
		return hasProperty(reason.defect, UpstreamFailure) && isCause(reason.defect[UpstreamFailure]);
	} catch {
		return false;
	}
};
const hasUpstreamFailure = (cause) => cause.reasons.some(isUpstreamFailure);
const upstreamFailureToDefect = (pull) => catchCause(pull, (cause) => {
	const done = filterDone(cause);
	return isSuccess(done) ? failCause$2(cause) : die$3({ [UpstreamFailure]: done.failure });
});
const unwrapUpstreamFailure = (cause) => hasUpstreamFailure(cause) ? fromReasons(cause.reasons.flatMap((reason) => isUpstreamFailure(reason) ? reason.defect[UpstreamFailure].reasons : [reason])) : cause;
const failUnwrapped = (cause) => failCause$2(unwrapUpstreamFailure(cause));
const restoreUpstreamFailure = (effect) => uninterruptibleMask$1((restore) => catchCause(restore(effect), failUnwrapped));
const unwrap$2 = (channel) => fromTransform$1((upstream, scope) => {
	let pull;
	return succeed$2(suspend$3(() => {
		if (pull) return pull;
		return channel.pipe(provide(scope), flatMap$1((channel) => toTransform(channel)(upstream, scope)), flatMap$1((pull_) => pull = pull_));
	}));
});
const interruptWhen$1 = dual(2, (self, effect) => merge$1(self, fromPull$1(succeed$2(flatMap$1(effect, done))), { haltStrategy: "either" }));
const onExit = dual(2, (self, finalizer) => fromTransformBracket((upstream, scope, forkedScope) => addFinalizerExit(forkedScope, finalizer).pipe(andThen$1(toTransform(self)(upstream, scope)))));
const ensuring$1 = dual(2, (self, finalizer) => onExit(self, (_) => finalizer));
const runWith = (self, f, onHalt) => suspend$3(() => {
	const scope = makeUnsafe$2();
	const makePull = toTransform(self)(done(), scope);
	return catchDone(flatMap$1(makePull, f), onHalt ? onHalt : succeed$2).pipe(onExit$1((exit) => close(scope, exit)));
});
const provideService$1 = dual(3, (self, key, service) => fromTransform$1((upstream, scope) => map$2(provideService$2(toTransform(self)(upstream, scope), key, service), provideService$2(key, service))));
const runDrain$1 = (self) => runWith(self, (pull) => forever(pull, { disableYield: true }));
const runForEach = dual(2, (self, f) => runWith(self, (pull) => forever(flatMap$1(pull, f), { disableYield: true })));
const mkUint8Array$1 = (self) => map$2(runFold(self, () => ({
	bytes: 0,
	arrays: []
}), (acc, chunk) => {
	for (let i = 0; i < chunk.length; i++) {
		acc.bytes += chunk[i].length;
		acc.arrays.push(chunk[i]);
	}
	return acc;
}), ({ arrays, bytes }) => {
	const result = new Uint8Array(bytes);
	let offset = 0;
	for (let i = 0; i < arrays.length; i++) {
		const array = arrays[i];
		result.set(array, offset);
		offset += array.length;
	}
	return result;
});
const runFold = dual(3, (self, initial, f) => suspend$3(() => {
	let state = initial();
	return runWith(self, (pull) => whileLoop({
		while: constTrue,
		body: () => pull,
		step: (value) => {
			state = f(state, value);
		}
	}), () => succeed$2(state));
}));
const toPullScoped = (self, scope) => toTransform(self)(done(), scope);
const TypeId$5 = "~effect/PathFilter";
const isFilter = (u) => hasProperty(u, TypeId$5);
const splitScope = (scope) => {
	if (scope === "") return [];
	const segments = scope.split("/");
	for (const segment of segments) if (segment === "" || segment === "." || segment === "..") throw new Error(`PathFilter scope must not contain empty, "." or ".." segments: ${scope}`);
	return segments;
};
const incrementals = new WeakMap();
const register = (matcher, incremental) => {
	incrementals.set(matcher, incremental);
	return matcher;
};
const fromMatcher = (matcher, directory = true) => ({
	initial: "",
	step: (path, name) => path === "" ? name : `${path}/${name}`,
	accepts: (path, isDirectory) => matcher.match(path, isDirectory),
	matchesBelow: (path) => matcher.matchesBelow === void 0 || matcher.matchesBelow(path),
	directory
});
var Pending = class {
	depth;
	constructor(depth) {
		this.depth = depth;
	}
};
const outside = new Pending(-1);
const linkBaseline = -2;
const compileRule = (rule) => {
	const pending = [];
	for (let depth = 0; depth <= rule.scope.length; depth++) pending.push(new Pending(depth));
	return {
		include: rule._tag === "Include",
		inherit: rule.subtree === "inherit",
		barrier: rule.subtree === "barrier",
		directoryOnly: rule.directoryOnly,
		scope: rule.scope,
		incremental: incrementals.get(rule.matcher) ?? fromMatcher(rule.matcher),
		pending
	};
};
const advance = (rule, state, name, explicit) => {
	const step = explicit ? rule.incremental.stepExplicit : rule.incremental.step;
	if (!(state instanceof Pending)) return step === void 0 ? outside : step(state, name);
	if (state === outside) return outside;
	if (state.depth < rule.scope.length) return rule.scope[state.depth] === name ? rule.pending[state.depth + 1] : outside;
	return step === void 0 ? outside : step(rule.incremental.initial, name);
};
const accepted = (rule, state, directory) => !(state instanceof Pending) && (directory || !rule.directoryOnly) && rule.incremental.accepts(state, directory);
const reachable = (rule, state) => {
	if (!(state instanceof Pending)) return rule.incremental.matchesBelow(state);
	if (state === outside) return false;
	return state.depth < rule.scope.length || rule.incremental.matchesBelow(rule.incremental.initial);
};
const literals = (rule, state) => {
	if (state instanceof Pending && state.depth < rule.scope.length) return [rule.scope[state.depth]];
	return rule.incremental.literals?.(state instanceof Pending ? rule.incremental.initial : state);
};
const isUnlisted = (name) => name === "." || name === "..";
const prunedBelow = {
	prune: true,
	reached: false,
	candidates: []
};
const make$4 = (rules, defaultExcluded) => {
	const compiled = rules.map(compileRule);
	const excluded = (decision) => decision >= 0 ? !compiled[decision].include : decision === linkBaseline || defaultExcluded;
	const below = (states, inherited) => {
		if (!excluded(inherited)) return {
			prune: false,
			reached: inherited >= 0,
			candidates: void 0
		};
		let reached = false;
		let candidates = [];
		for (let i = Math.max(inherited + 1, 0); i < compiled.length; i++) {
			const rule = compiled[i];
			if (!rule.include || !reachable(rule, states[i])) continue;
			reached = true;
			const names = candidates && literals(rule, states[i]);
			candidates = names && candidates.concat(names.filter((name) => !isUnlisted(name)));
		}
		return {
			prune: !reached,
			reached,
			candidates: reached ? candidates : []
		};
	};
	const step = (state, name, directory, link) => {
		if (state.barrier !== -1) return {
			state,
			decision: state.barrier,
			excluded: true,
			...prunedBelow
		};
		const next = new Array(compiled.length);
		let decision = state.inherited;
		let inherited = state.inherited;
		for (let i = 0; i < compiled.length; i++) {
			const rule = compiled[i];
			const value = advance(rule, state.rules[i], name, false);
			next[i] = value;
			if (accepted(rule, value, directory)) {
				if (rule.inherit && i > inherited && rule.include === excluded(decision)) inherited = i;
				if (i > decision) decision = i;
			}
		}
		const rule = compiled[decision];
		const isExcluded = excluded(decision);
		if (isExcluded && rule?.barrier) return {
			state: {
				rules: next,
				inherited,
				barrier: decision
			},
			decision,
			excluded: true,
			...prunedBelow
		};
		let children = next;
		if (link) {
			children = compiled.map((rule, i) => rule.include ? advance(rule, state.rules[i], name, true) : next[i]);
			if (inherited >= 0 && compiled[inherited].include && !(inherited !== state.inherited && accepted(compiled[inherited], children[inherited], directory))) inherited = linkBaseline;
		}
		return {
			state: {
				rules: children,
				inherited,
				barrier: -1
			},
			decision,
			excluded: isExcluded,
			...below(children, inherited)
		};
	};
	const initial = {
		rules: compiled.map((rule) => rule.pending[0]),
		inherited: -1,
		barrier: -1
	};
	return {
		initial,
		root: below(initial.rules, -1),
		needsDirectory: compiled.some((rule) => rule.directoryOnly || rule.incremental.directory),
		step,
		excluded
	};
};
const evaluators = new WeakMap();
const evaluator = (filter) => {
	let evaluator = evaluators.get(filter);
	if (evaluator === void 0) {
		evaluator = make$4(filter.rules, filter.default === "exclude");
		evaluators.set(filter, evaluator);
	}
	return evaluator;
};
const leaves = (filter) => [filter, ...filter.restrictions];
const evaluate = (evaluator, segments, directory) => {
	let state = evaluator.initial;
	let decision = -1;
	for (let i = 0; i < segments.length; i++) {
		const visit = evaluator.step(state, segments[i], i < segments.length - 1 || directory, false);
		decision = visit.decision;
		if (visit.state.barrier !== -1) return decision;
		state = visit.state;
	}
	return decision;
};
const maxExpansions = 1e4;
const maxExpandedLength = 2 ** 22;
const maxBraceDepth = 64;
const compile = (patterns, dot) => {
	const nodes = [];
	const starts = new Set();
	for (const pattern of patterns) for (const expanded of expandBraces(pattern)) {
		const start = nodes.length;
		if (compilePattern(expanded, nodes)) starts.add(start);
	}
	return fromNodes(nodes, starts, dot);
};
const fromNodes = (nodes, starts, dot) => {
	const initial = closure(nodes, starts);
	return {
		nodes,
		initial,
		dot,
		masks: nodes.length <= 32 ? compileMasks(nodes, initial) : void 0
	};
};
const compileMasks = (nodes, initial) => {
	let start = 0;
	for (const state of initial) start |= 1 << state;
	let globstar = 0;
	let end = 0;
	let endFile = 0;
	for (let i = 0; i < nodes.length; i++) {
		const node = nodes[i];
		const bit = 1 << i;
		if (node._tag === "Globstar") globstar |= bit;
		else if (node._tag === "End") {
			end |= bit;
			if (!node.directoryOnly) endFile |= bit;
		}
	}
	return {
		initial: start,
		globstar,
		end,
		endFile
	};
};
const isUnc = (path) => path.startsWith("//") && path[2] !== void 0 && path[2] !== "/";
const compilePattern = (pattern, nodes) => {
	if (pattern === "" || isUnc(pattern)) return false;
	const raw = splitSegments(pattern);
	const globstar = raw.indexOf("**");
	if (globstar !== -1 && raw.some((segment, i) => i > globstar && (segment === "." || segment === ".."))) return false;
	const { directory, segments } = normalize(raw);
	if (segments.length === 0) return false;
	for (const segment of segments) if (segment !== "**") nodes.push(compileSegment(Array.from(segment)));
	else if (nodes[nodes.length - 1] !== globstarNode) nodes.push(globstarNode);
	nodes.push({
		_tag: "End",
		directoryOnly: directory
	});
	return true;
};
const globstarNode = { _tag: "Globstar" };
const splitSegments = (pattern) => {
	const segments = [];
	let start = 0;
	for (let i = 0; i < pattern.length; i++) if (pattern[i] === "\\") i++;
	else if (pattern[i] === "/") {
		segments.push(pattern.slice(start, i));
		start = i + 1;
	}
	segments.push(pattern.slice(start));
	return segments;
};
const drive = /^[A-Za-z]:/;
const isDrive = (segment) => segment.length === 2 && drive.test(segment);
const isRoot = (name) => name === "" || name.length === 3 && name[2] === "/" && drive.test(name);
const isAbsolute = (path) => path.startsWith("/") || path[2] === "/" && drive.test(path);
const normalize = (raw) => {
	const segments = [];
	let i = 0;
	if (raw.length > 1 && (raw[0] === "" || isDrive(raw[0]))) {
		segments.push(raw[0] === "" ? "" : `${raw[0]}/`);
		i = 1;
	}
	let directory = false;
	for (; i < raw.length; i++) {
		const segment = raw[i];
		if (segment === "" || segment === ".") directory = i === raw.length - 1 && segments.length > 0;
		else {
			segments.push(segment);
			directory = false;
		}
	}
	if (segments.length === 0 && raw.includes(".")) segments.push(".");
	return {
		segments,
		directory
	};
};
const compileSegment = (chars) => {
	const tokens = [];
	let literal = "";
	let magic = false;
	let classes = true;
	for (let i = 0; i < chars.length; i++) {
		const char = chars[i];
		if (char === "\\" && i + 1 < chars.length) {
			literal += chars[++i];
			tokens.push({
				_tag: "Char",
				code: chars[i].codePointAt(0)
			});
		} else if (char === "*") {
			magic = true;
			if (tokens[tokens.length - 1]?._tag !== "Star") tokens.push({ _tag: "Star" });
		} else if (char === "?") {
			magic = true;
			tokens.push({ _tag: "Any" });
		} else if (char === "[" && classes) {
			const parsed = parseClass(chars, i);
			if (parsed === void 0) {
				classes = false;
				literal += char;
				tokens.push({
					_tag: "Char",
					code: char.codePointAt(0)
				});
			} else {
				magic = true;
				tokens.push(parsed.token);
				i = parsed.end;
			}
		} else {
			literal += char;
			tokens.push({
				_tag: "Char",
				code: char.codePointAt(0)
			});
		}
	}
	return magic ? makeWildcard(tokens) : {
		_tag: "Literal",
		value: literal
	};
};
const makeWildcard = (tokens) => {
	const first = tokens[0];
	return {
		_tag: "Wildcard",
		tokens,
		leadingDot: first?._tag === "Char" && first.code === 46,
		affixes: compileAffixes(tokens)
	};
};
const compileAffixes = (tokens) => {
	let prefix = "";
	let suffix;
	for (const token of tokens) if (token._tag === "Star" && suffix === void 0) suffix = "";
	else if (token._tag === "Char" && (token.code < 55296 || token.code > 57343)) {
		const char = String.fromCodePoint(token.code);
		if (suffix === void 0) prefix += char;
		else suffix += char;
	} else return;
	return suffix === void 0 ? void 0 : {
		prefix,
		suffix
	};
};
const range = (from, to) => [from.codePointAt(0), to.codePointAt(0)];
const posixClasses = {
	alnum: [
		...range("0", "9"),
		...range("A", "Z"),
		...range("a", "z")
	],
	alpha: [...range("A", "Z"), ...range("a", "z")],
	blank: [
		9,
		9,
		32,
		32
	],
	cntrl: [
		0,
		31,
		127,
		127
	],
	digit: range("0", "9"),
	graph: [33, 126],
	lower: range("a", "z"),
	print: [32, 126],
	punct: [
		33,
		47,
		58,
		64,
		91,
		96,
		123,
		126
	],
	space: [
		9,
		13,
		32,
		32
	],
	upper: range("A", "Z"),
	word: [
		...range("0", "9"),
		...range("A", "Z"),
		95,
		95,
		...range("a", "z")
	],
	xdigit: [
		...range("0", "9"),
		...range("A", "F"),
		...range("a", "f")
	]
};
const parsePosixClass = (chars, open) => {
	for (let i = open + 2; i < chars.length && i <= open + 8; i++) if (chars[i] === ":" && chars[i + 1] === "]") {
		const ranges = posixClasses[chars.slice(open + 2, i).join("")];
		return ranges === void 0 ? void 0 : {
			ranges,
			end: i + 1
		};
	}
};
const parseClass = (chars, open) => {
	let i = open + 1;
	const negated = chars[i] === "!" || chars[i] === "^";
	if (negated) i++;
	const ranges = [];
	for (let first = true; i < chars.length; i++, first = false) {
		let char = chars[i];
		if (char === "/") return;
		if (char === "]" && !first) return {
			token: {
				_tag: "Class",
				ranges,
				negated
			},
			end: i
		};
		if (char === "[" && chars[i + 1] === ":") {
			const posix = parsePosixClass(chars, i);
			if (posix !== void 0) {
				ranges.push(...posix.ranges);
				i = posix.end;
				continue;
			}
		}
		if (char === "\\" && i + 1 < chars.length) char = chars[++i];
		if (chars[i + 1] === "-" && i + 2 < chars.length && chars[i + 2] !== "]") {
			let next = i + 2;
			if (chars[next] === "/") return;
			if (chars[next] === "\\" && next + 1 < chars.length) next++;
			ranges.push(...range(char, chars[next]));
			i = next;
			continue;
		}
		ranges.push(...range(char, char));
	}
};
const expandBraces = (pattern) => {
	const chars = Array.from(pattern);
	const groups = matchBraceGroups(chars);
	if (groups.size === 0) return [pattern];
	const sequence = parseBraceSequence(chars, 0, chars.length, groups, 0);
	if (sequence === void 0) return [pattern];
	const count = countExpansions(sequence);
	return count > maxExpansions || count * pattern.length > maxExpandedLength ? [pattern] : expandSequence(sequence);
};
const matchBraceGroups = (chars) => {
	const groups = new Map();
	const stack = [];
	let classes = true;
	for (let i = 0; i < chars.length; i++) {
		const char = chars[i];
		if (char === "\\") i++;
		else if (char === "/") classes = true;
		else if (char === "[" && classes) {
			const parsed = parseClass(chars, i);
			if (parsed === void 0) classes = false;
			else i = parsed.end;
		} else if (char === "{") stack.push({
			open: i,
			commas: []
		});
		else if (char === ",") stack[stack.length - 1]?.commas.push(i);
		else if (char === "}") {
			const group = stack.pop();
			if (group === void 0) continue;
			const body = group.commas.length > 0 ? group.commas : parseRange(chars, group.open + 1, i);
			if (body !== void 0) groups.set(group.open, {
				close: i,
				body
			});
		}
	}
	return groups;
};
const numericRange = /^(0|[1-9]\d*)\.\.(0|[1-9]\d*)$/;
const parseRange = (chars, start, end) => {
	const match = end - start <= 34 ? numericRange.exec(chars.slice(start, end).join("")) : null;
	if (match === null) return;
	const from = Number(match[1]);
	const to = Number(match[2]);
	return Number.isSafeInteger(from) && Number.isSafeInteger(to) ? {
		from,
		to
	} : void 0;
};
const parseBraceSequence = (chars, start, end, groups, depth) => {
	const parts = [];
	let text = "";
	for (let i = start; i < end; i++) {
		const group = groups.get(i);
		if (group === void 0) {
			if (chars[i] === "\\" && i + 1 < end) text += chars[i++];
			text += chars[i];
			continue;
		}
		if (text !== "") {
			parts.push(text);
			text = "";
		}
		if (depth === maxBraceDepth) return;
		if ("from" in group.body) parts.push(group.body);
		else {
			const alternatives = [];
			let from = i + 1;
			for (const to of [...group.body, group.close]) {
				const alternative = parseBraceSequence(chars, from, to, groups, depth + 1);
				if (alternative === void 0) return;
				alternatives.push(alternative);
				from = to + 1;
			}
			parts.push(alternatives);
		}
		i = group.close;
	}
	if (text !== "") parts.push(text);
	return parts;
};
const countExpansions = (sequence) => {
	let count = 1;
	for (const part of sequence) if (typeof part !== "string") {
		let sum = 0;
		if ("from" in part) sum = Math.abs(part.to - part.from) + 1;
		else for (const alternative of part) sum += countExpansions(alternative);
		count *= sum;
		if (count > maxExpansions) return 1e400;
	}
	return count;
};
const expandSequence = (sequence) => {
	let out = [""];
	for (const part of sequence) if (typeof part === "string") out = out.map((prefix) => prefix + part);
	else {
		const alternatives = "from" in part ? expandRange(part) : part.flatMap(expandSequence);
		out = out.flatMap((prefix) => alternatives.map((alternative) => prefix + alternative));
	}
	return out;
};
const expandRange = ({ from, to }) => {
	const step = from <= to ? 1 : -1;
	const out = [];
	for (let n = from; n !== to + step; n += step) out.push(String(n));
	return out;
};
const matchToken = (token, code) => {
	switch (token._tag) {
		case "Char": return token.code === code;
		case "Any": return true;
		case "Star": return false;
		case "Class": {
			let found = false;
			for (let i = 0; i < token.ranges.length && !found; i += 2) found = code >= token.ranges[i] && code <= token.ranges[i + 1];
			return found !== token.negated;
		}
	}
};
const width = (code) => code > 65535 ? 2 : 1;
const matchWildcard = (node, name, dot) => {
	if (name === "." || name === ".." || name.startsWith(".") && !dot && !node.leadingDot) return false;
	if (node.affixes !== void 0) {
		const { prefix, suffix } = node.affixes;
		return name.length >= prefix.length + suffix.length && name.startsWith(prefix) && name.endsWith(suffix);
	}
	const { tokens } = node;
	let t = 0;
	let c = 0;
	let star = -1;
	let resume = 0;
	while (c < name.length) {
		if (tokens[t]?._tag === "Star") {
			star = t++;
			resume = c;
			continue;
		}
		const code = name.codePointAt(c);
		if (t < tokens.length && matchToken(tokens[t], code)) {
			t++;
			c += width(code);
		} else if (star !== -1) {
			t = star + 1;
			resume += width(name.codePointAt(resume));
			c = resume;
		} else return false;
	}
	while (tokens[t]?._tag === "Star") t++;
	return t === tokens.length;
};
const closure = (nodes, states) => {
	for (const state of states) if (nodes[state]._tag === "Globstar") states.add(state + 1);
	return states;
};
const step = (compiled, states, name) => {
	const explicit = new Set();
	const viaGlobstar = new Set();
	const root = isRoot(name);
	for (const state of states) {
		const node = compiled.nodes[state];
		switch (node._tag) {
			case "Globstar":
				if (!root && name !== "." && name !== ".." && (compiled.dot || !name.startsWith("."))) viaGlobstar.add(state);
				break;
			case "Literal":
				if (node.value === name) explicit.add(state + 1);
				break;
			case "Wildcard": if (!root && matchWildcard(node, name, compiled.dot)) explicit.add(state + 1);
		}
	}
	return {
		explicit: closure(compiled.nodes, explicit),
		globstar: closure(compiled.nodes, viaGlobstar)
	};
};
const union = (step) => {
	if (step.globstar.size === 0) return step.explicit;
	const states = new Set(step.explicit);
	for (const state of step.globstar) states.add(state);
	return states;
};
const accepts = (compiled, states, isDirectory) => {
	for (const state of states) {
		const node = compiled.nodes[state];
		if (node._tag === "End" && (isDirectory || !node.directoryOnly)) return true;
	}
	return false;
};
const canDescend = (compiled, states) => {
	for (const state of states) if (compiled.nodes[state]._tag !== "End") return true;
	return false;
};
const stepMasks = (compiled, masks, states, name, root, explicit = false) => {
	let next = !explicit && !root && name !== "." && name !== ".." && (compiled.dot || !name.startsWith(".")) ? states & masks.globstar : 0;
	let segments = states & ~(masks.globstar | masks.end);
	while (segments !== 0) {
		const bit = segments & -segments;
		segments ^= bit;
		const node = compiled.nodes[31 - Math.clz32(bit)];
		if (node._tag === "Literal" ? node.value === name : node._tag === "Wildcard" && !root && matchWildcard(node, name, compiled.dot)) next |= bit << 1;
	}
	return next | (next & masks.globstar) << 1;
};
const literalNames = (compiled, states) => {
	const names = [];
	for (const state of states) {
		const node = compiled.nodes[state];
		if (node._tag === "Literal") names.push(node.value);
		else if (node._tag !== "End") return;
	}
	return names;
};
const bits = function* (mask) {
	while (mask !== 0) {
		const bit = mask & -mask;
		mask ^= bit;
		yield 31 - Math.clz32(bit);
	}
};
const incremental = (compiled) => {
	const { masks } = compiled;
	if (masks !== void 0) return {
		initial: masks.initial,
		step: (states, name) => stepMasks(compiled, masks, states, name, false),
		stepExplicit: (states, name) => stepMasks(compiled, masks, states, name, false, true),
		accepts: (states, directory) => (states & (directory ? masks.end : masks.endFile)) !== 0,
		matchesBelow: (states) => (states & ~masks.end) !== 0,
		literals: (states) => literalNames(compiled, bits(states)),
		directory: masks.end !== masks.endFile
	};
	return {
		initial: compiled.initial,
		step: (states, name) => union(step(compiled, states, name)),
		stepExplicit: (states, name) => step(compiled, states, name).explicit,
		accepts: (states, directory) => accepts(compiled, states, directory),
		matchesBelow: (states) => canDescend(compiled, states),
		literals: (states) => literalNames(compiled, states),
		directory: compiled.nodes.some((node) => node._tag === "End" && node.directoryOnly)
	};
};
const pathMatcher = (compiled) => {
	const machine = incremental(compiled);
	const run = (path) => {
		let state = machine.initial;
		let empty = true;
		for (const name of path.split("/")) if (name !== "" && name !== ".") {
			state = machine.step(state, name);
			empty = false;
		}
		return {
			state,
			empty
		};
	};
	return register({
		match: (path, directory) => {
			const { empty, state } = run(path);
			return !empty && machine.accepts(state, directory);
		},
		matchesBelow: (directory) => machine.matchesBelow(run(directory).state)
	}, machine);
};
const isRelativePattern = (pattern) => namesSegments(pattern, false);
const namesSegments = (pattern, absolute) => expandBraces(pattern).every((expanded) => (absolute || !isAbsolute(expanded)) && splitSegments(expanded).every((segment) => {
	const decoded = segment.replace(/\\(.)/gsu, "$1");
	return decoded !== ".." && !decoded.includes("/");
}));
const join = (parent, name) => {
	if (parent === "") return name === "" ? "/" : name;
	return parent.endsWith("/") ? parent + name : `${parent}/${name}`;
};
const isMissing = (error) => error.reason._tag === "NotFound" || error.reason._tag === "BadResource";
const isIgnorable = (error) => isMissing(error) || error.reason._tag === "PermissionDenied";
const isNotLink = (error) => isIgnorable(error) || error.reason._tag === "Unknown";
const DIRECTORY_CONCURRENCY = 16;
const byName = mapInput(String$1, (entry) => entry.name);
const make$3 = (fs, filters) => (input, options) => {
	let filter;
	let absolute;
	try {
		absolute = compileAbsolute(input);
		filter = absolute === void 0 ? filters.fromInput(input) : filters.select([filters.include(absolute.matcher)]);
	} catch (error) {
		return die$3(error);
	}
	if (absolute === void 0) return walk(fs, filter, options?.root ?? "");
	const { includesRoot, root } = absolute;
	const paths = map$2(walk(fs, filter, root), map$3((path) => join(root, path)));
	if (!includesRoot) return paths;
	return zipWith(fs.stat(root).pipe(as(true), catchIf(isMissing, () => succeed$2(false))), paths, (exists, paths) => exists ? [root, ...paths] : paths);
};
const compileAbsolute = (input) => {
	if (typeof input !== "string" || !isAbsolute(input) || isUnc(input)) return;
	if (!namesSegments(input, true)) throw new Error(`FileSystem.glob patterns must not contain ".." segments or escaped "/": ${input}`);
	const root = input.startsWith("/") ? "/" : input.slice(0, 3);
	const compiled = compile([input], false);
	const states = union(step(compiled, compiled.initial, root === "/" ? "" : root));
	return {
		root,
		matcher: pathMatcher(fromNodes(compiled.nodes, new Set(states), false)),
		includesRoot: accepts(compiled, states, true)
	};
};
const candidatesOf = (belows) => {
	for (const below of belows) if (below.candidates !== void 0) return below.candidates;
};
const walk = fnUntraced(function* (fs, filter, root) {
	const evaluators = leaves(filter).map(evaluator);
	const roots = evaluators.map((evaluator) => evaluator.root);
	if (roots.some((below) => below.prune)) return [];
	const needsDirectory = evaluators.some((evaluator) => evaluator.needsDirectory);
	const toFsPath = (relative) => relative === "" ? root === "" ? "." : root : join(root, relative);
	const probe = (parent, name) => {
		const path = toFsPath(join(parent, name));
		return fs.stat(path).pipe(map$2((info) => info.type), catchReason("PlatformError", "NotFound", () => fs.readLink(path).pipe(as("SymbolicLink"), catchIf(isNotLink, () => succeed$2(void 0)))), catchIf(isMissing, () => succeed$2(void 0)), flatMap$1((type) => type === "Directory" ? fs.readLink(path).pipe(as("SymbolicLink"), catchIf(isNotLink, () => succeed$2(type))) : succeed$2(type)), map$2((type) => type === void 0 ? void 0 : {
			name,
			type
		}));
	};
	const entries = (relative, candidates, named) => named && candidates !== void 0 ? map$2(forEach$1(new Set(candidates), (name) => probe(relative, name), { concurrency: 16 }), (found) => ({
		entries: sort(found.filter(isNotUndefined), byName),
		named: true
	})) : map$2(catchIf(fs.readDirectoryEntries(toFsPath(relative)), named ? isMissing : isIgnorable, () => succeed$2([])), (listing) => ({
		entries: sort(listing, byName),
		named: false
	}));
	const visit = ({ name, type }, parent, states) => {
		const relative = join(parent, name);
		const step = (own, link) => evaluators.map((evaluator, i) => evaluator.step(states[i], name, own, link));
		const child = (visits, isDirectory, link) => {
			const accepted = visits.every((visit) => !visit.excluded);
			const descend = isDirectory && visits.every((visit) => !visit.prune) && (!link || visits.some((visit) => visit.reached));
			if (!accepted && !descend) return;
			return {
				relative,
				accepted,
				states: visits.map((visit) => visit.state),
				descend,
				candidates: descend ? candidatesOf(visits) : void 0
			};
		};
		if (type === "Directory" || type === "File") return child(step(type === "Directory", false), type === "Directory", false);
		if (!needsDirectory) {
			const visits = step(false, false);
			if (visits.some((visit) => visit.prune)) return child(visits, false, false);
		}
		const path = toFsPath(relative);
		return fs.stat(path).pipe(map$2((info) => info.type === "Directory"), catchIf(isIgnorable, () => succeed$2(false)), flatMap$1((isDirectory) => {
			if (!isDirectory) return succeed$2(child(step(false, false), false, false));
			if (type === "SymbolicLink") return succeed$2(child(step(false, true), true, true));
			return fs.readLink(path).pipe(as(child(step(false, true), true, true)), catchIf(isNotLink, () => succeed$2(child(step(true, false), true, false))));
		}));
	};
	let slots = DIRECTORY_CONCURRENCY;
	let finishing = false;
	const failed = makeUnsafe$3();
	const fork = (walk) => walk.pipe(onError((cause) => sync$1(() => {
		if (!finishing) doneUnsafe(failed, failCause$2(cause));
	})), ensuring$2(sync$1(() => {
		slots++;
	})), forkChild);
	const directory = fnUntraced(function* (relative, states, candidates, named) {
		const listing = yield* entries(relative, candidates, named);
		const children = [];
		const pending = [];
		for (const entry of listing.entries) {
			const child = visit(entry, relative, states);
			if (isEffect(child)) {
				const index = children.push(void 0) - 1;
				pending.push(map$2(child, (child) => {
					children[index] = child;
				}));
			} else children.push(child);
		}
		if (pending.length > 0) yield* all(pending, {
			concurrency: 16,
			discard: true
		});
		const subtrees = [];
		for (const child of children) if (child?.descend) {
			const walk = directory(child.relative, child.states, child.candidates, listing.named);
			if (slots > 0) {
				slots--;
				subtrees.push(join$1(yield* fork(walk)));
			} else subtrees.push(succeed$2(yield* walk));
		}
		const out = [];
		let index = 0;
		for (const child of children) {
			if (child === void 0) continue;
			if (child.accepted) out.push(child.relative);
			if (child.descend) for (const path of yield* subtrees[index++]) out.push(path);
		}
		return out;
	});
	return yield* raceFirst(ensuring$2(directory("", evaluators.map((evaluator) => evaluator.initial), candidatesOf(roots), true), sync$1(() => {
		finishing = true;
	})), _await(failed));
});
var PathFilter_exports = __exportAll({
	concat: () => concat,
	empty: () => empty$1,
	exclude: () => exclude,
	excludes: () => excludes,
	fromInput: () => fromInput,
	include: () => include,
	isPathFilter: () => isPathFilter,
	make: () => make$2,
	match: () => match,
	restrict: () => restrict,
	select: () => select
});
const TypeId$4 = TypeId$5;
const PathFilterProto = {
	[TypeId$4]: TypeId$4,
	toJSON() {
		return {
			_id: "PathFilter",
			rules: this.rules.map(({ _tag, directoryOnly, scope, subtree }) => ({
				_tag,
				directoryOnly,
				scope,
				subtree
			})),
			default: this.default,
			restrictions: this.restrictions.map((restriction) => restriction.toJSON())
		};
	},
	toString() {
		return `PathFilter(${format(this.toJSON())})`;
	},
	[NodeInspectSymbol]() {
		return this.toJSON();
	},
	pipe() {
		return pipeArguments(this, arguments);
	}
};
const isPathFilter = (u) => isFilter(u);
const make$2 = (rules) => makeFilter(Array.from(rules), "include", []);
const makeFilter = (rules, defaultResult, restrictions) => {
	const self = Object.create(PathFilterProto);
	self.rules = rules;
	self.default = defaultResult;
	self.restrictions = restrictions;
	return self;
};
const empty$1 = make$2([]);
const fromInput = (input) => {
	if (isPathFilter(input)) return input;
	const items = typeof input === "string" ? [input] : Array.from(input);
	const selects = items.some((item) => typeof item === "string" && !item.startsWith("!"));
	return makeFilter(toRules(items, false), selects ? "exclude" : "include", []);
};
const select = (rules, options) => makeFilter(toRules(typeof rules === "string" ? [rules] : Array.from(rules), options?.dot ?? false), "exclude", []);
const toRules = (items, dot) => items.map((item) => typeof item !== "string" ? item : item.startsWith("!") ? exclude(item.slice(1)) : include(item, { dot }));
const toMatcher = (pattern, dot) => {
	if (typeof pattern !== "string") return pattern;
	if (!isRelativePattern(pattern)) throw new Error(`PathFilter patterns must be relative, without ".." segments or escaped "/": ${pattern}`);
	return pathMatcher(compile([pattern], dot ?? true));
};
const exclude = (pattern, options) => ({
	_tag: "Exclude",
	matcher: toMatcher(pattern, options?.dot),
	directoryOnly: options?.directoryOnly ?? false,
	scope: splitScope(options?.scope ?? ""),
	subtree: options?.subtree ?? "barrier"
});
const include = (pattern, options) => ({
	_tag: "Include",
	matcher: toMatcher(pattern, options?.dot),
	directoryOnly: options?.directoryOnly ?? false,
	scope: splitScope(options?.scope ?? ""),
	subtree: options?.subtree ?? "self"
});
const concat = dual(2, (self, that) => {
	const left = fromInput(self);
	const right = fromInput(that);
	if (left.restrictions.length > 0 || right.restrictions.length > 0) throw new Error("PathFilter.concat cannot combine restricted filters; restrict the combined rules instead");
	if (left.default !== right.default) throw new Error(`PathFilter.concat requires filters with the same default, not ${left.default} and ${right.default}`);
	return makeFilter([...left.rules, ...right.rules], left.default, []);
});
const restrict = dual(2, (self, by) => {
	const left = fromInput(self);
	const right = fromInput(by);
	const head = right.restrictions.length === 0 ? right : makeFilter(right.rules, right.default, []);
	return makeFilter(left.rules, left.default, [
		...left.restrictions,
		head,
		...right.restrictions
	]);
});
const none = { _tag: "None" };
const segmentsOf = (path) => {
	const segments = [];
	for (const segment of path.split("/")) {
		if (segment === "..") throw new Error(`PathFilter paths must not contain ".." segments: ${path}`);
		if (segment !== "" && segment !== ".") segments.push(segment);
	}
	return segments;
};
const match = dual((args) => isPathFilter(args[0]), (self, path, options) => {
	const segments = segmentsOf(path);
	const directory = options?.directory ?? false;
	for (let i = self.restrictions.length - 1; i >= 0; i--) {
		const restriction = self.restrictions[i];
		const evaluator$1 = evaluator(restriction);
		const decision = evaluate(evaluator$1, segments, directory);
		if (evaluator$1.excluded(decision)) return toMatch(restriction, decision);
	}
	return toMatch(self, evaluate(evaluator(self), segments, directory));
});
const toMatch = (filter, decision) => {
	if (decision < 0) return none;
	const rule = filter.rules[decision];
	return rule._tag === "Exclude" ? {
		_tag: "Exclude",
		rule
	} : {
		_tag: "Include",
		rule
	};
};
const excludes = dual((args) => isPathFilter(args[0]), (self, path, options) => {
	const segments = segmentsOf(path);
	const directory = options?.directory ?? false;
	return leaves(self).some((leaf) => {
		const evaluator$2 = evaluator(leaf);
		return evaluator$2.excluded(evaluate(evaluator$2, segments, directory));
	});
});
const TypeId$3 = "~effect/Stream";
const streamVariance = {
	_R: identity,
	_E: identity,
	_A: identity
};
const Stream = function(channel) {
	this.channel = channel;
};
Stream.prototype = {
	[TypeId$3]: streamVariance,
	pipe() {
		return pipeArguments(this, arguments);
	}
};
const fromChannel$2 = (channel) => new Stream(channel);
const TypeId$2 = "~effect/Sink";
const endVoid = succeed$2([void 0]);
const sinkVariance = {
	_A: identity,
	_In: identity,
	_L: identity,
	_E: identity,
	_R: identity
};
const SinkProto = {
	[TypeId$2]: sinkVariance,
	pipe() {
		return pipeArguments(this, arguments);
	}
};
const isSink = (u) => hasProperty(u, TypeId$2);
const fromChannel$1 = (channel) => fromTransform((upstream, scope) => toTransform(channel)(upstream, scope).pipe(flatMap$1(forever({ disableYield: true })), catchDone(succeed$2)));
const fromTransform = (transform) => {
	const self = Object.create(SinkProto);
	self.transform = transform;
	return self;
};
const toChannel$1 = (self) => fromTransform$1((upstream, scope) => succeed$2(flatMap$1(self.transform(upstream, scope), done)));
const drain = fromTransform((upstream) => catchDone(forever(upstream, { disableYield: true }), () => endVoid));
const forEach = (f) => forEachArray(forEach$1((_) => f(_), { discard: true }));
const forEachArray = (f) => fromTransform((upstream) => upstream.pipe(flatMap$1(f), forever({ disableYield: true }), catchDone(() => endVoid)));
const unwrap$1 = (effect) => fromChannel$1(unwrap$2(map$2(effect, toChannel$1)));
const TypeId$1 = "~effect/Stream";
const isStream = (u) => hasProperty(u, TypeId$1);
const fromChannel = fromChannel$2;
const fromPull = (pull) => fromChannel(fromPull$1(pull));
const transformPull = (self, f) => fromChannel(fromTransform$1((_, scope) => flatMap$1(toPullScoped(self.channel, scope), (pull) => f(pull, scope))));
const toChannel = (stream) => stream.channel;
const callback = (f, options) => fromChannel(callbackArray(f, options));
const empty = fromChannel(empty$2);
const make$1 = (...values) => fromArray(values);
const suspend = (stream) => {
	const suspended = fromChannel(suspend$1(() => stream().channel));
	suspendedStreams.set(suspended, stream);
	return suspended;
};
const suspendedStreams = new WeakMap();
const fail = (error) => fromChannel(fail$1(error));
const die = (defect) => fromChannel(die$1(defect));
const fromArray = (array) => isReadonlyArrayNonEmpty(array) ? fromChannel(succeed(array)) : empty;
const fromQueue = (queue) => fromChannel(fromQueueArray(queue));
const fromReadableStream = (options) => fromChannel(fromReadableStream$1(options));
const unwrap = (effect) => fromChannel(unwrap$2(map$2(effect, toChannel)));
const map = dual(2, (self, f) => suspend(() => {
	let i = 0;
	return fromChannel(map$1(self.channel, map$3((o) => f(o, i++))));
}));
const mapEffect = dual((args) => isStream(args[0]), (self, f, options) => self.channel.pipe(flattenArray, mapEffect$1(f, options), map$1(of), fromChannel));
const tap = dual((args) => isStream(args[0]), (self, f, options) => mapEffect(self, (a) => as(f(a), a), options));
const drainFork = dual(2, (self, that) => mergeEffect(self, runDrain(that)));
const merge = dual((args) => isStream(args[0]) && isStream(args[1]), (self, that, options) => fromChannel(merge$1(toChannel(self), toChannel(that), options)));
const mergeEffect = dual(2, (self, effect) => self.channel.pipe(mergeEffect$1(effect), fromChannel));
const tapError = dual(2, (self, f) => self.channel.pipe(tapError$1(f), fromChannel));
const transduce = dual(2, (self, sink) => transformPull(self, (upstream, scope) => sync$1(() => {
	let done$5;
	let leftover;
	const upstreamUntilDone = catch_(upstream, (error) => {
		done$5 = fail$3(error);
		return done();
	});
	const upstreamWithLeftover = suspend$3(() => {
		if (leftover !== void 0) {
			const chunk = leftover;
			leftover = void 0;
			return succeed$2(chunk);
		}
		return done$5 ? done() : upstreamUntilDone;
	});
	const pull = map$2(suspend$3(() => sink.transform(upstreamWithLeftover, scope)), ([value, leftover_]) => {
		leftover = leftover_;
		return of(value);
	});
	return suspend$3(() => done$5 && leftover === void 0 ? done$5 : pull);
})));
const decodeText = dual((args) => isStream(args[0]), (self, options) => self.channel.pipe(pipeTo(decodeText$1(options?.encoding)), fromChannel));
const splitLines = (self) => self.channel.pipe(pipeTo(splitLines$1()), fromChannel);
const interruptWhen = dual(2, (self, effect) => fromChannel(interruptWhen$1(self.channel, effect)));
const ensuring = dual(2, (self, finalizer) => fromChannel(ensuring$1(self.channel, finalizer)));
const provideService = dual(3, (self, key, service) => fromChannel(provideService$1(self.channel, key, service)));
const run = dual(2, (self, sink) => scopedWith((scope) => toPullScoped(self.channel, scope).pipe(flatMap$1((upstream) => runSink(sink, upstream, scope)), map$2(([a]) => a))));
const runSink = (sink, upstream, scope) => restoreUpstreamFailure(sink.transform(upstreamFailureToDefect(upstream), scope));
const runCollect = (self) => runFold(self.channel, () => [], (acc, chunk) => {
	for (let i = 0; i < chunk.length; i++) acc.push(chunk[i]);
	return acc;
});
const runDrain = (self) => runDrain$1(self.channel);
const mkString = (self) => runFold(self.channel, () => "", (acc, chunk) => acc + chunk.join(""));
const mkArrayBuffer = (self) => map$2(mkUint8Array$1(self.channel), (bytes) => bytes.buffer);
const mkUint8Array = (self) => mkUint8Array$1(self.channel);
const toReadableStreamWith = dual((args) => isStream(args[0]), (self, context, options) => {
	let currentResolve = void 0;
	let fiber = void 0;
	let cancelled = false;
	const latch = makeUnsafe(false);
	const signal = options?.signal;
	const onAbort = () => fiber.interruptUnsafe();
	return new ReadableStream({
		start(controller) {
			fiber = runFork(provideContext(runForEach(transformPull$1(self.channel, (pull) => succeed$2(latch.whenOpen(pull))), (chunk) => sync$1(() => {
				latch.closeUnsafe();
				for (let i = 0; i < chunk.length; i++) controller.enqueue(chunk[i]);
				currentResolve();
				currentResolve = void 0;
			})), context));
			fiber.addObserver((exit) => {
				signal?.removeEventListener("abort", onAbort);
				if (cancelled) return;
				if (exit._tag === "Failure" && signal?.aborted !== true) controller.error(squash(exit.cause));
				else controller.close();
			});
			if (signal !== void 0 && fiber.pollUnsafe() === void 0) {
				if (signal.aborted) onAbort();
				else signal.addEventListener("abort", onAbort, { once: true });
			}
		},
		pull() {
			return new Promise((resolve) => {
				currentResolve = resolve;
				latch.openUnsafe();
			});
		},
		cancel() {
			if (!fiber) return;
			cancelled = true;
			return runPromise(asVoid(interrupt(fiber)));
		}
	}, options?.strategy);
});
const toReadableStream = dual((args) => isStream(args[0]), (self, options) => toReadableStreamWith(self, empty$3(), options));
const toReadableStreamEffect = dual((args) => isStream(args[0]), (self, options) => map$2(context(), (context) => toReadableStreamWith(self, context, options)));
const TypeId = "~effect/FileSystem";
const FileSystem = Service("effect/FileSystem");
const make = (impl) => FileSystem.of({
	...impl,
	[TypeId]: TypeId,
	glob: make$3(impl, PathFilter_exports),
	exists: (path) => pipe(impl.access(path), as(true), catchTag("PlatformError", (e) => e.reason._tag === "NotFound" ? succeed$2(false) : fail$2(e))),
	readFileString: (path, encoding) => flatMap$1(impl.readFile(path), (_) => try_({
		try: () => new TextDecoder(encoding).decode(_),
		catch: (cause) => badArgument({
			module: "FileSystem",
			method: "readFileString",
			description: "invalid encoding",
			cause
		})
	})),
	stream: fnUntraced(function* (path, options) {
		const file = yield* impl.open(path, { flag: "r" });
		const offset = options?.offset === void 0 ? void 0 : fromInputUnsafe(options.offset);
		if (offset) yield* file.seek(offset, "start");
		const bytesToRead = options?.bytesToRead === void 0 ? void 0 : fromInputUnsafe(options.bytesToRead);
		let totalBytesRead = BigInt(0);
		const chunkSize = Number(BigInt(options?.chunkSize ?? 65536));
		const readChunk = file.readAlloc(chunkSize);
		return fromPull(succeed$2(flatMap$1(suspend$3(() => {
			if (bytesToRead !== void 0 && bytesToRead <= totalBytesRead) return done();
			return bytesToRead !== void 0 && bytesToRead - totalBytesRead < chunkSize ? file.readAlloc(Number(bytesToRead - totalBytesRead)) : readChunk;
		}), match$1({
			onNone: () => done(),
			onSome: (buf) => {
				totalBytesRead += BigInt(buf.length);
				return succeed$2(of(buf));
			}
		}))));
	}, unwrap),
	sink: (path, options) => pipe(impl.open(path, {
		...options,
		flag: options?.flag ?? "w"
	}), map$2((file) => forEach((_) => file.writeAll(_))), unwrap$1),
	writeFileString: (path, data, options) => flatMap$1(try_({
		try: () => new TextEncoder().encode(data),
		catch: (cause) => badArgument({
			module: "FileSystem",
			method: "writeFileString",
			description: "could not encode string",
			cause
		})
	}), (_) => impl.writeFile(path, _, options))
});
const FileTypeId = "~effect/FileSystem/File";
var WatchBackend = class extends Service()("effect/FileSystem/WatchBackend") {};
const handleErrnoException = (module, method) => (err, [path]) => {
	let reason = "Unknown";
	switch (err.code) {
		case "ENOENT":
			reason = "NotFound";
			break;
		case "EACCES":
		case "EPERM":
			reason = "PermissionDenied";
			break;
		case "EEXIST":
			reason = "AlreadyExists";
			break;
		case "EISDIR":
			reason = "BadResource";
			break;
		case "ENOTDIR":
			reason = "BadResource";
			break;
		case "EBUSY":
			reason = "Busy";
			break;
		case "ENOTEMPTY":
			reason = "DirectoryNotEmpty";
			break;
		case "ELOOP": reason = "BadResource";
	}
	return systemError({
		_tag: reason,
		module,
		method,
		pathOrDescriptor: path,
		syscall: err.syscall,
		cause: err
	});
};
const handleBadArgument = (method) => (err) => badArgument({
	module: "FileSystem",
	method,
	description: err.message ?? String(err)
});
const bigintToNumber = (value, field) => {
	const number = Number(value);
	if (!Number.isSafeInteger(number)) throw new RangeError(`${field} exceeds the safe integer range: ${value}`);
	return number;
};
const bigintToNumberOption = (value) => flatMap$2(fromNullishOr(value), toNumber);
const toUint64 = (value) => BigInt.asUintN(64, value);
const toUint64Option = (value) => map$4(fromNullishOr(value), toUint64);
const positionToNumber = (position, method) => try_({
	try: () => bigintToNumber(position, "position"),
	catch: handleBadArgument(method)
});
const access = (() => {
	const nodeAccess = effectify(NFS.access, handleErrnoException("FileSystem", "access"), handleBadArgument("access"));
	return (path, options) => {
		let mode = NFS.constants.F_OK;
		if (options?.readable) mode |= NFS.constants.R_OK;
		if (options?.writable) mode |= NFS.constants.W_OK;
		return nodeAccess(path, mode);
	};
})();
const copy = (() => {
	const nodeCp = effectify(NFS.cp, handleErrnoException("FileSystem", "copy"), handleBadArgument("copy"));
	return (fromPath, toPath, options) => nodeCp(fromPath, toPath, {
		force: options?.overwrite ?? false,
		preserveTimestamps: options?.preserveTimestamps ?? false,
		verbatimSymlinks: true,
		recursive: true
	});
})();
const copyFile = (() => {
	const nodeCopyFile = effectify(NFS.copyFile, handleErrnoException("FileSystem", "copyFile"), handleBadArgument("copyFile"));
	return (fromPath, toPath) => nodeCopyFile(fromPath, toPath);
})();
const chmod = (() => {
	const nodeChmod = effectify(NFS.chmod, handleErrnoException("FileSystem", "chmod"), handleBadArgument("chmod"));
	return (path, mode) => nodeChmod(path, mode);
})();
const chown = (() => {
	const nodeChown = effectify(NFS.chown, handleErrnoException("FileSystem", "chown"), handleBadArgument("chown"));
	return (path, uid, gid) => nodeChown(path, uid, gid);
})();
const link = (() => {
	const nodeLink = effectify(NFS.link, handleErrnoException("FileSystem", "link"), handleBadArgument("link"));
	return (existingPath, newPath) => nodeLink(existingPath, newPath);
})();
const makeDirectory = (() => {
	const nodeMkdir = effectify(NFS.mkdir, handleErrnoException("FileSystem", "makeDirectory"), handleBadArgument("makeDirectory"));
	return (path, options) => nodeMkdir(path, {
		recursive: options?.recursive ?? false,
		mode: options?.mode
	});
})();
const makeTempDirectoryFactory = (method) => {
	const nodeMkdtemp = effectify(NFS.mkdtemp, handleErrnoException("FileSystem", method), handleBadArgument(method));
	return (options) => suspend$3(() => {
		const prefix = options?.prefix ?? "";
		const directory = typeof options?.directory === "string" ? Path.join(options.directory, ".") : OS.tmpdir();
		return nodeMkdtemp(prefix ? Path.join(directory, prefix) : directory + "/");
	});
};
const makeTempDirectory = makeTempDirectoryFactory("makeTempDirectory");
const isEisdir = (error) => error.reason.cause?.code === "ERR_FS_EISDIR";
const removeFactory = (method) => {
	const nodeRm = effectify(NFS.rm, handleErrnoException("FileSystem", method), handleBadArgument(method));
	const nodeRmdir = effectify(NFS.rmdir, handleErrnoException("FileSystem", method), handleBadArgument(method));
	return (path, options) => {
		const force = options?.force ?? false;
		const effect = nodeRm(path, {
			recursive: options?.recursive ?? false,
			force
		});
		if (options?.recursive) return effect;
		return catchIf(effect, isEisdir, () => {
			const rmdir = nodeRmdir(path);
			return force ? catchIf(rmdir, (error) => error.reason._tag === "NotFound", () => void_$1) : rmdir;
		});
	};
};
const remove = removeFactory("remove");
const makeTempDirectoryScoped = (() => {
	const makeDirectory = makeTempDirectoryFactory("makeTempDirectoryScoped");
	const removeDirectory = removeFactory("makeTempDirectoryScoped");
	return (options) => acquireRelease(makeDirectory(options), (directory) => orDie(removeDirectory(directory, {
		recursive: true,
		force: true
	})));
})();
const openFlagBits = (flag) => {
	const { O_APPEND, O_CREAT, O_EXCL, O_RDONLY, O_RDWR, O_TRUNC, O_WRONLY } = NFS.constants;
	switch (flag) {
		case "r": return O_RDONLY;
		case "r+": return O_RDWR;
		case "w": return O_TRUNC | O_CREAT | O_WRONLY;
		case "wx": return O_TRUNC | O_CREAT | O_WRONLY | O_EXCL;
		case "w+": return O_TRUNC | O_CREAT | O_RDWR;
		case "wx+": return O_TRUNC | O_CREAT | O_RDWR | O_EXCL;
		case "a": return O_APPEND | O_CREAT | O_WRONLY;
		case "ax": return O_APPEND | O_CREAT | O_WRONLY | O_EXCL;
		case "a+": return O_APPEND | O_CREAT | O_RDWR;
		case "ax+": return O_APPEND | O_CREAT | O_RDWR | O_EXCL;
	}
};
const noFollowFlags = (method, flag) => suspend$3(() => {
	const { O_NOFOLLOW } = NFS.constants;
	if (process.platform === "win32" || typeof O_NOFOLLOW !== "number" || O_NOFOLLOW === 0) return fail$2(badArgument({
		module: "FileSystem",
		method,
		description: "noFollow is not supported on this platform"
	}));
	return succeed$2(openFlagBits(flag) | O_NOFOLLOW);
});
const openFactory = (method) => {
	const nodeOpen = effectify(NFS.open, handleErrnoException("FileSystem", method), handleBadArgument(method));
	const nodeClose = effectify(NFS.close, handleErrnoException("FileSystem", method), handleBadArgument(method));
	return (path, options) => pipe(acquireRelease(options?.noFollow === true ? flatMap$1(noFollowFlags(method, options.flag ?? "r"), (flags) => nodeOpen(path, flags, options.mode)) : nodeOpen(path, options?.flag ?? "r", options?.mode), (fd) => orDie(nodeClose(fd))), map$2((fd) => makeFile(fd, options?.flag?.startsWith("a") ?? false)));
};
const open = openFactory("open");
const isEspipe = (error) => error.reason.cause?.code === "ESPIPE";
const negativePosition = (method) => badArgument({
	module: "FileSystem",
	method,
	description: "Cannot read before the start of the file"
});
const makeFile = (() => {
	const nodeReadFactory = (method) => effectify(NFS.read, handleErrnoException("FileSystem", method), handleBadArgument(method));
	const nodeRead = nodeReadFactory("read");
	const nodeReadAlloc = nodeReadFactory("readAlloc");
	const nodeStat = effectify(NFS.fstat, handleErrnoException("FileSystem", "stat"), handleBadArgument("stat"));
	const nodeTruncate = effectify(NFS.ftruncate, handleErrnoException("FileSystem", "truncate"), handleBadArgument("truncate"));
	const nodeSync = effectify(NFS.fsync, handleErrnoException("FileSystem", "sync"), handleBadArgument("sync"));
	const nodeWriteFactory = (method) => {
		const write = effectify(NFS.write, handleErrnoException("FileSystem", method), handleBadArgument(method));
		return (fd, buffer, position) => write(fd, buffer, 0, buffer.length, position);
	};
	const nodeWrite = nodeWriteFactory("write");
	const nodeWriteAll = nodeWriteFactory("writeAll");
	class FileImpl {
		[FileTypeId];
		fd;
		append;
		position = BigInt(0);
		sequential = false;
		constructor(fd, append) {
			this[FileTypeId] = FileTypeId;
			this.fd = fd;
			this.append = append;
		}
		get stat() {
			return flatMap$1(nodeStat(this.fd, { bigint: true }), makeFileInfo);
		}
		get sync() {
			return nodeSync(this.fd);
		}
		atCursor(f) {
			return suspend$3(() => {
				if (this.sequential) return f(null);
				const position = this.position;
				return catchIf(map$2(f(position), (bytes) => {
					this.position = position + BigInt(bytes);
					return bytes;
				}), isEspipe, () => {
					this.sequential = true;
					return f(null);
				});
			});
		}
		writeOnce(method, write, buffer) {
			return this.append ? suspend$3(() => write(this.fd, buffer, void 0)) : this.atCursor((position) => position === null ? write(this.fd, buffer, void 0) : flatMap$1(positionToNumber(position, method), (position) => write(this.fd, buffer, position)));
		}
		seek(offset, from) {
			return suspend$3(() => {
				const position = from === "start" ? offset : this.position + offset;
				if (position < BigInt(0)) return fail$2(badArgument({
					module: "FileSystem",
					method: "seek",
					description: "Cannot seek before the start of the file"
				}));
				this.position = position;
				return succeed$2(position);
			});
		}
		read(buffer, options) {
			return suspend$3(() => {
				const explicit = options?.position;
				if (explicit === void 0) return this.atCursor((position) => nodeRead(this.fd, {
					buffer,
					position
				}));
				return explicit < BigInt(0) ? fail$2(negativePosition("read")) : nodeRead(this.fd, {
					buffer,
					position: explicit
				});
			});
		}
		readAlloc(size, options) {
			return suspend$3(() => {
				try {
					if (!Number.isInteger(size) || size < 0) throw new RangeError("size must be a non-negative integer");
					const explicit = options?.position;
					if (explicit !== void 0 && explicit < BigInt(0)) return fail$2(negativePosition("readAlloc"));
					const buffer = Buffer.allocUnsafeSlow(size);
					const read = (position) => nodeReadAlloc(this.fd, {
						buffer,
						position
					});
					return map$2(explicit === void 0 ? this.atCursor(read) : read(explicit), (bytesRead) => {
						if (bytesRead === 0) return none$1();
						if (bytesRead === size) return some(buffer);
						const dst = Buffer.allocUnsafeSlow(bytesRead);
						buffer.copy(dst, 0, 0, bytesRead);
						return some(dst);
					});
				} catch (cause) {
					return fail$2(handleBadArgument("readAlloc")(cause));
				}
			});
		}
		truncate(length) {
			return map$2(nodeTruncate(this.fd, length || void 0), () => {
				if (!this.append) {
					const len = BigInt(length ?? 0);
					if (this.position > len) this.position = len;
				}
			});
		}
		write(buffer) {
			return this.writeOnce("write", nodeWrite, buffer);
		}
		writeAllChunk(buffer) {
			return flatMap$1(this.writeOnce("writeAll", nodeWriteAll, buffer), (bytesWritten) => {
				if (bytesWritten === 0) return fail$2(systemError({
					module: "FileSystem",
					method: "writeAll",
					_tag: "WriteZero",
					pathOrDescriptor: this.fd,
					description: "write returned 0 bytes written"
				}));
				return bytesWritten < buffer.length ? this.writeAllChunk(buffer.subarray(bytesWritten)) : void_$1;
			});
		}
		writeAll(buffer) {
			return buffer.length === 0 ? void_$1 : this.writeAllChunk(buffer);
		}
	}
	return (fd, append) => new FileImpl(fd, append);
})();
const makeTempFileFactory = (method) => {
	const makeDirectory = makeTempDirectoryFactory(method);
	return fnUntraced(function* (options) {
		const directory = yield* makeDirectory(options);
		const random = Crypto.randomBytes(6).toString("hex");
		const name = Path.join(directory, options?.suffix ? `${random}${options.suffix}` : random);
		yield* writeFile(name, new Uint8Array(0));
		return name;
	});
};
const makeTempFile = makeTempFileFactory("makeTempFile");
const makeTempFileScoped = (() => {
	const makeFile = makeTempFileFactory("makeTempFileScoped");
	const removeDirectory = removeFactory("makeTempFileScoped");
	return (options) => acquireRelease(makeFile(options), (file) => orDie(removeDirectory(Path.dirname(file), {
		recursive: true,
		force: true
	})));
})();
const readDirectory = (path, options) => tryPromise({
	try: () => NFS.promises.readdir(path, options),
	catch: (err) => handleErrnoException("FileSystem", "readDirectory")(err, [path])
});
const readDirectoryEntries = (path) => tryPromise({
	try: () => NFS.promises.readdir(path, { withFileTypes: true }),
	catch: (err) => handleErrnoException("FileSystem", "readDirectoryEntries")(err, [path])
}).pipe(map$2((entries) => entries.map((entry) => ({
	name: entry.name,
	type: fileType(entry)
}))));
const readFile = (path) => callback$1((resume, signal) => {
	try {
		NFS.readFile(path, { signal }, (err, data) => {
			if (err) resume(fail$2(handleErrnoException("FileSystem", "readFile")(err, [path])));
			else resume(succeed$2(data));
		});
	} catch (err) {
		resume(fail$2(handleBadArgument("readFile")(err)));
	}
});
const readLink = (() => {
	const nodeReadLink = effectify(NFS.readlink, handleErrnoException("FileSystem", "readLink"), handleBadArgument("readLink"));
	return (path) => nodeReadLink(path);
})();
const realPath = (() => {
	const nodeRealPath = effectify(process.platform === "win32" ? NFS.realpath.native : NFS.realpath, handleErrnoException("FileSystem", "realPath"), handleBadArgument("realPath"));
	return (path) => nodeRealPath(path);
})();
const rename = (() => {
	const nodeRename = effectify(NFS.rename, handleErrnoException("FileSystem", "rename"), handleBadArgument("rename"));
	return (oldPath, newPath) => nodeRename(oldPath, newPath);
})();
const fileType = (stat) => stat.isFile() ? "File" : stat.isDirectory() ? "Directory" : stat.isSymbolicLink() ? "SymbolicLink" : stat.isBlockDevice() ? "BlockDevice" : stat.isCharacterDevice() ? "CharacterDevice" : stat.isFIFO() ? "FIFO" : stat.isSocket() ? "Socket" : "Unknown";
const makeFileInfo = (stat, method = "stat") => try_({
	try: () => ({
		type: fileType(stat),
		mtime: fromNullishOr(stat.mtime),
		atime: fromNullishOr(stat.atime),
		birthtime: fromNullishOr(stat.birthtime),
		dev: toUint64(stat.dev),
		rdev: toUint64Option(stat.rdev),
		ino: toUint64Option(stat.ino),
		mode: bigintToNumber(stat.mode, "mode"),
		nlink: toUint64Option(stat.nlink),
		uid: bigintToNumberOption(stat.uid),
		gid: bigintToNumberOption(stat.gid),
		size: bytes(stat.size),
		blksize: stat.blksize !== void 0 ? some(bytes(stat.blksize)) : none$1(),
		blocks: fromNullishOr(stat.blocks)
	}),
	catch: handleBadArgument(method)
});
const statFactory = (method, nodeStatFn) => {
	const nodeStat = effectify(nodeStatFn, handleErrnoException("FileSystem", method), handleBadArgument(method));
	return (path) => flatMap$1(nodeStat(path, { bigint: true }), (stat) => makeFileInfo(stat, method));
};
const stat = statFactory("stat", NFS.stat);
const lstat = statFactory("lstat", NFS.lstat);
const symlink = (() => {
	const nodeSymlink = effectify(NFS.symlink, handleErrnoException("FileSystem", "symlink"), handleBadArgument("symlink"));
	return (target, path) => nodeSymlink(target, path);
})();
const truncate = (() => {
	const nodeTruncate = effectify(NFS.truncate, handleErrnoException("FileSystem", "truncate"), handleBadArgument("truncate"));
	return (path, length) => nodeTruncate(path, length);
})();
const utimes = (() => {
	const nodeUtimes = effectify(NFS.utimes, handleErrnoException("FileSystem", "utime"), handleBadArgument("utime"));
	return (path, atime, mtime) => nodeUtimes(path, atime, mtime);
})();
const watchNode = (path, info, options) => callback((queue) => acquireRelease(sync$1(() => {
	const directory = info.type === "Directory" ? path : Path.dirname(path);
	const watcher = NFS.watch(path, { recursive: options?.recursive ?? false }, (event, path) => {
		if (!path) return;
		switch (event) {
			case "rename":
				runFork(matchEffect$1(stat(Path.resolve(directory, path)), {
					onSuccess: (_) => offer(queue, {
						_tag: "Create",
						path
					}),
					onFailure: (_) => offer(queue, {
						_tag: "Remove",
						path
					})
				}));
				return;
			case "change":
				offerUnsafe(queue, {
					_tag: "Update",
					path
				});
				return;
		}
	});
	watcher.on("error", (error) => {
		failCauseUnsafe(queue, fail$4(systemError({
			module: "FileSystem",
			_tag: "Unknown",
			method: "watch",
			pathOrDescriptor: path,
			cause: error
		})));
	});
	watcher.on("close", () => {
		endUnsafe(queue);
	});
	return watcher;
}), (watcher) => sync$1(() => watcher.close())).pipe(tap$1(() => sync$1(() => options?.onReady?.()))));
const watch = (backend, path, options) => all([stat(path), serviceOption(WatchBackend)]).pipe(map$2(([stat, callerBackend]) => orElse(callerBackend, () => backend).pipe(flatMap$2((_) => _.register(path, stat, options)), getOrElse(() => watchNode(path, stat, options)))), unwrap);
const writeFile = (path, data, options) => callback$1((resume, signal) => {
	try {
		NFS.writeFile(path, data, {
			signal,
			flag: options?.flag,
			mode: options?.mode
		}, (err) => {
			if (err) resume(fail$2(handleErrnoException("FileSystem", "writeFile")(err, [path])));
			else resume(void_$1);
		});
	} catch (err) {
		resume(fail$2(handleBadArgument("writeFile")(err)));
	}
});
const makeFileSystem = map$2(serviceOption(WatchBackend), (backend) => make({
	access,
	chmod,
	chown,
	copy,
	copyFile,
	link,
	lstat,
	makeDirectory,
	makeTempDirectory,
	makeTempDirectoryScoped,
	makeTempFile,
	makeTempFileScoped,
	open,
	readDirectory,
	readDirectoryEntries,
	readFile,
	readLink,
	realPath,
	remove,
	rename,
	stat,
	symlink,
	truncate,
	utimes,
	watch(path, options) {
		return watch(backend, path, options);
	},
	writeFile
}));
const layer = effect(FileSystem)(makeFileSystem);
export { takeN as $, toReadableStreamEffect as A, makeUnsafe as B, runCollect as C, tap as D, suspend as E, isSink as F, make$9 as G, makeUnsafe$1 as H, fromTransform$1 as I, sliding as J, offerUnsafe as K, mapDone as L, unwrap as M, drain as N, tapError as O, fromChannel$1 as P, make$10 as Q, make$5 as R, run as S, splitLines as T, endUnsafe as U, make$8 as V, failCauseUnsafe as W, append as X, take as Y, clear as Z, merge as _, die as a, mkUint8Array as b, ensuring as c, fromQueue as d, awaitAll as et, fromReadableStream as f, map as g, make$1 as h, decodeText as i, runIn as it, transduce as j, toReadableStream as k, fail as l, isStream as m, handleErrnoException as n, interrupt as nt, drainFork as o, interruptWhen as p, poll as q, FileSystem as r, join$1 as rt, empty as s, layer as t, getCurrent as tt, fromChannel as u, mkArrayBuffer as v, runDrain as w, provideService as x, mkString as y, make$6 as z };
