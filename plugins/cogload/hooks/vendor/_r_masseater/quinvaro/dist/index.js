import { contains, filter, last } from "../../../effect/dist/Array.js";
import { pipe } from "../../../effect/dist/Function.js";
import { exists, filter as filter$1, getOrElse, map } from "../../../effect/dist/Option.js";
import { isNonEmpty, lastIndexOf, replaceAll, slice, split } from "../../../effect/dist/String.js";
const EXTENSION = ".";
const BACKSLASH = "\\";
const NONE$3 = 0;
const RELATIVE_NAMES = [".", ".."];
const toPosix = /* @__PURE__ */ (() => replaceAll(BACKSLASH, "/"))();
const segments = (path) => split(path, "/");
const baseName = (path) => pipe(segments(path), filter(isNonEmpty), last, getOrElse(() => ""));
const extensionOf = (path) => {
	const name = baseName(path);
	return pipe(name, lastIndexOf(EXTENSION), filter$1((dot) => dot > NONE$3 && !contains(RELATIVE_NAMES, name)), map((dot) => slice(dot)(name)));
};
const hasExtension = (extensions) => (path) => {
	const wanted = new Set(extensions);
	return pipe(extensionOf(path), exists((extension) => wanted.has(extension)));
};
export { baseName, extensionOf, hasExtension, segments, toPosix };
