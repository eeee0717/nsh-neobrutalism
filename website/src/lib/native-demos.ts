import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"

const demos = path.resolve("..", "examples", "docs", "samples")
export const nativeSlugs = readdirSync(demos, { withFileTypes: true })
  .filter(entry => entry.isDirectory())
  .map(entry => entry.name)

export function readDemo(slug: string, name = "default") {
  if (!nativeSlugs.includes(slug) || !/^[a-z0-9-]+$/.test(name)) throw new Error(`Unknown NSH example ${slug}/${name}`)
  return readFileSync(path.join(demos, slug, `${name}.tsx`), "utf8")
}
