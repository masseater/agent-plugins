// ../../node_modules/.pnpm/effect@4.2.1_patch_hash=8b91b41a21f5924112a1e0e430bf7240bd2dede8e6f647ea8b2668ed00e094a1/node_modules/effect/dist/internal/count.js
/**
* Normalizes a collection count to a non-negative integer. `NaN` and
* non-positive values become `0`; positive infinity is preserved.
*
* @internal
*/
const normalize = (n) => n > 0 ? Math.floor(n) : 0;
/**
* Normalizes a collection count to an integer greater than or equal to `1`.
*
* @internal
*/
const normalizeNonEmpty = (n) => Math.max(1, normalize(n));
export { normalize, normalizeNonEmpty };
