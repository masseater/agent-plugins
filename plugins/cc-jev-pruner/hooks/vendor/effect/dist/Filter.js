import { none, some } from "./Option.js";
import { isFailure } from "./Result.js";
/**
* Converts a `Filter` into a function that returns `Some` for passed values
* and `None` for filtered-out values.
*
* **When to use**
*
* Use when adapting a `Filter` to `Option`-based code where passed values
* become `Some` and filtered-out inputs become `None`.
*
* @see {@link toResult} for keeping the filter failure value
* @see {@link toPredicate} for plain boolean pass/fail checks
*
* @stability stable
* @category converting
* @since 4.0.0
*/
const toOption = (self) => (input) => {
	const result = self(input);
	return isFailure(result) ? none() : some(result.success);
};
export { toOption };
