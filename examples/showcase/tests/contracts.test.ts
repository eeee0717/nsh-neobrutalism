import { token } from "nsh";
import { expect, test } from "nsh/test";
import pkgManifest from "../../../nsh.json";
import canonicalTheme from "../../../theme.json";
import * as rootBarrel from "nsh-neobrutalism";
import {
  Accordion as SubpathAccordion,
  AccordionContent as SubpathAccordionContent,
  AccordionItem as SubpathAccordionItem,
  AccordionTrigger as SubpathAccordionTrigger,
} from "nsh-neobrutalism/accordion";
import { Alert as SubpathAlert, alertVariants } from "nsh-neobrutalism/alert";
import {
  Avatar as SubpathAvatar,
  AvatarBadge as SubpathAvatarBadge,
  AvatarGroup as SubpathAvatarGroup,
  AvatarGroupCount as SubpathAvatarGroupCount,
  avatarVariants,
} from "nsh-neobrutalism/avatar";
import { Badge as SubpathBadge, badgeVariants } from "nsh-neobrutalism/badge";
import { Button as SubpathButton, buttonVariants } from "nsh-neobrutalism/button";
import { Card as SubpathCard } from "nsh-neobrutalism/card";
import { Checkbox as SubpathCheckbox } from "nsh-neobrutalism/checkbox";
import { cn, type ClassValue } from "nsh-neobrutalism/cn";
import {
  Collapsible as SubpathCollapsible,
  CollapsibleContent as SubpathCollapsibleContent,
  CollapsibleTrigger as SubpathCollapsibleTrigger,
} from "nsh-neobrutalism/collapsible";
import {
  ContextMenu as SubpathContextMenu,
  ContextMenuCheckboxItem as SubpathContextMenuCheckboxItem,
  ContextMenuGroup as SubpathContextMenuGroup,
  ContextMenuItem as SubpathContextMenuItem,
  ContextMenuLabel as SubpathContextMenuLabel,
  ContextMenuRadioGroup as SubpathContextMenuRadioGroup,
  ContextMenuRadioItem as SubpathContextMenuRadioItem,
  ContextMenuSeparator as SubpathContextMenuSeparator,
  ContextMenuShortcut as SubpathContextMenuShortcut,
  ContextMenuSub as SubpathContextMenuSub,
  ContextMenuSubContent as SubpathContextMenuSubContent,
  ContextMenuSubTrigger as SubpathContextMenuSubTrigger,
  menuItemVariants as contextMenuItemVariants,
} from "nsh-neobrutalism/context-menu";
import {
  DropdownMenu as SubpathDropdownMenu,
  DropdownMenuCheckboxItem as SubpathDropdownMenuCheckboxItem,
  DropdownMenuGroup as SubpathDropdownMenuGroup,
  DropdownMenuItem as SubpathDropdownMenuItem,
  DropdownMenuLabel as SubpathDropdownMenuLabel,
  DropdownMenuRadioGroup as SubpathDropdownMenuRadioGroup,
  DropdownMenuRadioItem as SubpathDropdownMenuRadioItem,
  DropdownMenuSeparator as SubpathDropdownMenuSeparator,
  DropdownMenuShortcut as SubpathDropdownMenuShortcut,
  DropdownMenuSub as SubpathDropdownMenuSub,
  DropdownMenuSubContent as SubpathDropdownMenuSubContent,
  DropdownMenuSubTrigger as SubpathDropdownMenuSubTrigger,
  menuItemVariants,
} from "nsh-neobrutalism/dropdown-menu";
import { Empty as SubpathEmpty, emptyMediaVariants } from "nsh-neobrutalism/empty";
import { ImageCard as SubpathImageCard } from "nsh-neobrutalism/image-card";
import { Input as SubpathInput } from "nsh-neobrutalism/input";
import { Kbd as SubpathKbd } from "nsh-neobrutalism/kbd";
import { Label as SubpathLabel } from "nsh-neobrutalism/label";
import { Progress as SubpathProgress } from "nsh-neobrutalism/progress";
import { RadioGroup as SubpathRadioGroup } from "nsh-neobrutalism/radio-group";
import { Select as SubpathSelect } from "nsh-neobrutalism/select";
import { Skeleton as SubpathSkeleton } from "nsh-neobrutalism/skeleton";
import { Slider as SubpathSlider } from "nsh-neobrutalism/slider";
import {
  Spinner as SubpathSpinner,
  spinnerVariants,
} from "nsh-neobrutalism/spinner";
import { Switch as SubpathSwitch } from "nsh-neobrutalism/switch";
import { Tabs as SubpathTabs, tabsListVariants } from "nsh-neobrutalism/tabs";
import { Textarea as SubpathTextarea } from "nsh-neobrutalism/textarea";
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
import { CATEGORIES, DEMO_REGISTRY } from "../demos/registry";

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

