const TEXT_ALIGN_UTILITIES = new Set([
  "text-left",
  "text-right",
  "text-center",
  "text-justify",
  "text-start",
  "text-end",
]);

const ALLOWED_EXACT_LAYOUT = new Set([
  "block",
  "inline-block",
  "inline",
  "flex",
  "inline-flex",
  "grid",
  "inline-grid",
  "contents",
  "hidden",
  "relative",
  "absolute",
  "fixed",
  "sticky",
  "static",
  "flex-row",
  "flex-row-reverse",
  "flex-col",
  "flex-col-reverse",
  "flex-wrap",
  "flex-wrap-reverse",
  "flex-nowrap",
  "flex-1",
  "flex-auto",
  "flex-initial",
  "flex-none",
  "grow",
  "shrink",
  "truncate",
  "sr-only",
  "not-sr-only",
  "group",
  "peer",
]);

const ALLOWED_LAYOUT_PREFIXES = [
  "w-",
  "min-w-",
  "max-w-",
  "h-",
  "min-h-",
  "max-h-",
  "size-",
  "aspect-",
  "m-",
  "mx-",
  "my-",
  "mt-",
  "mr-",
  "mb-",
  "ml-",
  "ms-",
  "me-",
  "-m-",
  "-mx-",
  "-my-",
  "-mt-",
  "-mr-",
  "-mb-",
  "-ml-",
  "-ms-",
  "-me-",
  "flex-",
  "grid-cols-",
  "grid-rows-",
  "grid-flow-",
  "auto-cols-",
  "auto-rows-",
  "gap-",
  "gap-x-",
  "gap-y-",
  "items-",
  "justify-",
  "content-",
  "self-",
  "place-",
  "grow-",
  "shrink-",
  "basis-",
  "col-",
  "row-",
  "inset-",
  "inset-x-",
  "inset-y-",
  "start-",
  "end-",
  "top-",
  "right-",
  "bottom-",
  "left-",
  "-inset-",
  "-start-",
  "-end-",
  "-top-",
  "-right-",
  "-bottom-",
  "-left-",
  "z-",
  "-z-",
  "overflow-",
  "overflow-x-",
  "overflow-y-",
  "opacity-",
  "pointer-events-",
  "select-",
];

const DISALLOWED_APPEARANCE_PREFIXES = [
  "p-",
  "px-",
  "py-",
  "pt-",
  "pr-",
  "pb-",
  "pl-",
  "ps-",
  "pe-",
  "bg-",
  "border-",
  "rounded-",
  "shadow-",
  "ring-",
  "outline-",
  "font-",
  "tracking-",
  "leading-",
  "fill-",
  "stroke-",
  "decoration-",
];

const DISALLOWED_EXACT_APPEARANCE = new Set([
  "border",
  "rounded",
  "shadow",
  "ring",
  "outline",
  "transition-all",
]);

const RAW_TAILWIND_PALETTE_RE =
  /^(?:bg|text|border|ring|fill|stroke|caret|accent|decoration)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(?:50|100|200|300|400|500|600|700|800|900|950)(?:\/[0-9a-zA-Z[\].%]+)?$/;

const BLURRED_SHADOW_RE = /^shadow-(?:2xs|xs|sm|md|lg|xl|2xl)$/;
const OFF_SYSTEM_RADIUS_RE = /^rounded-(?:[trblxyse]+-)?(?:xs|sm|md|lg|xl|2xl|3xl)$/;
const MARGIN_RE = /^-?(?:m|mx|my|mt|mr|mb|ml|ms|me)-/;
const ORDER_RE = /^order-/;
const ROW_START_RE = /^row-start-/;
const ROW_SPAN_RE = /^row-span-/;

/** Split a static Tailwind class string while keeping `[...]` bracket expressions intact. */
export function splitClasses(raw) {
  if (typeof raw !== "string" || !raw.trim()) return [];
  const tokens = [];
  let current = "";
  let bracketDepth = 0;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === "[") {
      bracketDepth++;
      current += ch;
    } else if (ch === "]") {
      bracketDepth = Math.max(0, bracketDepth - 1);
      current += ch;
    } else if (/\s/.test(ch) && bracketDepth === 0) {
      if (current) {
        tokens.push(current);
        current = "";
      }
    } else {
      current += ch;
    }
  }
  if (current) tokens.push(current);
  return tokens;
}

/** Strip leading variant prefixes (`hover:`, `focus-visible:`, `md:`) outside `[...]`. */
export function stripVariants(token) {
  let bracketDepth = 0;
  let lastColon = -1;
  for (let i = 0; i < token.length; i++) {
    const ch = token[i];
    if (ch === "[") bracketDepth++;
    else if (ch === "]") bracketDepth = Math.max(0, bracketDepth - 1);
    else if (ch === ":" && bracketDepth === 0) lastColon = i;
  }
  if (lastColon === -1) return { variants: [], utility: token };
  return {
    variants: token.slice(0, lastColon).split(":"),
    utility: token.slice(lastColon + 1),
  };
}

/** Classify whether a single class token is allowed as layout-only on a component `class` prop. */
export function classifyComponentClass(token) {
  const { utility } = stripVariants(token);
  const clean = utility.startsWith("!") ? utility.slice(1) : utility;

  if (TEXT_ALIGN_UTILITIES.has(clean)) return { allowed: true };
  if (ALLOWED_EXACT_LAYOUT.has(clean)) return { allowed: true };
  if (ALLOWED_LAYOUT_PREFIXES.some((prefix) => clean.startsWith(prefix))) {
    return { allowed: true };
  }

  if (
    DISALLOWED_EXACT_APPEARANCE.has(clean) ||
    DISALLOWED_APPEARANCE_PREFIXES.some((prefix) => clean.startsWith(prefix)) ||
    clean.startsWith("text-")
  ) {
    return { allowed: false, utility: clean };
  }

  return { allowed: true };
}

/** Detect raw Tailwind color palettes, blurred shadows, or off-system radii. */
export function detectRawToken(token) {
  const { utility } = stripVariants(token);
  const clean = utility.startsWith("!") ? utility.slice(1) : utility;

  if (RAW_TAILWIND_PALETTE_RE.test(clean)) {
    return {
      kind: "color",
      token,
      suggestion:
        "Use semantic Neobrutalism slots (`bg-background`, `bg-secondary`, `bg-primary`, `text-foreground`, `text-muted-foreground`, `border-border`) and `applyPalette()`.",
    };
  }
  if (BLURRED_SHADOW_RE.test(clean)) {
    return {
      kind: "shadow",
      token,
      suggestion:
        "Use `shadow-[4px_4px_0_0_var(--border)]` or `shadow-none` instead of blurred Tailwind shadows.",
    };
  }
  if (OFF_SYSTEM_RADIUS_RE.test(clean)) {
    return {
      kind: "radius",
      token,
      suggestion: "Use `rounded-(--radius)`, `rounded-full`, or `rounded-none`.",
    };
  }
  return null;
}

export function isMarginClass(token) {
  const { utility } = stripVariants(token);
  return MARGIN_RE.test(utility);
}

export function isOrderClass(token) {
  const { utility } = stripVariants(token);
  return ORDER_RE.test(utility);
}

export function isRowStartClass(token) {
  const { utility } = stripVariants(token);
  return ROW_START_RE.test(utility);
}

export function isRowSpanClass(token) {
  const { utility } = stripVariants(token);
  return ROW_SPAN_RE.test(utility);
}
