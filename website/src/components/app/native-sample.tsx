import { readDemo } from "@/lib/native-demos"
import { DocsTabs, DocsTabsContent, DocsTabsList, DocsTabsTrigger } from "./docs-tabs"
import { Pre } from "./pre"
import { NativePreview } from "./native-preview"

export function NativeSample({ component, name, title }: { component: string; name: string; title: string }) {
  const source = readDemo(component, name)
  return <DocsTabs defaultValue="preview">
    <DocsTabsList aria-label={`${title} example`} className="grid grid-cols-2 border-b-0">
      <DocsTabsTrigger value="preview">Preview</DocsTabsTrigger>
      <DocsTabsTrigger value="code">Code</DocsTabsTrigger>
    </DocsTabsList>
    <DocsTabsContent value="preview" keepMounted><NativePreview slug={component} name={name} title={`${component} — ${title}`} lazy={component !== "tabs"} /></DocsTabsContent>
    <DocsTabsContent value="code"><Pre __rawstring__={source}><code className="text-white">{source}</code></Pre></DocsTabsContent>
  </DocsTabs>
}
