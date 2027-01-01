import { getOrElse } from "../../../effect/dist/Option.js";
import { Unknown, encodeUnknownOption, fromJsonString } from "../../../effect/dist/Schema.js";
const encodeJson = /* @__PURE__ */ (() => encodeUnknownOption(fromJsonString(Unknown)))();
const toJson = (value) => getOrElse(encodeJson(value), () => String(value));
export { toJson };
