"use client"

import { useEffect, useState } from "react"
import { Tabs } from "@/components/ui/tabs"
import { withBase } from "@/lib/url"
import { DocHeading } from "./doc-heading"
import { DocsTabsContent, DocsTabsList, DocsTabsTrigger } from "./docs-tabs"
import { NativePreview } from "./native-preview"
import { Pre } from "./pre"

export type NativeHeroMeta = {
  slug: string
  title: string
  description: string
  source: string
  eyebrow?: string
}

export function NativeHero({ initial }: { initial: NativeHeroMeta }) {
  const [meta, setMeta] = useState<NativeHeroMeta>(initial)
  const [tab, setTab] = useState<"preview" | "code">("preview")

  useEffect(() => {
    const syncMeta = () => {
      const el = document.getElementById("nsh-hero-meta")
      if (!el?.textContent) return
      try {
        const next = JSON.parse(el.textContent) as NativeHeroMeta
        setMeta(next)
        setTab("preview")
      } catch {
        // ignore malformed metadata
      }
    }
    document.addEventListener("astro:page-load", syncMeta)
    return () => document.removeEventListener("astro:page-load", syncMeta)
  }, [])

  return (
    <>
      <span
        id="page-start"
        aria-hidden="true"
        className="pointer-events-none absolute top-0 size-px"
      />
      <DocHeading
        title={meta.title}
        description={meta.description}
        slug={meta.slug}
        eyebrow={meta.eyebrow}
      />
      <Tabs
        className="block w-full"
        value={tab}
        onValueChange={(value) => setTab(value === "code" ? "code" : "preview")}
      >
        <div className="shadow-shadow">
          <DocsTabsList className="grid grid-cols-2 border-b-0">
            <DocsTabsTrigger value="preview">Preview</DocsTabsTrigger>
            <DocsTabsTrigger value="code">Code</DocsTabsTrigger>
          </DocsTabsList>
          <DocsTabsContent value="preview" keepMounted>
            <NativePreview slug={meta.slug} title={`${meta.title} — NSH preview`} />
          </DocsTabsContent>
        </div>
        <DocsTabsContent value="code">
          <Pre __rawstring__={meta.source}>
            <code className="text-white">{meta.source}</code>
          </Pre>
        </DocsTabsContent>
      </Tabs>
      <h2 id="installation">Installation</h2>
      <p>
        Install the component library once in your NSH app. To match this preview, use the path to your
        local checkout.
      </p>
      <Pre __rawstring__="nsh add --path ../nsh-neobrutalism">
        <code className="text-white">nsh add --path ../nsh-neobrutalism</code>
      </Pre>
      <p>
        See the <a href={withBase("/docs/installation")}>installation guide</a> for the published
        package, theme setup and Web build instructions.
      </p>
    </>
  )
}
