import { Predicate } from "effect";

export const isPortableInput = (raw: unknown): boolean =>
  Predicate.hasProperty(raw, "hook_event_name") && !Predicate.hasProperty(raw, "transcript_path");
