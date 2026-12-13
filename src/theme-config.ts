export type ColorMode = "monochromatic" | "duotone";

export type MonochromaticColorName =
  | "red"
  | "orange"
  | "amber"
  | "yellow"
  | "lime"
  | "green"
  | "emerald"
  | "teal"
  | "cyan"
  | "sky"
  | "blue"
  | "indigo"
  | "violet"
  | "purple"
  | "fuchsia"
  | "pink"
  | "rose";

export type DuotoneColorName =
  | "red"
  | "orange"
  | "amber"
  | "yellow"
  | "lime"
  | "green"
  | "emerald"
  | "teal"
  | "cyan"
  | "sky"
  | "violet"
  | "fuchsia"
  | "rose";

/** Neobrutalism theme palette defining main, background, optional dark background, and chart colors. */
export type Palette = {
  name: string;
  main: string;
  bg: string;
  darkBg?: string;
  chart1: string;
  chart2: string;
  chart3: string;
  chart4: string;
  chart5: string;
};

/** Minimal custom palette input; omitted chart colors default to the blue palette. */
export type PaletteInput = {
  main: string;
  bg: string;
  darkBg?: string;
  name?: string;
  chart1?: string;
  chart2?: string;
  chart3?: string;
  chart4?: string;
  chart5?: string;
};

/** Optional global theme overrides applied on top of a palette. */
export type ThemeOverrides = {
  radius?: number | string;
  border?: string;
  foreground?: string;
  mainForeground?: string;
  secondaryBackground?: string;
  overlay?: string;
  destructive?: string;
  fontSans?: string;
  fontMono?: string;
  shadowX?: number;
  shadowY?: number;
  headingFontWeight?: number;
  baseFontWeight?: number;
  dark?: Partial<{
    background: string;
    secondaryBackground: string;
    main: string;
    foreground: string;
    mainForeground: string;
    border: string;
    ring: string;
    overlay: string;
    destructive: string;
    chartActiveDot: string;
  }>;
};

export const colorModes: { value: ColorMode; label: string }[] = [
  { value: "monochromatic", label: "Monochromatic" },
  { value: "duotone", label: "Duotone" },
];

export const DEFAULT_COLOR_MODE: ColorMode = "monochromatic";
export const DEFAULT_COLOR_NAME = "blue";

type PaletteTuple = readonly [string, string, string, string, string, string, string, string];

/** Derive a low-lightness (18% L) tinted Plan A dark canvas background from a light background color. */
export function deriveDarkBackground(bg: string): string {
  const s = bg.trim();
  const hsl = /^hsl\(\s*([0-9.]+)\s*,\s*([0-9.]+)%\s*,\s*([0-9.]+)%\s*\)$/i.exec(s);
  if (hsl) {
    const h = Math.round(Number(hsl[1])) % 360;
    const sat = Math.min(28, Math.round(Number(hsl[2]) * 0.28));
    return `hsl(${h < 0 ? h + 360 : h}, ${sat}%, 18%)`;
  }
  const hex = /^#([0-9a-f]{6})$/i.exec(s);
  if (hex) {
    const n = parseInt(hex[1], 16);
    const r = ((n >> 16) & 255) / 255;
    const g = ((n >> 8) & 255) / 255;
    const b = (n & 255) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const d = max - min;
    let h = 0;
    if (d > 0) {
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
      else if (max === g) h = ((b - r) / d + 2) * 60;
      else h = ((r - g) / d + 4) * 60;
    }
    const l = (max + min) / 2;
    const sat = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    return `hsl(${Math.round(h)}, ${Math.min(28, Math.round(sat * 100 * 0.28))}%, 18%)`;
  }
  return "#232933";
}

function expandPalettes(rows: readonly PaletteTuple[]): Palette[] {
  return rows.map(([name, main, bg, chart1, chart2, chart3, chart4, chart5]) => ({
    name,
    main,
    bg,
    darkBg: deriveDarkBackground(bg),
    chart1,
    chart2,
    chart3,
    chart4,
    chart5,
  }));
}

