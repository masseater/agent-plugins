import { pipeArguments } from "../../Pipeable.js";
import { annotate, annotateKey, appendChecks, struct, tuple, union } from "../../SchemaAST.js";
import { make as make$1, makeEffect, makeOption } from "../../SchemaParser.js";
/** @internal */
const TypeId = "~effect/Schema/Schema";
const RebuildInput = /*#__PURE__*/ Symbol();
const SchemaProto = {
	[TypeId]: TypeId,
	get make() {
		const value = make$1(this);
		Object.defineProperty(this, "make", {
			value,
			enumerable: true
		});
		return value;
	},
	get makeEffect() {
		const value = makeEffect(this);
		Object.defineProperty(this, "makeEffect", {
			value,
			enumerable: true
		});
		return value;
	},
	get makeOption() {
		const value = makeOption(this);
		Object.defineProperty(this, "makeOption", {
			value,
			enumerable: true
		});
		return value;
	},
	pipe() {
		return pipeArguments(this, arguments);
	},
	annotate(annotations) {
		return this.rebuild(annotate(this.ast, annotations));
	},
	annotateKey(annotations) {
		return this.rebuild(annotateKey(this.ast, annotations));
	},
	check(...checks) {
		return this.rebuild(appendChecks(this.ast, checks));
	}
};
function makeBuilder(initialize) {
	const proto = {
		__proto__: SchemaProto,
		rebuild(ast) {
			return make(ast, this[RebuildInput]);
		}
	};
	function make(ast, input) {
		function Schema() {}
		const self = Object.setPrototypeOf(Schema, proto);
		if (input != null) self[RebuildInput] = initialize(self, input);
		self.ast = ast;
		return self;
	}
	return make;
}
/** @internal */
const makeLiteral = /*#__PURE__*/ makeBuilder((self, options) => {
	self.literal = options.literal;
	self.transform = options.transform;
	return self;
});
function mapFields(f, options) {
	const fields = f(this.fields);
	return makeStruct(struct(fields, options?.unsafePreserveChecks ? this.ast.checks : void 0), fields);
}
/** @internal */
const makeStruct = /*#__PURE__*/ makeBuilder((self, fields) => {
	self.fields = fields;
	self.mapFields = mapFields;
	return fields;
});
/** @internal */
const makeWrapper = /*#__PURE__*/ makeBuilder((self, schema) => {
	self.schema = schema;
	return schema;
});
const schemaDescriptor = {
	configurable: true,
	enumerable: true,
	get() {
		const state = this[RebuildInput];
		return state.value ??= state.make(state.ast, state.input);
	}
};
/** @internal */
const makeLazyWrapper = /*#__PURE__*/ makeBuilder((self, state) => {
	Object.defineProperty(self, "schema", schemaDescriptor);
	return state;
});
/** @internal */
const makeArray = /*#__PURE__*/ makeBuilder((self, value) => {
	self.value = value;
	return value;
});
function mapElements(f, options) {
	const elements = f(this.elements);
	return makeTuple(tuple(elements, options?.unsafePreserveChecks ? this.ast.checks : void 0), elements);
}
/** @internal */
const makeTuple = /*#__PURE__*/ makeBuilder((self, elements) => {
	self.elements = elements;
	self.mapElements = mapElements;
	return elements;
});
function mapMembers(f, options) {
	const members = f(this.members);
	return makeUnion(union(members, this.ast.options, options?.unsafePreserveChecks ? this.ast.checks : void 0), { members });
}
/** @internal */
const makeUnion = /*#__PURE__*/ makeBuilder((self, input) => {
	Object.assign(self, input);
	self.mapMembers = mapMembers;
	return input;
});
/**
* Adds fields to a union in place, and to its input so that rebuilding restores them.
*
* @internal
*/
function extendUnion(self, fields) {
	self[RebuildInput] = {
		...self[RebuildInput],
		members: self.members,
		...fields
	};
	return Object.assign(self, fields);
}
/** @internal */
const makeDecodeTo = /*#__PURE__*/ makeBuilder((self, options) => {
	self.from = options.from;
	self.to = options.to;
	return self;
});
/** @internal */
const makeLazyTo = /*#__PURE__*/ makeBuilder((self, state) => {
	self.from = state.from;
	Object.defineProperty(self, "to", schemaDescriptor);
	return state;
});
/** @internal */
const makeSchema = /*#__PURE__*/ makeBuilder((self, fields) => {
	Object.assign(self, fields);
	return fields;
});
/** @internal */
const make = /*#__PURE__*/ makeBuilder((self, options) => {
	if (Object.hasOwn(options, "name") || Object.hasOwn(options, "length") || Object.hasOwn(options, "__proto__")) Object.defineProperties(self, Object.getOwnPropertyDescriptors({ ...options }));
	else Object.assign(self, options);
	return options;
});
export { TypeId, extendUnion, make, makeArray, makeDecodeTo, makeLazyTo, makeLazyWrapper, makeLiteral, makeSchema, makeStruct, makeTuple, makeUnion, makeWrapper };
