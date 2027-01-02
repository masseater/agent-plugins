import { __commonJSMin } from "../_virtual/_rolldown/runtime.js";
var require_parse = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	/**
	* @import {
	* 	ControlOperator,
	* 	Env,
	* 	GlobPattern,
	* 	ParseEntry,
	* } from './parse' */
	var CONTROL = /** @type {const} */ "(?:" + /** @type {const} */ [
		"\\|\\|",
		"\\&(?:\\&|>>?)",
		";;\\&?",
		"[;|]\\&",
		"\\<\\(",
		"\\<\\<\\<",
		"\\<\\<-",
		"\\<\\<(?!\\()",
		">>",
		">[&|(]",
		"<[&>]",
		"[&;()|<>]"
	].join(
		"|"
		/** @type {const} */
	) + /** @type {const} */ ")";
	var controlRE = new RegExp("^" + CONTROL + "$");
	var META = /** @type {const} */ ("|&;()<> \\t");
	var SINGLE_QUOTE = /** @type {const} */ ("'([^']*?)'");
	var ANSI_C_BODY = "(?:\\\\[\\s\\S]|[^\\\\'])*?";
	var ANSI_C_QUOTE = "\\$'" + ANSI_C_BODY + "'";
	var ansiCAt = new RegExp("\\$'" + ANSI_C_BODY + "(?:(')|\\\\?$)", "g");
	var ANSI_C_LETTERS = "abeEfnrtv";
	var ANSI_C_CHARS = "\x07\b\x1B\x1B\f\n\r	\v";
	var SQ = /** @type {const} */ ("'");
	var DQ = /** @type {const} */ ("\"");
	var DS = /** @type {const} */ ("$");
	var BT = /** @type {const} */ ("`");
	var TOKEN = "";
	var mult = /** @type {const} */ (4294967296);
	for (var i = 0; i < 4; i++) TOKEN += (mult * Math.random()).toString(16);
	var startsWithToken = new RegExp("^" + TOKEN);
	/**
	* @param {string} s
	* @param {RegExp} r
	*/
	function matchAll(s, r) {
		r.lastIndex = 0;
		var matches = [];
		var matchObj;
		while (matchObj = r.exec(s)) {
			matches[matches.length] = matchObj;
			if (r.lastIndex === matchObj.index) r.lastIndex += 1;
		}
		r.lastIndex = 0;
		return matches;
	}
	/**
	* @param {Env} env
	* @param {string} pre
	* @param {string} key
	*/
	function getVar(env, pre, key) {
		var r = typeof env === "function" ? env(key) : env[key];
		if (typeof r === "undefined" && key != "") r = "";
		else if (typeof r === "undefined") r = "$";
		if (typeof r === "object") return pre + TOKEN + JSON.stringify(r) + TOKEN;
		return pre + r;
	}
	var ansiCEscape = /\\([0-7]{1,3}|x[\dA-Fa-f]{1,2}|u[\dA-Fa-f]{1,4}|U[\dA-Fa-f]{1,8}|c(?:\\\\|[\s\S])|[abeEfnrtv\\'"?])/g;
	/**
	* @param {string} m
	* @param {string} escape
	*/
	function expandAnsiCEscape(m, escape) {
		var kind = escape.charAt(0);
		if (kind === "c") {
			var ctrl = escape.charAt(1);
			return ctrl === "?" ? "" : String.fromCharCode(ctrl.charCodeAt(0) & 31);
		}
		if (kind === "x" || kind === "u" || kind === "U") {
			var cp = parseInt(escape.slice(1), 16);
			if (cp > 1114111) return m;
			return String.fromCharCode.apply(null, cp > 65535 ? [55232 + (cp >> 10), 56320 + (cp & 1023)] : [cp]);
		}
		if (kind >= "0" && kind <= "7") return String.fromCharCode(parseInt(escape, 8) & 255);
		var letter = ANSI_C_LETTERS.indexOf(escape);
		return letter < 0 ? escape : ANSI_C_CHARS.charAt(letter);
	}
	/** @param {string} body */
	function expandAnsiC(body) {
		return body.replace(ansiCEscape, expandAnsiCEscape).split("\0")[0];
	}
	/**
	* @param {string} s
	* @param {number} i
	*/
	function closesAnsiC(s, i) {
		ansiCAt.lastIndex = i;
		return !!ansiCAt.exec(s) /** @type {RegExpExecArray} */[1];
	}
	var chunkerBS = "";
	var chunker = /(?:)/g;
	var continuable = /(?:)/g;
	var escapes = /(?:)/g;
	/**
	* @param {string} string
	* @param {Env} [env]
	* @param {{ escape?: string, splitUnquoted?: boolean | string }} [opts]
	* @returns {ParseEntry[]}
	*/
	function parseInternal(string, env, opts) {
		if (!opts) opts = {};
		var BS = opts.escape || "\\";
		var ifs = opts.splitUnquoted === true ? " 	\n" : typeof opts.splitUnquoted === "string" ? opts.splitUnquoted : "";
		if (BS !== chunkerBS) {
			var BAREWORD = "(\\" + BS + "['\"$\\" + BS + META + "]|\\$\\$|\\$(?!" + ANSI_C_QUOTE.slice(2) + ")|[^ \\t\\n\\r\\v\\f'\"$" + META + "])+";
			var DOUBLE_QUOTE = "\"(?:\\" + BS + "[\\s\\S]|[^\"\\" + BS + "])*\"";
			chunker = new RegExp([
				"(" + CONTROL + ")",
				"#[^\\n]*",
				"(" + ANSI_C_QUOTE + "|" + BAREWORD + "|" + DOUBLE_QUOTE + "|" + SINGLE_QUOTE + ")+"
			].join("|"), "g");
			continuable = new RegExp([
				"(^|[\\n\\r\\v\\f" + META + "])(?:\\" + BS + "\\n)*(#[^\\n]*)",
				"\\$\\$|" + ANSI_C_QUOTE + "|" + DOUBLE_QUOTE + "|" + SINGLE_QUOTE,
				"\\" + BS + "[\\s\\S]"
			].join("|"), "g");
			escapes = new RegExp("(\\" + BS + "[^\\n])|\\" + BS + "\\n", "g");
			chunkerBS = BS;
		}
		if (typeof string === "string" && string.indexOf(BS + "\n") >= 0) string = string.replace(continuable, function(m, before, comment) {
			if (comment) return before + comment;
			return m.charAt(0) === DQ || m === BS + "\n" ? m.replace(escapes, "$1") : m;
		});
		var matches = matchAll(string, chunker);
		if (matches.length === 0) return [];
		if (!env) env = {};
		return matches.map(function(match) {
			var s = match[0];
			if (s.charAt(0) === "#") return { comment: s.slice(1) };
			if (controlRE.test(s)) return { op: s } /** @type {ControlOperator} */;
			/** @type {string | boolean} */
			var quote = false;
			var esc = false;
			var out = "";
			/** @type {(string | GlobPattern)[]} */
			var words = [];
			var sawQuote = false;
			/** @type {number | null} */
			var pendingNw = null;
			var isGlob = false;
			var sawObject = false;
			/** @type {number} */
			var i;
			function parseEnvVar() {
				i += 1;
				/** @type {number | RegExpMatchArray | null} */
				var varend;
				/** @type {string} */
				var varname;
				var char = s.charAt(i);
				if (char === "{") {
					i += 1;
					if (s.charAt(i) === "}") throw new Error("Bad substitution: " + s.slice(i - 2, i + 1));
					var depth = 1;
					varend = i;
					while (depth > 0 && varend < s.length) {
						if (s.charAt(varend) === "{" && s.charAt(varend - 1) === "$") depth += 1;
						else if (s.charAt(varend) === "}") depth -= 1;
						varend += 1;
					}
					if (depth !== 0) throw new Error("Bad substitution: " + s.slice(i));
					varend -= 1;
					varname = s.slice(i, varend);
					i = varend;
				} else if (/[*@#?$!-]/.test(char)) varname = char;
				else {
					var slicedFromI = s.slice(i);
					varend = slicedFromI.match(/[^\w\d_]/);
					if (!varend) {
						varname = slicedFromI;
						i = s.length;
					} else {
						varname = slicedFromI.slice(0, varend.index);
						i += /** @type {number} */ varend.index - 1;
					}
				}
				return getVar(
					env,
					"",
					varname
					/** @type {NonNullable<typeof env>} */
				);
			}
			function pushWord() {
				if (out !== "" || !sawObject) words[words.length] = isGlob ? {
					op: "glob",
					pattern: out
				} /** @type {GlobPattern} */ : out;
				out = "";
				isGlob = false;
				sawObject = false;
			}
			function flushRun() {
				if (pendingNw === null) return;
				if (pendingNw > 0 || out !== "" || sawObject) pushWord();
				for (var fe = 1; fe < pendingNw; fe += 1) words[words.length] = "";
				pendingNw = null;
			}
			/** @param {string} value */
			function append(value) {
				flushRun();
				if (!startsWithToken.test(value)) {
					out += value;
					return;
				}
				if (out !== "") pushWord();
				words[words.length] = value;
				sawObject = true;
			}
			for (i = 0; i < s.length; i++) {
				var c = s.charAt(i);
				if (ifs && c !== DS) flushRun();
				isGlob = isGlob || !esc && !quote && (c === "*" || c === "?");
				if (esc) {
					out += c;
					esc = false;
				} else if (quote) {
					if (c === quote) quote = false;
					else if (quote == SQ) out += c;
					else if (c === BS) {
						i += 1;
						c = s.charAt(i);
						if (c === DQ || c === BS || c === DS || c === BT) out += c;
						else out += BS + c;
					} else if (c === DS) append(parseEnvVar());
					else out += c;
				} else if (c === DQ || c === SQ) {
					quote = c;
					sawQuote = true;
				} else if (controlRE.test(c)) return { op: s } /** @type {ControlOperator} */;
				else if (c === BS) esc = true;
				else if (c === DS && s.charAt(i + 1) === SQ && closesAnsiC(s, i)) {
					flushRun();
					sawQuote = true;
					out += expandAnsiC(s.slice(i + 2, ansiCAt.lastIndex - 1));
					i = ansiCAt.lastIndex - 1;
				} else if (c === DS) {
					var value = parseEnvVar();
					if (!ifs || startsWithToken.test(value)) append(value);
					else for (var vi = 0; vi < value.length; vi += 1) {
						var vc = value.charAt(vi);
						if (ifs.indexOf(vc) < 0) {
							flushRun();
							out += vc;
						} else if (pendingNw === null) pendingNw = vc === " " || vc === "	" || vc === "\n" ? 0 : 1;
						else if (vc !== " " && vc !== "	" && vc !== "\n") pendingNw += 1;
					}
				} else out += c;
			}
			flushRun();
			if (out !== "" || !ifs || sawQuote && words.length === 0) pushWord();
			return words;
		}).reduce(
			function(prev, arg) {
				/** @type {ParseEntry[]} */ [].concat(arg).forEach(function(entry) {
					prev[prev.length] = entry;
				});
				return prev;
			} /** @type {ParseEntry[]} */,
			[]
		);
	}
	/** @type {typeof import('./parse')} */
	module.exports = function parse(s, env, opts) {
		var mapped = parseInternal(s, env, opts);
		if (typeof env !== "function") return mapped;
		return mapped.map(function(entry) {
			return typeof entry === "string" && startsWithToken.test(entry) ? JSON.parse(entry.split(TOKEN)[1]) : entry;
		});
	};
}));
export default require_parse();
export { require_parse };
