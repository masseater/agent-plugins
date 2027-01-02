import { Schema } from "effect";

const taggedError = Schema.TaggedError;

/** @hime5 artifact-host.host.host-error.reason */
const REASON = { missing: "missing", refused: "refused", rejected: "rejected" } as const;

export class HostError extends taggedError<HostError, { readonly brand: unique symbol }>()(
  "HostError",
  {
    reason: Schema.Literals([REASON.missing, REASON.refused, REASON.rejected]),
    message: Schema.String,
  },
) {}

export const missing = (): HostError =>
  HostError.make({ reason: REASON.missing, message: "No artifact is at this address." });

export const refused = (message: string): HostError =>
  HostError.make({ reason: REASON.refused, message });

export const rejected = (message: string): HostError =>
  HostError.make({ reason: REASON.rejected, message });
