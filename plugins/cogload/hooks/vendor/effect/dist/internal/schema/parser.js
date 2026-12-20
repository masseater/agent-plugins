import "../core.js";
import { succeed as succeed$1 } from "../../Exit.js";
import { none, some } from "../../Option.js";
// ../../node_modules/.pnpm/effect@4.2.1_patch_hash=8b91b41a21f5924112a1e0e430bf7240bd2dede8e6f647ea8b2668ed00e094a1/node_modules/effect/dist/internal/schema/parser.js
/** @internal */
const missing = /*#__PURE__*/ Symbol.for("effect/schema/parser/missing");
/** @internal */
const succeed = succeed$1;
/** @internal */
const missingExit = /*#__PURE__*/ succeed(missing);
/** @internal */
const sameExit = /*#__PURE__*/ Object.assign(/*#__PURE__*/ succeed(missing), { [missing]: true });
/** @internal */
const isSameExit = (result) => result[missing] === true;
/** @internal */
const toOption = (value) => value === missing ? none() : some(value);
/** @internal */
const fromOptionExit = (option) => option._tag === "None" ? missingExit : succeed(option.value);
export { fromOptionExit, isSameExit, missing, missingExit, sameExit, succeed, toOption };
