import { getStyling, isDarkAppearance, subscribeStyling } from "./styling-preferences"
import { BASE_URL } from "./url"

type AssetMap = Record<string, string>
type Sides = Record<string, { url: string }>

interface Manifest {
  runtime: string
  wasm: string
  glue?: string
  code: string
  id: string
  assets: AssetMap
  data: AssetMap
  chunks: AssetMap
  sides: Sides
  fonts: string[]
  chunkFonts: Record<string, string[]>
  chunkSides?: Record<string, string[]>
  entryChunks?: string[]
  entrySides?: string[]
  capabilities: string | null
  nativeExports: Record<string, string[]>
  linked: boolean
}

interface Player {
  runModule(url: string, options: object): Promise<void>
  loadSides(names: string[] | undefined, sides: Sides): Promise<unknown>
  hostEvent(name: string, data: unknown): void
  setDark?: (dark: boolean) => void
  reset(): void
  animateScroll?: (element: HTMLElement, x: number, y: number) => void
  endScrollAnimation?: (element: HTMLElement, reached: boolean) => void
}

interface PreviewPlayer {
  mount: HTMLDivElement
  start(sample: string): Promise<void>
  select(sample: string): void
  resize(): void
  dismissTooltip(): void
  stop(): void
}

let load: Promise<() => Promise<PreviewPlayer>> | undefined
const available: PreviewPlayer[] = []

export function preserveAnimatedSnapping(player: Player) {
  const animate = player.animateScroll?.bind(player)
  const end = player.endScrollAnimation?.bind(player)
  if (!animate || !end) return
  const snapping = new WeakMap<HTMLElement, [value: string, priority: string]>()
  player.animateScroll = (element, x, y) => {
    if (element.matches(".nsh-snap-x, .nsh-snap-y") && !snapping.has(element)) {
      const style = element.style
      snapping.set(element, [style.getPropertyValue("scroll-snap-type"), style.getPropertyPriority("scroll-snap-type")])
      style.setProperty("scroll-snap-type", "none", "important")
    }
    animate(element, x, y)
  }
  player.endScrollAnimation = (element, reached) => {
    const original = snapping.get(element)
    if (original) {
      element.style.setProperty("scroll-snap-type", ...original)
      snapping.delete(element)
    }
    end(element, reached)
  }
}

function viewportSize() {
  return { width: document.documentElement.clientWidth, height: document.documentElement.clientHeight }
}

async function loadPackage(): Promise<() => Promise<PreviewPlayer>> {
  const manifestURL = new URL(`${BASE_URL}/native/preview.json`, location.origin)
  const url = (path: string) => new URL(path, manifestURL).href
  const resolve = (paths: AssetMap) => Object.fromEntries(
    Object.entries(paths).map(([key, path]) => [key, url(path)]),
  )
  const response = await fetch(manifestURL, { cache: "no-cache" })
  if (!response.ok) throw new Error(`Could not load the preview manifest (${response.status})`)
  const app: Manifest = await response.json()
  const assets = resolve(app.assets)
  const chunks = resolve(app.chunks)
  const data = resolve(app.data)
  const sides = Object.fromEntries(
    Object.entries(app.sides).map(([key, side]) => [key, { ...side, url: url(side.url) }]),
  )
  const fonts = new Map<string, Promise<Uint8Array>>()
  const fontBytes = new Map<string, Uint8Array>()
  function loadFont(font: string) {
    let pending = fonts.get(font)
    if (!pending) {
      pending = fetch(assets[font]).then(async response => {
        if (!response.ok) throw new Error(`Could not load preview font (${response.status})`)
        const bytes = new Uint8Array(await response.arrayBuffer())
        fontBytes.set(font, bytes)
        return bytes
      })
      fonts.set(font, pending)
      pending.catch(() => fonts.delete(font))
    }
    return pending
  }
  const [runtime, wasm] = await Promise.all([
    import(/* @vite-ignore */ url(app.runtime)),
    fetch(url(app.wasm)),
    ...app.fonts.map(loadFont),
    ...(app.entryChunks ?? []).flatMap(id => (app.chunkFonts[id] ?? []).map(loadFont)),
  ])
  if (!wasm.ok) throw new Error(`Could not load the preview runtime (${wasm.status})`)
  return async () => {
    const mount = document.createElement("div")
    mount.className = "nsh-preview-runtime absolute inset-0"
    const player: Player = await runtime.createPlayer(mount, {
      wasm: wasm.clone(),
      glue: app.glue && url(app.glue),
      assetBase: url("./"),
      assets,
      data,
      sides,
      dark: isDarkAppearance(),
      embedded: true,
      history: false,
      dialogs: "viewport",
      overlays: "viewport",
      readAsset: (uri: string) => fontBytes.get(uri.replace(/^asset:\/+/, "")) ?? null,
      prepareChunk: (id: string) => Promise.all([
        ...(app.chunkFonts[id] ?? []).map(loadFont),
        player.loadSides(app.chunkSides?.[id], sides),
      ]),
    })
    preserveAnimatedSnapping(player)
    await player.loadSides(app.entrySides, sides)
    let stopStyling: (() => void) | undefined
    const stylingPayload = () => ({
      ...getStyling(),
      resolvedAppearance: isDarkAppearance() ? "dark" : "light",
    })
    const refreshStyling = () => {
      player.setDark?.(isDarkAppearance())
      player.hostEvent("preview-styling", stylingPayload())
    }
    return {
      mount,
      start: async sample => {
        const prevStyling = getStyling()
        const dark = isDarkAppearance()
        const styling = { ...prevStyling, resolvedAppearance: dark ? "dark" : "light" }
        player.setDark?.(dark)
        await player.runModule(url(app.code), {
          appId: app.id,
          capabilities: app.capabilities ?? "",
          chunks,
          nativeExports: app.nativeExports,
          linked: app.linked,
          params: { component: sample, previewViewport: viewportSize(), styling },
        })
        stopStyling = subscribeStyling(refreshStyling)
        if (prevStyling !== getStyling() || styling.resolvedAppearance !== (isDarkAppearance() ? "dark" : "light")) {
          refreshStyling()
        }
      },
      select: sample => player.hostEvent("select-component", sample),
      resize: () => player.hostEvent("preview-viewport", viewportSize()),
      dismissTooltip: () => player.hostEvent("dismiss-tooltip", ""),
      stop: () => {
        stopStyling?.()
        stopStyling = undefined
        player.reset()
      },
    }
  }
}

export async function acquirePreview() {
  const previous = available.pop()
  if (previous) return previous
  load ??= loadPackage().catch(error => {
    load = undefined
    throw error
  })
  return (await load)()
}

export function releasePreview(preview: PreviewPlayer) {
  preview.stop()
  preview.mount.remove()
  available.push(preview)
}
