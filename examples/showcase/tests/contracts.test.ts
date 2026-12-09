import { token } from "nsh";
import { expect, test } from "nsh/test";
import canonicalTheme from "../../../theme.json";
import * as rootBarrel from "nsh-neobrutalism";
import { alertVariants } from "nsh-neobrutalism/alert";
import { badgeVariants } from "nsh-neobrutalism/badge";
import { buttonVariants } from "nsh-neobrutalism/button";
import { emptyMediaVariants } from "nsh-neobrutalism/empty";
import { cn, type ClassValue } from "nsh-neobrutalism/cn";
import { Select as SubpathSelect } from "nsh-neobrutalism/select";
import { tabsListVariants } from "nsh-neobrutalism/tabs";
import {
  applyPalette,
  applyTheme,
  colors,
  createNeobrutalismTheme,
  defaultPalette,
  type ColorMode,
  type Palette,
  type PaletteInput,
  type ThemeOverrides,
} from "nsh-neobrutalism/theme";

test("cn merges strings, falsy values, conditional maps, and nested arrays in order", () => {
  const inputs: ClassValue[] = [
    "px-4",
    false,
    null,
    undefined,
    "",
    "   ",
    { "bg-primary": true, "bg-secondary": false, hidden: undefined },
    ["rounded-(--radius)", ["border-2", { "border-border": true }]],
    "px-8",
  ];

  expect(cn(...inputs)).toBe(
    "px-4 bg-primary rounded-(--radius) border-2 border-border px-8",
  );
  expect(cn()).toBe("");
});

test("createNeobrutalismTheme defaults to blue, dual-writes NSH & Neobrutalism tokens, and mirrors dark", () => {
  const theme = createNeobrutalismTheme();
  const { cssVars } = theme;

  expect(cssVars.theme?.radius).toBe("5px");
  expect(cssVars.theme?.["radius-base"]).toBe("5px");
  expect(cssVars.theme?.["box-shadow-x"]).toBe("4px");
  expect(cssVars.theme?.["box-shadow-y"]).toBe("4px");
  expect(cssVars.theme?.["reverse-box-shadow-x"]).toBe("-4px");
  expect(cssVars.theme?.["reverse-box-shadow-y"]).toBe("-4px");

  // Built-in NSH slots + upstream Neobrutalism aliases
  expect(cssVars.light?.primary).toBe(defaultPalette.main);
  expect(cssVars.light?.main).toBe(defaultPalette.main);
  expect(cssVars.light?.background).toBe(defaultPalette.bg);
  expect(cssVars.light?.secondary).toBe("#FFFFFF");
  expect(cssVars.light?.["secondary-background"]).toBe("#FFFFFF");
  expect(cssVars.light?.border).toBe("#000000");
  expect(cssVars.light?.ring).toBe("#000000");
  expect(cssVars.light?.overlay).toBe("rgba(0, 0, 0, 0.8)");

  // Light mirrored into dark
  expect(cssVars.dark).toEqual(cssVars.light);
  expect(cssVars.dark).not.toBe(cssVars.light);
});

test("createNeobrutalismTheme fills PaletteInput default charts and normalizes ThemeOverrides", () => {
  const custom: PaletteInput = {
    main: "#FF6B00",
    bg: "#FFF4E6",
  };
  const overrides: ThemeOverrides = {
    radius: 10,
    border: "#1A1A1A",
    foreground: "#111111",
    mainForeground: "#FFFFFF",
    secondaryBackground: "#FAF5EE",
    overlay: "rgba(10, 10, 10, 0.75)",
    destructive: "#D92D20",
    fontSans: "Inter, sans-serif",
    fontMono: "JetBrains Mono, monospace",
  };

  const theme = createNeobrutalismTheme(custom, overrides);
  expect(theme.cssVars.theme?.radius).toBe("10px");
  expect(theme.cssVars.theme?.["radius-base"]).toBe("10px");
  expect(theme.cssVars.theme?.["font-sans"]).toBe("Inter, sans-serif");
  expect(theme.cssVars.theme?.["font-mono"]).toBe("JetBrains Mono, monospace");

  expect(theme.cssVars.light?.main).toBe("#FF6B00");
  expect(theme.cssVars.light?.primary).toBe("#FF6B00");
  expect(theme.cssVars.light?.background).toBe("#FFF4E6");
  expect(theme.cssVars.light?.["chart-1"]).toBe(defaultPalette.chart1);
  expect(theme.cssVars.light?.["chart-5"]).toBe(defaultPalette.chart5);
  expect(theme.cssVars.light?.border).toBe("#1A1A1A");
  expect(theme.cssVars.light?.ring).toBe("#1A1A1A");
  expect(theme.cssVars.light?.input).toBe("#1A1A1A");
  expect(theme.cssVars.light?.["chart-active-dot"]).toBe("#1A1A1A");
  expect(theme.cssVars.light?.foreground).toBe("#111111");
  expect(theme.cssVars.light?.["main-foreground"]).toBe("#FFFFFF");
  expect(theme.cssVars.light?.["primary-foreground"]).toBe("#FFFFFF");
  expect(theme.cssVars.light?.["secondary-background"]).toBe("#FAF5EE");
  expect(theme.cssVars.light?.secondary).toBe("#FAF5EE");
  expect(theme.cssVars.light?.overlay).toBe("rgba(10, 10, 10, 0.75)");
  expect(theme.cssVars.light?.destructive).toBe("#D92D20");
});

