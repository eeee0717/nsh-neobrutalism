"use client"

import { useEffect, useState } from "react"
import { NativePreview } from "@/components/app/native-preview"
import { Pre } from "@/components/app/pre"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { chartCategories, type ChartCategory } from "./chart-categories"

type Example = {
  id: string
  title: string
  family: string
  variant: string
  featured?: boolean
  wide?: boolean
}

function ChartCard({ example, template }: { example: Example; template: string }) {
  const [open, setOpen] = useState(false)
  const source = open ? `${template}\nexport default function Example() {\n  return <ChartExampleCard example={${JSON.stringify(example, null, 2)}} />;\n}\n` : ""
  const height = example.wide ? example.family === "area" ? 394 : 430
    : example.family === "pie" ? example.variant === "legend" ? 422 : 434
      : example.family === "tooltip" ? "calc(56.25cqw + 93px)" : "calc(56.25cqw + 155px)"
  return (
    <div id={example.id}
      className={example.wide ? "@container min-w-0 scroll-mt-24 md:col-span-full" : "@container min-w-0 scroll-mt-24"}>
      <NativePreview slug="chart-gallery" name={example.id} title={example.title} lazy galleryHeight={height} />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={<Button className="mt-4 w-full" aria-label={`Copy ${example.title}`} />}>Copy</DialogTrigger>
        <DialogContent className="max-w-[calc(100%-2rem)] grid-cols-[minmax(0,1fr)] p-4 sm:max-w-3xl sm:p-6">
          <DialogHeader>
            <DialogTitle>{example.title}</DialogTitle>
            <DialogDescription className="sr-only">Copyable NSH source for this chart.</DialogDescription>
          </DialogHeader>
          {open && (
            <Pre __rawstring__={source} wrapperClassName="min-w-0" className="max-h-[65dvh] pr-14 text-white">
              <code>{source}</code>
            </Pre>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

export function ChartGallery({ category, examples, template, index }: {
  category: ChartCategory; examples: Example[]; template: string; index: boolean
}) {
  useEffect(() => {
    if (!index) return
    const followLegacyLink = () => {
      const fragment = window.location.hash.slice(1)
      const example = examples.find(({ id, featured }) =>
        fragment === id || (featured && fragment === `featured-${id}`),
      )
      const group = chartCategories.find(({ anchor, family }) => anchor === fragment || family === example?.family)
      if (!group) return
      const destination = new URL(`${group.family}/`, window.location.href)
      destination.search = window.location.search
      destination.hash = example?.id ?? "charts"
      window.location.replace(destination)
    }

    followLegacyLink()
    window.addEventListener("hashchange", followLegacyLink)
    return () => window.removeEventListener("hashchange", followLegacyLink)
  }, [examples, index])

  return (
    <section id={category.anchor} aria-label={`${category.label} chart examples`} className="grid scroll-mt-24 items-start gap-10 md:grid-cols-2 md:gap-6 lg:grid-cols-3 xl:gap-10">
      {examples.filter(example => example.family === category.family).map(example => (
        <ChartCard key={example.id} example={example} template={template} />
      ))}
    </section>
  )
}
