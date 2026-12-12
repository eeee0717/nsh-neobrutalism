import {
  CLOSE_WRAPPERS,
  COMPONENT_EXPORTS,
  LIST_CONTAINERS,
  WRAPPED_BASE_COMPONENTS,
} from "./component-metadata.mjs";
import {
  classifyComponentClass,
  cleanUtility,
  detectRawToken,
  isMarginClass,
  isOrderClass,
  isRowSpanClass,
  isRowStartClass,
  splitClasses,
} from "./class-classifier.mjs";

export const ICON_BUTTON_SIZES = new Set(["icon", "icon-xs", "icon-sm", "icon-lg"]);
export const INTERACTIVE_ELEMENTS = new Set([
  "Button",
  "Input",
  "Textarea",
  "Select",
  "Combobox",
  "Checkbox",
  "Switch",
  "Slider",
  "Toggle",
  "Link",
  "Pressable",
]);

/** Rule 1: `no-raw-base-import` */
export function evaluateBaseImport(source, importedNames) {
  if (source !== "nsh/base") return [];
  const wrapped = importedNames.filter((name) => WRAPPED_BASE_COMPONENTS.has(name));
  if (wrapped.length === 0) return [];
  return [
    {
      ruleId: "nsh-neobrutalism/no-raw-base-import",
      message: `Import ${wrapped.join(", ")} from "nsh-neobrutalism" instead of "nsh/base" so Neobrutalism styling, transitions, and accessibility defaults apply.`,
    },
  ];
}

/** Rule 2: `no-classname-prop` */
export function evaluateClassNameProp(hasClassName) {
  if (!hasClassName) return [];
  return [
    {
      ruleId: "nsh-neobrutalism/no-classname-prop",
      message:
        'Use NSH\'s `class` prop instead of React `className`. Only HTML/web website files use `className`.',
    },
  ];
}

/** Rule 3: `no-restyle` */
export function evaluateComponentRestyle(canonicalName, classString, preSplitTokens) {
  if (!canonicalName || typeof classString !== "string" || !classString.trim()) return [];
  const meta = COMPONENT_EXPORTS[canonicalName];
  if (!meta) return [];

  const tokens = preSplitTokens ?? splitClasses(classString);
  const disallowed = [];
  for (const token of tokens) {
    const result = classifyComponentClass(token);
    if (!result.allowed) {
      disallowed.push(token);
    }
  }
  if (disallowed.length === 0) return [];

  const propHint =
    meta.props.length > 0
      ? ` Available props on ${canonicalName}: ${meta.props.slice(0, 8).join(", ")}.`
      : "";
  return [
    {
      ruleId: "nsh-neobrutalism/no-restyle",
      message: `${canonicalName} accepts layout-only \`class\` utilities (width, height, margins, position, flex/grid placement). Refused appearance classes: ${disallowed.join(", ")}.${propHint} Check component props first or wrap in a <View> with semantic tokens.`,
    },
  ];
}

/** Rule 4: `no-raw-tokens` */
export function evaluateRawTokens(classString, preSplitTokens) {
  if (typeof classString !== "string" || !classString.trim()) return [];
  const diagnostics = [];
  const tokens = preSplitTokens ?? splitClasses(classString);
  for (const token of tokens) {
    const raw = detectRawToken(token);
    if (raw) {
      diagnostics.push({
        ruleId: "nsh-neobrutalism/no-raw-tokens",
        message: `Off-system ${raw.kind} utility "${raw.token}" bypasses the Neobrutalism theme. ${raw.suggestion}`,
      });
    }
  }
  return diagnostics;
}

/** Rule 5: `icon-button-needs-label` */
export function evaluateIconButtonNeedsLabel(canonicalName, info) {
  if (canonicalName !== "Button") return [];
  const {
    hasAccessibilityLabel,
    hasLabelProp,
    sizeValue,
    hasNonWhitespaceTextChild,
    hasNonIconElementChild,
    hasIconChild,
  } = info;

  if (hasAccessibilityLabel) return [];
  const isSizedIcon = typeof sizeValue === "string" && ICON_BUTTON_SIZES.has(sizeValue);
  const isIconOnlyChildren =
    !hasLabelProp && hasIconChild && !hasNonWhitespaceTextChild && !hasNonIconElementChild;

  if (!isSizedIcon && !isIconOnlyChildren) return [];
  return [
    {
      ruleId: "nsh-neobrutalism/icon-button-needs-label",
      message:
        'Icon-only <Button> requires an `accessibilityLabel` (or `aria-label`) prop so screen readers announce its action.',
    },
  ];
}

