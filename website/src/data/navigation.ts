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
    ],
  },
  {
    heading: "Components",
    links: nativeGuides.map(guide => ({ text: guide.title, href: `/docs/${guide.slug}` })),
  },
]