// Palettes ported from ekmas/neobrutalism-components (src/data/colors.ts).
const monochromatic: Palette[] = expandPalettes([
  ["red", "hsl(359, 100%, 69%)", "hsl(0, 100%, 94%)", "#FF6164", "#5294FF", "#FACC00", "#05E17A", "#7A83FF"],
  ["orange", "hsl(28, 100%, 51%)", "hsl(33, 100%, 92%)", "#FF7A05", "#0099FF", "#FFBF00", "#00D696", "#7A83FF"],
  ["amber", "hsl(45, 100%, 50%)", "hsl(48, 96%, 89%)", "#FFBF00", "#0099FF", "#FF7A05", "#00D696", "#7A83FF"],
  ["yellow", "hsl(49, 100%, 49%)", "hsl(54, 92%, 88%)", "#FACC00", "#7A83FF", "#FF4D50", "#00D696", "#0099FF"],
  ["lime", "hsl(84, 100%, 45%)", "hsl(84, 71%, 89%)", "#8AE500", "#0099FF", "#FF4D50", "#FACC00", "#7A83FF"],
  ["green", "hsl(152, 96%, 45%)", "hsl(142, 84%, 93%)", "#05E17A", "#FF7A05", "#0099FF", "#FFBF00", "#7A83FF"],
  ["emerald", "hsl(162, 100%, 42%)", "hsl(156, 84%, 90%)", "#00D696", "#7A83FF", "#FACC00", "#FF4D50", "#0099FF"],
  ["teal", "hsl(173, 100%, 42%)", "hsl(170, 82%, 89%)", "#00D6BD", "#0099FF", "#7A83FF", "#FF4D50", "#FACC00"],
  ["cyan", "hsl(190, 100%, 47%)", "hsl(190, 95%, 90%)", "#00C8F0", "#FF7A05", "#7A83FF", "#FF4D50", "#FACC00"],
  ["sky", "hsl(204, 100%, 50%)", "hsl(207, 89%, 93%)", "#0099FF", "#FF4D50", "#FACC00", "#05E17A", "#7A83FF"],
  ["blue", "hsl(217, 100%, 66%)", "hsl(214, 95%, 93%)", "#5294FF", "#FF4D50", "#FACC00", "#05E17A", "#7A83FF"],
  ["indigo", "hsl(236, 100%, 76%)", "hsl(236, 100%, 94%)", "#858DFF", "#FACC00", "#FF4D50", "#00D696", "#0099FF"],
  ["violet", "hsl(258, 100%, 76%)", "hsl(259, 94%, 95%)", "#A985FF", "#00D696", "#FACC00", "#FF4D50", "#0099FF"],
  ["purple", "hsl(276, 100%, 74%)", "hsl(270, 100%, 95%)", "#CA7AFF", "#FFBF00", "#00D696", "#FF7A05", "#0099FF"],
  ["fuchsia", "hsl(291, 100%, 71%)", "hsl(290, 100%, 95%)", "#E96BFF", "#FACC00", "#FF7A05", "#FF4D50", "#7A83FF"],
  ["pink", "hsl(332, 96%, 69%)", "hsl(327, 73%, 95%)", "#FC64AB", "#FACC00", "#FF7A05", "#FF4D50", "#7A83FF"],
  ["rose", "hsl(353, 100%, 70%)", "hsl(355, 100%, 94%)", "#FF6678", "#7A83FF", "#FACC00", "#00D696", "#5294FF"],
]);

const duotone: Palette[] = expandPalettes([
  ["red", "hsl(359, 100%, 69%)", "hsl(204, 100%, 80%)", "#FF6164", "#0099FF", "#FACC00", "#05E17A", "#7A83FF"],
  ["orange", "hsl(28, 100%, 51%)", "hsl(204, 100%, 80%)", "#FF7A05", "#0099FF", "#FFBF00", "#00D696", "#7A83FF"],
  ["amber", "hsl(45, 100%, 50%)", "hsl(28, 100%, 80%)", "#FFBF00", "#FF7A05", "#0099FF", "#00D696", "#7A83FF"],
  ["yellow", "hsl(49, 100%, 49%)", "hsl(236, 100%, 80%)", "#FACC00", "#7A83FF", "#FF4D50", "#00D696", "#0099FF"],
  ["lime", "hsl(84, 100%, 45%)", "hsl(204, 100%, 80%)", "#8AE500", "#0099FF", "#FF4D50", "#FACC00", "#7A83FF"],
  ["green", "hsl(152, 96%, 45%)", "hsl(28, 100%, 80%)", "#05E17A", "#FF7A05", "#0099FF", "#FFBF00", "#7A83FF"],
  ["emerald", "hsl(162, 100%, 42%)", "hsl(236, 100%, 80%)", "#00D696", "#7A83FF", "#FACC00", "#FF4D50", "#0099FF"],
  ["teal", "hsl(173, 100%, 42%)", "hsl(204, 100%, 80%)", "#00D6BD", "#0099FF", "#7A83FF", "#FF4D50", "#FACC00"],
  ["cyan", "hsl(190, 100%, 47%)", "hsl(28, 100%, 80%)", "#00C8F0", "#FF7A05", "#7A83FF", "#FF4D50", "#FACC00"],
  ["sky", "hsl(204, 100%, 50%)", "hsl(236, 100%, 80%)", "#0099FF", "#7A83FF", "#FACC00", "#05E17A", "#FF4D50"],
  ["violet", "hsl(258, 100%, 76%)", "hsl(162, 100%, 80%)", "#A985FF", "#00D696", "#FACC00", "#FF4D50", "#0099FF"],
  ["fuchsia", "hsl(291, 100%, 71%)", "hsl(49, 100%, 80%)", "#E96BFF", "#FACC00", "#FF7A05", "#FF4D50", "#7A83FF"],
  ["rose", "hsl(353, 100%, 70%)", "hsl(236, 100%, 80%)", "#FF6678", "#7A83FF", "#FACC00", "#00D696", "#5294FF"],
]);

