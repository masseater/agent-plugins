// ../../node_modules/.pnpm/effect@4.2.1_patch_hash=8b91b41a21f5924112a1e0e430bf7240bd2dede8e6f647ea8b2668ed00e094a1/node_modules/effect/dist/internal/redacted.js
/** @internal */
const redactedRegistry = /*#__PURE__*/ new WeakMap();
/** @internal */
const value = (self) => {
	if (redactedRegistry.has(self)) return redactedRegistry.get(self);
	else throw new Error("Unable to get redacted value" + (self.label ? ` with label: "${self.label}"` : ""));
};
export { redactedRegistry, value };