const V01_COMPONENT_IDS = [
  "alert",
  "badge",
  "button",
  "card",
  "checkbox",
  "empty",
  "image-card",
  "input",
  "kbd",
  "label",
  "progress",
  "radio-group",
  "select",
  "skeleton",
  "slider",
  "switch",
  "tabs",
  "textarea",
] as const;

const V02_COMPONENT_IDS = [
  "accordion",
  "avatar",
  "collapsible",
  "context-menu",
  "dropdown-menu",
  "spinner",
] as const;

const ALL_COMPONENT_IDS = [...V01_COMPONENT_IDS, ...V02_COMPONENT_IDS] as const;

test("nsh.json declares official icon dependencies and exact root & kebab-case subpath exports", () => {
  expect(pkgManifest.dependencies).toMatchObject({
    "nsh-icon": "^0.2",
    "nsh-icon-lucide": "^0.2",
  });

  const expectedExports = [
    "nsh-neobrutalism",
    "nsh-neobrutalism/theme",
    "nsh-neobrutalism/cn",
    ...ALL_COMPONENT_IDS.map((id) => `nsh-neobrutalism/${id}`),
  ].sort();

  const actualExports = Object.keys(pkgManifest.exports).sort();
  expect(actualExports).toEqual(expectedExports);
  expect("nsh-neobrutalism/utils" in pkgManifest.exports).toBe(false);
  expect("nsh-neobrutalism/theme/init" in pkgManifest.exports).toBe(false);
});

