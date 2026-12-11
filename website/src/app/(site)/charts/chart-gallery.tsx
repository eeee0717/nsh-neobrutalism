"use client"

import { useState } from "react"
import { NativePreview } from "@/components/app/native-preview"
import { Pre } from "@/components/app/pre"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

type Example = {
  id: string
  title: string
  family: string
  variant: string
  featured?: boolean
  wide?: boolean
}

const groups = [
  ["examples", "Featured"],
  ["area-chart", "Area"],
  ["bar-chart", "Bar"],
  ["line-chart", "Line"],
  ["pie-chart", "Pie"],
  ["tooltip", "Tooltip"],
] as const

function ChartCard({ example, template, featured }: { example: Example; template: string; featured: boolean }) {
  const [open, setOpen] = useState(false)
  const source = open ? `${template}\nexport default function Example() {\n  return <ChartExampleCard example={${JSON.stringify(example, null, 2)}} />;\n}\n` : ""
  const height = example.wide ? example.family === "area" ? 394 : 430
    : example.family === "pie" ? example.variant === "legend" ? 422 : 434
      : example.family === "tooltip" ? "calc(56.25cqw + 93px)" : "calc(56.25cqw + 155px)"
  return (
    <div id={featured ? `featured-${example.id}` : example.id}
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

export function ChartGallery({ examples, template }: { examples: Example[]; template: string }) {
  return (
    <div className="grid gap-12">
      {groups.map(([id, label]) => (
        <section key={id} id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-24">
          <h2 id={`${id}-heading`} className="sr-only">{label}</h2>
          <div className="grid items-start gap-10 md:grid-cols-2 md:gap-6 lg:grid-cols-3 xl:gap-10">
            {examples.filter(example => id === "examples" ? example.featured : id === "tooltip"
              ? example.family === id : `${example.family}-chart` === id && example.id !== "area-stacked").map(example => (
              <ChartCard key={example.id} example={example} template={template} featured={id === "examples"} />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
