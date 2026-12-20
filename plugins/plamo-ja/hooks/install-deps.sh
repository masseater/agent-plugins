#!/bin/sh
set -u
root="${CLAUDE_PLUGIN_ROOT:-${PLUGIN_ROOT:-$(dirname "$(dirname "$0")")}}"
data="${CLAUDE_PLUGIN_DATA:-${PLUGIN_DATA:-}}"
wait_seconds="${HOOK_DEPS_WAIT_SECONDS:-8}"
export NODE_COMPILE_CACHE="${NODE_COMPILE_CACHE:-${data:-$root}/compile-cache}" NODE_USE_ENV_PROXY=1
export NO_PROXY="localhost,127.0.0.1${NO_PROXY:+,$NO_PROXY}"

inputs() {
  cat "$root/package.json" "$root/hooks/install-deps.sh" "$root"/hooks/patches/* 2>/dev/null
}

installed() {
  [ -d "$data/node_modules" ] && inputs | cmp -s - "$data/installed.txt"
}

workspace() {
  cat <<'PNPM_WORKSPACE'
allowBuilds:
  '@anthropic-ai/claude-code': true
  '@openrouter/sdk': false
  '@r_masseater/vite-plus-adopt': true
  onnxruntime-node: false
  protobufjs: false
  tree-sitter-go: false
  tree-sitter-python: false
  tree-sitter-rust: false
allowUnusedPatches: true
patchedDependencies:
  effect@4.2.1: patches/effect-4.2.1.patch
  fallow-type-aware@3.54.0: patches/fallow-type-aware-3.54.0.patch
registry: https://npm.flatt.tech/
PNPM_WORKSPACE
}

install() {
  cp "$root/package.json" "$data/package.json"
  workspace > "$data/pnpm-workspace.yaml"
  rm -rf "$data/patches"
  if [ -d "$root/hooks/patches" ]; then
    cp -R "$root/hooks/patches" "$data/patches"
  fi
  pnpm install --prod --no-frozen-lockfile --dir "$data" >/dev/null &&
    inputs > "$data/installed.txt"
}

provide() {
  mkdir -p "$data"
  installed && return 0
  lock="$data/install.lock"
  if [ -d "$lock" ] && [ -n "$(find "$lock" -maxdepth 0 -mmin +3)" ]; then
    rm -rf "$lock"
  fi
  if mkdir "$lock" 2>/dev/null; then
    install
    rm -rf "$lock"
  else
    tries=$((wait_seconds * 5))
    while [ "$tries" -gt 0 ] && ! installed; do
      sleep 0.2
      tries=$((tries - 1))
    done
  fi
  installed
}

if [ ! -e "$root/node_modules" ]; then
  [ -n "$data" ] || exit 0
  provide || exit 0
  ln -sfn "$data/node_modules" "$root/node_modules" 2>/dev/null
  [ -e "$root/node_modules" ] || exit 0
fi

[ "$#" -gt 0 ] || exit 0
script="$1"
shift
exec node "$@" "$root/hooks/$script"
