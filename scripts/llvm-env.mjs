import fs from "node:fs";
import path from "node:path";

/**
 * Mirror `scripts/web-env.sh` on macOS so `nsh-icon` (`zstd-sys`) cross-compiles to `wasm32-unknown-unknown`.
 */
export function withLlvmEnv(baseEnv = process.env) {
  if (process.platform !== "darwin") {
    return { ...baseEnv };
  }

  let llvmPrefix = "";
  for (const candidate of ["/opt/homebrew/opt/llvm", "/usr/local/opt/llvm"]) {
    if (fs.existsSync(path.join(candidate, "bin", "clang"))) {
      llvmPrefix = candidate;
      break;
    }
  }

  if (!llvmPrefix) {
    throw new Error(
      "Homebrew LLVM is required on macOS for Web WASM builds (zstd-sys -> wasm32-unknown-unknown).\nInstall it with: brew install llvm",
    );
  }

  const llvmBin = path.join(llvmPrefix, "bin");
  return {
    ...baseEnv,
    CC_wasm32_unknown_unknown: path.join(llvmBin, "clang"),
    AR_wasm32_unknown_unknown: path.join(llvmBin, "llvm-ar"),
    PATH: `${llvmBin}:${baseEnv.PATH || ""}`,
  };
}
