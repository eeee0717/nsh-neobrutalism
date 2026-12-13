import { colors, DEFAULT_COLOR_MODE, DEFAULT_COLOR_NAME, getPalette, type ColorMode, type ThemeOverrides } from "../../../src/theme-config";

export const defaultFont = "DM Sans";
const allWeights = [400, 500, 600, 700, 800, 900];
export const fonts = [
  { name: defaultFont, weights: allWeights },
  { name: "Archivo", weights: allWeights },
  { name: "Archivo Black", weights: [400] },
  { name: "Bricolage Grotesque", weights: [400, 500, 600, 700, 800] },
  { name: "Chivo", weights: allWeights },
  { name: "Geist", weights: allWeights },
  { name: "IBM Plex Sans", weights: [400, 500, 600, 700] },
  { name: "Inter", weights: allWeights },
  { name: "Instrument Sans", weights: [400, 500, 600, 700] },
  { name: "Lexend", weights: allWeights },
  { name: "Manrope", weights: [400, 500, 600, 700, 800] },
  { name: "Outfit", weights: allWeights },
  { name: "Poppins", weights: allWeights },
  { name: "Public Sans", weights: allWeights },
  { name: "Rubik", weights: allWeights },
  { name: "Sora", weights: [400, 500, 600, 700, 800] },
  { name: "Space Grotesk", weights: [400, 500, 600, 700] },
  { name: "Space Mono", weights: [400, 700] },
  { name: "Syne", weights: [400, 500, 600, 700, 800] },
  { name: "Work Sans", weights: allWeights },
];

export type AppearanceMode = "system" | "light" | "dark";
export const appearances: readonly AppearanceMode[] = ["system", "light", "dark"];
export const radii = [0, 5, 10, 15];
export const offsets = [-4, -2, 0, 2, 4];
export const headings = [700, 800, 900];
export const textWeights = [500, 600, 700];

export type StylingSettings = {
  appearance: AppearanceMode;
  mode: ColorMode;
  color: string;
  font: string;
  radius: number;
  shadowX: number;
  shadowY: number;
  heading: number;
  base: number;
};

export const defaultStyling: StylingSettings = {
  appearance: "system", mode: DEFAULT_COLOR_MODE, color: DEFAULT_COLOR_NAME, font: defaultFont,
  radius: 5, shadowX: 4, shadowY: 4, heading: 700, base: 500,
};

export function normalizeStyling(input: unknown): StylingSettings {
  if (typeof input !== "object" || input === null) return { ...defaultStyling };
  const saved = input as Partial<StylingSettings>;
  const appearance: AppearanceMode =
    saved.appearance === "light" || saved.appearance === "dark" ? saved.appearance : "system";
  const mode = saved.mode === "duotone" ? "duotone" : DEFAULT_COLOR_MODE;
  const fallback = mode === DEFAULT_COLOR_MODE ? DEFAULT_COLOR_NAME : colors[mode][0].name;
  const option = (value: unknown, available: number[], fallbackValue: number) => {
    if (typeof value !== "number" || !Number.isFinite(value)) return fallbackValue;
    const normalized = value === 0 ? 0 : value;
    return available.includes(normalized) ? normalized : fallbackValue;
  };
  return {
    appearance,
    mode,
    color: getPalette(mode, typeof saved.color === "string" ? saved.color : "")?.name ?? fallback,
    font: fonts.find(font => font.name === saved.font)?.name ?? defaultFont,
    radius: option(saved.radius, radii, defaultStyling.radius),
    shadowX: option(saved.shadowX, offsets, defaultStyling.shadowX),
    shadowY: option(saved.shadowY, offsets, defaultStyling.shadowY),
    heading: option(saved.heading, headings, defaultStyling.heading),
    base: option(saved.base, textWeights, defaultStyling.base),
  };
}

export function stylingOverrides(settings: StylingSettings): ThemeOverrides {
  return {
    radius: settings.radius,
    shadowX: settings.shadowX,
    shadowY: settings.shadowY,
    headingFontWeight: settings.heading,
    baseFontWeight: settings.base,
    fontSans: settings.font === defaultFont ? "DM Sans 9pt, DM Sans, sans-serif" : `"${settings.font}", sans-serif`,
  };
}
