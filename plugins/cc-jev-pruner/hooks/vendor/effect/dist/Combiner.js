// ../../node_modules/.pnpm/effect@4.2.1_patch_hash=8b91b41a21f5924112a1e0e430bf7240bd2dede8e6f647ea8b2668ed00e094a1/node_modules/effect/dist/Combiner.js
/**
* Creates a `Combiner` from a binary function.
*
* **When to use**
*
* Use when you have a custom combining operation that is not covered by
* the built-in constructors (`min`, `max`, `first`, `last`, `constant`).
*
* **Details**
*
* The returned combiner's `combine` method delegates to the provided function.
* Any purity, associativity, or mutation behavior comes from that function.
*
* **Example** (Multiplying numbers)
*
* ```ts import.meta.vitest
* import { Combiner } from "effect"
*
* const Product = Combiner.make<number>((self, that) => self * that)
*
* Product.combine(3, 5) // => 15
* ```
*
* @see {@link Combiner} – the interface this creates
* @stability stable
* @category constructors
* @since 4.0.0
*/
function make(combine) {
	return { combine };
}
export { make };
