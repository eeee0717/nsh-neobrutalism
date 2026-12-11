import { readFileSync } from "node:fs"
import path from "node:path"
import Link from "next/link"
import { notFound } from "next/navigation"
import { buttonVariants } from "@/components/ui/button"
import chartExamples from "../../../../../../examples/docs/charts/catalog.json"
import { chartCategories } from "../chart-categories"
import { ChartGallery } from "../chart-gallery"

export const metadata = {
  title: "Charts",
  description: "Interactive NSH charts with examples you can copy into your app.",
}

export function generateStaticParams() {
  return [{ category: [] }, ...chartCategories.map(({ family }) => ({ category: [family] }))]
}

export default async function ChartsPage({ params }: { params: Promise<{ category?: string[] }> }) {
  const segments = (await params).category ?? []
  const family = segments[0] ?? chartCategories[0].family
  const category = chartCategories.find(group => group.family === family)
  if (!category || segments.length > 1) notFound()
  const template = readFileSync(path.resolve("..", "examples", "docs", "charts", "example.tsx"), "utf8")
  const base = process.env.NEXT_PUBLIC_BASE_PATH || ""

  return (
    <main className="min-h-dvh bg-background bg-[linear-gradient(to_right,#80808033_1px,transparent_1px),linear-gradient(to_bottom,#80808033_1px,transparent_1px)] bg-[size:70px_70px] px-5 pt-[70px]">
      <div className="mx-auto max-w-[1300px] py-16">
        <header className="mb-[50px] flex flex-col gap-8 text-center">
          <h1 className="text-2xl xl:text-3xl 2xl:text-4xl">Charts</h1>
          <p className="text-base md:text-lg xl:text-xl">
            Interactive charts built with NSH. Copy an example into your app.
            <br />
            Visit the <Link href="/docs/chart" className="underline underline-offset-4">Chart docs</Link> for setup and usage.
          </p>
        </header>
        <div id="examples" className="scroll-mt-24">
          <nav id="charts" aria-label="Chart types" className="mb-6 flex w-fit max-w-full scroll-mt-24 flex-wrap gap-1 rounded-base border-2 border-border bg-secondary-background p-1">
            {chartCategories.map(({ family, label }) => {
              const active = category.family === family
              return (
                <a key={family} href={`${base}/charts/${family}/#charts`} aria-current={active ? "page" : undefined}
                  className={buttonVariants({ variant: "noShadow", className: active ? "px-3 font-heading" : "border-transparent bg-secondary-background px-3 font-heading text-foreground hover:border-border" })}>
                  {label}
                </a>
              )
            })}
          </nav>
          <ChartGallery category={category} examples={chartExamples} template={template} index={segments.length === 0} />
        </div>
      </div>
    </main>
  )
}
