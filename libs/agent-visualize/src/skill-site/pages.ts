import { SKILL_FILE } from "@r_masseater/glossary";
import { Array as Arr, Function as Fn, Option, Record as Rec, String as Str, pipe } from "effect";

import { el } from "#/document/index.ts";
import type { Html } from "#/document/index.ts";

import { entrySkills, groupSkills } from "./book.ts";
import type { Book } from "./book.ts";
import { hrefOf } from "./links.ts";
import type { Skill } from "./skill.ts";

/** @hime5 agent-visualize.skill-site.pages.source-pattern */
const SOURCE = /^(?<repository>[^/:\s]+\/[^:\s]+):(?<file>.+)$/u;

/** @hime5 agent-visualize.skill-site.pages.first-sentence */
const FIRST_SENTENCE = /^.*?(?:。|\.(?=\s|$))/u;

/** @hime5 agent-visualize.skill-site.pages.glob */
const GLOB = "*";

const link = (href: string, text: string): Html => el("a", { href }, text);

const firstSentence = (description: string): string =>
  pipe(
    description,
    Str.match(FIRST_SENTENCE),
    Option.flatMap(Arr.head),
    Option.getOrElse(Fn.constant(description)),
  );

const lead = (text: string): readonly Html[] =>
  pipe(
    Option.liftPredicate(text, Str.isNonEmpty),
    Option.map((found) => el("p", { class: "lead" }, found)),
    Option.toArray,
  );

const chips = (items: readonly Html[]): Html => el("div", { class: "chips" }, items);

const textChip = (text: string): Html => el("span", {}, text);

const sourceLocation = (source: string): Option.Option<string> =>
  pipe(
    source,
    Str.match(SOURCE),
    Option.flatMapNullishOr((found) => found.groups),
    Option.flatMap((groups) =>
      Option.all({ repository: Rec.get(groups, "repository"), file: Rec.get(groups, "file") }),
    ),
    Option.filter(({ file }) => !Str.includes(GLOB)(file)),
    Option.map(({ repository, file }) => `https://github.com/${repository}/blob/HEAD/${file}`),
  );

const sourceItem = (source: string): Html => {
  const name = el("code", {}, source);
  const item = Option.match(sourceLocation(source), {
    onNone: () => name,
    onSome: (href) => el("a", { href }, name),
  });
  return el("li", {}, item);
};

const requirement =
  (book: Book) =>
  (name: string): Html =>
    pipe(
      book.skills,
      Arr.findFirst((skill) => skill.name === name),
      Option.match({
        onNone: () => el("code", {}, name),
        onSome: () => link(hrefOf(book, { kind: "skill", name }), name),
      }),
    );

const readFirst = (book: Book, { requires }: Skill): readonly Html[] =>
  Arr.match(requires, {
    onEmpty: () => [],
    onNonEmpty: (names) => {
      const items = pipe(names, Arr.map(requirement(book)));
      return [el("div", { class: "need" }, el("strong", {}, "Read first"), items)];
    },
  });

export const skillIntro = (book: Book, skill: Skill): readonly Html[] => [
  ...lead(skill.description),
  chips([
    ...pipe(skill.type, Option.map(textChip), Option.toArray),
    ...pipe(
      skill.libraryVersion,
      Option.map((version) => textChip(`v${version}`)),
      Option.toArray,
    ),
    link(hrefOf(book, { kind: "source", name: skill.name }), SKILL_FILE),
  ]),
  ...readFirst(book, skill),
];

export const skillOutro = ({ sources }: Skill): readonly Html[] =>
  Arr.match(sources, {
    onEmpty: () => [],
    onNonEmpty: (names) => {
      const list = el("ul", {}, pipe(names, Arr.map(sourceItem)));
      return [el("section", { class: "sources" }, el("h2", {}, "Sources"), list)];
    },
  });

export const bookIntro = (book: Book): readonly Html[] => [
  ...lead(book.description),
  chips([
    textChip(`v${book.version}`),
    textChip(`${book.skills.length} skills`),
    link(`https://www.npmjs.com/package/${book.name}`, "npm"),
    ...pipe(
      book.repository,
      Option.map((href) => link(href, "repository")),
      Option.toArray,
    ),
  ]),
];

const row = (href: string, name: string, description: string): Html =>
  el("li", {}, el("a", { href }, el("strong", {}, name), el("span", {}, description)));

const rows = (items: readonly Html[]): Html => el("ul", { class: "rows" }, items);

const section =
  (book: Book) =>
  (title: string, skills: readonly Skill[]): readonly Html[] =>
    Arr.match(skills, {
      onEmpty: () => [],
      onNonEmpty: (found) => {
        const items = pipe(
          found,
          Arr.map(({ name, description }) => {
            const href = hrefOf(book, { kind: "skill", name });
            return row(href, name, firstSentence(description));
          }),
        );
        return [el("h2", { class: "rows-title" }, title), rows(items)];
      },
    });

export const skillList = (book: Book): readonly Html[] => {
  const entries = entrySkills(book.skills);
  const listed = section(book);
  const groups = pipe(
    groupSkills(book.skills),
    Arr.flatMap(({ type, skills }) =>
      listed(
        type,
        pipe(
          skills,
          Arr.filter((skill) => !Arr.contains(entries, skill)),
        ),
      ),
    ),
  );
  return [...listed("Start here", entries), ...groups];
};

export const bookList = (books: readonly Book[]): Html =>
  rows(
    pipe(
      books,
      Arr.map((book) => row(hrefOf(book, { kind: "overview" }), book.name, book.description)),
    ),
  );
