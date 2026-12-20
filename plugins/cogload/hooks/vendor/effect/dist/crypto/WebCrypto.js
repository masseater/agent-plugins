import { Reference } from "../Context.js";
// ../../node_modules/.pnpm/effect@4.2.1_patch_hash=8b91b41a21f5924112a1e0e430bf7240bd2dede8e6f647ea8b2668ed00e094a1/node_modules/effect/dist/crypto/WebCrypto.js
/**
* The WebCrypto `Crypto` object that the `effect/crypto` modules run on.
*
* The `layerWebCrypto` layers of the family modules, such as
* `Digest.layerWebCrypto`, and key functions that touch
* `crypto.subtle`, such as `Mac.toBytes`, read the {@link WebCrypto}
* reference. It defaults to `globalThis.crypto`. Provide {@link layer} to run
* them on a polyfill, a worker's object, or a test double.
*
* **Gotchas**
*
* Browsers expose `crypto.subtle` only in secure contexts. Elsewhere, every
* operation that needs it dies with "crypto.subtle is unavailable". Layers
* still build, and `SecureRandom` and the pure TypeScript algorithms, such as
* MD5, keep working.
*
* @stability unstable
* @since 4.0.0
*/
/**
* Reference to the WebCrypto `Crypto` object, defaulting to
* `globalThis.crypto`.
*
* @see {@link layer} for replacing it
*
* @stability unstable
* @category references
* @since 4.0.0
*/
const WebCrypto = /*#__PURE__*/ Reference("effect/crypto/WebCrypto", { defaultValue: () => globalThis.crypto });
export { WebCrypto };
