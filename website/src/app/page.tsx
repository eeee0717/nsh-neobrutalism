import Link from "next/link"

export default function Home() {
  return <>
    <meta httpEquiv="refresh" content={`0;url=${process.env.NEXT_PUBLIC_BASE_PATH || ""}/docs/data-table/`} />
    <main className="pt-24 text-center"><Link href="/docs/data-table">Open Data Table documentation</Link></main>
  </>
}
