/// <reference types="astro/client" />

declare module "*.astro" {
  const Component: (_props: Record<string, any>) => any
  export default Component
}