test("root barrel exports foundation & v0.2 symbols, matches all subpath exports, and does not re-export icons", () => {
  expect(typeof rootBarrel.cn).toBe("function");
  expect(rootBarrel.cn).toBe(cn);
  expect(typeof rootBarrel.applyPalette).toBe("function");
  expect(typeof rootBarrel.applyTheme).toBe("function");
  expect(typeof rootBarrel.createNeobrutalismTheme).toBe("function");
  expect(typeof rootBarrel.getPalette).toBe("function");
  expect(Array.isArray(rootBarrel.colorModes)).toBe(true);
  expect(typeof rootBarrel.colors).toBe("object");
  expect(rootBarrel.DEFAULT_COLOR_MODE).toBe("monochromatic");
  expect(rootBarrel.DEFAULT_COLOR_NAME).toBe("blue");
  expect(rootBarrel.defaultPalette).toEqual(defaultPalette);
  expect(rootBarrel.defaultTheme).toEqual(createNeobrutalismTheme());

  expect(rootBarrel.Accordion).toBe(SubpathAccordion);
  expect(rootBarrel.AccordionItem).toBe(SubpathAccordionItem);
  expect(rootBarrel.AccordionTrigger).toBe(SubpathAccordionTrigger);
  expect(rootBarrel.AccordionContent).toBe(SubpathAccordionContent);

  expect(rootBarrel.Alert).toBe(SubpathAlert);
  expect(typeof rootBarrel.AlertTitle).toBe("function");
  expect(typeof rootBarrel.AlertDescription).toBe("function");
  expect(rootBarrel.alertVariants).toBe(alertVariants);

  expect(rootBarrel.Avatar).toBe(SubpathAvatar);
  expect(rootBarrel.AvatarBadge).toBe(SubpathAvatarBadge);
  expect(rootBarrel.AvatarGroup).toBe(SubpathAvatarGroup);
  expect(rootBarrel.AvatarGroupCount).toBe(SubpathAvatarGroupCount);
  expect(rootBarrel.avatarVariants).toBe(avatarVariants);

  expect(rootBarrel.Badge).toBe(SubpathBadge);
  expect(rootBarrel.badgeVariants).toBe(badgeVariants);

  expect(rootBarrel.Button).toBe(SubpathButton);
  expect(rootBarrel.buttonVariants).toBe(buttonVariants);

  expect(rootBarrel.Card).toBe(SubpathCard);
  expect(typeof rootBarrel.CardHeader).toBe("function");
  expect(typeof rootBarrel.CardTitle).toBe("function");
  expect(typeof rootBarrel.CardDescription).toBe("function");
  expect(typeof rootBarrel.CardAction).toBe("function");
  expect(typeof rootBarrel.CardContent).toBe("function");
  expect(typeof rootBarrel.CardFooter).toBe("function");

  expect(rootBarrel.Checkbox).toBe(SubpathCheckbox);

  expect(rootBarrel.Collapsible).toBe(SubpathCollapsible);
  expect(rootBarrel.CollapsibleTrigger).toBe(SubpathCollapsibleTrigger);
  expect(rootBarrel.CollapsibleContent).toBe(SubpathCollapsibleContent);

  expect(rootBarrel.ContextMenu).toBe(SubpathContextMenu);
  expect(rootBarrel.ContextMenuGroup).toBe(SubpathContextMenuGroup);
  expect(rootBarrel.ContextMenuLabel).toBe(SubpathContextMenuLabel);
  expect(rootBarrel.ContextMenuItem).toBe(SubpathContextMenuItem);
  expect(rootBarrel.ContextMenuCheckboxItem).toBe(SubpathContextMenuCheckboxItem);
  expect(rootBarrel.ContextMenuRadioGroup).toBe(SubpathContextMenuRadioGroup);
  expect(rootBarrel.ContextMenuRadioItem).toBe(SubpathContextMenuRadioItem);
  expect(rootBarrel.ContextMenuSeparator).toBe(SubpathContextMenuSeparator);
  expect(rootBarrel.ContextMenuShortcut).toBe(SubpathContextMenuShortcut);
  expect(rootBarrel.ContextMenuSub).toBe(SubpathContextMenuSub);
  expect(rootBarrel.ContextMenuSubTrigger).toBe(SubpathContextMenuSubTrigger);
  expect(rootBarrel.ContextMenuSubContent).toBe(SubpathContextMenuSubContent);
  expect(contextMenuItemVariants).toBe(menuItemVariants);

  expect(rootBarrel.DropdownMenu).toBe(SubpathDropdownMenu);
  expect(rootBarrel.DropdownMenuGroup).toBe(SubpathDropdownMenuGroup);
  expect(rootBarrel.DropdownMenuLabel).toBe(SubpathDropdownMenuLabel);
  expect(rootBarrel.DropdownMenuItem).toBe(SubpathDropdownMenuItem);
  expect(rootBarrel.DropdownMenuCheckboxItem).toBe(SubpathDropdownMenuCheckboxItem);
  expect(rootBarrel.DropdownMenuRadioGroup).toBe(SubpathDropdownMenuRadioGroup);
  expect(rootBarrel.DropdownMenuRadioItem).toBe(SubpathDropdownMenuRadioItem);
  expect(rootBarrel.DropdownMenuSeparator).toBe(SubpathDropdownMenuSeparator);
  expect(rootBarrel.DropdownMenuShortcut).toBe(SubpathDropdownMenuShortcut);
  expect(rootBarrel.DropdownMenuSub).toBe(SubpathDropdownMenuSub);
  expect(rootBarrel.DropdownMenuSubTrigger).toBe(SubpathDropdownMenuSubTrigger);
  expect(rootBarrel.DropdownMenuSubContent).toBe(SubpathDropdownMenuSubContent);
  expect(rootBarrel.menuItemVariants).toBe(menuItemVariants);

  expect(rootBarrel.Empty).toBe(SubpathEmpty);
  expect(typeof rootBarrel.EmptyHeader).toBe("function");
  expect(typeof rootBarrel.EmptyMedia).toBe("function");
  expect(typeof rootBarrel.EmptyTitle).toBe("function");
  expect(typeof rootBarrel.EmptyDescription).toBe("function");
  expect(typeof rootBarrel.EmptyContent).toBe("function");
  expect(rootBarrel.emptyMediaVariants).toBe(emptyMediaVariants);

  expect(rootBarrel.ImageCard).toBe(SubpathImageCard);
  expect(rootBarrel.Input).toBe(SubpathInput);
  expect(rootBarrel.Kbd).toBe(SubpathKbd);
  expect(typeof rootBarrel.KbdGroup).toBe("function");
  expect(rootBarrel.Label).toBe(SubpathLabel);

  expect(rootBarrel.Progress).toBe(SubpathProgress);
  expect(typeof rootBarrel.ProgressTrack).toBe("function");
  expect(typeof rootBarrel.ProgressIndicator).toBe("function");
  expect(typeof rootBarrel.ProgressLabel).toBe("function");
  expect(typeof rootBarrel.ProgressValue).toBe("function");

  expect(rootBarrel.RadioGroup).toBe(SubpathRadioGroup);
  expect(typeof rootBarrel.RadioGroupItem).toBe("function");
  expect(rootBarrel.Select).toBe(SubpathSelect);
  expect(rootBarrel.Skeleton).toBe(SubpathSkeleton);
  expect(rootBarrel.Slider).toBe(SubpathSlider);
  expect(rootBarrel.Spinner).toBe(SubpathSpinner);
  expect(rootBarrel.spinnerVariants).toBe(spinnerVariants);
  expect(rootBarrel.Switch).toBe(SubpathSwitch);

  expect(rootBarrel.Tabs).toBe(SubpathTabs);
  expect(typeof rootBarrel.TabsList).toBe("function");
  expect(typeof rootBarrel.TabsTrigger).toBe("function");
  expect(typeof rootBarrel.TabsContent).toBe("function");
  expect(rootBarrel.tabsListVariants).toBe(tabsListVariants);

  expect(rootBarrel.Textarea).toBe(SubpathTextarea);

  expect("Icon" in rootBarrel).toBe(false);
  expect("Check" in rootBarrel).toBe(false);
  expect("ChevronDown" in rootBarrel).toBe(false);
  expect("ChevronRight" in rootBarrel).toBe(false);
  expect("LoaderCircle" in rootBarrel).toBe(false);
  expect("Search" in rootBarrel).toBe(false);
  expect("X" in rootBarrel).toBe(false);
});

