"use client"

import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent } from "react"
import { acquirePreview, releasePreview } from "@/lib/native-preview"

type Player = Awaited<ReturnType<typeof acquirePreview>>

function followPreviewFragment(event: ReactMouseEvent<HTMLDivElement> | ReactKeyboardEvent<HTMLDivElement>) {
  if ("key" in event && event.key !== "Enter" && event.key !== " ") return
  if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
  const link = event.target instanceof Element ? event.target.closest("a[href]") : null
  if (!(link instanceof HTMLAnchorElement) || link.getAttribute("aria-disabled") === "true") return
  const { origin, pathname, search, hash } = link
  if (origin !== location.origin || pathname !== location.pathname || search !== location.search || !hash) return
  event.preventDefault()
  if (location.hash === hash) {
    document.getElementById(hash.slice(1))?.scrollIntoView()
  } else {
    location.hash = hash
  }
}

function fitPreview(canvas: HTMLElement) {
  let content: HTMLElement | null = null
  let fittedWidth: number | undefined
  const layout = new ResizeObserver(([entry]) => {
    if (entry.target !== content) return
    const { inlineSize, blockSize } = entry.borderBoxSize[0]
    if (!inlineSize || !blockSize) return
    if (canvas.dataset.component?.split("--")[0] === "accordion" && fittedWidth === inlineSize) return
    fittedWidth = inlineSize
    canvas.style.height = `${Math.ceil(blockSize) + canvas.offsetHeight - canvas.clientHeight}px`
  })
  const observeContent = () => {
    const next = canvas.querySelector<HTMLElement>('[data-testid="sample-content"]')
    if (next === content) return
    layout.disconnect()
    content = next
    fittedWidth = undefined
    if (content) layout.observe(content)
  }
  const mounts = new MutationObserver(observeContent)
  mounts.observe(canvas, { childList: true, subtree: true })
  observeContent()
  return () => {
    mounts.disconnect()
    layout.disconnect()
  }
}

export function NativePreview({ slug, name = "default", title, lazy = false, galleryHeight, bare = false }: {
  slug: string; name?: string; title: string; lazy?: boolean; galleryHeight?: number | string; bare?: boolean
}) {
  const sample = name === "default" ? slug : `${slug}--${name}`
  const canvas = useRef<HTMLDivElement>(null)
  const desired = useRef(sample)
  const running = useRef<Player | null>(null)
  const [ready, setReady] = useState(!lazy)
  const [error, setError] = useState(false)

  useEffect(() => {
    desired.current = sample
    running.current?.select(sample)
  }, [sample])

  useEffect(() => {
    if (slug !== "tooltip") return
    const dismissTooltip = (event: KeyboardEvent) => {
      if (event.key === "Escape") running.current?.dismissTooltip()
    }
    window.addEventListener("keydown", dismissTooltip, true)
    return () => window.removeEventListener("keydown", dismissTooltip, true)
  }, [slug])

  useEffect(() => {
    if (!canvas.current || (!lazy && galleryHeight === undefined)) return
    const observer = new IntersectionObserver(([entry]) => {
      if (galleryHeight === undefined) {
        if (entry.isIntersecting) setReady(true)
      } else {
        setReady(entry.isIntersecting)
      }
    }, { rootMargin: galleryHeight === undefined ? "350px 0px" : "150px 0px" })
    observer.observe(canvas.current)
    return () => observer.disconnect()
  }, [lazy, galleryHeight])

  useEffect(() => {
    const target = canvas.current
    if (!ready || !target) return
    let mounted = true
    const stopMeasuring = galleryHeight === undefined ? fitPreview(target) : undefined
    const resize = () => running.current?.resize()
    window.addEventListener("resize", resize)
    setError(false)
    void (async () => {
      let player: Player | undefined
      try {
        player = await acquirePreview()
        if (!mounted) return
        target.append(player.mount)
        const initial = desired.current
        await player.start(initial)
        if (!mounted) return
        running.current = player
        if (initial !== desired.current) player.select(desired.current)
        player.resize()
      } catch (error) {
        if (mounted) setError(true)
        console.error("NSH preview could not start", error)
      } finally {
        if (player && running.current !== player) releasePreview(player)
      }
    })()
    return () => {
      mounted = false
      window.removeEventListener("resize", resize)
      stopMeasuring?.()
      if (running.current) {
        releasePreview(running.current)
        running.current = null
      }
    }
  }, [ready, galleryHeight])

  return <div
    ref={canvas}
    role="group"
    aria-label={title}
    data-component={sample}
    onClickCapture={sample === "breadcrumb--link-component" ? followPreviewFragment : undefined}
    onKeyDownCapture={sample === "breadcrumb--link-component" ? followPreviewFragment : undefined}
    style={galleryHeight === undefined ? undefined : { height: galleryHeight }}
    className={galleryHeight === undefined && !bare
      ? `nsh-preview relative h-[220px] min-h-[200px] w-full border-2 border-border bg-secondary-background ${slug === "form" ? "" : "max-h-[75vh]"}`
      : bare ? "relative -my-1 -ml-1 min-w-0 w-[calc(100%+8px)]" : "relative min-w-0 w-[calc(100%+4px)]"}
  >
    {error && <p role="status" className="p-4">The preview could not load.</p>}
  </div>
}
