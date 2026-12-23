import { value } from "../../Redacted.js";
/** @internal */
const unwrap = (value$1) => typeof value$1 === "string" ? value$1 : value(value$1);
export { unwrap };
