import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

function locateRepoRoot(): string {
  const candidates = [process.cwd(), path.dirname(fileURLToPath(import.meta.url))]
  for (const start of candidates) {
    let cur = path.resolve(start)
    for (let depth = 0; depth < 8; depth++) {
      if (
        fs.existsSync(path.join(cur, "nsh.json")) &&
        fs.existsSync(path.join(cur, "examples", "docs", "samples"))
      ) {
        return cur
      }
      const parent = path.dirname(cur)
      if (parent === cur) break
      cur = parent
    }
  }
  throw new Error("Could not locate nsh-neobrutalism repository root")
}

export const REPO_ROOT = locateRepoRoot()
export const WEBSITE_ROOT = path.join(REPO_ROOT, "website")
export const DEMOS_ROOT = path.join(REPO_ROOT, "examples", "docs", "samples")
