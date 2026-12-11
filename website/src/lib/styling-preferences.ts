import { defaultFont, defaultStyling, fonts, normalizeStyling, type StylingSettings } from "../../../examples/docs/styling/settings"
import { getPalette } from "../../../src/theme-config"

const storageKey = "nsh-neobrutalism:styling"
const fontLinkId = "nsh-styling-font-stylesheet"
const listeners = new Set<() => void>()
let current = defaultStyling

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
  current = next
  const palette = getPalette(next.mode, next.color)!
  const values = {
    "--main": palette.main,
    "--background": palette.bg,
    "--chart-1": palette.chart1,
    "--chart-2": palette.chart2,
    "--chart-3": palette.chart3,
    "--chart-4": palette.chart4,
    "--chart-5": palette.chart5,
    "--border-radius": `${next.radius}px`,
    "--box-shadow-x": `${next.shadowX}px`,
    "--box-shadow-y": `${next.shadowY}px`,
    "--reverse-box-shadow-x": `${-next.shadowX}px`,
    "--reverse-box-shadow-y": `${-next.shadowY}px`,
    "--heading-font-weight": String(next.heading),
    "--base-font-weight": String(next.base),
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
    if (saved) apply(normalizeStyling(JSON.parse(saved)))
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
