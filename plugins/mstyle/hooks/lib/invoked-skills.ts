import { attributeOf, baseName, textOf } from "@r_masseater/quinvaro";
import {
  Array as Arr,
  Effect,
  Option,
  Predicate,
  Record as Rec,
  Schema,
  String as Str,
  pipe,
} from "effect";
import { Digest } from "effect/crypto";
import { parseFragment } from "parse5";
import type { DefaultTreeAdapterTypes } from "parse5";

import { deliveredOf, keyOf, portable } from "./skill-body.ts";
import type { Delivered } from "./skill-body.ts";
import { decodeLine, decodeTextBlock, decodeToolUse } from "./transcript-lines.ts";
import type {
  AssistantLine,
  BoundaryLine,
  HookContext,
  Line,
  MetaLine,
  ReattachedSkills,
} from "./transcript-lines.ts";

/** @hime5 mstyle.hooks.lib.invoked-skills.sha-length */
const SHA_LENGTH = 12;
/** @hime5 mstyle.hooks.lib.invoked-skills.next */
const NEXT = 1;
/** @hime5 mstyle.hooks.lib.invoked-skills.worth-decoding-markers */
const WORTH_DECODING_MARKERS: readonly string[] = [
  '"Skill"',
  '"sourceToolUseID"',
  '"compact_boundary"',
  '"invoked_skills"',
  "<skill-refresh ",
];

/** @hime5 mstyle.hooks.lib.invoked-skills.invoked-skill */
const InvokedSkill = Schema.Struct({
  name: Schema.String,
  dir: Schema.String,
  delivered: Schema.optionalKey(Schema.String),
  asked: Schema.optionalKey(Schema.String),
  uuid: Schema.String,
  order: Schema.Finite,
});

export type Invoked = typeof InvokedSkill.Type;

/** @hime5 mstyle.hooks.lib.invoked-skills.invoked-skills */
export const InvokedSkills = Schema.Struct({
  offset: Schema.Finite,
  order: Schema.Finite,
  pending: Schema.Record(Schema.String, Schema.String),
  skills: Schema.Record(Schema.String, InvokedSkill),
});

export type InvokedState = typeof InvokedSkills.Type;

export const NO_SKILLS: InvokedState = { offset: 0, order: 0, pending: {}, skills: {} };

/** @internal */
export const shaOf = Effect.fn(function* shaOf(text: string) {
  const digest = yield* Digest.Digest;
  const bytes = new TextEncoder().encode(text);
  const hex = yield* digest.digestHex(Digest.sha256, bytes);
  return Str.takeLeft(hex, SHA_LENGTH);
});

/** @hime5 mstyle.hooks.lib.invoked-skills.delivery */
interface Delivery {
  readonly name: string;
  readonly dir: string;
  readonly sha: string;
  readonly uuid: string;
}

const shaOfDelivered = Effect.fn(function* shaOfDelivered({ dir, body }: Delivered) {
  return yield* shaOf(portable(body, dir));
});

const askedBefore = (state: InvokedState, key: string): Partial<Pick<Invoked, "asked">> =>
  pipe(
    Rec.get(state.skills, key),
    Option.flatMap((before) => Option.fromUndefinedOr(before.asked)),
    Option.match({ onNone: () => ({}), onSome: (asked) => ({ asked }) }),
  );

const deliver = (state: InvokedState, delivery: Delivery): InvokedState => {
  const { dir, sha } = delivery;
  const key = keyOf(dir);
  const order = state.order + NEXT;
  const entry: Invoked = {
    name: delivery.name,
    dir,
    delivered: sha,
    ...askedBefore(state, key),
    uuid: delivery.uuid,
    order,
  };
  return { ...state, order, skills: Rec.set(state.skills, key, entry) };
};

const deliverAll = (state: InvokedState, deliveries: readonly Delivery[]): InvokedState =>
  Arr.reduce(deliveries, state, deliver);

const textOfContent = (content: string | readonly unknown[]): string => {
  if (Predicate.isString(content)) {
    return content;
  }
  return pipe(
    content,
    Arr.map((block) => decodeTextBlock(block)),
    Arr.getSomes,
    Arr.map((block) => block.text),
    Arr.join("\n"),
  );
};

const called = (state: InvokedState, line: AssistantLine): InvokedState => {
  const calls = pipe(
    line.message.content,
    Arr.map((item) => decodeToolUse(item)),
    Arr.getSomes,
  );
  const pending = Arr.reduce(calls, state.pending, (before, call) =>
    Rec.set(before, call.id, call.input.skill),
  );
  return { ...state, pending };
};

