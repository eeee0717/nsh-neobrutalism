"use client"

import { Monitor, Moon, Sun } from "lucide-react"
import { useSyncExternalStore } from "react"
import { defaultStyling, type AppearanceMode } from "../../../../examples/docs/styling/settings"
import { getStyling, setAppearance, subscribeStyling } from "@/lib/styling-preferences"

const nextAppearance: Record<AppearanceMode, AppearanceMode> = {
  system: "light",
  light: "dark",
  dark: "system",
}

const labels: Record<AppearanceMode, string> = {
  system: "System theme (click for light)",
  light: "Light theme (click for dark)",
  dark: "Dark theme (click for system)",
}

export function ThemeToggle() {
  const settings = useSyncExternalStore(subscribeStyling, getStyling, () => defaultStyling)
  const mode = settings.appearance

  return (
    <button
      type="button"
      onClick={() => setAppearance(nextAppearance[mode])}
      aria-label={labels[mode]}
      title={labels[mode]}
      className="inline-flex h-9 items-center justify-center gap-1.5 rounded-base border-2 border-border bg-secondary-background px-2.5 text-sm font-heading text-foreground shadow-nav transition-[transform,box-shadow] hover:translate-x-1 hover:translate-y-1 hover:shadow-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 cursor-pointer"
    >
      {mode === "dark" ? (
        <Moon className="size-4" aria-hidden="true" />
      ) : mode === "light" ? (
        <Sun className="size-4" aria-hidden="true" />
      ) : (
        <Monitor className="size-4" aria-hidden="true" />
      )}
      <span className="hidden md:inline capitalize">{mode}</span>
    </button>
  )
}
