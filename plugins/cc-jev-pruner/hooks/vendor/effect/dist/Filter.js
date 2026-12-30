import { none, some } from "./Option.js";
import { fail, isFailure, succeed } from "./Result.js";
/**
* Creates a Filter from a predicate or refinement function.
*
* **Details**
*
* This is a convenient way to create filters from boolean-returning functions.
* When the predicate returns true, the input value is passed through unchanged.
* When it returns false, the `fail` type is returned.
*
* **Example** (Creating filters from predicates)
*
* ```ts import.meta.vitest
* import { Filter, Result } from "effect"
*
* // Create filter from predicate
* const positiveNumbers = Filter.fromPredicate((n: number) => n > 0)
* const nonEmptyStrings = Filter.fromPredicate((s: string) => s.length > 0)
*
* // Type refinement
* const isString = Filter.fromPredicate((x: unknown): x is string =>
*   typeof x === "string"
* )
* positiveNumbers(1) // => Result.succeed(1)
* nonEmptyStrings("") // => Result.fail("")
* isString("ok") // => Result.succeed("ok")
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const fromPredicate = (predicate) => (input) => predicate(input) ? succeed(input) : fail(input);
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
export { fromPredicate, toOption };
