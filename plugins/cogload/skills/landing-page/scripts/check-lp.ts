import { pathToFileURL } from "node:url";

import { runMain } from "@r_masseater/node-repo/node-main";
import {
  Array as Arr,
  Console,
  Effect,
  FileSystem,
  Option,
  Path,
  Schema,
  String as Str,
} from "effect";
import { Argument, Command, Flag } from "effect/cli";

import { requireFile } from "#/skills/gitbook-pages/scripts/links.ts";
import type { BrowserPage, Viewport } from "#/skills/gitbook-slides/scripts/browser.ts";
import { browserCall, pageScoped } from "#/skills/gitbook-slides/scripts/browser.ts";

import { auditSnapshots } from "./audit.ts";
import type { Finding, ViewportKind } from "./audit.ts";
import { DESKTOP, MOBILE, inspectViewport } from "./inspect.ts";

/** @hime5 cogload.landing-page.check-lp.version */
const VERSION = "0.0.0";
/** @hime5 cogload.landing-page.check-lp.indent */
const INDENT = 2;

const encodePretty = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown, { space: INDENT }));
const taggedError = Schema.TaggedError;

class LpSlopFound extends taggedError<LpSlopFound, { readonly brand: unique symbol }>()(
  "LpSlopFound",
  { count: Schema.Int, reportPath: Schema.String },
) {}

/** @hime5 cogload.landing-page.check-lp.audit-report */
interface AuditReport {
  readonly ok: boolean;
  readonly desktopPng: string;
  readonly mobilePng: string;
  readonly findings: readonly Finding[];
}

/** @hime5 cogload.landing-page.check-lp.shot-spec */
interface ShotSpec {
  readonly viewport: ViewportKind;
  readonly size: Viewport;
  readonly pngPath: string;
}

const isUrlTarget = (target: string): boolean =>
  Str.startsWith("http://")(target) ||
  Str.startsWith("https://")(target) ||
  Str.startsWith("file://")(target);

const targetUrlOf = Effect.fn("targetUrlOf")(function* targetUrlOf(target: string) {
  const path = yield* Path.Path;
  if (isUrlTarget(target)) {
    return target;
  }
  const resolved = yield* requireFile(path.resolve(target), `${target} does not exist`);
  return pathToFileURL(resolved).href;
});

const readDesign = Effect.fn("readDesign")(function* readDesign(designFlag: Option.Option<string>) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  if (Option.isSome(designFlag)) {
    const file = yield* requireFile(
      path.resolve(designFlag.value),
      `${designFlag.value} does not exist`,
    );
    return yield* fs.readFileString(file);
  }
  const local = path.resolve("DESIGN.md");
  const exists = yield* fs.exists(local);
  if (!exists) {
    return "";
  }
  return yield* fs.readFileString(local);
});

const inspectAndShot = Effect.fn("inspectAndShot")(function* inspectAndShot(
  page: BrowserPage,
  spec: ShotSpec,
) {
  const snapshot = yield* inspectViewport(page, spec.viewport, spec.size);
  yield* browserCall(() => page.screenshot({ path: spec.pngPath, fullPage: true }));
  return snapshot;
});

const captureAndAudit = Effect.fn("captureAndAudit")(function* captureAndAudit(
  url: string,
  outDir: string,
  designMarkdown: string,
) {
  const path = yield* Path.Path;
  const desktopPng = path.join(outDir, "desktop.png");
  const mobilePng = path.join(outDir, "mobile.png");
  const page = yield* pageScoped(DESKTOP);
  yield* browserCall(() => page.goto(url, { waitUntil: "networkidle" }));
  const desktopSnapshot = yield* inspectAndShot(page, {
    viewport: "desktop",
    size: DESKTOP,
    pngPath: desktopPng,
  });
  const mobileSnapshot = yield* inspectAndShot(page, {
    viewport: "mobile",
    size: MOBILE,
    pngPath: mobilePng,
  });
  const findings = auditSnapshots([desktopSnapshot, mobileSnapshot], designMarkdown);
  return {
    ok: Arr.isReadonlyArrayEmpty(findings),
    desktopPng,
    mobilePng,
    findings,
  } satisfies AuditReport;
}, Effect.scoped);

const writeReport = Effect.fn("writeReport")(function* writeReport(
  outDir: string,
  report: AuditReport,
) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const reportPath = path.join(outDir, "report.json");
  const json = yield* encodePretty(report);
  yield* fs.writeFileString(reportPath, `${json}\n`);
  yield* Console.log(json);
  return reportPath;
});

const failIfSlop = (report: AuditReport, reportPath: string): Effect.Effect<void, LpSlopFound> => {
  if (!report.ok) {
    return Effect.fail(LpSlopFound.make({ count: report.findings.length, reportPath }));
  }
  return Effect.void;
};

/** @hime5 cogload.landing-page.check-lp.command */
const command = Command.make(
  "check-lp",
  {
    target: Argument.String("target").pipe(
      Argument.withDescription("Local HTML file path or http(s) URL of the landing page"),
    ),
    out: Argument.String("out").pipe(
      Argument.withDescription("Directory to write desktop.png, mobile.png and report.json"),
    ),
    design: Flag.String("design").pipe(
      Flag.withDescription("Optional path to DESIGN.md declaring intentional palette/font tokens"),
      Flag.optional,
    ),
  },
  Effect.fn("runCheckLp")(function* runCheckLp({ target, out, design }) {
    const fs = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const outDir = path.resolve(out);
    yield* fs.makeDirectory(outDir, { recursive: true });
    const url = yield* targetUrlOf(target);
    const designMarkdown = yield* readDesign(design);
    const report = yield* captureAndAudit(url, outDir, designMarkdown);
    const reportPath = yield* writeReport(outDir, report);
    yield* failIfSlop(report, reportPath);
  }),
);

command.pipe(Command.run({ version: VERSION }), runMain("check-lp"));
