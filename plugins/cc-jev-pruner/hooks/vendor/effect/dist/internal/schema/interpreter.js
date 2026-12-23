import { args } from "../core.js";
import { die, fail, flatMap, flatMapEager, mapEager, mapError, succeed } from "../../Effect.js";
import { collectIssues, getConstructorDescriptor } from "../../SchemaAST.js";
import { Composite, Encoding, Filter } from "../../SchemaIssue.js";
import { effectIsExit } from "../effect.js";
import { fromOptionExit, isSameExit, missing, missingExit, sameExit, succeed as succeed$1, toOption } from "./parser.js";
const passthrough = (result, current) => isSameExit(result) ? succeed$1(current) : result;
function fromGetter(apply) {
	return (result, current, options) => {
		try {
			if (isSameExit(result)) return apply(current, options);
			if (effectIsExit(result)) return result._tag === "Failure" ? result : apply(result.value, options);
			return flatMap(result, (value) => apply(value, options));
		} catch (error) {
			return die(error);
		}
	};
}
function compileTransformation({ transformation }) {
	if (transformation._tag === "Middleware") return (result, current, options) => {
		try {
			const wrapped = isSameExit(result) ? succeed$1(toOption(current)) : mapEager(result, toOption);
			return fromOptionalEffect(transformation.decode(wrapped, options));
		} catch (error) {
			return die(error);
		}
	};
	const getter = transformation.decode;
	switch (getter._tag) {
		case "Passthrough": return passthrough;
		case "Transform": return fromGetter((value) => value === missing ? missingExit : succeed$1(getter.transform(value)));
		case "TransformOptional": return fromGetter((value) => fromOptionExit(getter.transform(toOption(value))));
		case "TransformEffect": return fromGetter((value, options) => value === missing ? missingExit : getter.transform(value, options));
		case "TransformOptionalEffect": return fromGetter((value, options) => fromOptionalEffect(getter.transform(toOption(value), options)));
	}
}
const fromOptionalEffect = (effect) => flatMapEager(effect, fromOptionExit);
/** @internal */
const wrapEncoding = (ast, input, options, effect, mode) => (mode || mapError)(effect, (issue) => new Encoding(ast, issue, input, options));
function makeConstructorParser(descriptor, compile) {
	const transform = compileTransformation(descriptor.link);
	let sourceParser;
	return (input, options) => {
		if (input === missing) return missingExit;
		if (descriptor.isConstructed(input)) return sameExit;
		const result = (sourceParser ??= compile(descriptor.link.to))(input, options);
		return transform(result, input, options);
	};
}
function parsePending(result, parser, options) {
	return flatMapEager(result, (value) => passthrough(parser(value, options), value, options));
}
function parseTransformed(ast, input, options, result, parser, mode) {
	if (effectIsExit(result) && result._tag === "Success") {
		const local = parser(result[args], options);
		return isSameExit(local) ? result : local;
	}
	return parsePending(wrapEncoding(ast, input, options, result, mode), parser, options);
}
/** @internal */
function compileField(ast, compile) {
	const parser = compile(ast);
	const defaultValue = ast.context?.constructorDefault;
	if (defaultValue === void 0) return parser;
	return (input, options) => input === missing || input === void 0 ? parseTransformed(ast, input, options, defaultValue, parser) : parser(input, options);
}
/** @internal */
function compile(ast, compile, compileField, base, specialize) {
	if (ast._tag === "Declaration") for (const parameter of ast.typeParameters) compile(parameter);
	const descriptor = compileField ? getConstructorDescriptor(ast) : void 0;
	const parser = descriptor ? makeConstructorParser(descriptor, compile) : base ?? ast.getParser(compile, compileField);
	const checks = ast.checks;
	const links = ast.encoding;
	const encodingChecks = ast.encodingChecks;
	if (!links && !checks && !encodingChecks) return parser;
	let encodingParsers;
	const singleCheck = !encodingChecks && checks?.length === 1 && checks[0]._tag === "Filter" ? checks[0] : void 0;
	const validate = singleCheck ? (_, value, options) => {
		if (value === missing) return;
		const issue = singleCheck.run(value, ast, options);
		if (!issue) return;
		const filter = new Filter(singleCheck, issue, value, options);
		return fail(new Composite(ast, [filter], value, options));
	} : (input, value, options) => {
		if (value === missing) return;
		if (encodingChecks && input !== missing) {
			const issues = collectIssues(encodingChecks, input, void 0, ast, options);
			if (issues) return fail(new Composite(ast, issues, input, options));
		}
		if (checks) {
			const issues = collectIssues(checks, value, void 0, ast, options);
			if (issues) return fail(new Composite(ast, issues, value, options));
		}
	};
	const parseChecks = checks || encodingChecks ? (input, options) => {
		const result = parser(input, options);
		try {
			if (options.disableChecks) return result;
			if (result === sameExit) return validate(input, input, options) ?? result;
			if (!effectIsExit(result)) return flatMap(result, (value) => validate(input, value, options) ?? succeed(value));
			return result._tag === "Failure" ? result : validate(input, isSameExit(result) ? input : result.value, options) ?? result;
		} catch (error) {
			return die(error);
		}
	} : parser;
	const parseLocal = specialize === void 0 ? parseChecks : specialize(parseChecks);
	if (!links) return parseLocal;
	const transformations = links.map(compileTransformation);
	return (input, options, mode) => {
		const parsers = encodingParsers ??= links.map((link) => compile(link.to));
		let current = input;
		let result = parsers[parsers.length - 1](input, options);
		for (let i = links.length - 1; i > 0; i--) {
			const next = parsers[i - 1];
			const transformation = transformations[i];
			if (result === sameExit && transformation === passthrough) {
				result = next(current, options);
				continue;
			}
			result = transformation(result, current, options);
			if (result._tag === "Success") {
				current = result[args];
				result = next(current, options);
			} else result = parsePending(result, next, options);
		}
		return parseTransformed(ast, input, options, transformations[0](result, current, options), parseLocal, mode);
	};
}
export { compile, compileField, wrapEncoding };
