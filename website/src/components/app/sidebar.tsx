"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import type { NavigationGroup } from "@/data/navigation"
import { cn } from "@/lib/utils"

export default function Sidebar({ groups }: { groups: NavigationGroup[] }) {
  const pathname = usePathname().replace(/\/$/, "").replace(/^\/docs\/nsh\//, "/docs/")

  return (
    <aside className="scrollbar fixed bg-secondary-background w-[250px] overflow-y-auto border-r-4 lg:block hidden border-border" style={{ top: "calc(var(--banner-h) + 70px)", height: "calc(100svh - var(--banner-h) - 70px)", maxHeight: "calc(100svh - var(--banner-h) - 70px)" }}>
      {groups.map(({ heading, links }) => (
        <section key={heading} aria-label={heading}>
          <h2 className="block border-b-4 border-r-4 border-border p-4 text-xl font-heading">{heading}</h2>
          {links.map(item => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.href === pathname ? "page" : undefined}
              className={cn(
                "flex items-center justify-between gap-2 border-b-4 border-r-4 border-border px-4 py-2.5 pl-7 text-lg font-base text-foreground/90 hover:bg-main/70 hover:text-main-foreground",
                item.href === pathname && "bg-main text-main-foreground hover:bg-main",
              )}
            >
              {item.text}
            </Link>
          ))}
        </section>
      ))}
    </aside>
  )
}
