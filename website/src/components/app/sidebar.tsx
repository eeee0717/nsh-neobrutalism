"use client"

import { useEffect, useState } from "react"
import type { NavigationGroup } from "@/data/navigation"
import { stripBase, withBase } from "@/lib/url"
import { cn } from "@/lib/utils"

function normalizeDocPath(rawPath: string): string {
  return stripBase(rawPath).replace(/\/$/, "").replace(/^\/docs\/nsh\//, "/docs/") || "/docs"
}

export default function Sidebar({
  groups,
  initialPath,
}: {
  groups: NavigationGroup[]
  initialPath: string
}) {
  const [pathname, setPathname] = useState(() => normalizeDocPath(initialPath))

  useEffect(() => {
    const sync = () => setPathname(normalizeDocPath(window.location.pathname))
    sync()
    document.addEventListener("astro:page-load", sync)
    return () => document.removeEventListener("astro:page-load", sync)
  }, [])

  return (
    <aside
      className="scrollbar fixed bg-secondary-background w-[250px] overflow-y-auto border-r-4 lg:block hidden border-border"
      style={{ top: "calc(var(--banner-h) + 70px)", height: "calc(100svh - var(--banner-h) - 70px)", maxHeight: "calc(100svh - var(--banner-h) - 70px)" }}
    >
      {groups.map(({ heading, links }) => (
        <section key={heading} aria-label={heading}>
          <h2 className="block border-b-4 border-r-4 border-border p-4 text-xl font-heading">{heading}</h2>
          {links.map((item) => {
            const active = item.href === pathname
            return (
              <a
                key={item.href}
                href={withBase(item.href)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center justify-between gap-2 border-b-4 border-r-4 border-border px-4 py-2.5 pl-7 text-lg font-base text-foreground/90 hover:bg-main/70 hover:text-main-foreground",
                  active && "bg-main text-main-foreground hover:bg-main",
                )}
              >
                {item.text}
              </a>
            )
          })}
        </section>
      ))}
    </aside>
  )
}
