import "@/styling/code.css"
import Sidebar from "@/components/app/sidebar"
import { NativePreviewLayout } from "@/components/app/native-preview-layout"
import { nativeGuides, navigation } from "@/data/navigation"

export default function MainDocsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <Sidebar groups={navigation} />
      <div className="docs min-h-[100dvh] w-full bg-background" style={{ paddingTop: "calc(var(--banner-h) + 70px)" }}>
        <div className="lg:ml-[250px] xl:mr-[250px] mr-0 ml-0 prose-p:text-foreground/90 prose-p:mt-4 prose-headings:scroll-mt-32 prose-h1:mb-2 prose-ul:pl-5 prose-ul:my-4 prose-ul:list-disc prose-ol:pl-5 prose-ol:my-4 prose-li:font-base sm:prose-li:text-base prose-li:text-sm prose-li:mt-2 lg:py-16 sm:py-14 py-10 leading-relaxed prose-h2:mt-12 prose-h2:mb-4 prose-h2:pb-2 prose-h2:border-b-2 prose-h2:border-border/15 prose-h3:mt-8 prose-headings:font-heading sm:prose-h1:text-4xl prose-h1:text-3xl sm:prose-h2:text-2xl prose-h2:text-xl prose-h3:mb-4 sm:prose-h3:text-xl prose-h3:text-lg prose-p:leading-7 sm:prose-p:text-base prose-p:text-sm prose-p:font-base prose-code:px-1.5 prose-code:py-0.5 prose-a:underline prose-a:decoration-2 prose-a:underline-offset-2 prose-a:font-heading prose-code:rounded-[4px] prose-code:font-mono prose-code:text-[0.85em] prose-code:font-medium prose-code:border prose-code:border-border/30 prose-code:text-foreground prose-code:bg-secondary-background prose-code:before:content-none prose-code:after:content-none">
          <article className="2xl:max-w-[820px] max-w-[760px] w-full px-5 sm:px-8 mx-auto">
            <NativePreviewLayout guides={nativeGuides}>{children}</NativePreviewLayout>
          </article>
        </div>
      </div>
      <footer className="lg:ml-[250px] border-t-4 border-border bg-secondary-background text-center font-base sm:text-base text-sm text-foreground">
        <div className="xl:mr-[250px] px-5 py-6">
          NSH Neobrutalism · MIT. Original component design by{" "}
          <a
            href="https://samuelbreznjak.com"
            target="_blank"
            rel="noreferrer"
            className="font-heading underline decoration-2 underline-offset-2"
          >
            Samuel
          </a>
        </div>
      </footer>
    </>
  )
}
