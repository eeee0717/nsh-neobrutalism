import { glob } from "astro/loaders"
import { defineCollection, z } from "astro:content"

const docs = defineCollection({
  loader: glob({ pattern: "{docs,native}/**/*.mdx", base: "./src/markdown" }),
  schema: z.object({
    title: z.string().max(60),
    description: z.string(),
  }),
})

export const collections = { docs }
