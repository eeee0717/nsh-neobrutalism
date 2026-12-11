import { ExternalLink } from "lucide-react"

import { CopyPageButton } from "./copy-page-button"

type HeadingProps = {
  title: string
  description: string
  slug?: string
  eyebrow?: string
  copyMarkdown?: string
}

export function DocHeading({ title, description, slug, eyebrow, copyMarkdown }: HeadingProps) {
  return (
    <header className="mb-8 pb-6 border-b-2 border-border/15">
      {eyebrow && (
        <p className="not-prose mb-2 text-xs font-heading uppercase tracking-wider text-foreground/60">
          {eyebrow}
        </p>
      )}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <h1 className="m-0">{title}</h1>
        {copyMarkdown && <CopyPageButton markdown={copyMarkdown} />}
      </div>
      {description && (
        <p className="mt-3 mb-0 not-prose text-base sm:text-lg font-base leading-relaxed text-foreground/80">
          {description}
        </p>
      )}
      {slug && (
        <a
          className="not-prose mt-3 inline-flex items-center gap-1 text-sm font-heading underline decoration-2 underline-offset-2"
          href={`https://www.neobrutalism.dev/docs/${slug}`}
          target="_blank"
          rel="noreferrer"
        >
          Original docs <ExternalLink aria-hidden="true" size={14} />
        </a>
      )}
    </header>
  )
}
