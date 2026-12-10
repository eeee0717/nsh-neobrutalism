if (process.argv.includes("dev") || process.argv.includes("build")) {
  const { build } = await import("velite")
  await build({ watch: process.argv.includes("dev"), clean: true })
}

export default {
  output: "export",
  trailingSlash: true,
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  images: { unoptimized: true },
}