test("Showcase DEMO_REGISTRY registers all components with valid categories and milestones", () => {
  const ids = DEMO_REGISTRY.map((entry) => entry.id);

  expect(new Set(ids).size).toBe(ids.length);
  expect([...ids].sort()).toEqual([...ALL_COMPONENT_IDS].sort());

  const v02Set = new Set<string>(V02_COMPONENT_IDS);
  for (const entry of DEMO_REGISTRY) {
    expect(entry.milestone).toBe(v02Set.has(entry.id) ? "v0.2" : "v0.1");
    expect(CATEGORIES).toContain(entry.category);
    expect(typeof entry.demo).toBe("function");
  }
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

  for (const variant of ["default", "noShadow", "neutral", "reverse"] as const) {
    const classes = buttonVariants({ variant });
    expect(classes).not.toContain("transition-all");
    expect(classes).not.toContain("bg-main");
    expect(classes).not.toContain("bg-secondary-background");
    expect(classes).not.toContain("rounded-(--radius-base)");
    expect(classes).not.toContain("#000000");
    expect(classes).toContain("focus-visible:ring-offset-2");
  }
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

test("spinnerVariants and avatarVariants use zero-warning built-in tokens, support sm/default/lg sizes, and append class last", () => {
  const spinDef = spinnerVariants();
  expect(spinDef).not.toContain("transition-all");
  expect(spinDef).not.toContain("bg-main");
  expect(spinDef).not.toContain("bg-secondary-background");
  expect(spinDef).not.toContain("rounded-(--radius-base)");
  expect(spinDef).not.toContain("#000000");
  expect(spinDef).toContain("size-5");

  expect(spinnerVariants({ size: "sm" })).toContain("size-4");
  const spinLg = spinnerVariants({ size: "lg", class: "text-primary" });
  expect(spinLg).toContain("size-8");
  expect(spinLg.endsWith("text-primary")).toBe(true);

  const avDef = avatarVariants();
  expect(avDef).not.toContain("transition-all");
  expect(avDef).not.toContain("bg-main");
  expect(avDef).not.toContain("bg-secondary-background");
  expect(avDef).not.toContain("rounded-(--radius-base)");
  expect(avDef).not.toContain("#000000");
  expect(avDef).toContain("size-10");
  expect(avDef).toContain("rounded-full");
  expect(avDef).toContain("border-2");
  expect(avDef).toContain("border-border");
  expect(avDef).toContain("bg-secondary");

  expect(avatarVariants({ size: "sm" })).toContain("size-8");
  const avLg = avatarVariants({ size: "lg", class: "bg-primary" });
  expect(avLg).toContain("size-12");
  expect(avLg.endsWith("bg-primary")).toBe(true);
});

test("menuItemVariants uses zero-warning built-in tokens, ring-offset-2, no transition-all, supports destructive & inset, and appends class last", () => {
  const def = menuItemVariants();
  expect(def).not.toContain("transition-all");
  expect(def).not.toContain("bg-main");
  expect(def).not.toContain("bg-secondary-background");
  expect(def).not.toContain("rounded-(--radius-base)");
  expect(def).not.toContain("text-destructive-foreground");
  expect(def).not.toContain("#000000");
  expect(def).toContain("rounded-(--radius)");
  expect(def).toContain("text-primary-foreground");
  expect(def).toContain("focus:border-border");
  expect(def).toContain("focus:bg-secondary");
  expect(def).toContain("focus:text-foreground");
  expect(def).toContain("focus-visible:ring-2");
  expect(def).toContain("focus-visible:ring-ring");
  expect(def).toContain("focus-visible:ring-offset-2");
  expect(def).not.toContain("ps-8");

  const insetItem = menuItemVariants({ inset: true, class: "py-2" });
  expect(insetItem).toContain("ps-8");
  expect(insetItem.endsWith("py-2")).toBe(true);

  const destructive = menuItemVariants({ variant: "destructive", class: "mt-1" });
  expect(destructive).not.toContain("transition-all");
  expect(destructive).not.toContain("text-destructive-foreground");
  expect(destructive).toContain("data-destructive:bg-destructive");
  expect(destructive).toContain("data-destructive:text-foreground");
  expect(destructive.endsWith("mt-1")).toBe(true);
});
