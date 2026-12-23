/**
* Decodes `str` with native `Uint8Array.fromBase64`, falling back to `Buffer`.
*
* Returns `undefined` when native decoding is unavailable or skipped for a
* short input, and `null` when native decoding rejected the input. In both
* cases the caller's JS path produces the module's own result or error.
*
* Native decoding also skips ASCII whitespace and accepts missing padding, so
* callers validate the length and padding first and pass the byte length a
* valid input decodes to. Skipped whitespace always yields fewer bytes, so a
* result of any other length counts as rejected.
*
* @internal
*/
const decodeNative = (str, decodedLength, options) => {
	if (str.length < 128) return void 0;
	const NativeUint8Array = Uint8Array;
	if (typeof NativeUint8Array.fromBase64 !== "function") {
		const Buffer = getBuffer();
		if (Buffer === void 0) return void 0;
		const encoding = options?.alphabet ?? "base64";
		const bytes = new Uint8Array(decodedLength);
		const buffer = Buffer.from(bytes.buffer);
		const canonical = options !== void 0 && str.endsWith("=") ? str.slice(0, str.indexOf("=")) : str;
		return buffer.write(str, encoding) === decodedLength && buffer.toString(encoding) === canonical ? bytes : null;
	}
	try {
		const bytes = NativeUint8Array.fromBase64(str, options);
		return bytes.length === decodedLength ? bytes : null;
	} catch {
		return null;
	}
};
const typedArrayGetter = (name) => Object.getOwnPropertyDescriptor(Object.getPrototypeOf(Uint8Array.prototype), name).get;
const typedArrayBuffer = /* @__PURE__ */ typedArrayGetter("buffer");
const typedArrayByteOffset = /* @__PURE__ */ typedArrayGetter("byteOffset");
const typedArrayByteLength = /* @__PURE__ */ typedArrayGetter("byteLength");
const getBuffer = () => {
	const global = globalThis;
	return typeof global.process?.versions?.node === "string" && typeof global.Buffer === "function" ? global.Buffer : void 0;
};
/**
* Encodes `bytes` with `Buffer` ("base64" padded, "base64url" unpadded), or returns `undefined` if unavailable.
*
* @internal
*/
const encodeBuffer = (bytes, encoding) => {
	const Buffer = getBuffer();
	if (Buffer === void 0) return void 0;
	const byteLength = typedArrayByteLength.call(bytes);
	if (byteLength < 32) return void 0;
	return Buffer.from(typedArrayBuffer.call(bytes), typedArrayByteOffset.call(bytes), byteLength).toString(encoding);
};
/**
* Encodes `bytes` in JavaScript with a 64-character `alphabet` and its UTF-8
* `alphabetCodes`, appending `=` padding when `pad` is set.
*
* Taking the tables as parameters lets `Base64` and `Base64Url` share one
* implementation. From 128 bytes this is about 10% slower on V8 than a
* module-level table, but only runtimes without native `toBase64` or Node's
* `Buffer` encode inputs that large here.
*
* @internal
*/
const encodeJs = (bytes, alphabet, alphabetCodes, pad) => bytes.length < 128 ? encodeShort(bytes, alphabet, pad) : encodeLong(bytes, alphabetCodes, pad);
const encodeShort = (bytes, alphabet, pad) => {
	const length = bytes.length;
	let result = "";
	let i = 2;
	for (; i < length; i += 3) {
		result += alphabet[bytes[i - 2] >> 2];
		result += alphabet[(bytes[i - 2] & 3) << 4 | bytes[i - 1] >> 4];
		result += alphabet[(bytes[i - 1] & 15) << 2 | bytes[i] >> 6];
		result += alphabet[bytes[i] & 63];
	}
	if (i === length + 1) {
		result += alphabet[bytes[i - 2] >> 2];
		result += alphabet[(bytes[i - 2] & 3) << 4];
		if (pad) result += "==";
	}
	if (i === length) {
		result += alphabet[bytes[i - 2] >> 2];
		result += alphabet[(bytes[i - 2] & 3) << 4 | bytes[i - 1] >> 4];
		result += alphabet[(bytes[i - 1] & 15) << 2];
		if (pad) result += "=";
	}
	return result;
};
const encodeLong = (bytes, alphabetCodes, pad) => {
	const length = bytes.length;
	const rest = length % 3;
	const result = new Uint8Array((length - rest) / 3 * 4 + (rest === 0 ? 0 : pad ? 4 : rest + 1));
	let i;
	let j = 0;
	for (i = 2; i < length; i += 3, j += 4) {
		result[j] = alphabetCodes[bytes[i - 2] >> 2];
		result[j + 1] = alphabetCodes[(bytes[i - 2] & 3) << 4 | bytes[i - 1] >> 4];
		result[j + 2] = alphabetCodes[(bytes[i - 1] & 15) << 2 | bytes[i] >> 6];
		result[j + 3] = alphabetCodes[bytes[i] & 63];
	}
	if (i === length + 1) {
		result[j] = alphabetCodes[bytes[i - 2] >> 2];
		result[j + 1] = alphabetCodes[(bytes[i - 2] & 3) << 4];
		if (pad) {
			result[j + 2] = paddingCode;
			result[j + 3] = paddingCode;
		}
	}
	if (i === length) {
		result[j] = alphabetCodes[bytes[i - 2] >> 2];
		result[j + 1] = alphabetCodes[(bytes[i - 2] & 3) << 4 | bytes[i - 1] >> 4];
		result[j + 2] = alphabetCodes[(bytes[i - 1] & 15) << 2];
		if (pad) result[j + 3] = paddingCode;
	}
	return decoder.decode(result);
};
const paddingCode = 61;
const decoder = /*#__PURE__*/ new TextDecoder();
/** @internal */
const stripCrlf = (str) => str.indexOf("\n") === -1 && str.indexOf("\r") === -1 ? str : str.replace(/[\n\r]/g, "");
export { decodeNative, encodeBuffer, encodeJs, stripCrlf };
