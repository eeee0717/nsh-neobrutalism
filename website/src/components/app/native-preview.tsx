"use client"

import { useEffect, useRef, useState } from "react"
import { acquirePreview, releasePreview } from "@/lib/native-preview"

type Player = Awaited<ReturnType<typeof acquirePreview>>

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

export function NativePreview({ slug, name = "default", title, lazy = false }: {
  slug: string; name?: string; title: string; lazy?: boolean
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
    if (ready || !canvas.current) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setReady(true)
    }, { rootMargin: "350px 0px" })
    observer.observe(canvas.current)
    return () => observer.disconnect()
  }, [ready])

  useEffect(() => {
    const target = canvas.current
    if (!ready || !target) return
    let mounted = true
    const stopMeasuring = fitPreview(target)
    const resize = () => running.current?.resize()
    window.addEventListener("resize", resize)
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
      stopMeasuring()
      if (running.current) {
        releasePreview(running.current)
        running.current = null
      }
    }
  }, [ready])

  return <div
    ref={canvas}
    role="group"
    aria-label={title}
    data-component={sample}
    className="nsh-preview relative h-[220px] min-h-[200px] max-h-[75vh] w-full border-2 border-border bg-secondary-background"
  >
    {error && <p role="status" className="p-4">The preview could not load.</p>}
  </div>
}