export const colors: Record<ColorMode, Palette[]> = {
  monochromatic,
  duotone,
};

const paletteByMode: Record<ColorMode, Map<string, Palette>> = {
  monochromatic: new Map(monochromatic.map((p) => [p.name, p])),
  duotone: new Map(duotone.map((p) => [p.name, p])),
};

/** Look up a built-in palette by color mode and name. */
export function getPalette(mode: ColorMode, name: string): Palette | undefined {
  return Object.hasOwn(paletteByMode, mode) ? paletteByMode[mode].get(name) : undefined;
}

export const defaultPalette: Palette = getPalette(
  DEFAULT_COLOR_MODE,
  DEFAULT_COLOR_NAME,
)!;

function resolvePalette(input: Palette | PaletteInput): Palette {
  return {
    name: input.name ?? "custom",
    main: input.main,
    bg: input.bg,
    darkBg: input.darkBg ?? deriveDarkBackground(input.bg),
    chart1: input.chart1 ?? defaultPalette.chart1,
    chart2: input.chart2 ?? defaultPalette.chart2,
    chart3: input.chart3 ?? defaultPalette.chart3,
    chart4: input.chart4 ?? defaultPalette.chart4,
    chart5: input.chart5 ?? defaultPalette.chart5,
  };
}

function normalizeRadius(radius: number | string | undefined): string {
  if (radius === undefined) {
    return "5px";
  }
  if (typeof radius === "number") {
    if (!Number.isFinite(radius)) {
      return "5px";
    }
    const clamped = radius <= 0 ? 0 : radius;
    return `${clamped}px`;
  }
  return radius;
}

function normalizeShadowOffset(value: number | undefined): number {
  if (value === undefined || !Number.isFinite(value)) {
    return 4;
  }
  return value === 0 ? 0 : value;
}

type ThemeResult = {
  cssVars: {
    theme: Record<string, string | number>;
    light: Record<string, string | number>;
    dark: Record<string, string | number>;
  };
};

