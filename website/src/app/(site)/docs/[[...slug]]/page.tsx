import fs from "fs"
import path from "path"
import { docs } from "@docs"

import { notFound } from "next/navigation"
import { nativeSlugs, readDemo } from "@/lib/native-demos"
import { NativeExampleDetails } from "@/components/app/native-example"
import { DocHeading } from "@/components/app/doc-heading"

import { navigation } from "@/data/navigation"

import { MDXContent, MDXTableOfContents } from "@/components/app/mdx-components"
import Pagination from "@/components/app/pagination"
import { TableOfContents } from "@/components/app/toc"

interface DocPageProps {
  params: Promise<{
    slug: string[]
  }>
}

function renderDoDontMarkdown(block: string): string {
  const prop = (name: string) => {
    const match = block.match(new RegExp(`${name}=(?:"([^"]*)"|\\{'([\\s\\S]*?)'\\}|\\{\`([\\s\\S]*?)\`\\})`))
    const raw = match?.[1] ?? match?.[2] ?? match?.[3] ?? ""
    return raw.replace(/\\n/g, " ").replace(/\s+/g, " ").trim()
  }
  return [
    `- **Do — ${prop("doTitle")}**: \`${prop("doCode")}\` — ${prop("doNote")}`,
    `- **Don't — ${prop("dontTitle")}**: \`${prop("dontCode")}\` — ${prop("dontNote")}`,
  ].join("\n")
}

function readPlainDocMarkdown(docSlug: string, title: string, description: string): string | undefined {
  const mdxPath = path.join(process.cwd(), "src", "markdown", `${docSlug}.mdx`)
  if (!fs.existsSync(mdxPath)) return undefined
  const raw = fs.readFileSync(mdxPath, "utf-8")
  const body = raw.replace(/^---\n[\s\S]*?\n---\n*/, "")
  const cleaned = body
    .replace(/<[A-Z][A-Za-z]+Playground[^>]*\/>/g, "")
    .replace(/<DoDont[\s\S]*?\/>/g, renderDoDontMarkdown)
    .replace(/<Link\s+href="([^"]+)"[^>]*>([\s\S]*?)<\/Link>/g, "[$2]($1)")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
  return `# ${title}\n\n${description}\n\n${cleaned}\n`
}

export async function generateMetadata(props: DocPageProps) {
  const doc = await getDocFromParams(props)
  if (doc == null) return {}
  return { title: doc.title, description: doc.description }
}

export async function generateStaticParams(): Promise<
  {
    slug: string[]
  }[]
> {
  for (const slug of nativeSlugs) {
    if (!docs.some(doc => doc.slug === `native/${slug}`)) throw new Error(`Missing NSH guide for ${slug}`)
  }
  return [
    ...docs.map(doc => ({ slug: doc.slugAsParams.split("/").filter(Boolean) })),
    ...nativeSlugs.map(slug => ({ slug: ["nsh", slug] })),
  ]
}

async function getDocFromParams({ params }: DocPageProps) {
  const parts = (await params).slug ?? []
  if (parts.length === 2 && parts[0] === "nsh") return docs.find(doc => doc.slug === `native/${parts[1]}`)
  return docs.find(doc => doc.slugAsParams === parts.join("/"))
}

interface TOCItem {
  depth: number
  value: string
  id: string
}

function transformTableOfContents(items: any[]): TOCItem[] {
  const flattened: TOCItem[] = []

  items.forEach((item) => {
    flattened.push({
      depth: item.depth,
      value: item.value,
      id: item.id,
    })

    if (item.children) {
      flattened.push(...transformTableOfContents(item.children))
    }
  })

  return flattened
}

export default async function DocPage(props: DocPageProps) {
  const doc = await getDocFromParams(props)
  if (doc == null) notFound()

  const { description, title, body, slug, slugAsParams } = doc
  const native = slug.startsWith("native/")
  const currentHref = slugAsParams ? `/docs/${slugAsParams}` : "/docs"
  const eyebrow = navigation.find(group => group.links.some(link => link.href === currentHref))?.heading
  const copyMarkdown = !native ? readPlainDocMarkdown(slug, title, description) : undefined

  const links = navigation.flatMap(group => group.links)
  const currentIndex = links.findIndex(item => item.href === currentHref)
  const prevItem = links[currentIndex - 1]
  const nextItem = links[currentIndex + 1]

  const tableOfContents = transformTableOfContents(MDXTableOfContents({ code: body }) ?? [])
  if (native) tableOfContents.unshift({ value: "Installation", id: "installation", depth: 2 })

  const paginationProps = {
    prev: prevItem ? { name: prevItem.text, path: prevItem.href } : undefined,
    next: nextItem ? { name: nextItem.text, path: nextItem.href } : undefined,
  }

  const isTocEmpty = tableOfContents.length < 2

  return (
    <>
      {native && <span id="page-start" aria-hidden="true" className="pointer-events-none absolute top-0 size-px" />}
      {native
        ? <NativeExampleDetails source={readDemo(slugAsParams)} />
        : <DocHeading title={title} description={description} eyebrow={eyebrow} copyMarkdown={copyMarkdown} />}
      <MDXContent code={body} />
      <div className="mt-14"><Pagination {...paginationProps} /></div>
      {!isTocEmpty && (
        <aside className="fixed bg-secondary-background border-l-4 not-prose border-l-border overflow-hidden xl:flex hidden flex-col right-0 w-[250px]" style={{ top: "calc(var(--banner-h) + 70px)", height: "calc(100svh - var(--banner-h) - 70px)" }}>
          <TableOfContents items={tableOfContents} />
        </aside>
      )}
    </>
  )
}
