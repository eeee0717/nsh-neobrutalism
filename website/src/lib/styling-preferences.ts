import {
  defaultFont,
  defaultStyling,
  fonts,
  normalizeStyling,
  stylingOverrides,
  type AppearanceMode,
  type StylingSettings,
} from "../../../examples/docs/styling/settings"
import { createNeobrutalismTheme, getPalette } from "../../../src/theme-config"

const storageKey = "nsh-neobrutalism:styling"
const fontLinkId = "nsh-styling-font-stylesheet"
const listeners = new Set<() => void>()
let current = defaultStyling
let mediaQueryBound = false

export function isDarkAppearance(appearance: AppearanceMode = current.appearance): boolean {
  if (appearance === "dark") return true
  if (appearance === "light") return false
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches === true
}

export function getStyling() {
  return current
}

export function subscribeStyling(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

function notify() {
  listeners.forEach(listener => listener())
}

function bindSystemAppearanceListener() {
  if (mediaQueryBound || typeof window === "undefined" || typeof window.matchMedia !== "function") return
  const mq = window.matchMedia("(prefers-color-scheme: dark)")
  const onChange = () => {
    if (current.appearance === "system") apply(current)
  }
  if (typeof mq.addEventListener === "function") mq.addEventListener("change", onChange)
  mediaQueryBound = true
}

function applyFont(settings: StylingSettings) {
  const existing = document.getElementById(fontLinkId) as HTMLLinkElement | null
  if (settings.font === defaultFont) {
    existing?.remove()
    document.documentElement.style.removeProperty("--base-font-family")
    return
  }
  const font = fonts.find(option => option.name === settings.font)!
  const family = font.name.replaceAll(" ", "+")
  const href = `https://fonts.googleapis.com/css2?family=${family}:wght@${font.weights.join(";")}&display=swap`
  const link = existing ?? document.createElement("link")
  document.documentElement.style.setProperty("--base-font-family", `"${font.name}", sans-serif`)
  if (link.href === href) return
  link.id = fontLinkId
  link.rel = "stylesheet"
  link.onload = () => {
    void Promise.allSettled(font.weights.map(weight => document.fonts.load(`${weight} 14px "${font.name}"`)))
      .then(() => { if (current.font === font.name) notify() })
  }
  link.href = href
  if (!existing) document.head.append(link)
}

function apply(next: StylingSettings) {
  bindSystemAppearanceListener()
  current = next
  const dark = isDarkAppearance(next.appearance)
  document.documentElement.classList.toggle("dark", dark)
  document.documentElement.style.colorScheme = dark ? "dark" : "light"

  const palette = getPalette(next.mode, next.color)!
  const theme = createNeobrutalismTheme(palette, stylingOverrides(next))
  const vars = dark ? theme.cssVars.dark : theme.cssVars.light

  const values: Record<string, string> = {
    "--main": String(vars.main),
    "--background": String(vars.background),
    "--secondary-background": String(vars["secondary-background"]),
    "--foreground": String(vars.foreground),
    "--main-foreground": String(vars["main-foreground"]),
    "--border": String(vars.border),
    "--ring": String(vars.ring),
    "--chart-1": String(vars["chart-1"]),
    "--chart-2": String(vars["chart-2"]),
    "--chart-3": String(vars["chart-3"]),
    "--chart-4": String(vars["chart-4"]),
    "--chart-5": String(vars["chart-5"]),
    "--chart-active-dot": String(vars["chart-active-dot"]),
    "--border-radius": `${next.radius}px`,
    "--box-shadow-x": `${next.shadowX}px`,
    "--box-shadow-y": `${next.shadowY}px`,
    "--reverse-box-shadow-x": `${next.shadowX === 0 ? 0 : -next.shadowX}px`,
    "--reverse-box-shadow-y": `${next.shadowY === 0 ? 0 : -next.shadowY}px`,
    "--heading-font-weight": String(next.heading),
    "--base-font-weight": String(next.base),
    "--sb-track-color": dark ? "#212121" : "#ffffff",
    "--sb-thumb-color": dark ? "#e6e6e6" : "#000000",
  }
  for (const [property, value] of Object.entries(values)) {
    document.documentElement.style.setProperty(property, value)
  }
  applyFont(next)
  notify()
}

export function loadStyling() {
  try {
    const saved = localStorage.getItem(storageKey)
    apply(saved ? normalizeStyling(JSON.parse(saved)) : defaultStyling)
  } catch {
    apply(defaultStyling)
  }
}

export function setStyling(next: StylingSettings) {
  apply(normalizeStyling(next))
  try {
    localStorage.setItem(storageKey, JSON.stringify(current))
  } catch {}
}

export function setAppearance(appearance: AppearanceMode) {
  setStyling({ ...current, appearance })
}
