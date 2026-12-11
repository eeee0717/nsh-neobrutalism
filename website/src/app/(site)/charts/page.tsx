import { readFileSync } from "node:fs"
import path from "node:path"
import Link from "next/link"
import chartExamples from "../../../../../examples/docs/charts/catalog.json"
import { ChartGallery } from "./chart-gallery"

export const metadata = {
  title: "Charts",
  description: "Interactive NSH charts with examples you can copy into your app.",
}

export default function ChartsPage() {
  const template = readFileSync(path.resolve("..", "examples", "docs", "charts", "example.tsx"), "utf8")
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
        <ChartGallery examples={chartExamples} template={template} />
      </div>
    </main>
  )
}
