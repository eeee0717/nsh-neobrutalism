import { DocsTabsContent } from "./docs-tabs"
import { Pre } from "./pre"
import Link from "next/link"

export function NativeExampleDetails({ source }: { source: string }) {
  return <>
    <DocsTabsContent value="code">
      <Pre __rawstring__={source}><code className="text-white">{source}</code></Pre>
    </DocsTabsContent>
    <h2 id="installation">Installation</h2>
    <p>Install the component library once in your NSH app. To match this preview, use the path to your local checkout.</p>
    <Pre __rawstring__="nsh add --path ../nsh-neobrutalism"><code className="text-white">nsh add --path ../nsh-neobrutalism</code></Pre>
    <p>See the <Link href="/docs/installation">installation guide</Link> for the published package, theme setup and Web build instructions.</p>
  </>
}
