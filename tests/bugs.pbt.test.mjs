import fs from "node:fs";
import path from "node:path";
import { describe, expect, test } from "bun:test";
import { arb, forAll } from "./pbt-engine.mjs";
import { cn } from "../src/cn.ts";
import {
  colorModes,
  colors,
  createNeobrutalismTheme,
  defaultPalette,
  getPalette,
} from "../src/theme-config.ts";
import { extractPlainText } from "../src/internal/text.ts";
import {
  computeHiddenHeight,
  DEFAULT_TOAST_TIMEOUT,
  detentHeight,
  mergeHandlers,
  mergeStyleProps,
  motionsEqual,
  normalizeToastInput,
  popupStartStyle,
  PRESS_TRANSITION_STYLE,
  resolveDescribedBy,
  resolveFieldControlValues,
  sameDetent,
  synthesizeAccessibilityLabel,
  toBaseTimeout,
} from "../src/internal/pure-helpers.ts";
import {
  calendarWeekdayColumn,
  computeCalendarCellWidth,
  computeCalendarIdealWidth,
  computeOtpGroupCounts,
  indicatorBorderClass,
  nearestOffset,
  normalizeFirstDayOfWeek,
  normalizeNumberOfMonths,
  normalizeOtpGroupCount,
  normalizeProgressPercentage,
  rtlPageMap,
} from "../src/internal/geometry.ts";
import {
  clampPage,
  dedupeKeys,
  defaultCompareValues,
  defaultGetRowKey,
  normalizePageSize,
  readRowField,
  resolveRowKeyWith,
} from "../src/internal/datatable-logic.ts";
import {
  collectFormErrors,
  collectSchemaErrors,
  isPromiseLike,
  normalizeMessage,
} from "../src/internal/form-logic.ts";
import {
  classifyComponentClass,
  cleanUtility,
  detectRawToken,
  isMarginClass,
  isOrderClass,
  isRowSpanClass,
  isRowStartClass,
  splitClasses,
} from "../lint/class-classifier.mjs";
import { COMPONENT_EXPORTS } from "../lint/component-metadata.mjs";
import oxlintPlugin from "../lint/oxlint-plugin.mjs";
import { scanTsxSource } from "../lint/tsx-scanner.mjs";
import { stripBase, withBase, withTrailingSlash } from "../website/src/lib/url.ts";
import {
  appearances,
  defaultStyling,
  fonts,
  headings,
  normalizeStyling,
  offsets,
  radii,
  stylingOverrides,
  textWeights,
} from "../examples/docs/styling/settings.ts";
import { preserveAnimatedSnapping } from "../website/src/lib/native-preview.ts";

const root = path.resolve(import.meta.dir, "..");
const styleObjArb = arb.maybe(arb.record({ opacity: arb.finiteFloat(0, 1), marginTop: arb.int(0, 32) }), 0.35);

