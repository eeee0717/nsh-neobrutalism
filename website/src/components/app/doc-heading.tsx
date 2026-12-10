import { ExternalLink } from "lucide-react"

type HeadingProps = {
  title: string
  description: string
  slug?: string
}

export function DocHeading({ title, description, slug }: HeadingProps) {
  return (
    <div className="mb-8">
      <h1>{title}</h1>
      {description && <p className="mt-0 mb-4 not-prose sm:text-lg text-base font-base text-foreground">{description}</p>}
      {slug && (
        <a className="inline-flex items-center gap-1 text-sm" href={`https://www.neobrutalism.dev/docs/${slug}`} target="_blank" rel="noreferrer">
          Original docs <ExternalLink aria-hidden="true" size={14} />
        </a>
      )}
    </div>
  )
}
