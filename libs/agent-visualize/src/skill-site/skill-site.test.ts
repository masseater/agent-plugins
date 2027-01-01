import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Effect, FileSystem, Path } from "effect";

import { writeSkillSite } from "./skill-site.ts";

const builtSite = Effect.fn(function* builtSite(landing: boolean) {
  const fileSystem = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const temporary = yield* fileSystem.makeTempDirectoryScoped();
  const out = path.join(temporary, "site");
  const root = path.resolve(import.meta.dirname, "../..");
  yield* writeSkillSite({ packages: [root], out, landing });
  return {
    landing: yield* fileSystem.exists(path.join(out, "index.html")),
    assets: yield* fileSystem.exists(path.join(out, "_agent-visualize/site.css")),
  };
});

layer(nodeServices)("writeSkillSite", (it) => {
  it.effect("writes the landing page only when it is asked for", () =>
    Effect.gen(function* landing() {
      const standalone = yield* builtSite(true);
      const embedded = yield* builtSite(false);

      expect({ standalone, embedded }).toStrictEqual({
        standalone: { landing: true, assets: true },
        embedded: { landing: false, assets: true },
      });
    }).pipe(Effect.scoped),
  );
});