test("applyPalette() defaults to blue/monochromatic, covers all 30 palettes, and applyTheme accepts custom input", () => {
  const zeroArg: Palette | undefined = applyPalette();
  expect(zeroArg?.name).toBe("blue");
  expect(applyPalette("nonexistent-palette")).toBeUndefined();

  expect(colors.monochromatic.length).toBe(17);
  expect(colors.duotone.length).toBe(13);

  for (const mode of ["monochromatic", "duotone"] as ColorMode[]) {
    for (const p of colors[mode]) {
      const applied = applyPalette(p.name, mode);
      expect(applied).toEqual(p);
    }
  }

  const appliedCustom = applyTheme(
    { main: "#22C55E", bg: "#DCFCE7" },
    { radius: 8, fontSans: "Inter, sans-serif", fontMono: "JetBrains Mono, monospace" },
  );
  expect(appliedCustom.cssVars.theme?.radius).toBe("8px");
  expect(appliedCustom.cssVars.light?.primary).toBe("#22C55E");
  expect(token("main")).toBe("#22c55eff");
  expect(token("secondary-background")).toBe("#ffffffff");
  expect(token("radius-base")).toBe(8);
  expect(token("font-sans")).toBe("Inter");
  expect(token("font-mono")).toBe("JetBrains Mono");
});

test("canonical root theme.json matches createNeobrutalismTheme() key-for-key and value-for-value", () => {
  expect(canonicalTheme).toEqual(createNeobrutalismTheme());
});

test("root barrel exports v0.1 foundation symbols without re-exporting icons", () => {
  expect(typeof rootBarrel.cn).toBe("function");
  expect(typeof rootBarrel.applyPalette).toBe("function");
  expect(typeof rootBarrel.applyTheme).toBe("function");
  expect(typeof rootBarrel.createNeobrutalismTheme).toBe("function");
  expect(typeof rootBarrel.getPalette).toBe("function");
  expect(typeof rootBarrel.Button).toBe("function");
  expect(typeof rootBarrel.buttonVariants).toBe("function");
  expect(typeof rootBarrel.Alert).toBe("function");
  expect(typeof rootBarrel.AlertTitle).toBe("function");
  expect(typeof rootBarrel.AlertDescription).toBe("function");
  expect(typeof rootBarrel.alertVariants).toBe("function");
  expect(typeof rootBarrel.Badge).toBe("function");
  expect(typeof rootBarrel.badgeVariants).toBe("function");
  expect(typeof rootBarrel.Skeleton).toBe("function");
  expect(typeof rootBarrel.Card).toBe("function");
  expect(typeof rootBarrel.CardHeader).toBe("function");
  expect(typeof rootBarrel.CardTitle).toBe("function");
  expect(typeof rootBarrel.CardDescription).toBe("function");
  expect(typeof rootBarrel.CardAction).toBe("function");
  expect(typeof rootBarrel.CardContent).toBe("function");
  expect(typeof rootBarrel.CardFooter).toBe("function");
  expect(typeof rootBarrel.Checkbox).toBe("function");
  expect(typeof rootBarrel.Empty).toBe("function");
  expect(typeof rootBarrel.EmptyHeader).toBe("function");
  expect(typeof rootBarrel.EmptyMedia).toBe("function");
  expect(typeof rootBarrel.EmptyTitle).toBe("function");
  expect(typeof rootBarrel.EmptyDescription).toBe("function");
  expect(typeof rootBarrel.EmptyContent).toBe("function");
  expect(typeof rootBarrel.emptyMediaVariants).toBe("function");
  expect(typeof rootBarrel.ImageCard).toBe("function");
  expect(typeof rootBarrel.Input).toBe("function");
  expect(typeof rootBarrel.Kbd).toBe("function");
  expect(typeof rootBarrel.KbdGroup).toBe("function");
  expect(typeof rootBarrel.Label).toBe("function");
  expect(typeof rootBarrel.Progress).toBe("function");
  expect(typeof rootBarrel.ProgressTrack).toBe("function");
  expect(typeof rootBarrel.ProgressIndicator).toBe("function");
  expect(typeof rootBarrel.ProgressLabel).toBe("function");
  expect(typeof rootBarrel.ProgressValue).toBe("function");
  expect(typeof rootBarrel.RadioGroup).toBe("function");
  expect(typeof rootBarrel.RadioGroupItem).toBe("function");
  expect(typeof rootBarrel.Select).toBe("function");
  expect(rootBarrel.Select).toBe(SubpathSelect);
  expect(typeof rootBarrel.Slider).toBe("function");
  expect(typeof rootBarrel.Switch).toBe("function");
  expect(typeof rootBarrel.Tabs).toBe("function");
  expect(typeof rootBarrel.TabsList).toBe("function");
  expect(typeof rootBarrel.TabsTrigger).toBe("function");
  expect(typeof rootBarrel.TabsContent).toBe("function");
  expect(typeof rootBarrel.tabsListVariants).toBe("function");
  expect(typeof rootBarrel.Textarea).toBe("function");
  expect("Icon" in rootBarrel).toBe(false);
});