const loaded = Effect.fn(function* loaded(state: InvokedState, line: MetaLine) {
  const delivered = deliveredOf(textOfContent(line.message.content));
  if (Option.isNone(delivered)) {
    return state;
  }
  const name = pipe(
    Rec.get(state.pending, line.sourceToolUseID),
    Option.getOrElse(() => baseName(delivered.value.dir)),
  );
  const rest = { ...state, pending: Rec.remove(state.pending, line.sourceToolUseID) };
  const sha = yield* shaOfDelivered(delivered.value);
  return deliver(rest, { name, dir: delivered.value.dir, sha, uuid: line.uuid });
});

const preservedOf = (line: BoundaryLine): ReadonlySet<string> =>
  pipe(
    Option.fromUndefinedOr(line.compactMetadata),
    Option.flatMap((metadata) => Option.fromUndefinedOr(metadata.preservedMessages)),
    Option.match({
      onNone: (): ReadonlySet<string> => new Set<string>(),
      onSome: (preserved) => new Set(preserved.uuids),
    }),
  );

const dropped = (entry: Invoked): Invoked => {
  const { delivered: _gone, ...rest } = entry;
  return rest;
};

const compacted = (state: InvokedState, line: BoundaryLine): InvokedState => {
  const kept = preservedOf(line);
  const skills = pipe(
    state.skills,
    Rec.map((entry) => {
      if (kept.has(entry.uuid)) {
        return entry;
      }
      return dropped(entry);
    }),
  );
  return { ...state, skills };
};

const reattachedDelivery = Effect.fn(function* reattachedDelivery(
  uuid: string,
  skill: ReattachedSkills["skills"][number],
) {
  const delivered = deliveredOf(skill.content);
  if (Option.isNone(delivered)) {
    return Option.none<Delivery>();
  }
  const sha = yield* shaOfDelivered(delivered.value);
  return Option.some<Delivery>({ name: skill.name, dir: delivered.value.dir, sha, uuid });
});

const reattached = Effect.fn(function* reattached(
  state: InvokedState,
  uuid: string,
  attachment: ReattachedSkills,
) {
  const found = yield* Effect.forEach(
    attachment.skills,
    (skill) => reattachedDelivery(uuid, skill),
    { concurrency: 1 },
  );
  return deliverAll(state, Arr.getSomes(found));
});

const isElement = (
  node: DefaultTreeAdapterTypes.ChildNode,
): node is DefaultTreeAdapterTypes.Element => "tagName" in node && "childNodes" in node;

const deliveryFromRefresh = (
  element: DefaultTreeAdapterTypes.Element,
  uuid: string,
): Option.Option<Delivery> => {
  const name = attributeOf("name")(element);
  const sha = attributeOf("sha")(element);
  const delivered = deliveredOf(Str.trimStart(textOf(element)));
  if (Option.isSome(name) && Option.isSome(sha) && Option.isSome(delivered)) {
    return Option.some({ name: name.value, dir: delivered.value.dir, sha: sha.value, uuid });
  }
  return Option.none();
};

const markersIn = (text: string, uuid: string): readonly Delivery[] => {
  if (!Str.includes("<skill-refresh")(text)) {
    return [];
  }
  const fragment = parseFragment(text);
  const deliveries: Delivery[] = [];
  const visit = (parent: DefaultTreeAdapterTypes.ParentNode): void => {
    for (const child of parent.childNodes) {
      if (isElement(child)) {
        if (child.tagName === "skill-refresh") {
          const delivery = deliveryFromRefresh(child, uuid);
          if (Option.isSome(delivery)) {
            deliveries.push(delivery.value);
          }
        }
        visit(child);
      }
    }
  };
  visit(fragment);
  return deliveries;
};

const markerDeliveries = (uuid: string, attachment: HookContext): readonly Delivery[] =>
  pipe(
    attachment.content,
    Arr.flatMap((text) => markersIn(text, uuid)),
  );

const applyLine = Effect.fn(function* applyLine(state: InvokedState, line: Line) {
  if (line.type === "assistant") {
    return called(state, line);
  }
  if (line.type === "user") {
    return yield* loaded(state, line);
  }
  if (line.type === "system") {
    return compacted(state, line);
  }
  const { attachment } = line;
  if (attachment.type === "invoked_skills") {
    return yield* reattached(state, line.uuid, attachment);
  }
  return deliverAll(state, markerDeliveries(line.uuid, attachment));
});

const worthDecoding = (line: string): boolean =>
  pipe(
    WORTH_DECODING_MARKERS,
    Arr.some((marker) => Str.includes(marker)(line)),
  );

/** @internal */
export const scanLines = Effect.fn(function* scanLines(state: InvokedState, text: string) {
  const lines = pipe(Str.split("\n")(text), Arr.filter(worthDecoding));
  return yield* Effect.reduce(
    lines,
    () => state,
    (before, raw) =>
      Option.match(decodeLine(raw), {
        onNone: () => Effect.succeed(before),
        onSome: (line) => applyLine(before, line),
      }),
  );
});
