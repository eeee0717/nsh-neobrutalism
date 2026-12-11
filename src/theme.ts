import { setTheme, type Theme } from "nsh";
import {
  createNeobrutalismTheme, DEFAULT_COLOR_MODE, DEFAULT_COLOR_NAME, defaultPalette, getPalette,
  type ColorMode, type Palette, type PaletteInput, type ThemeOverrides,
} from "./theme-config";

export * from "./theme-config";

declare module "nsh" {
  interface Tokens {
    background: string;
    "secondary-background": string;
    main: string;
    foreground: string;
    "main-foreground": string;
    border: string;
    ring: string;
    overlay: string;
    "chart-1": string;
    "chart-2": string;
    "chart-3": string;
    "chart-4": string;
    "chart-5": string;
    "chart-active-dot": string;
    primary: string;
    "primary-foreground": string;
    card: string;
    "card-foreground": string;
    secondary: string;
    "secondary-foreground": string;
    muted: string;
    "muted-foreground": string;
    accent: string;
    "accent-foreground": string;
    destructive: string;
    "destructive-foreground": string;
    input: string;
    popover: string;
    "popover-foreground": string;
    "radius-base": number;
    radius: number;
    "box-shadow-x": number;
    "box-shadow-y": number;
    "reverse-box-shadow-x": number;
    "reverse-box-shadow-y": number;
    "heading-font-weight": number;
    "base-font-weight": number;
    "font-sans": string;
    "font-mono": string;
  }
}

export const defaultTheme: Theme = createNeobrutalismTheme(defaultPalette);

/** Apply one of the 17 monochromatic or 13 duotone Neobrutalism palettes at runtime. */
export function applyPalette(
  name: string = DEFAULT_COLOR_NAME,
  mode: ColorMode = DEFAULT_COLOR_MODE,
  overrides?: ThemeOverrides,
): Palette | undefined {
  const palette = getPalette(mode, name);
  if (!palette) {
    return undefined;
  }
  setTheme(createNeobrutalismTheme(palette, overrides));
  return palette;
}

/** Apply a built-in `Palette` or custom `PaletteInput` with optional `ThemeOverrides`. */
export function applyTheme(
  palette: Palette | PaletteInput = defaultPalette,
  overrides?: ThemeOverrides,
): Theme {
  const theme = createNeobrutalismTheme(palette, overrides);
  setTheme(theme);
  return theme;
}
