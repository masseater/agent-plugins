import { toJson } from "@r_masseater/quinvaro";
import { Array as Arr, Order, Record as Rec, String as Str, pipe } from "effect";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.environment.secret-words */
const SECRET_WORDS = ["TOKEN", "KEY", "SECRET", "PASSWORD"];
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.environment.shortest */
const SHORTEST = 8;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.environment.quote */
const QUOTE = 1;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.environment.environment */
type Environment = Readonly<Record<string, string | undefined>>;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.environment.secret */
type Secret = readonly [name: string, value: string];

const longestFirst = Order.mapInput(Order.flip(Order.Number), ([, value]: Secret) => value.length);

const isSecret = ([name, value]: Secret): boolean =>
  value.length >= SHORTEST &&
  !Str.startsWith("/")(value) &&
  pipe(
    SECRET_WORDS,
    Arr.some((word) => Str.includes(word)(Str.toUpperCase(name))),
  );

const secretsIn = (environment: Environment): readonly Secret[] =>
  pipe(
    Rec.toEntries(environment),
    Arr.map(([name, value = ""]): Secret => [name, value]),
    Arr.filter(isSecret),
    Arr.sortBy(longestFirst),
  );

export const withoutEnvironment =
  (environment: Environment) =>
  (text: string): string => {
    let hidden = text;
    for (const [name, value] of secretsIn(environment)) {
      const quoted = Str.slice(QUOTE, -QUOTE)(toJson(value));
      hidden = Str.replaceAll(quoted, `（伏せた: ${name}）`)(hidden);
    }
    return hidden;
  };
