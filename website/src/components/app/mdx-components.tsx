import type { Toc } from "@stefanprobst/rehype-extract-toc"
import Link from "next/link"
import * as runtime from "react/jsx-runtime"
import { Pre } from "./pre"
import { NativeSample } from "./native-sample"

const components = { Link, pre: Pre, NativeSample }

function loadMDX(code: string) {
  return new Function(code)(runtime) as {
    default: React.ComponentType<{ components: typeof components }>
    toc: Toc
  }
}

export function MDXContent({ code }: { code: string }) {
  const { default: Component } = loadMDX(code)
  return <Component components={components} />
}

export function MDXTableOfContents({ code }: { code: string }) {
  return loadMDX(code).toc
}
