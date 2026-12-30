import { Ai as fromInputUnsafe, Bi as zero, Br as exitHasInterrupts, Bs as hash, Bt as sync, Cn as build, Es as isUndefined, Et as retry, F as flatMap, Fr as contextWith, Gr as fiberInterrupt, Hi as contains, Ii as minutes, Is as equals, J as ignore, Ja as Service, Jt as try_, Kr as fiberJoin, Lt as succeed$1, Mi as isFinite, Mn as unwrap, Ni as isZero, Nt as scoped, On as provide, Or as ClockRef, Ps as pipeArguments, Qs as identity, Ri as seconds, So as some, Ti as encode, Tn as effectContext, Ts as isTagged, Uo as exitDie, Xi as filter, Xo as withFiber, Xs as dual, Ya as add, Za as get$2, Zi as findFirst, _i as void_, _t as orElseSucceed, a as acquireUseRelease, at as mapError, bo as none, bs as isObject, bt as provideContext, c as andThen, di as succeed, dr as findErrorOption, ea as flatMap$1, eo as make$2, er as isSuccess, f as asVoid, fa as join, fo as getOrElse, gi as updateContext, ha as map, hn as spaced, ho as isSome, hr as isCause, i as acquireRelease, ji as infinity, jr as FiberImpl, kn as provideMerge, mo as isNone, ns as toJson$1, nt as map$1, oi as onExitPrimitive, po as getOrUndefined, q as gen, qt as tryPromise, r as systemError, rn as withFiber$1, rs as format, rt as mapBoth, sa as isArray, si as onExitUnsafe, tc as pipe, tn as when, to as merge, ts as NodeInspectSymbol, u as as, us as hasProperty, v as catchIf, vo as map$2, vt as promise, wr as pretty, ws as isString, wt as repeat, ya as prependAll, yo as match, yt as provide$1, zi as toMillis, zo as PipeInspectableProto, zt as suspend } from "./PlatformError.js";
import { Ft as get$3, Ht as values, Mt as monotonicTimeNanos, St as split, Tt as takeRight, X as Unknown, _ as NonEmptyString, a as make$3, bt as replaceAll, c as makeCompilerSqlite, d as classifySqliteError, f as layer$1, ht as isNonEmpty, i as SqlClient, l as ConnectionError, n as layerSql, nt as fromJsonString, o as makeSqliteAcquirers, r as SafeIntegers, s as defaultTransforms, tt as encodeUnknownOption, u as SqlError, wt as takeLeft } from "./KeyValueStore.js";
import { V as make$4, a as die, r as FileSystem, t as layer$2 } from "./NodeFileSystem.js";
import { i as Path, t as layer$3 } from "./NodePath.js";
import { DatabaseSync, backup } from "node:sqlite";
import { homedir } from "node:os";
const TypeId$2 = "~effect/MutableHashMap";
const MutableHashMapProto = {
	[TypeId$2]: TypeId$2,
	[Symbol.iterator]() {
		return this.backing[Symbol.iterator]();
	},
	toString() {
		return `MutableHashMap(${format(Array.from(this))})`;
	},
	toJSON() {
		return {
			_id: "MutableHashMap",
			values: toJson$1(Array.from(this))
		};
	},
	[NodeInspectSymbol]() {
		return this.toJSON();
	},
	pipe() {
		return pipeArguments(this, arguments);
	}
};
const empty = () => {
	const self = Object.create(MutableHashMapProto);
	self.backing = new Map();
	self.buckets = new Map();
	return self;
};
const make$1 = (...entries) => fromIterable(entries);
const fromIterable = (entries) => {
	const self = empty();
	for (const [key, value] of entries) set(self, key, value);
	return self;
};
const get$1 = dual(2, (self, key) => {
	if (self.backing.has(key)) return some(self.backing.get(key));
	else if (isSimpleKey(key)) return none();
	const hash$3 = hash(key);
	const bucket = self.buckets.get(hash$3);
	if (bucket === void 0) return none();
	return getFromBucket(self, bucket, key);
});
const isSimpleKey = (u) => typeof u !== "object" && typeof u !== "function";
const getFromBucket = (self, bucket, key) => {
	for (let i = 0, len = bucket.length; i < len; i++) if (equals(key, bucket[i])) {
		const refKey = bucket[i];
		return some(self.backing.get(refKey));
	}
	return none();
};
const set = dual(3, (self, key, value) => {
	if (self.backing.has(key) || isSimpleKey(key)) {
		self.backing.set(key, value);
		return self;
	}
	const hash$4 = hash(key);
	const bucket = self.buckets.get(hash$4);
	if (bucket === void 0) {
		self.buckets.set(hash$4, [key]);
		self.backing.set(key, value);
		return self;
	}
	let refKey = getRefKey(bucket, key);
	if (refKey === void 0) {
		bucket.push(key);
		refKey = key;
	}
	self.backing.set(refKey, value);
	return self;
});
const getRefKey = (bucket, key) => {
	for (let i = 0, len = bucket.length; i < len; i++) if (equals(key, bucket[i])) return bucket[i];
};
const remove = dual(2, (self, key_) => {
	if (isSimpleKey(key_)) {
		self.backing.delete(key_);
		return self;
	}
	const hash$2 = hash(key_);
	const bucket = self.buckets.get(hash$2);
	if (bucket === void 0) return self;
	for (let i = 0, len = bucket.length; i < len; i++) {
		const bkey = bucket[i];
		if (bkey === key_ || equals(key_, bkey)) {
			self.backing.delete(bkey);
			bucket.splice(i, 1);
			break;
		}
	}
	if (bucket.length === 0) self.buckets.delete(hash$2);
	return self;
});
const size = (self) => self.backing.size;
const TypeId$1 = "~effect/Cache";
const makeWith = (lookup, options) => contextWith((context) => {
	const self = Object.create(Proto);
	self.lookup = (key) => updateContext(lookup(key), (input) => merge(context, input));
	self.map = make$1();
	self.refreshes = empty();
	self.capacity = options.capacity;
	self.timeToLive = options.timeToLive ? (exit, key) => fromInputUnsafe(options.timeToLive(exit, key)) : defaultTimeToLive;
	return succeed(self);
});
const Proto = {
	...PipeInspectableProto,
	[TypeId$1]: TypeId$1,
	toJSON() {
		return {
			_id: "Cache",
			capacity: this.capacity,
			map: this.map
		};
	}
};
const defaultTimeToLive = (_, _key) => infinity;
const get = dual(2, (self, key) => withFiber((fiber) => {
	const entry = getImpl(self, key, fiber);
	if (entry !== void 0) return entry.await(fiber);
	return runLookup(self, key, fiber, false);
}));
const refreshesOf = (self) => self.refreshes;
const startRefresh = (self, key) => {
	const refreshes = refreshesOf(self);
	const group = getOrElse(get$1(refreshes, key), () => ({ pending: 0 }));
	if (group.pending++ === 0) set(refreshes, key, group);
	return () => {
		if (getOrUndefined(get$1(refreshes, key)) !== group) return false;
		if (--group.pending === 0) remove(refreshes, key);
		return true;
	};
};
const runLookup = (self, key, fiber, existing) => {
	const clock = fiber.getRef(ClockRef);
	const entry = new EntryImpl(fiber);
	const finishRefresh = existing ? startRefresh(self, key) : void 0;
	entry.onInterrupt = () => removeEntry(self, key, entry);
	let ttl;
	entry.fiber.addObserver(() => {
		entry.onInterrupt = void 0;
		if (finishRefresh !== void 0 && !finishRefresh()) return;
		if (ttl === void 0) removeEntry(self, key, entry);
		else if (isZero(ttl)) {
			if (existing) remove(self.map, key);
			else removeEntry(self, key, entry);
		} else {
			if (isFinite(ttl)) entry.expiresAt = clock.currentTimeMillisUnsafe() + toMillis(ttl);
			if (existing) {
				set(self.map, key, entry);
				checkCapacity(self);
			}
		}
	});
	if (!existing) set(self.map, key, entry);
	const joined = entry.await(fiber);
	let lookup;
	try {
		lookup = onExitPrimitive(self.lookup(key), (exit) => {
			if (!exitHasInterrupts(exit)) ttl = self.timeToLive(exit, key);
		});
	} catch (error) {
		lookup = exitDie(error);
	}
	entry.fiber.evaluate(lookup);
	if (!existing) checkCapacity(self);
	return entry.fiber.pollUnsafe() ?? joined;
};
var EntryImpl = class {
	expiresAt;
	awaiters;
	fiber;
	onInterrupt;
	constructor(parent) {
		this.fiber = new FiberImpl(parent.context, true, parent);
		this.awaiters = 0;
		this.expiresAt = void 0;
	}
	await(fiber) {
		if (fiber === void 0) return withFiber((fiber) => this.await(fiber));
		const exit = this.fiber.pollUnsafe();
		if (exit) return exit;
		if (fiber === this.fiber) return fiberJoin(this.fiber);
		this.awaiters++;
		onExitUnsafe(fiber, () => {
			this.awaiters--;
			if (this.awaiters > 0 || this.fiber.pollUnsafe()) return void_;
			this.onInterrupt?.();
			return fiberInterrupt(this.fiber);
		});
		return fiberJoin(this.fiber);
	}
};
const removeEntry = (self, key, entry) => {
	const current = get$1(self.map, key);
	if (isSome(current) && current.value === entry) remove(self.map, key);
};
const hasExpired = (entry, fiber) => {
	if (entry.expiresAt === void 0) return false;
	return fiber.getRef(ClockRef).currentTimeMillisUnsafe() >= entry.expiresAt;
};
const checkCapacity = (self) => {
	let diff = size(self.map) - self.capacity;
	if (diff <= 0) return;
	for (const [key] of self.map) {
		remove(self.map, key);
		diff--;
		if (diff === 0) return;
	}
};
const getImpl = (self, key, fiber, isRead = true) => {
	const oentry = get$1(self.map, key);
	if (isNone(oentry)) return;
	else if (hasExpired(oentry.value, fiber)) {
		remove(self.map, key);
		return;
	} else if (isRead) {
		remove(self.map, key);
		set(self.map, key, oentry.value);
	}
	return oentry.value;
};
const messageOf = (failure) => {
	if (isString(failure)) return failure;
	if (hasProperty(failure, "message") && isString(failure.message)) return failure.message;
	if (hasProperty(failure, "text") && isString(failure.text)) return failure.text;
	return String(failure);
};
const reasonOf = (failure) => {
	if (isCause(failure)) return pipe(findErrorOption(failure), match({
		onNone: () => pretty(failure),
		onSome: messageOf
	}));
	return messageOf(failure);
};
const isUnshared = (bytes) => bytes.buffer instanceof ArrayBuffer;
const unshared = (bytes) => {
	if (isUnshared(bytes)) return bytes;
	return new Uint8Array(bytes);
};
const bytesOf = (input) => {
	if (isString(input)) return sync(() => new TextEncoder().encode(input));
	if (input instanceof Uint8Array) return sync(() => unshared(input));
	return promise(() => new Blob(pipe(input, map(unshared))).arrayBuffer());
};
const sha256Of = (input) => bytesOf(input).pipe(flatMap((bytes) => promise(() => crypto.subtle.digest("SHA-256", bytes))), map$1((digest) => encode(new Uint8Array(digest))));
const isText = (node) => hasProperty(node, "value") && isString(node.value);
const isParent = (node) => hasProperty(node, "childNodes") && isArray(node.childNodes);
const isElement = (node) => isParent(node) && hasProperty(node, "tagName") && hasProperty(node, "attrs");
const textOf = (node) => pipe(node.childNodes, map((child) => {
	if (isText(child)) return child.value;
	if (isParent(child)) return textOf(child);
	return "";
}), join(""));
const attributeOf = (name) => (element) => pipe(element.attrs, findFirst((attribute) => attribute.name === name), map$2(({ value }) => value));
const encodeJson = (() => encodeUnknownOption(fromJsonString(Unknown)))();
const toJson = (value) => getOrElse(encodeJson(value), () => String(value));
const stringsIn = (value) => {
	if (isString(value)) return [value];
	if (isArray(value)) return pipe(value, flatMap$1(stringsIn));
	if (isObject(value)) return pipe(values({ ...value }), flatMap$1(stringsIn));
	return [];
};
const LINE_BREAK = "\n";
const RULE = "---";
const LINE_BREAKS = /\r\n|\r|\n/gu;
const escapedCell = (cell) => pipe(cell, replaceAll("|", String.raw`\|`), replaceAll(LINE_BREAKS, " "));
const line = (cells) => `| ${pipe(cells, map(escapedCell), join(" | "))} |`;
const cellsOf = (columns) => (row) => pipe(columns, map((column) => pipe(get$3(row, column), map$2(String), getOrElse(() => ""))));
const ruleLine = (columns) => pipe(columns, map(() => RULE), line);
const markdownTable = (columns) => (rows) => pipe(rows, map((row) => line(cellsOf(columns)(row))), prependAll([line(columns), ruleLine(columns)]), join(LINE_BREAK));
const ATTR_DB_SYSTEM_NAME = "db.system.name";
const MAX_BUSY_TIMEOUT = 0x7fffffff;
const NANOS_PER_MILLI = BigInt(1e6);
const TypeId = "~@effect/sql-sqlite-node/SqliteClient";
const SqliteClient = Service("@effect/sql-sqlite-node/SqliteClient");
const make = (options) => gen(function* () {
	const compiler = makeCompilerSqlite(options.transformQueryNames);
	const transformRows = options.transformResultNames ? defaultTransforms(options.transformResultNames).array : void 0;
	const connection = yield* gen(function* () {
		const db = yield* acquireRelease(try_({
			try: () => new DatabaseSync(options.filename, {
				readOnly: options.readonly ?? false,
				allowExtension: true
			}),
			catch: (cause) => new SqlError({ reason: classifyError(cause, "Failed to open database", "connect") })
		}), (db) => sync(() => db.close()));
		setLoadExtensionEnabled(db, false);
		const busyTimeout = Math.min(MAX_BUSY_TIMEOUT, Math.max(0, Math.round(toMillis(options.busyTimeout ?? seconds(5)))));
		const exec = (sql) => try_({
			try: () => db.exec(sql),
			catch: (cause) => new SqlError({ reason: classifyError(cause, "Failed to configure database", "connect") })
		});
		yield* exec(`PRAGMA busy_timeout = ${busyTimeout}`);
		if (options.disableWAL !== true && !options.readonly) {
			const enableWAL = try_({
				try: () => db.prepare("PRAGMA journal_mode = WAL").get(),
				catch: (cause) => new SqlError({ reason: classifyError(cause, "Failed to configure database", "connect") })
			});
			const deadline = (yield* monotonicTimeNanos) + BigInt(busyTimeout) * NANOS_PER_MILLI;
			const remainingMillis = map$1(monotonicTimeNanos, (now) => Math.max(0, Number((deadline - now) / NANOS_PER_MILLI)));
			yield* remainingMillis.pipe(flatMap((remaining) => exec(`PRAGMA busy_timeout = ${remaining}`)), andThen(enableWAL), retry({
				while: (error) => error.reason._tag === "LockTimeoutError" && map$1(remainingMillis, (remaining) => remaining > 0),
				schedule: spaced("10 millis")
			}));
			yield* exec(`PRAGMA busy_timeout = ${busyTimeout}`);
		}
		const prepare = (sql) => try_({
			try: () => db.prepare(sql),
			catch: (cause) => new SqlError({ reason: classifyError(cause, "Failed to prepare statement", "prepare") })
		});
		const prepareCacheTTL = options.prepareCacheTTL ?? minutes(10);
		const prepareCache = yield* makeWith(prepare, {
			capacity: options.prepareCacheSize ?? 200,
			timeToLive: (exit) => isSuccess(exit) ? prepareCacheTTL : zero
		});
		const runStatement = (statement, params, raw) => withFiber$1((fiber) => {
			const useSafeIntegers = get$2(fiber.context, SafeIntegers);
			return try_({
				try: () => {
					statement.setReadBigInts(useSafeIntegers);
					if (!raw || statement.columns().length > 0) return statement.all(noNamedParams, ...params);
					const result = statement.run(noNamedParams, ...params);
					return {
						changes: result.changes,
						lastInsertRowid: result.lastInsertRowid
					};
				},
				catch: (cause) => new SqlError({ reason: classifyError(cause, "Failed to execute statement", "execute") })
			});
		});
		const runStatementValues = (statement, params) => withFiber$1((fiber) => {
			const useSafeIntegers = get$2(fiber.context, SafeIntegers);
			return try_({
				try: () => {
					statement.setReadBigInts(useSafeIntegers);
					return statement.all(noNamedParams, ...params);
				},
				catch: (cause) => new SqlError({ reason: classifyError(cause, "Failed to execute statement", "execute") })
			});
		});
		const runStatementValuesUnprepared = (statement, params) => withFiber$1((fiber) => {
			const useSafeIntegers = get$2(fiber.context, SafeIntegers);
			return try_({
				try: () => {
					statement.setReadBigInts(useSafeIntegers);
					statement.setReturnArrays(true);
					return statement.all(noNamedParams, ...params);
				},
				catch: (cause) => new SqlError({ reason: classifyError(cause, "Failed to execute statement", "execute") })
			});
		});
		const run = (sql, params, raw = false) => flatMap(get(prepareCache, sql), (s) => runStatement(s, params, raw));
		const runValues = (sql, params) => acquireUseRelease(get(prepareCache, sql), (statement) => {
			statement.setReturnArrays(true);
			return runStatementValues(statement, params);
		}, (statement) => sync(() => statement.setReturnArrays(false)));
		const runValuesUnprepared = (sql, params) => flatMap(prepare(sql), (statement) => runStatementValuesUnprepared(statement, params));
		return identity({
			isTransaction: () => db.isTransaction,
			execute(sql, params, transformRows) {
				return transformRows ? map$1(run(sql, params), transformRows) : run(sql, params);
			},
			executeRaw(sql, params) {
				return run(sql, params, true);
			},
			executeValues(sql, params) {
				return runValues(sql, params);
			},
			executeValuesUnprepared(sql, params) {
				return runValuesUnprepared(sql, params);
			},
			executeUnprepared(sql, params, transformRows) {
				const effect = flatMap(prepare(sql), (statement) => runStatement(statement, params ?? [], false));
				return transformRows ? map$1(effect, transformRows) : effect;
			},
			executeStream(_sql, _params) {
				return die("executeStream not implemented");
			},
			backup(destination) {
				return suspend(() => {
					let totalPages = 0;
					return tryPromise({
						try: () => backup(db, destination, { progress: (progress) => {
							totalPages = progress.totalPages;
						} }).then((pages) => ({
							totalPages: totalPages || pages,
							remainingPages: 0
						})),
						catch: (cause) => new SqlError({ reason: classifyError(cause, "Failed to backup database", "backup") })
					});
				});
			},
			loadExtension(path) {
				return acquireUseRelease(sync(() => setLoadExtensionEnabled(db, true)), () => try_({
					try: () => db.loadExtension(path),
					catch: (cause) => new SqlError({ reason: classifyError(cause, "Failed to load extension", "loadExtension") })
				}), () => sync(() => setLoadExtensionEnabled(db, false)));
			}
		});
	});
	const { acquirer, borrower, isTransaction, onCommitFailure, transactionAcquirer } = makeSqliteAcquirers({
		connection: succeed$1(connection),
		semaphore: yield* make$4(1),
		isTransaction: (conn) => conn.isTransaction()
	});
	return Object.assign(yield* make$3({
		driver: "sqlite-node",
		acquirer,
		borrower,
		compiler,
		transactionAcquirer,
		onCommitFailure,
		isTransaction,
		releaseSavepoint: (name) => `RELEASE SAVEPOINT ${name}`,
		beginTransaction: options.readonly === true ? "BEGIN" : "BEGIN IMMEDIATE",
		spanAttributes: Object.entries({
			[ATTR_DB_SYSTEM_NAME]: "sqlite",
			...options.spanAttributes
		}),
		transformRows
	}), {
		[TypeId]: TypeId,
		config: options,
		backup: (destination) => scoped(flatMap(acquirer, (_) => _.backup(destination))),
		loadExtension: (path) => scoped(flatMap(acquirer, (_) => _.loadExtension(path)))
	});
});
const layer = (config) => effectContext(map$1(make(config), (client) => make$2(SqliteClient, client).pipe(add(SqlClient, client)))).pipe(provide(layer$1));
const noNamedParams = {};
const classifyError = (cause, message, operation) => classifySqliteError(sqliteCauseWithErrno(cause), {
	message,
	operation
});
const sqliteCauseWithErrno = (cause) => {
	if (typeof cause !== "object" || cause === null || !("errcode" in cause) || "errno" in cause) return cause;
	const errcode = cause.errcode;
	if (typeof errcode !== "number") return cause;
	return Object.assign(cause, { errno: errcode });
};
const setLoadExtensionEnabled = (db, enabled) => {
	if (typeof db.enableLoadExtension === "function") db.enableLoadExtension(enabled);
};
const disconnected = (cause) => SqlError.make({ reason: ConnectionError.make({
	cause,
	operation: "connect"
}) });
const databaseAt = (file, options = {}) => unwrap(gen(function* database() {
	const fs = yield* FileSystem;
	const path = yield* Path;
	yield* fs.makeDirectory(path.dirname(file), { recursive: true }).pipe(mapError(disconnected));
	return layer({
		...options,
		filename: file
	});
}));
const CACHE_DIRECTORY = ".cache";
const UNSAFE_CHARACTERS = /[^\w.@+-]+/gu;
const REPLACEMENT = "-";
const UNUSABLE_NAMES = [
	"",
	".",
	".."
];
const NAME_LENGTH = 180;
const MARK_LENGTH = 12;
const readableOf = (name) => pipe(name, split(UNSAFE_CHARACTERS), filter(isNonEmpty), join(REPLACEMENT), takeRight(NAME_LENGTH));
const segmentOf = (name) => gen(function* segment() {
	const readable = readableOf(name);
	if (readable === name && !contains(UNUSABLE_NAMES, name)) return name;
	const { name: stem, ext } = (yield* Path).parse(readable);
	const digest = yield* sha256Of(name);
	return `${stem}${REPLACEMENT}${takeLeft(MARK_LENGTH)(digest)}${ext}`;
});
const cacheRoot = (() => gen(function* cacheRoot() {
	const path = yield* Path;
	return yield* NonEmptyString("XDG_CACHE_HOME").pipe(orElseSucceed(() => path.join(homedir(), CACHE_DIRECTORY)));
}))();
const placeOf = (place) => gen(function* placed() {
	const path = yield* Path;
	const name = yield* segmentOf(place.name);
	if ("in" in place) return path.join(place.in, name);
	const root = yield* cacheRoot;
	const owner = yield* segmentOf(place.owner);
	return path.join(root, owner, name);
});
const LOCK_EXTENSION = ".lock";
const NO_WAIT = "0 millis";
const unusable$1 = (file) => ({ reason: { cause } }) => systemError({
	_tag: "BadResource",
	module: "localState",
	method: "lock",
	pathOrDescriptor: file,
	description: reasonOf(cause),
	cause
});
const isHeldElsewhere = ({ reason }) => isTagged(reason, "LockTimeoutError");
const claimOf = (file) => SqlClient.pipe(flatMap((sql) => sql`BEGIN IMMEDIATE`), as(true), catchIf(isHeldElsewhere, () => succeed$1(false)), mapError(unusable$1(file)));
const lockOf = (place) => gen(function* lock() {
	const file = yield* placeOf({
		...place,
		name: `${place.name}${LOCK_EXTENSION}`
	});
	return yield* databaseAt(file, {
		disableWAL: true,
		busyTimeout: NO_WAIT
	}).pipe(build, mapBoth({
		onFailure: unusable$1(file),
		onSuccess: (database) => provideContext(claimOf(file), database)
	}));
});
const RETRY_EVERY = "200 millis";
const FILLING_EXTENSION = ".filling";
const UNTIL_HELD = (() => ({
	schedule: spaced(RETRY_EVERY),
	until: (held) => held
}))();
const claimedBy = (place) => lockOf(place).pipe(flatMap(repeat(UNTIL_HELD)), asVoid);
const stagingFor = (target) => gen(function* staging() {
	const fs = yield* FileSystem;
	const filling = `${target}${FILLING_EXTENSION}`;
	const cleared = fs.remove(filling, {
		recursive: true,
		force: true
	});
	yield* acquireRelease(cleared, () => ignore(cleared));
	yield* fs.makeDirectory(filling);
	return yield* fs.makeTempDirectory({ directory: filling });
});
const filledOnce = (place, target, fill) => gen(function* fillOnce() {
	const fs = yield* FileSystem;
	yield* claimedBy(place);
	if (yield* fs.exists(target)) return;
	const path = yield* Path;
	const staging = yield* stagingFor(target);
	const content = path.join(staging, path.basename(target));
	yield* fs.makeDirectory(content);
	yield* fill(content);
	yield* fs.rename(content, target);
}).pipe(scoped);
const localDirectory = ({ fill, ...place }) => gen(function* directory() {
	const fs = yield* FileSystem;
	const target = yield* placeOf(place);
	if (isUndefined(fill)) yield* fs.makeDirectory(target, { recursive: true });
	else if (!(yield* fs.exists(target))) yield* filledOnce(place, target, fill);
	return target;
});
const once = (place, work) => gen(function* locked() {
	const claimed = yield* lockOf(place);
	return yield* when(work, claimed);
}).pipe(scoped);
const STORE_EXTENSION = ".db";
const unusable = (file) => ({ reason: { cause, operation } }) => SqlError.make({ reason: classifySqliteError(cause, {
	message: `the store ${file} cannot be used: ${reasonOf(cause)}`,
	operation
}) });
const storeAt = (file) => layerSql().pipe(provideMerge(databaseAt(file)), provide([layer$2, layer$3]), build, mapError(unusable(file)), effectContext);
const localStore = (place) => unwrap(placeOf({
	...place,
	name: `${place.name}${STORE_EXTENSION}`
}).pipe(map$1(storeAt), provide$1([layer$3])));
export { storeAt as a, markdownTable as c, textOf as d, toJson as f, placeOf as i, sha256Of as l, localStore as n, attributeOf as o, once as r, isElement as s, localDirectory as t, stringsIn as u };
