#!/bin/bash
set -euo pipefail

if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

if ! vp env --help >/dev/null 2>&1; then
  vp_version="$(jq -r '.devDependencies["vite-plus"]' "$CLAUDE_PROJECT_DIR/package.json")"
  curl -fsSL https://vite.plus | VP_VERSION="$vp_version" VP_NODE_MANAGER=no bash >&2
  echo ". \"$HOME/.config/vite-plus/env\"" >>"$CLAUDE_ENV_FILE"
  . "$HOME/.config/vite-plus/env"
fi

echo "export NODE_COMPILE_CACHE=\"$HOME/.cache/node-compile-cache\" NODE_USE_ENV_PROXY=1 NO_PROXY=\"localhost,127.0.0.1${NO_PROXY:+,$NO_PROXY}\"" >>"$CLAUDE_ENV_FILE"

cd "$CLAUDE_PROJECT_DIR"
vp env on >&2
vp install --frozen-lockfile >&2
