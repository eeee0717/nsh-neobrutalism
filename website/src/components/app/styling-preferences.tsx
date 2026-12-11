"use client"

import { useLayoutEffect } from "react"
import { loadStyling } from "@/lib/styling-preferences"

export function StylingPreferences() {
  useLayoutEffect(loadStyling, [])
  return null
}
