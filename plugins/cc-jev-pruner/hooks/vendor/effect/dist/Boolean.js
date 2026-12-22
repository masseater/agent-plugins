import { Boolean as Boolean$1 } from "./Order.js";
globalThis.Boolean;
/**
* Provides an `Order` instance for `boolean` that allows comparing and sorting boolean values.
* In this ordering, `false` is considered less than `true`.
*
* **When to use**
*
* Use when you need to sort or compare boolean values through APIs that accept
* an ordering instance where `false` comes before `true`.
*
* **Example** (Comparing booleans)
*
* ```ts import.meta.vitest
* import { Boolean } from "effect"
*
* Boolean.Order(false, true) // => -1
* Boolean.Order(true, false) // => 1
* Boolean.Order(true, true) // => 0
* ```
*
* @stability stable
* @category instances
* @since 2.0.0
*/
const Order = Boolean$1;
export { Order };