describe("Pure-logic historical bug PBT suite", () => {
  test("BUG-01: mergeStyleProps preserves undefined identity and override-last array ordering", () => {
    forAll("mergeStyleProps", [styleObjArb, styleObjArb], (base, override) => {
      const merged = mergeStyleProps(base, override);
      if (base === undefined) return merged === override;
      if (override === undefined) return merged === base;
      return Array.isArray(merged) && merged.length === 2 && merged[0] === base && merged[1] === override;
    }, { trials: 300 });
  });

  test("BUG-02: PRESS_TRANSITION_STYLE omits background-color/all and popupStartStyle stays finite per side", () => {
    expect(PRESS_TRANSITION_STYLE.transitionProperty).not.toContain("background-color");
    expect(PRESS_TRANSITION_STYLE.transitionProperty).not.toBe("all");
    forAll("popupStartStyle", [arb.oneOf(undefined, "top", "bottom", "left", "right", "unknown")], (side) => {
      const s = popupStartStyle(side);
      return (
        s.opacity === 0 &&
        Array.isArray(s.transform) &&
        s.transform.length === 2 &&
        s.transform[1].scale === 0.95 &&
        Object.values(s.transform[0]).every((n) => typeof n === "number" && Number.isFinite(n))
      );
    }, { trials: 100 });
  });

  test("BUG-03: extractPlainText is total over arbitrary nested JSX trees and matches trimmed string/number join", () => {
    const leafArb = arb.oneOf(null, undefined, false, true, "", "  ", "hi", " 42 ", 0, 7, -3, () => "lazy", () => { throw new Error("boom"); });
    const treeArb = arb.choose(leafArb, arb.array(leafArb, 5), arb.array(arb.array(leafArb, 3), 3));
    forAll("extractPlainText", [treeArb], (tree) => {
      const a = extractPlainText(tree);
      const b = extractPlainText(tree);
      return a === b && (a === undefined || (typeof a === "string" && a.length > 0 && a === a.trim()));
    }, { trials: 300 });
  });

  test("BUG-04: cn drops falsy values, flattens arbitrarily nested arrays/objects, and preserves token order", () => {
    const token = arb.oneOf("", " ", "px-4", "py-2", "bg-primary", "text-sm", "flex-1");
    const classObj = arb.record({ "px-4": arb.bool(), "py-2": arb.bool(), hidden: arb.oneOf(true, false, undefined, null) });
    const item = arb.choose(token, arb.const(false), arb.const(null), arb.const(undefined), classObj, arb.array(token, 4));
    forAll("cn equivalence & associativity", [arb.array(item, 6), arb.array(item, 6)], (a, b) => {
      const joined = cn(...a, ...b);
      const nested = cn(a, b);
      const twoStep = [cn(...a), cn(...b)].filter(Boolean).join(" ");
      return joined === nested && joined === twoStep && !joined.includes("undefined") && !joined.includes("false");
    }, { trials: 300 });
  });

  test("BUG-05 & BUG-29: theme-config handles all 30 palettes, invalid modes, non-finite overrides, light/dark token parity, and fresh clones", () => {
    const radiusArb = arb.oneOf(undefined, 0, -0, -10, 5, 12, NaN, Infinity, -Infinity, "8px");
    const offsetArb = arb.oneOf(undefined, 0, -0, -4, 4, NaN, Infinity, -Infinity);
    forAll(
      "createNeobrutalismTheme invariants",
      [arb.oneOf("monochromatic", "duotone", "invalid", "__proto__"), arb.string(10), radiusArb, offsetArb, offsetArb],
      (mode, name, radius, shadowX, shadowY) => {
        const lookedUp = getPalette(mode, name);
        const palette = lookedUp ?? defaultPalette;
        const themeA = createNeobrutalismTheme(palette);
        const themeB = createNeobrutalismTheme(palette, { radius, shadowX, shadowY });
        themeA.cssVars.light.main = "#DEAD00";
        const fresh = createNeobrutalismTheme(palette);
        const sx = themeB.cssVars.theme["box-shadow-x"];
        const rsx = themeB.cssVars.theme["reverse-box-shadow-x"];
        const lightKeys = Object.keys(themeB.cssVars.light).sort();
        const darkKeys = Object.keys(themeB.cssVars.dark).sort();
        return (
          fresh.cssVars.light.main === palette.main &&
          JSON.stringify(lightKeys) === JSON.stringify(darkKeys) &&
          themeB.cssVars.light !== themeB.cssVars.dark &&
          themeB.cssVars.light.primary === palette.main &&
          themeB.cssVars.light.main === palette.main &&
          themeB.cssVars.light.background === palette.bg &&
          themeB.cssVars.dark["secondary-background"] === "#212121" &&
          themeB.cssVars.dark.foreground === "#E6E6E6" &&
          themeB.cssVars.dark.ring === "#E6E6E6" &&
          themeB.cssVars.dark.main === palette.main &&
          typeof themeB.cssVars.dark.background === "string" &&
          themeB.cssVars.dark.background.startsWith("hsl(") &&
          !String(themeB.cssVars.theme.radius).startsWith("-") &&
          !String(sx).includes("NaN") &&
          !String(sx).includes("Infinity") &&
          sx !== "-0px" &&
          rsx !== "-0px"
        );
      },
      { trials: 250 },
    );
  });

  test("BUG-09: resolveDescribedBy prioritizes error over description and resolveFieldControlValues prioritizes explicit props", () => {
    const refArb = arb.oneOf(undefined, null, "err-ref", "desc-ref");
    forAll("Field control precedence", [arb.oneOf(undefined, true, false), arb.oneOf(undefined, true, false), refArb, refArb], (ei, ci, ed, cd) => {
      const res = resolveFieldControlValues(ei, ed, ci, cd);
      const errFirst = resolveDescribedBy(ed ?? undefined, cd ?? undefined);
      return (
        res.invalid === (ei !== undefined ? ei : ci) &&
        res.describedBy === (ed !== undefined ? ed : cd) &&
        errFirst === ((ed ?? undefined) ?? (cd ?? undefined) ?? null)
      );
    }, { trials: 150 });
  });

  test("BUG-11: computeOtpGroupCounts partitions slot length into >=1 balanced groups summing to safeLen", () => {
    forAll("OTP group partition", [arb.float(), arb.float()], (length, groups) => {
      const counts = computeOtpGroupCounts(length, groups);
      const safeLen = Number.isFinite(length) && length >= 1 ? Math.min(128, Math.trunc(length)) : 1;
      const safeGroups = normalizeOtpGroupCount(safeLen, groups);
      const sum = counts.reduce((acc, n) => acc + n, 0);
      const max = Math.max(...counts);
      const min = Math.min(...counts);
      return (
        counts.length === safeGroups &&
        counts.length <= safeLen &&
        counts.every((n) => Number.isInteger(n) && n >= 1) &&
        sum === safeLen &&
        max - min <= 1
      );
    }, { trials: 300 });
  });

  test("BUG-12: form error collectors handle prototype keys, root path '', blanks, and Promise detection safely", () => {
    const pathKeyArb = arb.oneOf("__proto__", "constructor", "toString", "email", "name", 0);
    const issueArb = arb.record({
      message: arb.oneOf("Required", "  Invalid  ", "", "   ", null, 123),
      path: arb.oneOf(undefined, [], [pathKeyArb], [{ key: pathKeyArb }, "sub"]),
    });
    forAll("collectSchemaErrors & collectFormErrors", [arb.array(issueArb, 6), arb.array(arb.oneOf("required", "   ", "", null), 4)], (issues, vals) => {
      const res = collectSchemaErrors({ issues });
      expect(typeof Object.prototype.toString).toBe("function");
      const hasFirstBlankRoot = issues.some((i) => (!i.path || i.path.length === 0) && typeof i.message === "string" && i.message.trim().length > 0);
      const keys = Object.keys(res);
      const allTrimmed = keys.every((k) => Object.hasOwn(res, k) && res[k].length > 0 && res[k] === res[k].trim());
      const formErr = collectFormErrors(Object.fromEntries(vals.map((v, i) => [`k${i}`, v])));
      const formClean = Object.values(formErr).every((v) => typeof v === "string" && v.length > 0 && normalizeMessage(v) === v);
      expect(isPromiseLike({ then: () => {} })).toBe(true);
      expect(isPromiseLike(null)).toBe(false);
      return allTrimmed && formClean && (!hasFirstBlankRoot || Object.hasOwn(res, ""));
    }, { trials: 250 });
  });

  test("BUG-14: mergeHandlers composes callbacks cleanly without losing undefined shortcutting", () => {
    forAll("mergeHandlers", [arb.bool(), arb.bool()], (hasA, hasB) => {
      const log = [];
      const a = hasA ? (x) => log.push(`a:${x}`) : undefined;
      const b = hasB ? (x) => log.push(`b:${x}`) : undefined;
      const merged = mergeHandlers(a, b);
      if (!hasA && !hasB) return merged === undefined;
      merged?.(42);
      const expected = [...(hasA ? ["a:42"] : []), ...(hasB ? ["b:42"] : [])];
      return JSON.stringify(log) === JSON.stringify(expected);
    }, { trials: 100 });
  });

  test("BUG-17: detentHeight, sameDetent, and computeHiddenHeight are total, non-negative, and zeroed with keyboard", () => {
    const detentArb = arb.oneOf(
      "medium",
      "large",
      { fraction: 0.4 },
      { fraction: 0.8 },
      { height: 240 },
      { height: NaN },
      { fraction: -1 },
    );
    forAll("modal detent geometry", [arb.array(detentArb, 4), detentArb, arb.float(), arb.float(), arb.float(), arb.float()], (detents, selected, screen, inset, measured, keyboardHeight) => {
      const hidden = computeHiddenHeight({ detents, selected, screen, inset, measured, keyboardHeight });
      const dh = detentHeight(selected, screen, Math.max(0, Number.isFinite(screen) ? screen : 0));
      const reflexive = sameDetent(selected, selected);
      if (keyboardHeight > 0 && hidden !== 0) return false;
      if (detents.length === 0 && hidden !== 0) return false;
      return Number.isFinite(hidden) && hidden >= 0 && Number.isFinite(dh) && dh >= 0 && reflexive;
    }, { trials: 300 });
  });

  test("BUG-18: toast-manager pure helpers safely normalize timeouts, inputs, motions, and screen-reader labels", () => {
    const motionArb = arb.maybe(arb.record({
      duration: arb.oneOf(undefined, 0, 200, 400),
      exitDuration: arb.oneOf(undefined, 0, 150, 200),
      collapsedPeek: arb.oneOf(undefined, 8, 12),
    }), 0.3);
    forAll("Toast pure helpers", [arb.float(), arb.oneOf("Saved", "   ", ""), arb.maybe(arb.string(10), 0.3), motionArb, motionArb], (timeout, title, desc, m1, m2) => {
      const t = toBaseTimeout(timeout);
      const timeoutValid =
        (timeout === null || timeout === undefined || timeout === Infinity) ? t === null
          : Number.isNaN(timeout) ? t === DEFAULT_TOAST_TIMEOUT
            : timeout <= 0 ? t === 0 : t === timeout;
      const normalized = normalizeToastInput({ title, description: desc, timeout }, "loading", 4000);
      const loadingInf = toBaseTimeout(normalized.timeout) === (Number.isNaN(timeout) ? DEFAULT_TOAST_TIMEOUT : timeout <= 0 ? 0 : (timeout === Infinity ? null : timeout));
      const eqRefl = motionsEqual(m1, m1);
      const eqSym = motionsEqual(m1, m2) === motionsEqual(m2, m1);
      const label = synthesizeAccessibilityLabel({ id: "1", variant: "info", title, description: desc });
      const explicitLabel = synthesizeAccessibilityLabel({ id: "2", variant: "info", title, accessibilityLabel: "Override" });
      return timeoutValid && loadingInf && eqRefl && eqSym && explicitLabel === "Override" && (label === undefined || typeof label === "string");
    }, { trials: 300 });
  });

  test("BUG-19: normalizeProgressPercentage stays in [0, 100] even at +/-1e308 extremes and indicatorBorderClass matches open interior", () => {
    forAll("Progress clamping", [arb.float(), arb.float(), arb.float(), arb.bool()], (val, min, max, indet) => {
      const pct = normalizeProgressPercentage(val, min, max);
      const border = indicatorBorderClass(pct, indet);
      const expectedBorder = indet || (pct > 0 && pct < 100) ? "border-r-2 border-border" : "";
      return Number.isFinite(pct) && pct >= 0 && pct <= 100 && border === expectedBorder;
    }, { trials: 400 });
  });

  test("BUG-20: nearestOffset and rtlPageMap remain bounded and invert uniform non-looping layouts", () => {
    forAll("Carousel RTL geometry", [arb.int(0, 8), arb.int(80, 320), arb.int(120, 640), arb.bool()], (count, slideW, viewport, looping) => {
      const frames = Array.from({ length: count }, (_, i) => ({ start: i * slideW, width: slideW }));
      const map = rtlPageMap(frames, viewport, looping);
      const offsets = frames.map((f) => f.start);
      const idx = nearestOffset(offsets, viewport / 2, count > 0 ? count * slideW : 0);
      if (count === 0) return map.toPhysical.length === 0 && map.toLogical.length === 0 && idx === 0;
      return (
        map.toPhysical.length === count &&
        map.toLogical.length === count &&
        idx >= 0 && idx < count &&
        map.toPhysical.every((i) => i >= 0 && i < count) &&
        map.toLogical.every((i) => i >= 0 && i < count)
      );
    }, { trials: 250 });
  });

  test("BUG-21: Calendar math bounds weekday column in 0..6, month count >=1, cell width in [1,36], and non-overlapping width", () => {
    forAll("Calendar geometry", [arb.float(), arb.int(1, 31), arb.int(1, 12), arb.float(), arb.float()], (firstDay, day, month, months, width) => {
      const iso = `2026-${String(month).padStart(2, "0")}-${String(Math.min(28, day)).padStart(2, "0")}`;
      const col = calendarWeekdayColumn(iso, firstDay);
      const fd = normalizeFirstDayOfWeek(firstDay);
      const nMonths = normalizeNumberOfMonths(months);
      const idealW = computeCalendarIdealWidth(months);
      const cellW = computeCalendarCellWidth(width);
      return (
        fd >= 0 && fd <= 6 &&
        col >= 0 && col <= 6 &&
        nMonths >= 1 &&
        idealW >= nMonths * 7 * 36 + (nMonths - 1) * 8 + 28 &&
        cellW >= 1 && cellW <= 36
      );
    }, { trials: 300 });
  });

  test("BUG-26: DataTable comparator satisfies strict weak ordering (irreflexive, antisymmetric, transitive) and key/page helpers stay safe", () => {
    const valArb = arb.oneOf(
      undefined, null, NaN, -Infinity, Infinity, -0, 0, 1, 2, -5,
      false, true, "", "alpha", "beta", new Date(0), new Date(1000), new Date(NaN), { label: "x" },
    );
    const sign = (n) => (n < 0 ? -1 : n > 0 ? 1 : 0);
    forAll("DataTable strict weak ordering", [valArb, valArb, valArb], (a, b, c) => {
      if (defaultCompareValues(a, a) !== 0) return false;
      const ab = sign(defaultCompareValues(a, b));
      const ba = sign(defaultCompareValues(b, a));
      if (ab !== -ba) return false;
      const bc = sign(defaultCompareValues(b, c));
      const ac = sign(defaultCompareValues(a, c));
      if (ab < 0 && bc <= 0 && !(ac < 0)) return false;
      if (ab === 0 && bc !== ac) return false;
      return true;
    }, { trials: 400 });

    forAll("DataTable keys & paging", [arb.ident(), arb.oneOf(undefined, "", 0, "id-1"), arb.float(), arb.float(), arb.array(arb.ident(), 8)], (field, idVal, rawPage, rawSize, keys) => {
      const row = { [field]: "val" };
      if (idVal !== undefined) row.id = idVal;
      const key = resolveRowKeyWith(row, 3);
      const page = clampPage(rawPage, 5);
      const size = normalizePageSize(rawSize, 10);
      const deduped = dedupeKeys(keys);
      const deduped2 = dedupeKeys(deduped);
      const expectedRead = field === "id" && idVal !== undefined ? idVal : "val";
      expect(defaultGetRowKey(null, 2)).toBe("2");
      return (
        typeof key === "string" &&
        readRowField(row, field, 0) === expectedRead &&
        page >= 1 && page <= 5 &&
        Number.isInteger(size) && size >= 1 &&
        new Set(deduped).size === deduped.length &&
        JSON.stringify(deduped) === JSON.stringify(deduped2)
      );
    }, { trials: 250 });
  });

  test("BUG-30: lint scanner & classifier are crash-free on malformed TSX, unbalanced brackets, trailing !, generics, and match oxlint-plugin", () => {
    const classSnippetArb = arb.array(arb.oneOf(
      "px-4", "mt-2!", "!bg-red-500", "hover:bg-[rgb(1,2,3)]", "w-[calc(100%-2px", "shadow-md", "rounded-lg", "order-1", "transition-all", "flex-1",
    ), 5);
    const codeArb = arb.record({
      classes: classSnippetArb,
      generic: arb.oneOf("<DataTable<Row> class=\"w-full\" />", "<Button class=\"bg-red-500\" />", "function f<T extends Record<string, any>>(x: T) { return x; }"),
      hasClassName: arb.bool(),
    });
    forAll("lint fuzz robustness", [codeArb], ({ classes, generic, hasClassName }) => {
      const clsStr = classes.join(" ");
      const tsx = [
        'import { Button, DataTable } from "nsh-neobrutalism";',
        `import { Dialog } from "nsh/base";`,
        "// comment with <Button bg-red-500 />",
        "const re = /<Card class=\"bg-red-500\">/g;",
        `export function Demo() { return (<View>${generic}<Button ${hasClassName ? "className" : "class"}="${clsStr}">Go</Button></View>); }`,
      ].join("\n");
      const diags = scanTsxSource(tsx, "Fuzz.tsx");
      const tokens = splitClasses(clsStr);
      for (const tok of tokens) {
        const cleaned = cleanUtility(tok);
        const clsResult = classifyComponentClass(tok);
        expect(typeof clsResult.allowed).toBe("boolean");
        expect(typeof isMarginClass(tok)).toBe("boolean");
        expect(typeof isOrderClass(tok)).toBe("boolean");
        expect(typeof isRowStartClass(tok)).toBe("boolean");
        expect(typeof isRowSpanClass(tok)).toBe("boolean");
        if (cleaned === "shadow-md" || cleaned === "bg-red-500") {
          expect(detectRawToken(tok)).not.toBeNull();
        }
      }
      return Array.isArray(diags) && diags.some((d) => d.ruleId === "nsh-neobrutalism/no-raw-base-import");
    }, { trials: 150 });

    // Confirm oxlint-plugin rules exist and agree on wrapped imports & transparent JSX list spacing
    expect(Object.keys(oxlintPlugin.rules).sort()).toEqual([
      "icon-button-needs-label",
      "no-classname-prop",
      "no-list-child-spacing",
      "no-nsh-pitfalls",
      "no-raw-base-import",
      "no-raw-tokens",
      "no-restyle",
    ]);
  });

  test("BUG-31: website URL helpers normalize trailing slashes idempotently and astro sitemap excludes /docs/nsh/ and root", () => {
    const segArb = arb.oneOf("docs", "button", "data-table", "styling", "guide.html", "llms.txt");
    forAll("url helpers", [segArb, arb.maybe(arb.const("tab=code"), 0.5), arb.maybe(arb.const("preview"), 0.5)], (seg, query, hash) => {
      const pathStr = `/${seg}${query ? `?${query}` : ""}${hash ? `#${hash}` : ""}`;
      const once = withTrailingSlash(pathStr);
      const twice = withTrailingSlash(once);
      const base = withBase(pathStr);
      const stripped = stripBase(base);
      const extOk = seg.includes(".") ? !once.split(/[?#]/)[0].endsWith("/") : once.split(/[?#]/)[0].endsWith("/");
      return once === twice && extOk && stripped.startsWith("/");
    }, { trials: 150 });

    const astroCfg = fs.readFileSync(path.join(root, "website/astro.config.mjs"), "utf8");
    expect(astroCfg).toContain('!pathname.includes("/docs/nsh/")');
  });

  test("BUG-32: normalizeStyling sanitizes arbitrary corrupted localStorage inputs without mutating defaultStyling", () => {
    const allowedColors = new Set([
      ...colors.monochromatic.map((p) => p.name),
      ...colors.duotone.map((p) => p.name),
    ]);
    const allowedFonts = new Set(fonts.map((f) => f.name));
    const badInputArb = arb.oneOf(
      null,
      undefined,
      "corrupted-json",
      42,
      [],
      { mode: "invalid", color: "neon", radius: -0, shadowX: NaN, shadowY: Infinity, heading: 999, base: 100 },
      { mode: "duotone", color: "blue", radius: 10, shadowX: -2, shadowY: 0, font: "Inter", heading: 800, base: 600 },
      { mode: "monochromatic", color: "__proto__", radius: "5px", shadowX: -0, shadowY: -4 },
      { appearance: "dark", mode: "duotone", color: "sky" },
      { appearance: "bogus", mode: "monochromatic", color: "blue" },
    );
    forAll("normalizeStyling total sanitization", [badInputArb], (input) => {
      const out = normalizeStyling(input);
      const ov = stylingOverrides(out);
      return (
        appearances.includes(out.appearance) &&
        colorModes.some((m) => m.value === out.mode) &&
        allowedColors.has(out.color) &&
        allowedFonts.has(out.font) &&
        radii.includes(out.radius) &&
        offsets.includes(out.shadowX) &&
        offsets.includes(out.shadowY) &&
        headings.includes(out.heading) &&
        textWeights.includes(out.base) &&
        !Object.is(out.radius, -0) &&
        !Object.is(out.shadowX, -0) &&
        !Object.is(out.shadowY, -0) &&
        typeof ov.fontSans === "string" &&
        out !== defaultStyling
      );
    }, { trials: 150 });
  });

  test("BUG-33: preserveAnimatedSnapping temporarily disables snap during scroll animation and restores exact [value, priority]", () => {
    function makeMockElement(isSnap, initialVal, initialPrio) {
      let val = initialVal;
      let prio = initialPrio;
      return {
        matches: (sel) => isSnap && sel.includes(".nsh-snap-"),
        style: {
          getPropertyValue: (prop) => (prop === "scroll-snap-type" ? val : ""),
          getPropertyPriority: (prop) => (prop === "scroll-snap-type" ? prio : ""),
          setProperty: (prop, v, p = "") => {
            if (prop === "scroll-snap-type") {
              val = v;
              prio = p;
            }
          },
        },
        snapshot: () => [val, prio],
      };
    }

    forAll("preserveAnimatedSnapping sequence", [arb.bool(), arb.oneOf("", "x mandatory", "y proximity"), arb.oneOf("", "important"), arb.int(1, 5)], (isSnap, initVal, initPrio, repeats) => {
      const el = makeMockElement(isSnap, initVal, initPrio);
      let animCalls = 0;
      let endCalls = 0;
      const player = {
        runModule: async () => {},
        loadSides: async () => {},
        hostEvent: () => {},
        reset: () => {},
        animateScroll: () => { animCalls += 1; },
        endScrollAnimation: () => { endCalls += 1; },
      };
      preserveAnimatedSnapping(player);
      for (let i = 0; i < repeats; i += 1) {
        player.animateScroll(el, i * 10, 0);
        if (isSnap) {
          expect(el.snapshot()).toEqual(["none", "important"]);
        } else {
          expect(el.snapshot()).toEqual([initVal, initPrio]);
        }
      }
      player.endScrollAnimation(el, true);
      expect(animCalls).toBe(repeats);
      expect(endCalls).toBe(1);
      return JSON.stringify(el.snapshot()) === JSON.stringify([initVal, initPrio]);
    }, { trials: 150 });
  });

  test("BUG-34: docs-sources bijection & lint/component-metadata sync hold for all 53 components", () => {
    const nativeDir = path.join(root, "website/src/markdown/native");
    const samplesDir = path.join(root, "examples/docs/samples");
    const nshJson = JSON.parse(fs.readFileSync(path.join(root, "nsh.json"), "utf8"));
    const mdxSlugs = fs.readdirSync(nativeDir).filter((f) => f.endsWith(".mdx")).map((f) => f.slice(0, -4)).sort();
    const sampleSlugs = fs.readdirSync(samplesDir).filter((f) => fs.statSync(path.join(samplesDir, f)).isDirectory()).sort();
    expect(mdxSlugs).toEqual(sampleSlugs);

    const metadataModules = new Set(Object.values(COMPONENT_EXPORTS).map((e) => e.module));
    const componentSubpaths = Object.keys(nshJson.exports)
      .filter((k) => k !== "nsh-neobrutalism" && k !== "nsh-neobrutalism/cn" && k !== "nsh-neobrutalism/theme");
    expect(componentSubpaths.length).toBe(53);
    for (const sub of componentSubpaths) {
      expect(metadataModules.has(sub)).toBe(true);
    }
  });
});
