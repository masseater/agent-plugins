import { Schema } from "effect";

const taggedError = Schema.TaggedError;

export class Refused extends taggedError<Refused, { readonly brand: unique symbol }>()("Refused", {
  message: Schema.String,
}) {}

export const refused = (message: string): Refused => Refused.make({ message });
