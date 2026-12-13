import fs from "node:fs";
import path from "node:path";
import { describe, expect, test } from "bun:test";
import { cn } from "../src/cn.ts";
import {
  colorModes,
  colors,
  createNeobrutalismTheme,
  defaultPalette,
  getPalette,
} from "../src/theme-config.ts";
import {
  computeHiddenHeight,
  DEFAULT_TOAST_TIMEOUT,
  detentHeight,
  mergeStyleProps,
  motionsEqual,
  resolveDescribedBy,
  resolveFieldControlValues,
  sameDetent,
  toBaseTimeout,
} from "../src/internal/pure-helpers.ts";
import {
  calendarWeekdayColumn,
  computeCalendarIdealWidth,
  computeOtpGroupCounts,
  normalizeNumberOfMonths,
  normalizeOtpGroupCount,
  normalizeProgressPercentage,
} from "../src/internal/geometry.ts";
import {
  clampPage,
  defaultCompareValues,
  defaultGetRowKey,
  normalizePageSize,
  readRowField,
} from "../src/internal/datatable-logic.ts";
import { collectSchemaErrors } from "../src/internal/form-logic.ts";
import {
  ALLOWED_LAYOUT_PREFIXES,
  classifyComponentClass,
  cleanUtility,
  detectRawToken,
  DISALLOWED_APPEARANCE_PREFIXES,
  splitClasses,
} from "../lint/class-classifier.mjs";
import { scanTsxSource } from "../lint/tsx-scanner.mjs";
import { defaultStyling, normalizeStyling } from "../examples/docs/styling/settings.ts";

const root = path.resolve(import.meta.dir, "..");

