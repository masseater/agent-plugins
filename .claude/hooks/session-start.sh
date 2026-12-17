#!/bin/bash
set -euo pipefail

if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

if ! vp env --help >/dev/null 2>&1; then
  vp_version="$(sed -nE 's/^ +vite-plus: ([0-9.]+)$/\1/p' "$CLAUDE_PROJECT_DIR/pnpm-workspace.yaml" | head -n 1)"
  curl -fsSL https://vite.plus | VP_VERSION="$vp_version" VP_NODE_MANAGER=no bash >&2
  echo ". \"$HOME/.config/vite-plus/env\"" >>"$CLAUDE_ENV_FILE"
  . "$HOME/.config/vite-plus/env"
fi

cd "$CLAUDE_PROJECT_DIR"
echo "export PATH=\"$HOME/.local/bin:\$PATH:$CLAUDE_PROJECT_DIR/node_modules/.bin\" VP_RUN_CONCURRENCY_LIMIT=2" >>"$CLAUDE_ENV_FILE"
echo "export NODE_COMPILE_CACHE=\"$HOME/.cache/node-compile-cache\" NODE_USE_ENV_PROXY=1 NO_PROXY=\"localhost,127.0.0.1${NO_PROXY:+,$NO_PROXY}\"" >>"$CLAUDE_ENV_FILE"
vp env on >&2
vp install --frozen-lockfile >&2
if [ ! -d node_modules/.vite/task-cache ]; then
  repository="$(git remote get-url origin | sed -E 's#\.git$##; s#.*[/:]([^/]+/[^/]+)$#\1#')"
  artifact="$(gh api "repos/$repository/actions/artifacts?name=vp-cache.tar.zst&per_page=5" --jq '[.artifacts[] | select((.expired | not) and .workflow_run.head_branch == "main" and .workflow_run.head_repository_id == .workflow_run.repository_id)][0].id // empty' 2>/dev/null || true)"
  if [ -n "$artifact" ]; then
    gh api "repos/$repository/actions/artifacts/$artifact/zip" |
      node --input-type=module -e 'import { pipeline } from "node:stream/promises"; import { createZstdDecompress } from "node:zlib"; await pipeline(process.stdin, createZstdDecompress(), process.stdout);' |
      tar -x >&2 || rm -rf node_modules/.vite/task-cache
  fi
fi
