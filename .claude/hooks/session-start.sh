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
