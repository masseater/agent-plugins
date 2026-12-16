import { filter, last, zipWith } from "../../../effect/dist/Array.js";
import { dual, pipe } from "../../../effect/dist/Function.js";
import { multiply, sumAll } from "../../../effect/dist/Number.js";
import { exists, filter as filter$1, getOrElse, map } from "../../../effect/dist/Option.js";
import { String as String$1, TaggedError } from "../../../effect/dist/Schema.js";
import { isNonEmpty, lastIndexOf, replaceAll, slice, split } from "../../../effect/dist/String.js";
TaggedError()("GunzipFailed", { message: String$1 });
const EXTENSION = ".";
const BACKSLASH = "\\";
const NONE$2 = 0;
const toPosix = replaceAll(BACKSLASH, "/");
const segments = (path) => split(path, "/");
const baseName = (path) => pipe(segments(path), filter(isNonEmpty), last, getOrElse(() => ""));
const extensionOf = (path) => {
	const name = baseName(path);
	return pipe(name, lastIndexOf(EXTENSION), filter$1((dot) => dot > NONE$2), map((dot) => slice(dot)(name)));
};
const hasExtension = (extensions) => (path) => {
	const wanted = new Set(extensions);
	return pipe(extensionOf(path), exists((extension) => wanted.has(extension)));
};
dual(2, (left, right) => sumAll(zipWith(left, right, multiply)));
export { baseName, extensionOf, hasExtension, segments, toPosix };
