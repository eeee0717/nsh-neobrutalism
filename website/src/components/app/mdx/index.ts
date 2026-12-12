import AccessibilityPlayground from "./AccessibilityPlayground.astro"
import BordersShadowsPlayground from "./BordersShadowsPlayground.astro"
import ColorPlayground from "./ColorPlayground.astro"
import DoDont from "./DoDont.astro"
import IconsPlayground from "./IconsPlayground.astro"
import InteractionMotionPlayground from "./InteractionMotionPlayground.astro"
import Link from "./Link.astro"
import MdxTable from "./MdxTable.astro"
import MdxTbody from "./MdxTbody.astro"
import MdxTd from "./MdxTd.astro"
import MdxTh from "./MdxTh.astro"
import MdxThead from "./MdxThead.astro"
import MdxTr from "./MdxTr.astro"
import NativeSample from "./NativeSample.astro"
import Pre from "./Pre.astro"
import SpacingLayoutPlayground from "./SpacingLayoutPlayground.astro"
import TypographyRadiusPlayground from "./TypographyRadiusPlayground.astro"

export const mdxComponents = {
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
