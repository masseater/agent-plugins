import { start } from "@r_masseater/node-repo/command";
import {
  Array as Arr,
  Console,
  Effect,
  FileSystem,
  Path,
  Schema,
  String as Str,
  pipe,
} from "effect";
import { Argument, Command } from "effect/cli";

import type { BrowserPage } from "#/skills/landing-page/scripts/browser.ts";
import { browserCall, pageScoped } from "#/skills/landing-page/scripts/browser.ts";

import { buildPage } from "./build.ts";
import { filesIn, removeByExtension } from "./files.ts";
import type { PageAbout } from "./look.ts";
import { DESKTOP, askAbout, askCheck, takePictures } from "./look.ts";

/** @hime5 cogload.tuning-page.build-tuning-page.version */
const VERSION = "0.0.0";
/** @hime5 cogload.tuning-page.build-tuning-page.indent */
const INDENT = 2;

const pretty = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown, { space: INDENT }));
const taggedError = Schema.TaggedError;

class TuningPageBroken extends taggedError<TuningPageBroken, { readonly brand: unique symbol }>()(
  "TuningPageBroken",
  { count: Schema.Int },
) {}

const escaped = (text: string): string =>
  pipe(
    text,
    Str.replaceAll("&", "&amp;"),
    Str.replaceAll("<", "&lt;"),
    Str.replaceAll('"', "&quot;"),
  );

const describe = Effect.fn(function* describe(pageDir: string, { title, summary }: PageAbout) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const file = path.join(pageDir, "index.html");
  const html = yield* fs.readFileString(file);
  const head = `<title>${escaped(title)}</title>\n    <meta name="claude:search" content="${escaped(summary)}" />`;
  yield* fs.writeFileString(file, Str.replace("<title>数値の調整</title>", head)(html));
});

const visit = Effect.fn(function* visit(page: BrowserPage, url: string) {
  yield* browserCall(() => page.goto(url, { waitUntil: "networkidle" }));
});

const inspectPage = Effect.fn(function* inspectPage(url: string, pageDir: string, outDir: string) {
  const page = yield* pageScoped(DESKTOP);
  yield* visit(page, url);
  const about = yield* askAbout(page);
  yield* describe(pageDir, about);
  yield* removeByExtension(pageDir, about.omit);
  yield* visit(page, url);
  const { findings, rows } = yield* askCheck(page);
  const looks = yield* takePictures(page, about, outDir);
  const found = Arr.dedupe(Arr.appendAll(findings, looks.findings));
  return { findings: found, pictures: looks.pictures, rows };
});

const writeRows = Effect.fn(function* writeRows(file: string, rows: unknown) {
  const fs = yield* FileSystem.FileSystem;
  const text = yield* pretty(rows);
  yield* fs.writeFileString(file, text);
  return file;
});

const buildTuningPage = Effect.fn(function* buildTuningPage(definition: string, outDir: string) {
  const path = yield* Path.Path;
  const page = path.join(outDir, "page");
  const url = yield* buildPage(definition, page);
  const { findings, pictures, rows } = yield* inspectPage(url, page, outDir);
  const table = yield* writeRows(path.join(outDir, "rows.json"), rows);
  const names = yield* filesIn(page);
  const files = Arr.join(names, " ");
  const report = yield* pretty({ findings, page, files, rows: table, pictures });
  yield* Console.log(report);
  return findings;
}, Effect.scoped);

/** @hime5 cogload.tuning-page.build-tuning-page.command */
const command = Command.make(
  "build-tuning-page",
  {
    definition: Argument.String("definition").pipe(
      Argument.withDescription("Module of the game's repository that default-exports the tuner"),
    ),
    out: Argument.String("out").pipe(
      Argument.withDescription("Directory to write page/, rows.json and the screenshots"),
    ),
  },
  Effect.fn(function* runBuildTuningPage({ definition, out }) {
    const path = yield* Path.Path;
    const findings = yield* buildTuningPage(path.resolve(definition), path.resolve(out));
    if (Arr.isReadonlyArrayNonEmpty(findings)) {
      return yield* TuningPageBroken.make({ count: findings.length });
    }
    return yield* Effect.void;
  }),
);

start({ version: VERSION }, { command });
