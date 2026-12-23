import { hasProperty } from "../Predicate.js";
const SchemaErrorTypeId = "~effect/Schema/SchemaError";
function isSchemaError(u) {
	return hasProperty(u, "~effect/Schema/SchemaError") && u["~effect/Schema/SchemaError"] === "~effect/Schema/SchemaError";
}
export { SchemaErrorTypeId, isSchemaError };
