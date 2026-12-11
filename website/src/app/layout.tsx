import "@fontsource-variable/dm-sans"
import "@/styling/globals.css"
import Link from "next/link"
import Search from "@/components/app/search"
import { StylingPreferences } from "@/components/app/styling-preferences"
import { navigation } from "@/data/navigation"

export const metadata = {
  title: { default: "NSH Neobrutalism Docs", template: "%s · NSH Neobrutalism" },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <StylingPreferences />
        <header className="fixed inset-x-0 top-0 z-20 flex h-[70px] items-center justify-between border-b-4 border-border bg-secondary-background px-5">
          <nav aria-label="Main" className="flex items-center gap-4 sm:gap-8 font-base">
            <Link aria-label="NSH Neobrutalism home" href="/" className="flex size-8 items-center justify-center rounded-base border-2 border-border bg-main text-xl font-heading">N</Link>
            <Link href="/docs">Docs</Link>
            <Link href="/docs/data-table">Components</Link>
            <Link className="hidden lg:inline" href="/styling">Styling</Link>
            <Link className="hidden min-[380px]:inline" href="/charts">Charts</Link>
            <a className="hidden lg:inline" href="https://neobrutalism.dev/templates">Templates</a>
          </nav>
          <div className="flex items-center gap-2 sm:gap-4">
            <Search groups={[...navigation, { heading: "Site", links: [
              { text: "Styling", href: "/styling" },
              { text: "Charts", href: "/charts" },
            ] }]} />
            <a href="https://github.com/eeee0717/nsh-neobrutalism" target="_blank" rel="noreferrer" aria-label="GitHub repository" className="inline-flex h-9 items-center gap-2 rounded-base border-2 border-border bg-secondary-background px-2 font-heading shadow-nav hover:translate-x-1 hover:translate-y-1 hover:shadow-none">
              <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className="size-5"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38l-.01-1.49c-2.23.49-2.7-.95-2.7-.95-.36-.92-.89-1.16-.89-1.16-.73-.5.06-.49.06-.49.81.06 1.23.83 1.23.83.72 1.23 1.89.87 2.35.67.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.7 7.7 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48l-.01 2.18c0 .21.15.46.55.38A8 8 0 0 0 16 8c0-4.42-3.58-8-8-8Z" /></svg>
              <span className="hidden sm:inline">GitHub</span>
            </a>
          </div>
        </header>
        {children}
      </body>
    </html>
  )
}
