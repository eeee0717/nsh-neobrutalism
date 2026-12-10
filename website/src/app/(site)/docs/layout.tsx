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
        <div className="lg:ml-[250px] xl:mr-[250px] mr-0 ml-0 prose-p:text-foreground prose-p:mt-6 prose-headings:scroll-mt-32 prose-h1:mb-4 prose-ul:pl-5 prose-ul:list-disc prose-li:font-base sm:prose-li:text-base prose-li:text-sm prose-li:mt-2 lg:py-20 sm:py-16 py-12 leading-relaxed prose-h2:mt-10 prose-h2:mb-6 prose-h3:mt-8 prose-headings:font-heading sm:prose-h1:text-3xl prose-h1:text-2xl sm:prose-h2:text-2xl prose-h2:text-xl prose-h3:mb-6 sm:prose-h3:text-xl prose-h3:text-lg prose-p:leading-7 sm:prose-p:text-base prose-p:text-sm prose-p:font-base prose-code:px-[5px] prose-code:py-[2px] prose-a:underline prose-a:decoration-2 prose-a:underline-offset-2 prose-a:font-heading prose-code:rounded-base prose-code:font-base prose-code:font-[inherit] prose-code:border-2 prose-code:text-foreground prose-code:whitespace-nowrap prose-code:text-sm prose-code:mx-0.5 prose-code:border-border prose-code:bg-secondary-background">
          <article className="2xl:max-w-[750px] max-w-[650px] w-full px-5 mx-auto">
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
