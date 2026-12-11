import type { Toc } from "@stefanprobst/rehype-extract-toc"
import Link from "next/link"
import * as runtime from "react/jsx-runtime"
import type { HTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from "react"
import {
  AccessibilityPlayground,
  BordersShadowsPlayground,
  ColorPlayground,
  DoDont,
  IconsPlayground,
  InteractionMotionPlayground,
  SpacingLayoutPlayground,
  TypographyRadiusPlayground,
} from "./foundations-playgrounds"
import { NativeSample } from "./native-sample"
import { Pre } from "./pre"

function MdxTable({ className, ...props }: HTMLAttributes<HTMLTableElement>) {
  return (
    <div className="not-prose my-6 overflow-x-auto rounded-base border-2 border-border bg-secondary-background shadow-shadow">
      <table className={className ? `w-full border-collapse text-left text-sm ${className}` : "w-full border-collapse text-left text-sm"} {...props} />
    </div>
  )
}

function MdxThead(props: HTMLAttributes<HTMLTableSectionElement>) {
  return <thead className="border-b-2 border-border bg-background/70" {...props} />
}

function MdxTbody(props: HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className="divide-y divide-border/20" {...props} />
}

function MdxTr(props: HTMLAttributes<HTMLTableRowElement>) {
  return <tr className="transition-colors hover:bg-background/35" {...props} />
}

function MdxTh(props: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      className="px-4 py-2.5 text-left text-xs font-heading uppercase tracking-wider text-foreground/75"
      {...props}
    />
  )
}

function MdxTd(props: TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td
      className="px-4 py-2.5 align-top text-sm leading-relaxed text-foreground/90 [&_code]:rounded-[4px] [&_code]:border [&_code]:border-border/30 [&_code]:bg-background [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.82em]"
      {...props}
    />
  )
}

const components = {
  Link,
  pre: Pre,
  NativeSample,
  table: MdxTable,
  thead: MdxThead,
  tbody: MdxTbody,
  tr: MdxTr,
  th: MdxTh,
  td: MdxTd,
  DoDont,
  ColorPlayground,
  BordersShadowsPlayground,
  TypographyRadiusPlayground,
  SpacingLayoutPlayground,
  InteractionMotionPlayground,
  IconsPlayground,
  AccessibilityPlayground,
}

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
