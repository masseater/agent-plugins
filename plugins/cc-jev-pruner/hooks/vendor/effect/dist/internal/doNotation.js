import { dual } from "../Function.js";
// ../../node_modules/.pnpm/effect@4.2.1_patch_hash=8b91b41a21f5924112a1e0e430bf7240bd2dede8e6f647ea8b2668ed00e094a1/node_modules/effect/dist/internal/doNotation.js
/** @internal */
const let_ = (map) => dual(3, (self, name, f) => map(self, (a) => ({
	...a,
	[name]: f(a)
})));
/** @internal */
const bindTo = (map) => dual(2, (self, name) => map(self, (a) => ({ [name]: a })));
/** @internal */
const bind = (map, flatMap) => dual(3, (self, name, f) => flatMap(self, (a) => map(f(a), (b) => ({
	...a,
	[name]: b
}))));
export { bind, bindTo, let_ };