function buildNeobrutalismTheme(
  paletteInput: Palette | PaletteInput,
  overrides?: ThemeOverrides,
): ThemeResult {
  const palette = resolvePalette(paletteInput);
  const border = overrides?.border ?? "#000000";
  const foreground = overrides?.foreground ?? "#000000";
  const mainForeground = overrides?.mainForeground ?? "#000000";
  const secondaryBackground = overrides?.secondaryBackground ?? "#FFFFFF";
  const overlay = overrides?.overlay ?? "rgba(0, 0, 0, 0.8)";
  const destructive = overrides?.destructive ?? "#FF4D50";
  const radius = normalizeRadius(overrides?.radius);
  const shadowX = normalizeShadowOffset(overrides?.shadowX);
  const shadowY = normalizeShadowOffset(overrides?.shadowY);

  const themeVars: Record<string, string | number> = {
    "radius-base": radius,
    radius,
    "box-shadow-x": `${shadowX}px`,
    "box-shadow-y": `${shadowY}px`,
    "reverse-box-shadow-x": `${shadowX === 0 ? 0 : -shadowX}px`,
    "reverse-box-shadow-y": `${shadowY === 0 ? 0 : -shadowY}px`,
  };
  if (overrides?.headingFontWeight !== undefined) {
    themeVars["heading-font-weight"] = overrides.headingFontWeight;
  }
  if (overrides?.baseFontWeight !== undefined) {
    themeVars["base-font-weight"] = overrides.baseFontWeight;
  }
  if (overrides?.fontSans !== undefined) {
    themeVars["font-sans"] = overrides.fontSans;
  }
  if (overrides?.fontMono !== undefined) {
    themeVars["font-mono"] = overrides.fontMono;
  }

  const vars: Record<string, string | number> = {
    background: palette.bg,
    "secondary-background": secondaryBackground,
    main: palette.main,
    foreground,
    "main-foreground": mainForeground,
    border,
    ring: border,
    overlay,
    "chart-1": palette.chart1,
    "chart-2": palette.chart2,
    "chart-3": palette.chart3,
    "chart-4": palette.chart4,
    "chart-5": palette.chart5,
    "chart-active-dot": border,
    // Compatibility aliases for shadcn/NSH base consumers
    primary: palette.main,
    "primary-foreground": mainForeground,
    card: palette.bg,
    "card-foreground": foreground,
    secondary: secondaryBackground,
    "secondary-foreground": foreground,
    muted: secondaryBackground,
    "muted-foreground": foreground,
    accent: palette.main,
    "accent-foreground": mainForeground,
    destructive,
    "destructive-foreground": "#000000",
    input: border,
    popover: secondaryBackground,
    "popover-foreground": foreground,
  };

  const darkBg = overrides?.dark?.background ?? palette.darkBg ?? deriveDarkBackground(palette.bg);
  const darkSecondaryBackground = overrides?.dark?.secondaryBackground ?? "#212121";
  const darkMain = overrides?.dark?.main ?? palette.main;
  const darkForeground = overrides?.dark?.foreground ?? "#E6E6E6";
  const darkMainForeground = overrides?.dark?.mainForeground ?? mainForeground;
  const darkBorder = overrides?.dark?.border ?? border;
  const darkRing = overrides?.dark?.ring ?? "#E6E6E6";
  const darkOverlay = overrides?.dark?.overlay ?? overlay;
  const darkDestructive = overrides?.dark?.destructive ?? destructive;
  const darkChartActiveDot = overrides?.dark?.chartActiveDot ?? "#FFFFFF";

  const darkVars: Record<string, string | number> = {
    background: darkBg,
    "secondary-background": darkSecondaryBackground,
    main: darkMain,
    foreground: darkForeground,
    "main-foreground": darkMainForeground,
    border: darkBorder,
    ring: darkRing,
    overlay: darkOverlay,
    "chart-1": palette.chart1,
    "chart-2": palette.chart2,
    "chart-3": palette.chart3,
    "chart-4": palette.chart4,
    "chart-5": palette.chart5,
    "chart-active-dot": darkChartActiveDot,
    // Compatibility aliases for shadcn/NSH base consumers
    primary: darkMain,
    "primary-foreground": darkMainForeground,
    card: darkBg,
    "card-foreground": darkForeground,
    secondary: darkSecondaryBackground,
    "secondary-foreground": darkForeground,
    muted: darkSecondaryBackground,
    "muted-foreground": darkForeground,
    accent: darkMain,
    "accent-foreground": darkMainForeground,
    destructive: darkDestructive,
    "destructive-foreground": "#000000",
    input: darkBorder,
    popover: darkSecondaryBackground,
    "popover-foreground": darkForeground,
  };

  return {
    cssVars: {
      theme: themeVars,
      light: vars,
      dark: darkVars,
    },
  };
}

const defaultThemeCache = new WeakMap<Palette, ThemeResult>();
for (const p of monochromatic) {
  defaultThemeCache.set(p, buildNeobrutalismTheme(p));
}
for (const p of duotone) {
  defaultThemeCache.set(p, buildNeobrutalismTheme(p));
}

/** Build a system-adaptive light/dark NSH `Theme` object from a Neobrutalism `Palette` or `PaletteInput`. */
export function createNeobrutalismTheme(
  paletteInput: Palette | PaletteInput = defaultPalette,
  overrides?: ThemeOverrides,
) {
  if (overrides === undefined) {
    const cached = defaultThemeCache.get(paletteInput as Palette);
    if (cached) {
      return {
        cssVars: {
          theme: { ...cached.cssVars.theme },
          light: { ...cached.cssVars.light },
          dark: { ...cached.cssVars.dark },
        },
      };
    }
  }
  return buildNeobrutalismTheme(paletteInput, overrides);
}
