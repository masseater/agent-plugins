import { id, makeIso } from "../../Optic.js";
import { decodeSync, encodeSync } from "../../SchemaParser.js";
import { toCodecIso } from "./toCodec.js";
/** @internal */
function toIso(schema) {
	const serializer = toCodecIso(schema);
	return makeIso(encodeSync(serializer), decodeSync(serializer));
}
/** @internal */
function toIsoSource(_) {
	return id();
}
/** @internal */
function toIsoFocus(_) {
	return id();
}
export { toIso, toIsoFocus, toIsoSource };
