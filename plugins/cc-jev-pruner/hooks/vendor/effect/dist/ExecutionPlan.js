import { Reference } from "./Context.js";
import { constant } from "./Function.js";
// ../../node_modules/.pnpm/effect@4.2.1_patch_hash=8b91b41a21f5924112a1e0e430bf7240bd2dede8e6f647ea8b2668ed00e094a1/node_modules/effect/dist/ExecutionPlan.js
/**
* Context reference containing metadata for the currently running
* execution-plan attempt.
*
* **When to use**
*
* Use to read the active plan step and attempt while code is running under an
* execution plan.
*
* @stability unstable
* @category services
* @since 4.0.0
*/
const CurrentMetadata = /*#__PURE__*/ Reference("effect/ExecutionPlan/CurrentMetadata", { defaultValue: /*#__PURE__*/ constant({
	attempt: 0,
	stepIndex: 0
}) });
export { CurrentMetadata };
