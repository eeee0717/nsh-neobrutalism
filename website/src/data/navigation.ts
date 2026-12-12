import type { CollectionEntry } from "astro:content"

export type NavigationGroup = {
  heading: string
  links: { text: string; href: string }[]
}

export type NativeGuide = {
  slug: string
  title: string
  description: string
}

export function isNativeEntry(entry: CollectionEntry<"docs">): boolean {
  return entry.id.startsWith("native/")
}

export function docSlugAsParams(id: string): string {
  if (id === "docs" || id === "docs/index") return ""
  if (id.startsWith("docs/")) return id.slice("docs/".length)
  if (id.startsWith("native/")) return id.slice("native/".length)
  return id
}

export function buildNavigation(entries: CollectionEntry<"docs">[]): {
  navigation: NavigationGroup[]
  nativeGuides: NativeGuide[]
} {
  const nativeGuides: NativeGuide[] = entries
    .filter(isNativeEntry)
    .map((entry) => ({
      slug: docSlugAsParams(entry.id),
      title: entry.data.title,
      description: entry.data.description,
    }))
    .sort((first, second) => first.title.localeCompare(second.title, "en"))

  const navigation: NavigationGroup[] = [
    {
      heading: "Getting started",
      links: [
        { text: "Introduction", href: "/docs" },
        { text: "Installation", href: "/docs/installation" },
        { text: "For Agents", href: "/docs/for-agents" },
      ],
    },
    {
      heading: "Foundations",
      links: [
        { text: "Color", href: "/docs/foundations/color" },
        { text: "Borders & Shadows", href: "/docs/foundations/borders-and-shadows" },
        { text: "Typography & Radius", href: "/docs/foundations/typography-and-radius" },
        { text: "Spacing & Layout", href: "/docs/foundations/spacing-and-layout" },
        { text: "Interaction & Motion", href: "/docs/foundations/interaction-and-motion" },
        { text: "Icons", href: "/docs/foundations/icons" },
        { text: "Accessibility", href: "/docs/foundations/accessibility" },
      ],
    },
    {
      heading: "Components",
      links: nativeGuides.map((guide) => ({
        text: guide.title,
        href: `/docs/${guide.slug}`,
      })),
    },
  ]

  return { navigation, nativeGuides }
}
