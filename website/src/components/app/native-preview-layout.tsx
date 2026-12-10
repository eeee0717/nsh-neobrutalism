"use client"

import { usePathname } from "next/navigation"
import { useEffect, useState, type ReactNode } from "react"
import { DocHeading } from "./doc-heading"
import { NativePreview } from "./native-preview"
import { Tabs } from "@/components/ui/tabs"
import { DocsTabsContent, DocsTabsList, DocsTabsTrigger } from "./docs-tabs"

type Guide = { slug: string; title: string; description: string }

function Preview({ guide, children }: { guide: Guide; children: ReactNode }) {
  const [codeFor, setCodeFor] = useState<string | null>(null)
  useEffect(() => setCodeFor(null), [guide.slug])
  return <>
    <DocHeading {...guide} />
    <Tabs className="block w-full" value={codeFor === guide.slug ? "code" : "preview"} onValueChange={value => setCodeFor(value === "code" ? guide.slug : null)}>
      <div className="shadow-shadow">
        <DocsTabsList className="grid grid-cols-2 border-b-0">
          <DocsTabsTrigger value="preview">Preview</DocsTabsTrigger>
          <DocsTabsTrigger value="code">Code</DocsTabsTrigger>
        </DocsTabsList>
        <DocsTabsContent value="preview" keepMounted>
          <NativePreview slug={guide.slug} title={`${guide.title} — NSH preview`} />
        </DocsTabsContent>
      </div>
      {children}
    </Tabs>
  </>
}

export function NativePreviewLayout({ guides, children }: { guides: Guide[]; children: ReactNode }) {
  const pathname = usePathname()
  const slug = /^\/docs\/(?:nsh\/)?([^/]+)\/?$/.exec(pathname)?.[1]
  const guide = guides.find(item => item.slug === slug)
  return guide ? <Preview guide={guide}>{children}</Preview> : children
}
