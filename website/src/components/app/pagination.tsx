import { ArrowLeft, ArrowRight } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { withBase } from "@/lib/url"

type Props = {
  prev?: {
    name: string
    path: string
  }
  next?: {
    name: string
    path: string
  }
}

export default function Pagination({ prev, next }: Props) {
  let justifyContent = ""
  if (prev && next) justifyContent = "justify-between"
  else if (prev) justifyContent = "justify-start"
  else if (next) justifyContent = "justify-end"

  return (
    <div className={`${justifyContent} not-prose flex w-full items-center`}>
      {prev?.name && (
        <a
          href={withBase(prev.path)}
          className={buttonVariants({ className: "sm:px-5 px-3.5 py-2 h-[unset] sm:text-sm text-xs" })}
        >
          <ArrowLeft />
          {prev.name}
        </a>
      )}

      {next?.name && (
        <a
          href={withBase(next.path)}
          className={buttonVariants({ className: "sm:px-5 px-3.5 py-2 h-[unset] sm:text-sm text-xs" })}
        >
          {next.name}
          <ArrowRight />
        </a>
      )}
    </div>
  )
}
