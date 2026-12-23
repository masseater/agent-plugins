import { formatPath } from "../Formatter.js";
/** @internal */
function errorWithPath(message, path) {
	if (path.length > 0) message += `\n  at ${formatPath(path)}`;
	return new Error(message);
}
export { errorWithPath };
