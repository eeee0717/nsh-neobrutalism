#!/usr/bin/env sh
# Auto-detect Homebrew LLVM on macOS so `nsh-icon` (`zstd-sys`) cross-compiles to wasm32-unknown-unknown.

if [ "$(uname -s)" = "Darwin" ]; then
  LLVM_PREFIX=""
  if [ -x "/opt/homebrew/opt/llvm/bin/clang" ]; then
    LLVM_PREFIX="/opt/homebrew/opt/llvm"
  elif [ -x "/usr/local/opt/llvm/bin/clang" ]; then
    LLVM_PREFIX="/usr/local/opt/llvm"
  fi

  if [ -z "$LLVM_PREFIX" ]; then
    echo "Error: Homebrew LLVM is required on macOS for Web WASM builds (zstd-sys -> wasm32-unknown-unknown)." >&2
    echo "Install it with: brew install llvm" >&2
    return 1 2>/dev/null || exit 1
  fi

  export CC_wasm32_unknown_unknown="$LLVM_PREFIX/bin/clang"
  export AR_wasm32_unknown_unknown="$LLVM_PREFIX/bin/llvm-ar"
  export PATH="$LLVM_PREFIX/bin:$PATH"
fi

if [ "$#" -gt 0 ]; then
  exec "$@"
fi
