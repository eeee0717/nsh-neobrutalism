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

export const ALLOWED_LAYOUT_PREFIXES = [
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

export const DISALLOWED_APPEARANCE_PREFIXES = [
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

const ALLOWED_LAYOUT_PREFIX_SET = new Set(ALLOWED_LAYOUT_PREFIXES);
const DISALLOWED_APPEARANCE_PREFIX_SET = new Set(DISALLOWED_APPEARANCE_PREFIXES);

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

function isWsCode(code) {
  return code === 32 || (code >= 9 && code <= 13);
}

function pushWhitespaceSplit(str, tokens) {
  let start = -1;
  for (let i = 0; i < str.length; i += 1) {
    if (isWsCode(str.charCodeAt(i))) {
      if (start !== -1) {
        tokens.push(str.slice(start, i));
        start = -1;
      }
    } else if (start === -1) {
      start = i;
    }
  }
  if (start !== -1) tokens.push(str.slice(start));
}

/** Split a static Tailwind class string while keeping balanced `[...]` bracket expressions intact. */
export function splitClasses(raw) {
  if (typeof raw !== "string") return [];
  const len = raw.length;
  if (len === 0) return [];
  const tokens = [];
  let tokenStart = -1;
  let bracketDepth = 0;

  for (let i = 0; i < len; i += 1) {
    const code = raw.charCodeAt(i);
    if (code === 91) {
      if (tokenStart === -1) tokenStart = i;
      bracketDepth += 1;
    } else if (code === 93) {
      if (tokenStart === -1) tokenStart = i;
      if (bracketDepth > 0) bracketDepth -= 1;
    } else if (bracketDepth === 0 && isWsCode(code)) {
      if (tokenStart !== -1) {
        tokens.push(raw.slice(tokenStart, i));
        tokenStart = -1;
      }
    } else if (tokenStart === -1) {
      tokenStart = i;
    }
  }
  if (tokenStart !== -1) {
    const tail = raw.slice(tokenStart);
    if (bracketDepth > 0) {
      pushWhitespaceSplit(tail, tokens);
    } else {
      tokens.push(tail);
    }
  }
  return tokens;
}

/** Strip leading variant prefixes (`hover:`, `focus-visible:`, `md:`) outside `[...]`. */
export function stripVariants(token) {
  let bracketDepth = 0;
  let lastColon = -1;
  for (let i = 0; i < token.length; i += 1) {
    const code = token.charCodeAt(i);
    if (code === 91) bracketDepth += 1;
    else if (code === 93) {
      if (bracketDepth > 0) bracketDepth -= 1;
    } else if (code === 58 && bracketDepth === 0) {
      lastColon = i;
    }
  }
  if (lastColon === -1) return { variants: [], utility: token };
  return {
    variants: token.slice(0, lastColon).split(":"),
    utility: token.slice(lastColon + 1),
  };
}

/** Strip variants plus leading (`!bg-red-500`) and Tailwind v4 trailing (`bg-red-500!`) `!`. */
export function cleanUtility(token) {
  let s = stripVariants(token).utility;
  while (s.length > 0 && s.charCodeAt(0) === 33) s = s.slice(1);
  while (s.length > 0 && s.charCodeAt(s.length - 1) === 33) s = s.slice(0, -1);
  return s;
}

function matchesPrefixSet(clean, set) {
  if (clean.length === 0) return false;
  const start = clean.charCodeAt(0) === 45 ? 1 : 0;
  const d1 = clean.indexOf("-", start);
  if (d1 === -1) return false;
  if (set.has(clean.slice(0, d1 + 1))) return true;
  const d2 = clean.indexOf("-", d1 + 1);
  if (d2 === -1) return false;
  return set.has(clean.slice(0, d2 + 1));
}

/** Classify whether a single class token is allowed as layout-only on a component `class` prop. */
export function classifyComponentClass(token) {
  const clean = cleanUtility(token);

  if (TEXT_ALIGN_UTILITIES.has(clean)) return { allowed: true };
  if (ALLOWED_EXACT_LAYOUT.has(clean)) return { allowed: true };
  if (matchesPrefixSet(clean, ALLOWED_LAYOUT_PREFIX_SET)) return { allowed: true };

  if (
    DISALLOWED_EXACT_APPEARANCE.has(clean) ||
    matchesPrefixSet(clean, DISALLOWED_APPEARANCE_PREFIX_SET) ||
    clean.startsWith("text-")
  ) {
    return { allowed: false, utility: clean };
  }

  return { allowed: true };
}

const RAW_TOKEN_PREFIXES = new Set([
  "bg-",
  "text-",
  "border-",
  "ring-",
  "fill-",
  "stroke-",
  "caret-",
  "accent-",
  "decoration-",
  "shadow-",
  "rounded-",
]);

/** Detect raw Tailwind color palettes, blurred shadows, or off-system radii. */
export function detectRawToken(token) {
  const clean = cleanUtility(token);
  const d1 = clean.indexOf("-");
  if (d1 === -1 || !RAW_TOKEN_PREFIXES.has(clean.slice(0, d1 + 1))) {
    return null;
  }

  if (d1 === 6 && clean.startsWith("shadow-")) {
    if (BLURRED_SHADOW_RE.test(clean)) {
      return {
        kind: "shadow",
        token,
        suggestion:
          "Use `shadow-[4px_4px_0_0_var(--border)]` or `shadow-none` instead of blurred Tailwind shadows.",
      };
    }
    return null;
  }
  if (d1 === 7 && clean.startsWith("rounded-")) {
    if (OFF_SYSTEM_RADIUS_RE.test(clean)) {
      return {
        kind: "radius",
        token,
        suggestion: "Use `rounded-(--radius)`, `rounded-full`, or `rounded-none`.",
      };
    }
    return null;
  }

  if (RAW_TAILWIND_PALETTE_RE.test(clean)) {
    return {
      kind: "color",
      token,
      suggestion:
        "Use semantic Neobrutalism slots (`bg-background`, `bg-secondary`, `bg-primary`, `text-foreground`, `text-muted-foreground`, `border-border`) and `applyPalette()`.",
    };
  }
  return null;
}

export function isMarginClass(token) {
  return MARGIN_RE.test(cleanUtility(token));
}

export function isOrderClass(token) {
  return ORDER_RE.test(cleanUtility(token));
}

export function isRowStartClass(token) {
  return ROW_START_RE.test(cleanUtility(token));
}

export function isRowSpanClass(token) {
  return ROW_SPAN_RE.test(cleanUtility(token));
}
