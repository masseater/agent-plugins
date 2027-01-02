import { String as Str } from "effect";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.git.asks-for-login */
const ASKS_FOR_LOGIN = "could not read Username";

/** @internal */
export const lacksAccess = (reason: string): boolean => Str.includes(ASKS_FOR_LOGIN)(reason);
