import { Array as Arr, Equal, MutableRef, Option, Schema, pipe } from "effect";

import { AskCardSpec } from "#/contract/index.ts";

import { makingIn, shade } from "./shade.ts";
import type { Orders, Surface } from "./wire.ts";

type Spec = typeof AskCardSpec.Type;

type Answer = Pick<Orders["answers"][number], "caption" | "chosenValue">;

/** @hime5 artifact-host.bridge.ask-card.css */
const CSS_TEXT = String.raw`
:host { all: initial; display: block; color: inherit; font: inherit; margin-block: 1em; }
fieldset { margin: 0; padding: 1em; border: 1px solid color-mix(in srgb, currentColor 30%, transparent); border-radius: 6px; min-inline-size: 0; }
legend { font-weight: 600; padding: 0 .4em; margin-inline-start: -.4em; }
.options { display: grid; gap: .5em; }
button, input { font: inherit; color: inherit; box-sizing: border-box; min-block-size: 44px; border-radius: 4px; border: 1px solid color-mix(in srgb, currentColor 45%, transparent); background: transparent; padding: .5em .8em; }
button { cursor: pointer; text-align: start; }
button:hover:not(:disabled) { background: color-mix(in srgb, currentColor 8%, transparent); }
button[aria-pressed="true"] { border: 2px solid currentColor; font-weight: 600; }
button[aria-pressed="true"]::before { content: "\2713  "; }
button:disabled, input:disabled { cursor: default; opacity: .75; }
:focus-visible { outline: 3px solid Highlight; outline-offset: 2px; }
small { display: block; font-size: .875em; font-weight: 400; }
form { display: flex; gap: .5em; margin-block-start: .5em; }
form input { flex: 1; min-inline-size: 0; }
output { display: block; margin-block-start: .6em; font-size: .875em; }
output:empty { display: none; }
`;

/** @hime5 artifact-host.bridge.ask-card.choosing */
type Choosing = Readonly<{ page: Document; chosen: string; choose: (value: string) => void }>;

const optionButton = (
  { page, chosen, choose }: Choosing,
  { value, label, description }: Spec["options"][number],
): HTMLButtonElement => {
  const make = makingIn(page);
  const notes = pipe(
    Option.fromUndefinedOr(description),
    Option.map((text) => make("small", {}, text)),
    Option.toArray,
  );
  const pressed = String(value === chosen);
  const button = make("button", { type: "button", "aria-pressed": pressed }, label, ...notes);
  button.addEventListener("click", () => {
    choose(value);
  });
  return button;
};

const optionsOf = (choosing: Choosing, { options }: Spec): HTMLElement => {
  const buttons = pipe(
    options,
    Arr.map((option) => optionButton(choosing, option)),
  );
  return makingIn(choosing.page)("div", { class: "options" }, ...buttons);
};

const freeTextForm = (
  { page, chosen, choose }: Choosing,
  { freeText, send }: Orders["words"],
): HTMLFormElement => {
  const make = makingIn(page);
  const input = make("input", { "aria-label": freeText, placeholder: freeText, value: chosen });
  const form = make("form", {}, input, make("button", { type: "submit" }, send));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (input.value !== "") {
      choose(input.value);
    }
  });
  return form;
};

const writtenAnswer = ({ options }: Spec, chosen: string): string => {
  const isOption = pipe(
    options,
    Arr.some(({ value }) => value === chosen),
  );
  if (isOption) {
    return "";
  }
  return chosen;
};

/** @hime5 artifact-host.bridge.ask-card.unanswered */
const UNANSWERED: Answer = { chosenValue: "", caption: "" };

const answerTo = ({ questionKey }: Spec, { answers }: Orders): Answer =>
  pipe(
    answers,
    Arr.findFirst((answer) => answer.questionKey === questionKey),
    Option.getOrElse(() => UNANSWERED),
  );

const choosingFor =
  (tell: Surface["tell"], question: Pick<Spec, "prompt" | "questionKey">) =>
  (value: string): void => {
    tell({ _tag: "Answered", ...question, chosenValue: value });
  };

const cardOf = ({ page, tell }: Surface, spec: Spec, orders: Orders): HTMLElement => {
  const { chosenValue, caption } = answerTo(spec, orders);
  const { questionKey, prompt, allowFreeText = false } = spec;
  const choose = choosingFor(tell, { questionKey, prompt });
  const make = makingIn(page);
  const written = { page, chosen: writtenAnswer(spec, chosenValue), choose };
  const forms = pipe(
    [freeTextForm(written, orders.words)],
    Arr.filter(() => allowFreeText),
  );
  const card = make(
    "fieldset",
    {},
    make("legend", {}, prompt),
    optionsOf({ page, chosen: chosenValue, choose }, spec),
    ...forms,
    make("output", {}, caption),
  );
  card.disabled = !orders.canAnswer;
  return card;
};

/** @hime5 artifact-host.bridge.ask-card.card-type */
const CARD_TYPE = "application/artifact-ask+json";

const specIn = Schema.decodeOption(Schema.fromJsonString(AskCardSpec));

/** @hime5 artifact-host.bridge.ask-card.ask-cards */
export type AskCards = Readonly<{
  render: (spec: Spec, element: Element) => void;
  receive: (orders: Orders) => void;
  collect: () => void;
}>;

export const askCards = (surface: Surface, first: Orders): AskCards => {
  const latest = MutableRef.make(first);
  const cards = MutableRef.make<readonly ((orders: Orders) => void)[]>([]);
  const render = (spec: Spec, element: Element): void => {
    const root = shade(element, CSS_TEXT);
    const draw = (orders: Orders): void => {
      root.replaceChildren(cardOf(surface, spec, orders));
    };
    draw(latest.current);
    MutableRef.update(cards, Arr.append(draw));
  };
  const receive = (orders: Orders): void => {
    const { answers, canAnswer } = latest.current;
    MutableRef.set(latest, orders);
    if (!Equal.equals(answers, orders.answers) || canAnswer !== orders.canAnswer) {
      for (const draw of cards.current) {
        draw(orders);
      }
    }
  };
  const collect = (): void => {
    for (const script of surface.page.querySelectorAll(`script[type="${CARD_TYPE}"]`)) {
      const spec = specIn(script.textContent);
      if (Option.isSome(spec)) {
        const place = makingIn(surface.page)("div");
        script.replaceWith(place);
        render(spec.value, place);
      }
    }
  };
  return { render, receive, collect };
};