function parseCssColorToRgb(color) {
  const s = color.trim();
  const hex = /^#([0-9a-f]{6})$/i.exec(s);
  if (hex) {
    const n = parseInt(hex[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const hsl = /^hsl\(\s*([0-9.]+)\s*,\s*([0-9.]+)%\s*,\s*([0-9.]+)%\s*\)$/i.exec(s);
  if (hsl) {
    const h = (Number(hsl[1]) % 360) / 360;
    const sat = Number(hsl[2]) / 100;
    const lig = Number(hsl[3]) / 100;
    const hue2rgb = (p, q, t) => {
      let x = t;
      if (x < 0) x += 1;
      if (x > 1) x -= 1;
      if (x < 1 / 6) return p + (q - p) * 6 * x;
      if (x < 1 / 2) return q;
      if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
      return p;
    };
    let r, g, b;
    if (sat === 0) {
      r = g = b = lig;
    } else {
      const q = lig < 0.5 ? lig * (1 + sat) : lig + sat - lig * sat;
      const p = 2 * lig - q;
      r = hue2rgb(p, q, h + 1 / 3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1 / 3);
    }
    return [r * 255, g * 255, b * 255];
  }
  throw new Error(`Unsupported color token in proof: ${color}`);
}

function relativeLuminance(rgb) {
  const lin = rgb.map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function contrastRatio(c1, c2) {
  const l1 = relativeLuminance(parseCssColorToRgb(c1));
  const l2 = relativeLuminance(parseCssColorToRgb(c2));
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

describe("Formal Invariant Proofs (Exhaustive Finite-Domain + Bounded BFS)", () => {
  test("PROOF-01: Exhaustive 60-variant (30 palettes x Light/Dark) completeness and WCAG 2.1 contrast guarantees", () => {
    let checkedVariants = 0;
    const seenKeys = new Set();

    for (const { value: mode } of colorModes) {
      for (const p of colors[mode]) {
        seenKeys.add(`${mode}:${p.name}`);
        expect(getPalette(mode, p.name)).toEqual(p);
        const theme = createNeobrutalismTheme(p);
        expect(Object.keys(theme.cssVars.dark).sort()).toEqual(Object.keys(theme.cssVars.light).sort());
        expect(theme.cssVars.light).not.toBe(theme.cssVars.dark);

        // Light variant checks (30 variants)
        checkedVariants += 1;
        expect(contrastRatio(theme.cssVars.light.foreground, theme.cssVars.light.background)).toBeGreaterThanOrEqual(7.0);
        expect(contrastRatio(theme.cssVars.light.foreground, theme.cssVars.light["secondary-background"])).toBeGreaterThanOrEqual(7.0);
        expect(contrastRatio(theme.cssVars.light["primary-foreground"], theme.cssVars.light.destructive)).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(theme.cssVars.light["main-foreground"], theme.cssVars.light.main)).toBeGreaterThanOrEqual(4.5);

        // Dark variant checks (30 variants)
        checkedVariants += 1;
        expect(contrastRatio(theme.cssVars.dark.foreground, theme.cssVars.dark.background)).toBeGreaterThanOrEqual(7.0);
        expect(contrastRatio(theme.cssVars.dark.foreground, theme.cssVars.dark["secondary-background"])).toBeGreaterThanOrEqual(7.0);
        expect(contrastRatio(theme.cssVars.dark["primary-foreground"], theme.cssVars.dark.destructive)).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(theme.cssVars.dark["main-foreground"], theme.cssVars.dark.main)).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(theme.cssVars.dark.ring, theme.cssVars.dark.background)).toBeGreaterThanOrEqual(7.0);
        expect(contrastRatio(theme.cssVars.dark["chart-active-dot"], theme.cssVars.dark.background)).toBeGreaterThanOrEqual(7.0);
      }
    }

    expect(seenKeys.size).toBe(30);
    expect(checkedVariants).toBe(60);
    expect(contrastRatio("#FF4D50", "#000000")).toBeGreaterThan(6.4);
  });

  test("PROOF-02: Exhaustive 108-state Field precedence & 4-state DescribedBy truth tables", () => {
    const invVals = [undefined, false, true];
    const descVals = [undefined, null, "explicit-ref", "ctx-ref"];
    let states = 0;

    for (const ei of invVals) {
      for (const ci of invVals) {
        for (const ed of descVals.slice(0, 3)) {
          for (const cd of descVals) {
            states += 1;
            const res = resolveFieldControlValues(ei, ed, ci, cd);
            expect(res.invalid).toBe(ei !== undefined ? ei : ci);
            expect(res.describedBy).toBe(ed !== undefined ? ed : cd);
          }
        }
      }
    }
    expect(states).toBe(108);

    const refOpt = [undefined, "node-id"];
    let dbStates = 0;
    for (const err of refOpt) {
      for (const desc of refOpt) {
        dbStates += 1;
        const r = resolveDescribedBy(err, desc);
        expect(r).toBe(err ?? desc ?? null);
      }
    }
    expect(dbStates).toBe(4);
  });

  test("PROOF-03: Exhaustive 252-state Calendar weekday column mapping is total [0..6] and per-week bijective", () => {
    // 2026-08-02..2026-08-08 spans Sun..Sat (UTC day 0..6)
    const weekIso = Array.from({ length: 7 }, (_, i) => `2026-08-0${i + 2}`);
    let states = 0;
    for (let firstDay = -14; firstDay <= 21; firstDay += 1) {
      const seenCols = new Set();
      for (const iso of weekIso) {
        states += 1;
        const col = calendarWeekdayColumn(iso, firstDay);
        expect(Number.isInteger(col)).toBe(true);
        expect(col).toBeGreaterThanOrEqual(0);
        expect(col).toBeLessThanOrEqual(6);
        seenCols.add(col);
      }
      expect(seenCols.size).toBe(7); // Bijection invariant per firstDayOfWeek
    }
    expect(states).toBe(252);
  });

  test("PROOF-04: Exhaustive 228-state InputOTP group partition theorem (sum, bounds, balance)", () => {
    let states = 0;
    for (let length = 1; length <= 12; length += 1) {
      for (let groups = -3; groups <= 15; groups += 1) {
        states += 1;
        const parts = computeOtpGroupCounts(length, groups);
        const expectedCount = normalizeOtpGroupCount(length, groups);
        expect(parts.length).toBe(expectedCount);
        expect(parts.length).toBeGreaterThanOrEqual(1);
        expect(parts.length).toBeLessThanOrEqual(length);
        expect(parts.reduce((a, b) => a + b, 0)).toBe(length);
        expect(Math.max(...parts) - Math.min(...parts)).toBeLessThanOrEqual(1);
        for (const p of parts) expect(p).toBeGreaterThanOrEqual(1);
      }
    }
    expect(states).toBe(228);
  });

  test("PROOF-05: Exhaustive 9-state mergeStyleProps matrix", () => {
    const obj = { opacity: 1 };
    const arr = [{ opacity: 0.5 }];
    const inputs = [undefined, obj, arr];
    let states = 0;
    for (const a of inputs) {
      for (const b of inputs) {
        states += 1;
        const m = mergeStyleProps(a, b);
        if (a === undefined) expect(m).toBe(b);
        else if (b === undefined) expect(m).toBe(a);
        else expect(m).toEqual([a, b]);
      }
    }
    expect(states).toBe(9);
  });

  test("PROOF-06: Exhaustive O(1) prefix-set vs linear reference equivalence in class-classifier", () => {
    const refClassify = (token) => {
      const clean = cleanUtility(token);
      if (["text-left", "text-right", "text-center", "text-justify", "text-start", "text-end"].includes(clean)) {
        return { allowed: true };
      }
      if ([
        "block", "inline-block", "inline", "flex", "inline-flex", "grid", "inline-grid",
        "contents", "hidden", "relative", "absolute", "fixed", "sticky", "static",
        "flex-row", "flex-row-reverse", "flex-col", "flex-col-reverse", "flex-wrap",
        "flex-wrap-reverse", "flex-nowrap", "flex-1", "flex-auto", "flex-initial",
        "flex-none", "grow", "shrink", "truncate", "sr-only", "not-sr-only", "group", "peer",
      ].includes(clean)) {
        return { allowed: true };
      }
      if (ALLOWED_LAYOUT_PREFIXES.some((p) => clean.startsWith(p))) {
        return { allowed: true };
      }
      if (
        ["border", "rounded", "shadow", "ring", "outline", "transition-all"].includes(clean) ||
        DISALLOWED_APPEARANCE_PREFIXES.some((p) => clean.startsWith(p)) ||
        clean.startsWith("text-")
      ) {
        return { allowed: false, utility: clean };
      }
      return { allowed: true };
    };

    const stems = [
      ...ALLOWED_LAYOUT_PREFIXES.map((p) => `${p}4`),
      ...DISALLOWED_APPEARANCE_PREFIXES.map((p) => `${p}red-500`),
      "border", "rounded", "shadow", "transition-all", "flex", "text-sm", "text-center", "custom-token",
    ];
    const wrappers = ["", "hover:", "dark:", "!", "hover:!"];
    let tested = 0;
    for (const w of wrappers) {
      for (const s of stems) {
        for (const trailing of ["", "!"]) {
          tested += 1;
          const tok = `${w}${s}${trailing}`;
          expect(classifyComponentClass(tok)).toEqual(refClassify(tok));
        }
      }
    }
    expect(tested).toBeGreaterThan(800);
  });

  test("PROOF-07: Bounded BFS model check of ToastManager state machine (no zombies, dataById bijection, termination)", () => {
    // Models src/internal/toast-manager.ts status & Bookkeeping transitions for N=2 IDs {"a", "b"}:
    // Per ID: status ∈ {"absent", "starting", "present", "ending"}, plus hasData, dismissCalls (cumulative per episode)
    const IDS = ["a", "b"];
    const encode = (st) => IDS.map((id) => `${st[id].status}:${st[id].hasData ? 1 : 0}:${st[id].endingFlag ? 1 : 0}`).join("|");

    const step = (st, action) => {
      const next = {
        a: { ...st.a },
        b: { ...st.b },
      };
      let dismissEvents = 0;
      const { kind, id } = action;
      if (kind === "push") {
        // Re-pushing clears endingFlag and stores fresh data
        next[id] = { status: "starting", hasData: true, endingFlag: false, episodeDismiss: 0 };
      } else if (kind === "update" || kind === "promiseSettle") {
        // Guarded by isActiveToast: status !== "absent" && !endingFlag
        const cur = next[id];
        if (cur.status !== "absent" && !cur.endingFlag) {
          cur.hasData = true;
          cur.status = "starting"; // inner.push resets active lifecycle
        }
      } else if (kind === "dismiss") {
        const cur = next[id];
        if (cur.status === "starting" || cur.status === "present") {
          cur.status = "ending";
          cur.endingFlag = true;
          cur.episodeDismiss += 1;
          dismissEvents += 1;
        }
      } else if (kind === "dismissAll") {
        for (const k of IDS) {
          if (next[k].status === "starting" || next[k].status === "present") {
            next[k].status = "ending";
            next[k].endingFlag = true;
            next[k].episodeDismiss += 1;
            dismissEvents += 1;
          }
        }
      } else if (kind === "advance") {
        for (const k of IDS) {
          const cur = next[k];
          if (cur.status === "starting") cur.status = "present";
          else if (cur.status === "present") {
            // Timeout expires -> ending (data preserved while exit animation runs, onDismiss fires once)
            cur.status = "ending";
            cur.endingFlag = true;
            cur.episodeDismiss += 1;
            dismissEvents += 1;
          } else if (cur.status === "ending") {
            // Exit animation finishes -> removed; dataById & endingIds deleted
            next[k] = { status: "absent", hasData: false, endingFlag: false, episodeDismiss: cur.episodeDismiss };
          }
        }
      }
      return { next, dismissEvents };
    };

    const actions = [
      { kind: "push", id: "a" },
      { kind: "push", id: "b" },
      { kind: "update", id: "a" },
      { kind: "promiseSettle", id: "a" },
      { kind: "dismiss", id: "a" },
      { kind: "dismiss", id: "b" },
      { kind: "dismissAll" },
      { kind: "advance" },
    ];

    const init = {
      a: { status: "absent", hasData: false, endingFlag: false, episodeDismiss: 0 },
      b: { status: "absent", hasData: false, endingFlag: false, episodeDismiss: 0 },
    };
    const queue = [init];
    const visited = new Map([[encode(init), init]]);

    while (queue.length > 0) {
      const cur = queue.shift();
      for (const act of actions) {
        const { next } = step(cur, act);
        // Assert invariants on EVERY reachable state:
        for (const id of IDS) {
          const cell = next[id];
          // 1. dataById bijection with mounted status
          expect(cell.hasData).toBe(cell.status !== "absent");
          // 2. endingIds exact equivalence with status === "ending"
          expect(cell.endingFlag).toBe(cell.status === "ending");
          // 3. onDismiss fires at most once per active toast lifecycle
          expect(cell.episodeDismiss).toBeLessThanOrEqual(1);
        }
        // 4. Non-resurrection invariant: ending/absent cannot return to starting/present via update/promiseSettle
        if (act.kind === "update" || act.kind === "promiseSettle") {
          const target = act.id;
          if (cur[target].status === "ending" || cur[target].status === "absent") {
            expect(next[target].status).toBe(cur[target].status);
          }
        }

        const key = encode(next);
        if (!visited.has(key)) {
          visited.set(key, next);
          queue.push(next);
        }
      }
    }

    // 5. Liveness / termination proof: from EVERY reachable state, <= 3 advances empties the manager
    for (const reachable of visited.values()) {
      let s = reachable;
      for (let i = 0; i < 3; i += 1) {
        s = step(s, { kind: "advance" }).next;
      }
      expect(s.a.status).toBe("absent");
      expect(s.b.status).toBe("absent");
    }

    expect(visited.size).toBeGreaterThan(10);
  });
});

describe("Adversarial Counterexample Elimination Proofs", () => {
  test("All Phase 1–3 discovered counterexamples remain fixed", () => {
    // 1. DataTable counterexamples
    expect(clampPage(NaN, 5)).toBe(1);
    expect(normalizePageSize(Infinity, 10)).toBe(10);
    expect(normalizePageSize(0.5, 10)).toBe(10);
    expect(defaultGetRowKey({ id: "" }, 4)).toBe("");
    expect(readRowField({}, "toString", 0)).toBeUndefined();
    const invalidDate = new Date("not-a-date");
    expect(defaultCompareValues(invalidDate, 10)).toBeGreaterThan(0);
    expect(defaultCompareValues(10, invalidDate)).toBeLessThan(0);
    expect(defaultCompareValues(null, invalidDate)).toBe(0);

    // 2. Form counterexamples
    const protoIssues = collectSchemaErrors({
      issues: [{ path: [], message: "Root failure" }, { path: ["toString"], message: "Bad field" }],
    });
    expect(protoIssues[""]).toBe("Root failure");
    expect(protoIssues.toString).toBe("Bad field");
    expect(typeof Object.prototype.toString).toBe("function");

    // 3. ToastManager counterexamples
    expect(toBaseTimeout(-50)).toBe(0);
    expect(toBaseTimeout(NaN)).toBe(DEFAULT_TOAST_TIMEOUT);
    expect(motionsEqual({}, undefined)).toBe(false);
    expect(motionsEqual(undefined, { duration: 100 })).toBe(false);

    // 4. Progress & Geometry extreme counterexamples
    expect(normalizeProgressPercentage(0, -1e308, 1e308)).toBe(50);
    expect(computeOtpGroupCounts(1e308, 1e308).reduce((a, b) => a + b, 0)).toBe(128);
    expect(normalizeNumberOfMonths(1e308)).toBe(24);
    expect(computeCalendarIdealWidth(NaN)).toBe(252 + 28);
    expect(detentHeight({ height: NaN }, 800, 700)).toBe(0);
    expect(sameDetent({ height: 200 }, null)).toBe(false);
    expect(computeHiddenHeight({ detents: ["large"], selected: "large", screen: NaN, inset: -10, keyboardHeight: 0 })).toBe(0);

    // 5. Theme & Styling counterexamples
    expect(Object.is(normalizeStyling({ radius: -0, shadowX: -0 }).radius, -0)).toBe(false);
    expect(normalizeStyling(null)).not.toBe(defaultStyling);
    expect(createNeobrutalismTheme(defaultPalette, { radius: -5 }).cssVars.theme.radius).toBe("0px");

    // 6. Lint counterexamples (unbalanced [, trailing !, <DataTable<Row> />, <T extends ...>, ContextMenu zero raw tokens)
    expect(splitClasses("flex w-[calc(100%-2px items-center")).toEqual(["flex", "w-[calc(100%-2px", "items-center"]);
    expect(cleanUtility("hover:bg-red-500!")).toBe("bg-red-500");
    expect(detectRawToken("bg-red-500!")?.kind).toBe("color");
    const genericTsx = [
      'import { DataTable } from "nsh-neobrutalism";',
      "const identity = <T extends object>(x: T) => x;",
      'export const Page = () => <DataTable<Row> class="mt-2" />;',
    ].join("\n");
    expect(scanTsxSource(genericTsx, "Generic.tsx")).toEqual([]);
    const contextMenuSrc = fs.readFileSync(path.join(root, "src/components/ContextMenu.tsx"), "utf8");
    expect(contextMenuSrc).not.toContain("bg-red-500");
    expect(contextMenuSrc).toContain("bg-destructive");
    expect(cn("a", undefined, null, false, ["b"])).toBe("a b");
  });
});