test("buttonVariants uses zero-warning built-in tokens, ring-offset-2, and no transition-all", () => {
  const def = buttonVariants();
  expect(def).not.toContain("transition-all");
  expect(def).not.toContain("bg-main");
  expect(def).not.toContain("rounded-(--radius-base)");
  expect(def).not.toContain("#000000");
  expect(def).toContain("bg-primary");
  expect(def).toContain("text-primary-foreground");
  expect(def).toContain("rounded-(--radius)");
  expect(def).toContain("shadow-[4px_4px_0_0_var(--border)]");
  expect(def).toContain("focus-visible:ring-2");
  expect(def).toContain("focus-visible:ring-ring");
  expect(def).toContain("focus-visible:ring-offset-2");

  const neutral = buttonVariants({ variant: "neutral", class: "px-10" });
  expect(neutral).not.toContain("bg-secondary-background");
  expect(neutral).toContain("bg-secondary");
  expect(neutral.endsWith("px-10")).toBe(true);
});

test("alertVariants and badgeVariants use zero-warning built-in tokens, ring-offset-2 when interactive, and no transition-all", () => {
  const alertDef = alertVariants();
  expect(alertDef).not.toContain("transition-all");
  expect(alertDef).not.toContain("bg-main");
  expect(alertDef).not.toContain("rounded-(--radius-base)");
  expect(alertDef).toContain("bg-primary");
  expect(alertDef).toContain("text-primary-foreground");
  expect(alertDef).toContain("rounded-(--radius)");
  expect(alertDef).toContain("shadow-[4px_4px_0_0_var(--border)]");

  const alertDestructive = alertVariants({ variant: "destructive", class: "mt-2" });
  expect(alertDestructive).toContain("bg-destructive");
  expect(alertDestructive).toContain("text-foreground");
  expect(alertDestructive).not.toContain("text-destructive-foreground");
  expect(alertDestructive.endsWith("mt-2")).toBe(true);

  const badgeStatic = badgeVariants();
  expect(badgeStatic).not.toContain("transition-all");
  expect(badgeStatic).not.toContain("bg-main");
  expect(badgeStatic).toContain("bg-primary");
  expect(badgeStatic).toContain("text-primary-foreground");
  expect(badgeStatic).toContain("rounded-(--radius)");

  const badgeInteractive = badgeVariants({
    variant: "neutral",
    interactive: true,
    class: "px-4",
  });
  expect(badgeInteractive).toContain("bg-secondary");
  expect(badgeInteractive).toContain("text-foreground");
  expect(badgeInteractive).toContain("focus-visible:ring-2");
  expect(badgeInteractive).toContain("focus-visible:ring-ring");
  expect(badgeInteractive).toContain("focus-visible:ring-offset-2");
  expect(badgeInteractive.endsWith("px-4")).toBe(true);
});

test("emptyMediaVariants uses zero-warning built-in tokens, no transition-all, and forwards class last", () => {
  const def = emptyMediaVariants();
  expect(def).not.toContain("transition-all");
  expect(def).toContain("bg-transparent");

  const icon = emptyMediaVariants({ variant: "icon", class: "size-12" });
  expect(icon).not.toContain("transition-all");
  expect(icon).not.toContain("bg-main");
  expect(icon).not.toContain("#000000");
  expect(icon).toContain("bg-primary");
  expect(icon).toContain("text-primary-foreground");
  expect(icon).toContain("rounded-(--radius)");
  expect(icon).toContain("shadow-[4px_4px_0_0_var(--border)]");
  expect(icon.endsWith("size-12")).toBe(true);
});

test("tabsListVariants uses zero-warning built-in tokens, supports default/line & horizontal/vertical, and appends class last", () => {
  const def = tabsListVariants();
  expect(def).not.toContain("transition-all");
  expect(def).not.toContain("bg-main");
  expect(def).not.toContain("bg-secondary-background");
  expect(def).not.toContain("rounded-(--radius-base)");
  expect(def).not.toContain("#000000");
  expect(def).toContain("flex-row");
  expect(def).toContain("border-2");
  expect(def).toContain("border-border");
  expect(def).toContain("rounded-(--radius)");
  expect(def).toContain("bg-secondary");
  expect(def).toContain("p-1");

  const line = tabsListVariants({ variant: "line", orientation: "vertical", class: "gap-2" });
  expect(line).toContain("flex-col");
  expect(line).toContain("border-b-2");
  expect(line).toContain("border-border");
  expect(line).toContain("bg-transparent");
  expect(line.endsWith("gap-2")).toBe(true);
});
