"use client"

import { useLayoutEffect } from "react"
import { loadStyling } from "@/lib/styling-preferences"

export function StylingPreferences() {
  useLayoutEffect(() => {
    loadStyling()
    document.addEventListener("astro:after-swap", loadStyling)
    return () => document.removeEventListener("astro:after-swap", loadStyling)
  }, [])
  return null
}
