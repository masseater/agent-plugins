import { filter, last } from "../../../effect/dist/Array.js";
import { pipe } from "../../../effect/dist/Function.js";
import { getOrElse } from "../../../effect/dist/Option.js";
import { isNonEmpty, split } from "../../../effect/dist/String.js";
const segments = (path) => split(path, "/");
const baseName = (path) => pipe(segments(path), filter(isNonEmpty), last, getOrElse(() => ""));
export { baseName, segments };
