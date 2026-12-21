import { Buffer } from "node:buffer";
import { promisify } from "node:util";
import { zstdCompress } from "node:zlib";

import { Array as Arr, Effect, FileSystem, Path, Record as Rec, Stream, pipe } from "effect";
import { ChildProcess } from "effect/process";

/** @hime5 agent-plugins.vitest-setup.where */
interface Where {
  readonly cwd: string;
  readonly env?: Readonly<Record<string, string>>;
}

const claude = Effect.fn(function* claude(args: readonly string[], { cwd, env = {} }: Where) {
  const path = yield* Path.Path;
  const bin = path.resolve(import.meta.dirname, "../node_modules/.bin/claude");
  const handle = yield* ChildProcess.make(bin, args, {
    cwd,
    env,
    extendEnv: true,
    stdin: "ignore",
  });
  const output = yield* handle.all.pipe(Stream.decodeText(), Stream.mkString);
  const code = yield* handle.exitCode;
  return { status: Number(code), output };
}, Effect.scoped);

/** @hime5 agent-plugins.vitest-setup.mod-files */
const MOD_FILES: Readonly<Record<string, string>> = {
  "plugins/mod/.claude-plugin/plugin.json": '{ "name": "mod" }\n',
  "plugins/mod/hooks/hooks.json": '{ "modules": ["./register.ts"] }\n',
  "plugins/plain/.claude-plugin/plugin.json": '{ "name": "plain" }\n',
  "plugins/plain/hooks/hooks.json": '{ "hooks": {} }\n',
};

const repositoryWithMod = Effect.fn(function* repositoryWithMod(register: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const root = yield* fs.makeTempDirectoryScoped({ prefix: "mods-" });
  const files = Rec.set(MOD_FILES, "plugins/mod/hooks/register.ts", register);
  yield* Effect.forEach(
    Rec.toEntries(files),
    ([name, text]) => {
      const file = path.join(root, name);
      return fs
        .makeDirectory(path.dirname(file), { recursive: true })
        .pipe(Effect.andThen(fs.writeFileString(file, text)));
    },
    { concurrency: 1, discard: true },
  );
  return root;
});

/** @hime5 agent-plugins.vitest-setup.padding-size */
const PADDING_SIZE = 64;

/** @hime5 agent-plugins.vitest-setup.padding-byte */
const PADDING_BYTE = 7;

/** @hime5 agent-plugins.vitest-setup.padding */
const PADDING = Buffer.alloc(PADDING_SIZE, PADDING_BYTE);

const compress = promisify(zstdCompress);

const compressed = (text: string): Effect.Effect<Buffer> =>
  Effect.promise(() => compress(Buffer.from(text)));

/** @hime5 agent-plugins.vitest-setup.types */
const TYPES = "// Claude Code function hooks: the plugin API.\ndeclare module 'claude-code' {}\n";

const binaryWith = (frames: readonly string[]): Effect.Effect<Buffer> =>
  Effect.map(Effect.forEach(frames, compressed, { concurrency: 1 }), (parts) => {
    const padded = pipe(
      parts,
      Arr.flatMap((part) => [part, PADDING]),
    );
    return Buffer.concat([PADDING, ...padded]);
  });

/** @hime5 agent-plugins.vitest-setup.skills-test */
const environment = { claude, repositoryWithMod, TYPES, binaryWith } as const;

declare global {
  var skillsTest: typeof environment;
}

globalThis.skillsTest = environment;
