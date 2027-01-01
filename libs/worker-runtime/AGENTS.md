# @r_masseater/worker-runtime

This workspace starts built Workers for the tests of the other packages under `libs/`, on `@alchemy.run/cloudflare-runtime`. Nothing is published from here, so the others list it only in `devDependencies`.

- Import only the entries that `@alchemy.run/cloudflare-runtime` exports, and none of `./core/internal/*`.
- The runtime asks for Cloudflare credentials for its remote bindings. `localRuntime` gives it ones that fail when read, so a test that reaches Cloudflare stops instead of using an account.
- `getPlatformProxy` of 2.0.0-beta.88 loses the statements passed to `batch()` of a D1 database, so the migrations run in a Worker.
- The runtime reaches Cloudflare Artifacts only in an account, so `src/git-server/` answers its calls with the local `git` command. When a Worker calls another method of `Artifacts` or `ArtifactsRepo`, add it there.
- The runtime takes the rules of `_headers` and `_redirects` as text and never looks for the files, so `servedWorker` reads them from the asset directory.
- Send requests through the client of `servedWorker`. The `fetch` of Node.js replaces the `Sec-Fetch-*` headers, which decide whether the assets or the Worker answers.
