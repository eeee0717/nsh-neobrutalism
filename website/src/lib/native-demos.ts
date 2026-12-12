import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { DEMOS_ROOT } from "./repo-paths"

export const nativeSlugs = readdirSync(DEMOS_ROOT, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)

export function readDemo(slug: string, name = "default") {
  if (!nativeSlugs.includes(slug) || !/^[a-z0-9-]+$/.test(name)) {
    throw new Error(`Unknown NSH example ${slug}/${name}`)
  }
  return readFileSync(path.join(DEMOS_ROOT, slug, `${name}.tsx`), "utf8")
}
