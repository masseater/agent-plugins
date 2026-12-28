# @r_masseater/agent-effect-plugins-kit

What several agent plugins need beyond the plugin formats that [@r_masseater/agent-effect-plugins](https://www.npmjs.com/package/@r_masseater/agent-effect-plugins) covers.

```sh
vp add @r_masseater/agent-effect-plugins-kit @r_masseater/agent-effect-plugins effect @effect/platform-node-shared
```

It requires Node.js 26 or later and Effect 4. Each entry stands alone:

| Entry                  | Use it to                                                                  |
| ---------------------- | -------------------------------------------------------------------------- |
| `./dependency-install` | give the hooks of a plugin installed from Git their npm packages           |
| `./shell`              | list every program that a shell command would start                        |
| `./history`            | shorten a conversation until it fits into the token limit of another model |

## Core Concepts

- **Plugin definition**: what `definePlugin` of `@r_masseater/agent-effect-plugins` returns. `dependencyInstall` returns the part of it that starts hooks through the installer.
- **Installer**: the generated script `hooks/install-deps.sh`, which runs on the user's machine, installs the packages once and then starts the hook.
- **Launch**: one program that a shell command would start, however many wrappers stand before it.

## Install the packages of a plugin

A plugin installed from a Git repository has no `node_modules`, so its hooks cannot import `effect`. `dependencyInstall` adds a script that installs the `dependencies` of `package.json` with pnpm before a hook starts:

```ts
// plugin.ts, at the plugin root
import { definePlugin } from "@r_masseater/agent-effect-plugins";
import { dependencyInstall } from "@r_masseater/agent-effect-plugins-kit/dependency-install";

import { guard } from "./hooks/guard.ts";

const install = await dependencyInstall(import.meta.url);

export const plugin = definePlugin({
  entry: import.meta.url,
  hooks: [guard],
  ...install,
});
```

It reads the pnpm workspace around the plugin for the registry, the build approvals and the patches that the script applies. `plugin.ts` runs only when the files are generated, so a plugin that uses no other entry lists this package under `devDependencies`.

## Read a shell command

A guard that compares the text of a command with `rm` misses `sudo rm`, `find . -delete` and `sh -c 'rm -rf .'`, and stops `echo rm`. `launchesIn` reads the syntax tree instead, and follows the ways in which one command starts another:

```ts
import { launchesIn } from "@r_masseater/agent-effect-plugins-kit/shell";

const removes = (command: string): boolean =>
  launchesIn(command).some(({ program }) => program === "rm");

removes("find build -name '*.map' -delete");
removes("ls | xargs sudo rm");
removes("echo rm");
```

The first two calls return `true` and the last returns `false`. Each launch holds the name of the program behind wrappers such as `sudo` and `xargs`, its arguments, all of its words and the files it writes, changes or removes. A launch with an empty `program` is a line that starts nothing, such as `FOO=1` or `> file`. A line that ends too early is read as far as it goes.

## Fit a conversation into a limit

A hook that has a smaller model judge the session, or a mod that compacts it, must send the conversation within that model's token limit. `fitHistory` shortens it only as far as needed.

```ts
import { fitHistory } from "@r_masseater/agent-effect-plugins-kit/history";

const { history, tokens } = yield * fitHistory(messages, { maxTokens: 25_000, recent: 6 });
```

`messages` holds the `role`, `text`, `toolUses` and `toolResults` of each message, oldest first. Every tool result becomes a note of its length. Tool inputs are cut first, then long texts, then old messages and old calls; the first message and the `recent` last ones come after all others. It fails with `HistoryTooLarge` when even that does not fit. To ask about single tool calls, `finishedCalls(messages, recent)` lists the calls under the ids that `history` uses, with `pinned` on those in the kept messages, and `estimateTokens(text)` tells how much room a question takes. The entry needs no Node.js, so a mod can bundle it.

## Agent skills

The package ships agent skills in `skills/`: `install-plugin-dependencies`, `read-shell-commands` and `fit-conversation-history`. Add `permissions: { "@r_masseater/agent-effect-plugins-kit": { skills: true } }` to `pnpm-workspace.yaml` and `vp install` links them into the skill directories of your agents.

## License

[MIT](LICENSE)
