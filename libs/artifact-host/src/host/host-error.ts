import { Schema } from "effect";

const taggedError = Schema.TaggedError;

/** @hime5 artifact-host.host.host-error.reasons */
const REASONS = ["missing", "refused", "rejected"] as const;

export class HostError extends taggedError<HostError, { readonly brand: unique symbol }>()(
  "HostError",
  {
    reason: Schema.Literals(REASONS),
    message: Schema.String,
  },
) {}

export const missing = (): HostError =>
  HostError.make({ reason: "missing", message: "No artifact is at this address." });

export const refused = (message: string): HostError =>
  HostError.make({ reason: "refused", message });

export const rejected = (message: string): HostError =>
  HostError.make({ reason: "rejected", message });
