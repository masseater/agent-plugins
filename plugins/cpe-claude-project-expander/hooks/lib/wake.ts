import { attributeOf, isElement, textOf } from "@r_masseater/quinvaro";
import { Array as Arr, Boolean as Bool, Option, String as Str, pipe } from "effect";
import { parseFragment } from "parse5";
import type { DefaultTreeAdapterTypes } from "parse5";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.wake.parent */
type Parent = DefaultTreeAdapterTypes.ParentNode;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.wake.element */
type Element = DefaultTreeAdapterTypes.Element;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.wake.chat */
export const CHAT = "chat";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.wake.reminder */
const REMINDER = "system-reminder";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.wake.wake */
const WAKE = "wake";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.wake.relay */
const RELAY = "coordinator-relay";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.wake.task */
const TASK = "task-notification";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.wake.human */
const HUMAN = "human";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.wake.owner */
const OWNER = "本人";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.wake.claude */
const CLAUDE = "Claude";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.wake.address */
export interface Address {
  readonly project: string;
  readonly name: Option.Option<string>;
  readonly thread: Option.Option<string>;
  readonly title: Option.Option<string>;
}

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.wake.said */
export interface Said {
  readonly who: string;
  readonly text: string;
}

const childrenOf = (parent: Parent): readonly Element[] =>
  pipe(
    parent.childNodes,
    Arr.filter((node): node is Element => isElement(node)),
  );

const isTagged =
  (...tags: readonly string[]) =>
  ({ tagName }: Element): boolean =>
    Arr.contains(tags, tagName);

const childOf =
  (tag: string) =>
  (parent: Parent): Option.Option<Element> =>
    pipe(childrenOf(parent), Arr.findFirst(isTagged(tag)));

const reminded = (element: Element): readonly Element[] =>
  pipe(
    Option.liftPredicate(element, isTagged(REMINDER)),
    Option.map(childrenOf),
    Option.getOrElse((): readonly Element[] => []),
  );

const topLevel = (prompt: string): readonly Element[] =>
  pipe(
    childrenOf(parseFragment(prompt)),
    Arr.flatMap((element) => [element, ...reminded(element)]),
  );

const projectIn = (element: Element): Option.Option<Element> =>
  pipe(Option.liftPredicate(element, isTagged(WAKE)), Option.flatMap(childOf("project")));

const messagesIn = (project: Element): readonly Element[] =>
  pipe([project, ...childrenOf(project)], Arr.flatMap(childrenOf), Arr.filter(isTagged("message")));

const has =
  (name: string, value: string) =>
  (element: Element): boolean =>
    Option.contains(attributeOf(name)(element), value);

const titleIn = (project: Element): Option.Option<string> =>
  pipe(
    messagesIn(project),
    Arr.filter(has("role", "initiator")),
    Arr.findFirst(has("from", "agent")),
    Option.map((message) => Str.trim(textOf(message))),
  );

export const addressOf = (prompt: string): Option.Option<Address> =>
  pipe(
    Option.liftPredicate(prompt, Str.includes(`<${WAKE}`)),
    Option.map(topLevel),
    Option.flatMap(Arr.findFirst(projectIn)),
    Option.flatMap((project) =>
      Option.map(attributeOf("id")(project), (id) => ({
        project: id,
        name: attributeOf("name")(project),
        thread: Option.flatMap(childOf("thread")(project), attributeOf("ts")),
        title: titleIn(project),
      })),
    ),
  );

const authorOf = (message: Element): string =>
  pipe(
    attributeOf("author")(message),
    Option.getOrElse(() =>
      Bool.match(has("from", HUMAN)(message), { onTrue: () => OWNER, onFalse: () => CLAUDE }),
    ),
  );

const saidInWake = (wake: Element): readonly Said[] =>
  pipe(
    Option.toArray(childOf("project")(wake)),
    Arr.flatMap(messagesIn),
    Arr.filter(has("trigger", "true")),
    Arr.map((message) => ({ who: authorOf(message), text: Str.trim(textOf(message)) })),
  );

const saidInRelay = (relay: Element): readonly Said[] =>
  pipe(
    childrenOf(relay),
    Arr.flatMap(childrenOf),
    Arr.filter(isTagged("cited", "note")),
    Arr.map((element) => ({
      who: Bool.match(isTagged("note")(element), {
        onTrue: () => CLAUDE,
        onFalse: () => Option.getOrElse(attributeOf("name")(element), () => OWNER),
      }),
      text: Str.trim(textOf(element)),
    })),
  );

export const relayedIn = (text: string): readonly Said[] => {
  const elements = topLevel(text);
  return [
    ...pipe(elements, Arr.filter(isTagged(WAKE)), Arr.flatMap(saidInWake)),
    ...pipe(elements, Arr.filter(isTagged(RELAY)), Arr.flatMap(saidInRelay)),
  ];
};

const typedIn = (prompt: string): readonly Said[] => {
  const machine = pipe(topLevel(prompt), Arr.some(isTagged(WAKE, RELAY, TASK)));
  const text = Str.trim(prompt);
  return Bool.match(machine || Str.isEmpty(text), {
    onTrue: () => [],
    onFalse: () => [{ who: "入力", text }],
  });
};

export const saidIn = (prompt: string): readonly Said[] =>
  pipe(
    relayedIn(prompt),
    Option.liftPredicate(Arr.isReadonlyArrayNonEmpty),
    Option.getOrElse(() => typedIn(prompt)),
  );

export const changedInstructions = (prompt: string): boolean =>
  pipe(
    topLevel(prompt),
    Arr.filter(isTagged(WAKE)),
    Arr.filter(has("reason", "settings-changed")),
    Arr.flatMap(childrenOf),
    Arr.some((element) => Str.trim(textOf(element)) === "field=instructions"),
  );
