"use client"

import { Check, Clipboard } from "lucide-react"
import { useRef, useState } from "react"
import { Button } from "@/components/ui/button"

export function CopyButton({ text }: { text?: string }) {
  const [isCopied, setIsCopied] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)

  const copy = async () => {
    const content =
      text ??
      buttonRef.current
        ?.closest('[data-slot="pre-wrapper"]')
        ?.querySelector("code")
        ?.textContent ??
      ""
    if (!content) return
    await navigator.clipboard.writeText(content)
    setIsCopied(true)
    setTimeout(() => setIsCopied(false), 1500)
  }

  return (
    <Button
      ref={buttonRef}
      size="icon"
      className="size-9 absolute right-3.5 top-2"
      variant="noShadow"
      onClick={copy}
      aria-label="Copy"
    >
      <span className="sr-only">Copy</span>
      {isCopied ? <Check /> : <Clipboard />}
    </Button>
  )
}
