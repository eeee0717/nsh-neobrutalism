const rawBase = import.meta.env.BASE_URL || "/"

/** Normalized base path without trailing slash (`""` at root, `"/nsh-neobrutalism"` on GitHub Pages). */
export const BASE_URL = rawBase === "/" ? "" : rawBase.replace(/\/+$/, "")

export function withTrailingSlash(path: string): string {
  if (!path.startsWith("/") || path === "/") return path
  const [beforeHash, hash] = path.split("#")
  const [pathname, search] = beforeHash.split("?")
  const normalized = pathname.endsWith("/") || /\.[a-z0-9]+$/i.test(pathname) ? pathname : `${pathname}/`
  return `${normalized}${search ? `?${search}` : ""}${hash ? `#${hash}` : ""}`
}

export function withBase(path: string): string {
  if (!path.startsWith("/")) return path
  const normalized = withTrailingSlash(path)
  if (BASE_URL && (normalized === BASE_URL || normalized.startsWith(`${BASE_URL}/`))) return normalized
  return `${BASE_URL}${normalized}`
}

export function stripBase(pathname: string): string {
  if (BASE_URL && pathname.startsWith(BASE_URL)) {
    const stripped = pathname.slice(BASE_URL.length)
    return stripped || "/"
  }
  return pathname || "/"
}
