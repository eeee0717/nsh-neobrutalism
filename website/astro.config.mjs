import fs from "node:fs"
import { fileURLToPath } from "node:url"
import mdx from "@astrojs/mdx"
import react from "@astrojs/react"
import sitemap from "@astrojs/sitemap"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "astro/config"

const rawBase = process.env.NEXT_PUBLIC_BASE_PATH || "/"
const normalizedBase = rawBase === "/" ? "/" : `/${rawBase.replace(/^\/+|\/+$/g, "")}/`

export default defineConfig({
  output: "static",
  outDir: "./out",
  trailingSlash: "always",
  site: "https://eeee0717.github.io",
  base: normalizedBase,
  integrations: [
    react(),
    mdx(),
    sitemap({
      filter: (page) => {
        const pathname = new URL(page).pathname
        return pathname !== normalizedBase && !pathname.includes("/docs/nsh/")
      },
    }),
  ],
  markdown: {
    shikiConfig: {
      theme: JSON.parse(fs.readFileSync("./src/data/theme.json", "utf-8")),
    },
  },
  vite: {
    plugins: [tailwindcss()],
    esbuild: {
      // Avoid per-file tsconfig lookup on shared files imported from ../examples/docs and ../src,
      // whose tsconfigs extend gitignored examples/docs/.nsh/tsconfig.json (absent on native-cache hits).
      tsconfigRaw: JSON.stringify({
        compilerOptions: {
          target: "ESNext",
          jsx: "react-jsx",
          jsxImportSource: "react",
          verbatimModuleSyntax: true,
        },
      }),
    },
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    server: {
      fs: {
        allow: [".."],
      },
    },
  },
})