/** Rule 6: `no-list-child-spacing` */
export function evaluateListChildSpacing(parentCanonicalName, childClassString, preSplitTokens) {
  if (!parentCanonicalName || !LIST_CONTAINERS.has(parentCanonicalName)) return [];
  if (typeof childClassString !== "string" || !childClassString.trim()) return [];

  const tokens = preSplitTokens ?? splitClasses(childClassString);
  const margins = tokens.filter((token) => isMarginClass(token));
  if (margins.length === 0) return [];
  return [
    {
      ruleId: "nsh-neobrutalism/no-list-child-spacing",
      message: `Avoid child margin utility (${margins.join(", ")}) directly inside <${parentCanonicalName}>. Set spacing on the parent container with \`gap-*\` instead.`,
    },
  ];
}

/** Rule 7: `no-nsh-pitfalls` */
export function evaluateNshPitfalls({
  canonicalName,
  localName,
  classString,
  tokens: preSplitTokens,
  ancestorCanonicals = [],
  attrs = {},
}) {
  const diagnostics = [];
  const tokens = preSplitTokens ?? (typeof classString === "string" ? splitClasses(classString) : []);

  if (tokens.some((token) => cleanUtility(token) === "transition-all")) {
    diagnostics.push({
      ruleId: "nsh-neobrutalism/no-nsh-pitfalls",
      message:
        'Avoid `transition-all`: it causes 150ms background-color lag during `applyPalette()` theme switches. Scope `style` transitions to `{ transitionProperty: "transform, box-shadow", transitionDuration: 150 }`.',
    });
  }

  const orderTokens = tokens.filter((token) => isOrderClass(token));
  if (orderTokens.length > 0) {
    diagnostics.push({
      ruleId: "nsh-neobrutalism/no-nsh-pitfalls",
      message: `Avoid \`${orderTokens.join(", ")}\`: NSH 0.9 does not support CSS flex item \`order\`. Declare children in their visual order instead.`,
    });
  }

  let firstRowStartIdx = -1;
  let lastRowSpanIdx = -1;
  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    if (firstRowStartIdx === -1 && isRowStartClass(token)) {
      firstRowStartIdx = i;
    }
    if (isRowSpanClass(token)) {
      lastRowSpanIdx = i;
    }
  }
  if (firstRowStartIdx !== -1 && lastRowSpanIdx > firstRowStartIdx) {
    diagnostics.push({
      ruleId: "nsh-neobrutalism/no-nsh-pitfalls",
      message:
        'In NSH 0.9, `row-span-*` overwrites an earlier `row-start-*`. Use shorthand `row-[<start>_/_<end>]` (for example `row-[1_/_3]`) instead.',
    });
  }

  const elementTag = canonicalName || localName;
  if (ancestorCanonicals.includes("TooltipContent") && INTERACTIVE_ELEMENTS.has(elementTag)) {
    diagnostics.push({
      ruleId: "nsh-neobrutalism/no-nsh-pitfalls",
      message: `Do not place interactive <${elementTag}> inside <TooltipContent>. Use <Popover> for interactive floating content.`,
    });
  }

  const closeParent = [...ancestorCanonicals]
    .reverse()
    .find((name) => CLOSE_WRAPPERS.has(name));
  if (
    closeParent &&
    canonicalName === "Button" &&
    (attrs.hasOnPress || attrs.hasLoading || attrs.typeValue === "submit")
  ) {
    diagnostics.push({
      ruleId: "nsh-neobrutalism/no-nsh-pitfalls",
      message: `Do not nest an action <Button> (with \`onPress\`, \`loading\`, or \`type="submit"\`) inside <${closeParent}>. Render confirm/save actions as a standalone <Button> outside <${closeParent}>.`,
    });
  }

  return diagnostics;
}
