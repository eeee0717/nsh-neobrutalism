import { docs } from "@docs"

export type NavigationGroup = {
  heading: string
  links: { text: string; href: string }[]
}

export const nativeGuides = docs
  .filter(doc => doc.slug.startsWith("native/"))
  .map(doc => ({ slug: doc.slugAsParams, title: doc.title, description: doc.description }))
  .sort((first, second) => first.title.localeCompare(second.title, "en"))

export const navigation: NavigationGroup[] = [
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
    links: nativeGuides.map(guide => ({ text: guide.title, href: `/docs/${guide.slug}` })),
  },
]
