import { Array as Arr, Number as Num, Option, String as Str, pipe } from "effect";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.views.edge */
const EDGE = "\f";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.views.escape */
const ESCAPE = /(?:\\+(?:u[\da-f]{4}|[bfnrt])|\p{Cc}(?=\[))(?:\[[\d;?]*[a-z])?|\\{2,}/giu;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.views.outside-dotted */
const OUTSIDE_DOTTED = /[^\w+./=~\s"'`;)\\-]|\.(?![\w+/=~-])/gu;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.views.outside-word */
const OUTSIDE_WORD = /[^\w\s"'`;)\\-]/gu;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.views.line-break */
const LINE_BREAK = /(?<lineBreak>[ \t]*(?:(?:\\+r)?\\+n|\r?\n)[ \t]*)/u;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.views.first-word */
const FIRST_WORD = /^[\w+./=~-]{0,2048}/u;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.views.last-letter */
const LAST_LETTER = /[\w+./=~-]$/u;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.views.context */
const CONTEXT = 512;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.views.most-followers */
const MOST_FOLLOWERS = 5;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.views.start */
const START = 0;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.views.step */
const STEP = 1;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.views.number-base */
const NUMBER_BASE = 1;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.views.passed-count */
const PASSED_COUNT = 1;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.views.final-offset */
const FINAL_OFFSET = 1;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.views.line-and-break */
const LINE_AND_BREAK = 2;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.views.line */
interface Line {
  readonly start: number;
  readonly text: string;
}

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.views.piece */
interface Piece {
  readonly start: number;
  readonly joinedAt: number;
}

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.views.joined */
interface Joined {
  readonly pieces: readonly Piece[];
  readonly text: string;
}

const edged =
  (outside: RegExp) =>
  (text: string): string =>
    pipe(text, Str.replaceAll(ESCAPE, `${EDGE}$&${EDGE}`), Str.replaceAll(outside, `${EDGE}$&`));

export const withoutEdges: (text: string) => string = Str.replaceAll(EDGE, "");

export const edgedViews = (text: string): readonly string[] => [
  edged(OUTSIDE_DOTTED)(text),
  edged(OUTSIDE_WORD)(text),
];

const linesOf = (text: string): readonly Line[] => {
  const linesAndBreaks = Str.split(LINE_BREAK)(text);
  const [, placed] = Arr.mapAccum(linesAndBreaks, START, (start, part) => [
    start + part.length,
    { start, text: part },
  ]);
  return pipe(
    placed,
    Arr.filter((_line, index) => index % LINE_AND_BREAK === START),
  );
};

const firstWordOf = ({ start, text }: Line): Line => ({
  start,
  text: pipe(
    Option.fromNullishOr(FIRST_WORD.exec(text)),
    Option.match({ onNone: () => "", onSome: ([word]) => word }),
  ),
});

const followersOf = (lines: readonly Line[]): readonly Line[] => {
  const words = pipe(lines, Arr.map(firstWordOf));
  const last = pipe(
    Arr.zip(lines, words),
    Arr.findFirstIndex(([line, word]) => word.text.length < line.text.length),
    Option.getOrElse(() => lines.length),
  );
  return pipe(
    words,
    Arr.take(last + STEP),
    Arr.takeWhile(({ text }) => Str.isNonEmpty(text)),
  );
};

const headOf = ({ start, text }: Line): Joined => {
  const cut = Num.max(START, text.length - CONTEXT);
  return { pieces: [{ start: start + cut, joinedAt: START }], text: Str.slice(cut)(text) };
};

const follow = ({ pieces, text }: Joined, next: Line): Joined => ({
  pieces: Arr.append(pieces, { start: next.start, joinedAt: text.length }),
  text: `${text}${next.text}`,
});

const joinedFrom = (lines: readonly Line[], line: Line, index: number): readonly Joined[] => {
  if (!LAST_LETTER.test(line.text)) {
    return [];
  }
  const after = index + NUMBER_BASE;
  const followers = followersOf(lines.slice(after, after + MOST_FOLLOWERS));
  return pipe(Arr.scan(followers, headOf(line), follow), Arr.drop(PASSED_COUNT));
};

export const joinedLines = (text: string): readonly Joined[] => {
  const lines = linesOf(text);
  return pipe(
    lines,
    Arr.flatMap((line, index) => joinedFrom(lines, line, index)),
  );
};

const placeOf = ({ pieces }: Joined, index: number): Option.Option<number> =>
  pipe(
    pieces,
    Arr.findLast(({ joinedAt }) => joinedAt <= index),
    Option.map(({ start, joinedAt }) => start + index - joinedAt),
  );

export const spanOf = (
  joined: Joined,
  secret: string,
): Option.Option<readonly [start: number, end: number]> =>
  pipe(
    joined.text,
    Str.lastIndexOf(secret),
    Option.flatMap((index) =>
      Option.all([
        placeOf(joined, index),
        pipe(placeOf(joined, index + secret.length - FINAL_OFFSET), Option.map(Num.increment)),
      ]),
    ),
  );
