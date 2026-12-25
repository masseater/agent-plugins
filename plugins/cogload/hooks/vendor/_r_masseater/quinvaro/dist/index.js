import { contains, filter, last, map, zipWith } from "../../../effect/dist/Array.js";
import { dual, pipe } from "../../../effect/dist/Function.js";
import { multiply, sumAll } from "../../../effect/dist/Number.js";
import { exists, filter as filter$1, getOrElse, map as map$1 } from "../../../effect/dist/Option.js";
import { String as String$1, TaggedError, Unknown, encodeUnknownOption, fromJsonString } from "../../../effect/dist/Schema.js";
import { isNonEmpty, lastIndexOf, replaceAll, slice, split } from "../../../effect/dist/String.js";
import { SCRIPT_EXTENSIONS, TEST_FILE_MARKER } from "../../glossary/dist/index.js";
TaggedError()("GunzipFailed", { message: String$1 });
encodeUnknownOption(fromJsonString(Unknown));
const EXTENSION = ".";
const BACKSLASH = "\\";
const NONE$3 = 0;
pipe(SCRIPT_EXTENSIONS, map((extension) => `${TEST_FILE_MARKER}${extension}`));
const RELATIVE_NAMES = [".", ".."];
const toPosix = replaceAll(BACKSLASH, "/");
const segments = (path) => split(path, "/");
const baseName = (path) => pipe(segments(path), filter(isNonEmpty), last, getOrElse(() => ""));
const extensionOf = (path) => {
	const name = baseName(path);
	return pipe(name, lastIndexOf(EXTENSION), filter$1((dot) => dot > NONE$3 && !contains(RELATIVE_NAMES, name)), map$1((dot) => slice(dot)(name)));
};
const hasExtension = (extensions) => (path) => {
	const wanted = new Set(extensions);
	return pipe(extensionOf(path), exists((extension) => wanted.has(extension)));
};
dual(2, (left, right) => sumAll(zipWith(left, right, multiply)));
export { baseName, extensionOf, hasExtension, segments, toPosix };
