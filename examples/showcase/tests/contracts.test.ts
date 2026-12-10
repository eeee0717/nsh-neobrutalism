import { mount, token } from "nsh";
import { expect, test } from "nsh/test";
import pkgManifest from "../../../nsh.json";
import canonicalTheme from "../../../theme.json";
import * as rootBarrel from "nsh-neobrutalism";
import * as accordionSubpath from "nsh-neobrutalism/accordion";
import * as alertSubpath from "nsh-neobrutalism/alert";
import { alertVariants } from "nsh-neobrutalism/alert";
import * as alertDialogSubpath from "nsh-neobrutalism/alert-dialog";
import { alertDialogContentVariants } from "nsh-neobrutalism/alert-dialog";
import * as avatarSubpath from "nsh-neobrutalism/avatar";
import { avatarVariants } from "nsh-neobrutalism/avatar";
import * as badgeSubpath from "nsh-neobrutalism/badge";
import { badgeVariants } from "nsh-neobrutalism/badge";
import * as breadcrumbSubpath from "nsh-neobrutalism/breadcrumb";
import * as buttonSubpath from "nsh-neobrutalism/button";
import { buttonVariants } from "nsh-neobrutalism/button";
import * as buttonGroupSubpath from "nsh-neobrutalism/button-group";
import { buttonGroupVariants } from "nsh-neobrutalism/button-group";
import * as calendarSubpath from "nsh-neobrutalism/calendar";
import * as cardSubpath from "nsh-neobrutalism/card";
import * as carouselSubpath from "nsh-neobrutalism/carousel";
import * as chartSubpath from "nsh-neobrutalism/chart";
import * as checkboxSubpath from "nsh-neobrutalism/checkbox";
import * as cnSubpath from "nsh-neobrutalism/cn";
import { cn, type ClassValue } from "nsh-neobrutalism/cn";
import * as collapsibleSubpath from "nsh-neobrutalism/collapsible";
import * as comboboxSubpath from "nsh-neobrutalism/combobox";
import * as commandSubpath from "nsh-neobrutalism/command";
import * as contextMenuSubpath from "nsh-neobrutalism/context-menu";
import * as dataTableSubpath from "nsh-neobrutalism/data-table";
import * as dialogSubpath from "nsh-neobrutalism/dialog";
import { dialogContentVariants } from "nsh-neobrutalism/dialog";
import * as drawerSubpath from "nsh-neobrutalism/drawer";
import { drawerContentVariants } from "nsh-neobrutalism/drawer";
import * as dropdownMenuSubpath from "nsh-neobrutalism/dropdown-menu";
import { menuItemVariants } from "nsh-neobrutalism/dropdown-menu";
import * as emptySubpath from "nsh-neobrutalism/empty";
import { emptyMediaVariants } from "nsh-neobrutalism/empty";
import * as fieldSubpath from "nsh-neobrutalism/field";
import { fieldVariants } from "nsh-neobrutalism/field";
import * as formSubpath from "nsh-neobrutalism/form";
import * as hoverCardSubpath from "nsh-neobrutalism/hover-card";
import * as imageCardSubpath from "nsh-neobrutalism/image-card";
import * as inputSubpath from "nsh-neobrutalism/input";
import * as inputGroupSubpath from "nsh-neobrutalism/input-group";
import {
  inputGroupAddonVariants,
  inputGroupButtonVariants,
} from "nsh-neobrutalism/input-group";
import * as inputOtpSubpath from "nsh-neobrutalism/input-otp";
import * as itemSubpath from "nsh-neobrutalism/item";
import { itemMediaVariants, itemVariants } from "nsh-neobrutalism/item";
import * as kbdSubpath from "nsh-neobrutalism/kbd";
import * as labelSubpath from "nsh-neobrutalism/label";
import * as marqueeSubpath from "nsh-neobrutalism/marquee";
import * as paginationSubpath from "nsh-neobrutalism/pagination";
import * as popoverSubpath from "nsh-neobrutalism/popover";
import * as progressSubpath from "nsh-neobrutalism/progress";
import * as radioGroupSubpath from "nsh-neobrutalism/radio-group";
import * as resizableSubpath from "nsh-neobrutalism/resizable";
import * as scrollAreaSubpath from "nsh-neobrutalism/scroll-area";
import * as selectSubpath from "nsh-neobrutalism/select";
import * as sheetSubpath from "nsh-neobrutalism/sheet";
import { sheetContentVariants } from "nsh-neobrutalism/sheet";
import * as sidebarSubpath from "nsh-neobrutalism/sidebar";
import { sidebarMenuButtonVariants, useSidebar } from "nsh-neobrutalism/sidebar";
import * as skeletonSubpath from "nsh-neobrutalism/skeleton";
import * as sliderSubpath from "nsh-neobrutalism/slider";
import * as spinnerSubpath from "nsh-neobrutalism/spinner";
import { spinnerVariants } from "nsh-neobrutalism/spinner";
import * as switchSubpath from "nsh-neobrutalism/switch";
import * as tableSubpath from "nsh-neobrutalism/table";
import * as tabsSubpath from "nsh-neobrutalism/tabs";
import { tabsListVariants } from "nsh-neobrutalism/tabs";
import * as textareaSubpath from "nsh-neobrutalism/textarea";
import * as toastSubpath from "nsh-neobrutalism/toast";
import {
  createToastManager,
  toast,
  Toaster,
  toastVariants,
  useToastManager,
} from "nsh-neobrutalism/toast";
import * as toggleSubpath from "nsh-neobrutalism/toggle";
import { toggleVariants } from "nsh-neobrutalism/toggle";
import * as toggleGroupSubpath from "nsh-neobrutalism/toggle-group";
import * as tooltipSubpath from "nsh-neobrutalism/tooltip";
import * as themeSubpath from "nsh-neobrutalism/theme";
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
  "alert-dialog",
  "avatar",
  "collapsible",
  "context-menu",
  "dialog",
  "dropdown-menu",
  "hover-card",
  "popover",
  "sheet",
  "spinner",
  "toast",
  "tooltip",
] as const;

const V03_COMPONENT_IDS = [
  "breadcrumb",
  "button-group",
  "calendar",
  "carousel",
  "combobox",
  "command",
  "field",
  "input-group",
  "input-otp",
  "item",
  "pagination",
  "resizable",
  "scroll-area",
  "sidebar",
  "table",
  "toggle",
  "toggle-group",
] as const;

const V10_COMPONENT_IDS = [
  "chart",
  "data-table",
  "drawer",
  "form",
  "marquee",
] as const;

const ALL_COMPONENT_IDS = [
  ...V01_COMPONENT_IDS,
  ...V02_COMPONENT_IDS,
  ...V03_COMPONENT_IDS,
  ...V10_COMPONENT_IDS,
] as const;

const COMPONENT_SUBPATH_MODULES: Record<
  (typeof ALL_COMPONENT_IDS)[number],
  Record<string, unknown>
> = {
  accordion: accordionSubpath,
  alert: alertSubpath,
  "alert-dialog": alertDialogSubpath,
  avatar: avatarSubpath,
  badge: badgeSubpath,
  breadcrumb: breadcrumbSubpath,
  button: buttonSubpath,
  "button-group": buttonGroupSubpath,
  calendar: calendarSubpath,
  card: cardSubpath,
  carousel: carouselSubpath,
  chart: chartSubpath,
  checkbox: checkboxSubpath,
  collapsible: collapsibleSubpath,
  combobox: comboboxSubpath,
  command: commandSubpath,
  "context-menu": contextMenuSubpath,
  "data-table": dataTableSubpath,
  dialog: dialogSubpath,
  drawer: drawerSubpath,
  "dropdown-menu": dropdownMenuSubpath,
  empty: emptySubpath,
  field: fieldSubpath,
  form: formSubpath,
  "hover-card": hoverCardSubpath,
  "image-card": imageCardSubpath,
  input: inputSubpath,
  "input-group": inputGroupSubpath,
  "input-otp": inputOtpSubpath,
  item: itemSubpath,
  kbd: kbdSubpath,
  label: labelSubpath,
  marquee: marqueeSubpath,
  pagination: paginationSubpath,
  popover: popoverSubpath,
  progress: progressSubpath,
  "radio-group": radioGroupSubpath,
  resizable: resizableSubpath,
  "scroll-area": scrollAreaSubpath,
  select: selectSubpath,
  sheet: sheetSubpath,
  sidebar: sidebarSubpath,
  skeleton: skeletonSubpath,
  slider: sliderSubpath,
  spinner: spinnerSubpath,
  switch: switchSubpath,
  table: tableSubpath,
  tabs: tabsSubpath,
  textarea: textareaSubpath,
  toast: toastSubpath,
  toggle: toggleSubpath,
  "toggle-group": toggleGroupSubpath,
  tooltip: tooltipSubpath,
};

const FORBIDDEN_ICON_EXPORTS = [
  "Icon",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "Check",
  "ChevronDown",
  "ChevronLeft",
  "ChevronRight",
  "ChevronsUpDown",
  "Circle",
  "CircleCheck",
  "Dot",
  "Ellipsis",
  "GripVertical",
  "Info",
  "LoaderCircle",
  "Minus",
  "MoreHorizontal",
  "OctagonX",
  "PanelLeft",
  "Search",
  "TriangleAlert",
  "X",
] as const;

const FORBIDDEN_PLOT_EXPORTS = [
  "Arc",
  "Area",
  "Bar",
  "Cell",
  "Dot",
  "Grid",
  "Line",
  "Pie",
  "Plot",
  "PlotAppearScope",
  "PlotAxis",
  "PlotLabel",
  "RadialGrid",
  "RadialLine",
  "Rule",
  "Sankey",
  "Treemap",
] as const;

const FORBIDDEN_CLASS_TOKENS = [
  "transition-all",
  "bg-main",
  "text-main-foreground",
  "bg-secondary-background",
  "rounded-(--radius-base)",
  "bg-overlay",
  "text-destructive-foreground",
  "--box-shadow-x",
  "--box-shadow-y",
  "#000000",
] as const;

test("nsh.json declares version 0.3.0, official icon-only dependencies, and exact 56 exports for all 53 registered components", () => {
  expect(pkgManifest.version).toBe("0.3.0");
  expect(Object.keys(pkgManifest.dependencies).sort()).toEqual([
    "nsh-icon",
    "nsh-icon-lucide",
  ]);
  expect(pkgManifest.dependencies).toEqual({
    "nsh-icon": "^0.2",
    "nsh-icon-lucide": "^0.2",
  });

  expect(V01_COMPONENT_IDS.length).toBe(18);
  expect(V02_COMPONENT_IDS.length).toBe(13);
  expect(V03_COMPONENT_IDS.length).toBe(17);
  expect(V10_COMPONENT_IDS.length).toBe(5);
  expect(ALL_COMPONENT_IDS.length).toBe(53);

  const expectedExports = [
    "nsh-neobrutalism",
    "nsh-neobrutalism/theme",
    "nsh-neobrutalism/cn",
    ...ALL_COMPONENT_IDS.map((id) => `nsh-neobrutalism/${id}`),
  ].sort();

  const actualExports = Object.keys(pkgManifest.exports).sort();
  expect(actualExports.length).toBe(56);
  expect(actualExports).toEqual(expectedExports);
  expect("nsh-neobrutalism/utils" in pkgManifest.exports).toBe(false);
  expect("nsh-neobrutalism/theme/init" in pkgManifest.exports).toBe(false);
});

test("root barrel matches every runtime export across all 53 component subpaths, /theme, and /cn, and never re-exports icons or nsh/base/plot symbols", () => {
  const barrel = rootBarrel as Record<string, unknown>;
  const subpathIds = Object.keys(COMPONENT_SUBPATH_MODULES).sort();
  expect(subpathIds).toEqual([...ALL_COMPONENT_IDS].sort());

  const seenBarrelKeys = new Set<string>();
  const allSubpathEntries: Array<[string, Record<string, unknown>]> = [
    ["cn", cnSubpath],
    ["theme", themeSubpath],
    ...Object.entries(COMPONENT_SUBPATH_MODULES),
  ];

  for (const [, mod] of allSubpathEntries) {
    const entries = Object.entries(mod);
    expect(entries.length).toBeGreaterThan(0);
    for (const [exportName, exportValue] of entries) {
      expect(exportName in barrel).toBe(true);
      expect(barrel[exportName]).toBe(exportValue);
      seenBarrelKeys.add(exportName);
    }
    for (const iconName of FORBIDDEN_ICON_EXPORTS) {
      expect(iconName in mod).toBe(false);
    }
    for (const plotName of FORBIDDEN_PLOT_EXPORTS) {
      expect(plotName in mod).toBe(false);
    }
  }

  // Bidirectional parity: root barrel exports nothing outside /cn, /theme, and the 53 component subpaths
  expect(Object.keys(barrel).sort()).toEqual([...seenBarrelKeys].sort());

  // Chart subpath exports exact 5 runtime components and zero nsh/base/plot symbols
  expect(Object.keys(chartSubpath).sort()).toEqual([
    "ChartContainer",
    "ChartLegend",
    "ChartLegendContent",
    "ChartPlot",
    "ChartTooltipContent",
  ]);

  // Drawer uses NSH-native detents directly without a snapPoints alias (ADR-0003)
  expect("snapPoints" in drawerSubpath).toBe(false);
  expect("snapPoints" in barrel).toBe(false);

  // menuItemVariants belongs on /dropdown-menu and root barrel only (not /context-menu per Spec #22)
  expect("menuItemVariants" in contextMenuSubpath).toBe(false);
  expect(rootBarrel.menuItemVariants).toBe(menuItemVariants);

  // Explicit theme value sanity checks
  expect(rootBarrel.DEFAULT_COLOR_MODE).toBe("monochromatic");
  expect(rootBarrel.DEFAULT_COLOR_NAME).toBe("blue");
  expect(rootBarrel.defaultPalette).toEqual(defaultPalette);
  expect(rootBarrel.defaultTheme).toEqual(createNeobrutalismTheme());

  for (const iconName of FORBIDDEN_ICON_EXPORTS) {
    expect(iconName in barrel).toBe(false);
  }
  for (const plotName of FORBIDDEN_PLOT_EXPORTS) {
    expect(plotName in barrel).toBe(false);
  }
});

test("Showcase DEMO_REGISTRY registers all 53 components (18 v0.1 + 13 v0.2 + 17 v0.3 + 5 v1.0) with valid categories", () => {
  const ids = DEMO_REGISTRY.map((entry) => entry.id);

  expect(DEMO_REGISTRY.length).toBe(53);
  expect(new Set(ids).size).toBe(53);
  expect([...ids].sort()).toEqual([...ALL_COMPONENT_IDS].sort());

  const v02Set = new Set<string>(V02_COMPONENT_IDS);
  const v03Set = new Set<string>(V03_COMPONENT_IDS);
  const v10Set = new Set<string>(V10_COMPONENT_IDS);
  let v01Count = 0;
  let v02Count = 0;
  let v03Count = 0;
  let v10Count = 0;
  for (const entry of DEMO_REGISTRY) {
    const expectedMilestone = v10Set.has(entry.id)
      ? "v1.0"
      : v03Set.has(entry.id)
        ? "v0.3"
        : v02Set.has(entry.id)
          ? "v0.2"
          : "v0.1";
    expect(entry.milestone).toBe(expectedMilestone);
    if (entry.milestone === "v0.1") {
      v01Count += 1;
    } else if (entry.milestone === "v0.2") {
      v02Count += 1;
    } else if (entry.milestone === "v0.3") {
      v03Count += 1;
    } else if (entry.milestone === "v1.0") {
      v10Count += 1;
    }
    expect(CATEGORIES).toContain(entry.category);
    expect(typeof entry.demo).toBe("function");
  }
  expect(v01Count).toBe(18);
  expect(v02Count).toBe(13);
  expect(v03Count).toBe(17);
  expect(v10Count).toBe(5);
});

test("every *Variants() helper emits zero transition-all and zero unbuilt upstream tokens", () => {
  const exportedVariantHelpers = Object.keys(rootBarrel)
    .filter((key) => key.endsWith("Variants"))
    .sort();
  expect(exportedVariantHelpers).toEqual([
    "alertDialogContentVariants",
    "alertVariants",
    "avatarVariants",
    "badgeVariants",
    "buttonGroupVariants",
    "buttonVariants",
    "dialogContentVariants",
    "drawerContentVariants",
    "emptyMediaVariants",
    "fieldVariants",
    "inputGroupAddonVariants",
    "inputGroupButtonVariants",
    "itemMediaVariants",
    "itemVariants",
    "menuItemVariants",
    "sheetContentVariants",
    "sidebarMenuButtonVariants",
    "spinnerVariants",
    "tabsListVariants",
    "toastVariants",
    "toggleVariants",
  ]);

  const samples: string[] = [
    ...(["default", "destructive"] as const).map((variant) =>
      alertVariants({ variant }),
    ),
    ...(["default", "sm"] as const).map((size) =>
      alertDialogContentVariants({ size }),
    ),
    ...(["sm", "default", "lg"] as const).map((size) =>
      avatarVariants({ size }),
    ),
    ...(["default", "neutral"] as const).flatMap((variant) =>
      ([false, true] as const).map((interactive) =>
        badgeVariants({ variant, interactive }),
      ),
    ),
    ...(["horizontal", "vertical"] as const).map((orientation) =>
      buttonGroupVariants({ orientation }),
    ),
    ...(["default", "noShadow", "neutral", "reverse"] as const).flatMap(
      (variant) =>
        (["default", "xs", "sm", "lg", "icon", "icon-xs", "icon-sm", "icon-lg"] as const).map(
          (size) => buttonVariants({ variant, size }),
        ),
    ),
    dialogContentVariants(),
    ...(["top", "bottom", "left", "right"] as const).map((side) =>
      drawerContentVariants({ side }),
    ),
    ...(["default", "icon"] as const).map((variant) =>
      emptyMediaVariants({ variant }),
    ),
    ...(["vertical", "horizontal", "responsive"] as const).flatMap((orientation) =>
      ([false, true] as const).map((invalid) =>
        fieldVariants({ orientation, invalid }),
      ),
    ),
    ...(["inline-start", "inline-end", "block-start", "block-end"] as const).map(
      (align) => inputGroupAddonVariants({ align }),
    ),
    ...(["xs", "sm", "icon-xs", "icon-sm"] as const).map((size) =>
      inputGroupButtonVariants({ size }),
    ),
    ...(["default", "icon", "image"] as const).flatMap((variant) =>
      (["default", "sm", "xs"] as const).map((size) =>
        itemMediaVariants({ variant, size }),
      ),
    ),
    ...(["default", "outline", "muted"] as const).flatMap((variant) =>
      (["default", "sm", "xs"] as const).flatMap((size) =>
        ([false, true] as const).map((interactive) =>
          itemVariants({ variant, size, interactive }),
        ),
      ),
    ),
    ...(["default", "destructive"] as const).flatMap((variant) =>
      ([false, true] as const).map((inset) =>
        menuItemVariants({ variant, inset }),
      ),
    ),
    ...(["top", "bottom", "left", "right"] as const).map((side) =>
      sheetContentVariants({ side }),
    ),
    ...(["default", "outline"] as const).flatMap((variant) =>
      (["default", "sm", "lg"] as const).flatMap((size) =>
        ([false, true] as const).map((isActive) =>
          sidebarMenuButtonVariants({ variant, size, isActive }),
        ),
      ),
    ),
    ...(["sm", "default", "lg"] as const).map((size) =>
      spinnerVariants({ size }),
    ),
    ...(["default", "line"] as const).flatMap((variant) =>
      (["horizontal", "vertical"] as const).map((orientation) =>
        tabsListVariants({ variant, orientation }),
      ),
    ),
    ...(["default", "success", "info", "warning", "error", "loading"] as const).map(
      (variant) => toastVariants({ variant }),
    ),
    ...(["default", "outline"] as const).flatMap((variant) =>
      (["default", "sm", "lg"] as const).map((size) =>
        toggleVariants({ variant, size }),
      ),
    ),
  ];

  for (const output of samples) {
    for (const forbidden of FORBIDDEN_CLASS_TOKENS) {
      expect(output).not.toContain(forbidden);
    }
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

test("fieldVariants uses zero-warning built-in tokens, supports vertical/horizontal/responsive & invalid, and appends class last", () => {
  const def = fieldVariants();
  expect(def).not.toContain("transition-all");
  expect(def).not.toContain("bg-main");
  expect(def).not.toContain("bg-secondary-background");
  expect(def).not.toContain("rounded-(--radius-base)");
  expect(def).not.toContain("#000000");
  expect(def).toContain("group");
  expect(def).toContain("flex-col");
  expect(def).toContain("gap-2");
  expect(def).not.toContain("text-destructive");

  const horiz = fieldVariants({
    orientation: "horizontal",
    invalid: true,
    class: "items-start",
  });
  expect(horiz).toContain("flex-row");
  expect(horiz).toContain("justify-between");
  expect(horiz).toContain("gap-4");
  expect(horiz).toContain("text-destructive");
  expect(horiz.endsWith("items-start")).toBe(true);

  const resp = fieldVariants({ orientation: "responsive", class: "mt-2" });
  expect(resp).toContain("flex-col");
  expect(resp.endsWith("mt-2")).toBe(true);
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

test("sheetContentVariants defaults to right, maps all four edges with 2px inner borders, uses zero-warning tokens, and appends class last", () => {
  const def = sheetContentVariants();
  expect(def).not.toContain("transition-all");
  expect(def).not.toContain("bg-main");
  expect(def).not.toContain("bg-secondary-background");
  expect(def).not.toContain("bg-overlay");
  expect(def).not.toContain("rounded-(--radius-base)");
  expect(def).not.toContain("#000000");
  expect(def).toContain("bg-background");
  expect(def).toContain("text-foreground");
  expect(def).toContain("border-border");
  expect(def).toContain("border-l-2");
  expect(def).toContain("w-80");
  expect(def).toContain("max-w-full");
  expect(def).toContain("p-6");
  expect(def).toContain("gap-4");

  const left = sheetContentVariants({ side: "left", class: "w-96" });
  expect(left).toContain("border-r-2");
  expect(left).toContain("w-80");
  expect(left).toContain("max-w-full");
  expect(left.endsWith("w-96")).toBe(true);

  const top = sheetContentVariants({ side: "top", class: "p-8" });
  expect(top).toContain("border-b-2");
  expect(top).toContain("w-full");
  expect(top.endsWith("p-8")).toBe(true);

  const bottom = sheetContentVariants({ side: "bottom", class: "gap-6" });
  expect(bottom).toContain("border-t-2");
  expect(bottom).toContain("w-full");
  expect(bottom.endsWith("gap-6")).toBe(true);

  for (const side of ["top", "bottom", "left", "right"] as const) {
    const classes = sheetContentVariants({ side });
    expect(classes).not.toContain("transition-all");
    expect(classes).not.toContain("bg-main");
    expect(classes).not.toContain("bg-secondary-background");
    expect(classes).not.toContain("bg-overlay");
    expect(classes).not.toContain("#000000");
  }
});

test("drawerContentVariants defaults to bottom, maps all four edges with 2px inner borders, uses zero-warning tokens, and appends class last", () => {
  const def = drawerContentVariants();
  for (const forbidden of FORBIDDEN_CLASS_TOKENS) {
    expect(def).not.toContain(forbidden);
  }
  expect(def).toContain("bg-background");
  expect(def).toContain("text-foreground");
  expect(def).toContain("border-border");
  expect(def).toContain("border-t-2");
  expect(def).toContain("w-full");
  expect(def).toContain("p-6");
  expect(def).toContain("gap-4");

  const top = drawerContentVariants({ side: "top", class: "p-8" });
  expect(top).toContain("border-b-2");
  expect(top).toContain("w-full");
  expect(top.endsWith("p-8")).toBe(true);

  const left = drawerContentVariants({ side: "left", class: "w-96" });
  expect(left).toContain("border-r-2");
  expect(left).toContain("w-80");
  expect(left).toContain("max-w-full");
  expect(left.endsWith("w-96")).toBe(true);

  const right = drawerContentVariants({ side: "right", class: "gap-6" });
  expect(right).toContain("border-l-2");
  expect(right).toContain("w-80");
  expect(right).toContain("max-w-full");
  expect(right.endsWith("gap-6")).toBe(true);

  for (const side of ["top", "bottom", "left", "right"] as const) {
    const classes = drawerContentVariants({ side });
    for (const forbidden of FORBIDDEN_CLASS_TOKENS) {
      expect(classes).not.toContain(forbidden);
    }
  }
});

test("dialogContentVariants and alertDialogContentVariants use zero-warning built-in tokens, explicit centering, and append class last", () => {
  const dialogDef = dialogContentVariants({ class: "max-w-xl" });
  expect(dialogDef).not.toContain("transition-all");
  expect(dialogDef).not.toContain("bg-main");
  expect(dialogDef).not.toContain("bg-secondary-background");
  expect(dialogDef).not.toContain("bg-overlay");
  expect(dialogDef).not.toContain("rounded-(--radius-base)");
  expect(dialogDef).not.toContain("#000000");
  expect(dialogDef).toContain("m-auto");
  expect(dialogDef).toContain("w-full");
  expect(dialogDef).toContain("max-w-lg");
  expect(dialogDef).toContain("border-2");
  expect(dialogDef).toContain("border-border");
  expect(dialogDef).toContain("rounded-(--radius)");
  expect(dialogDef).toContain("bg-background");
  expect(dialogDef).toContain("text-foreground");
  expect(dialogDef).toContain("shadow-[4px_4px_0_0_var(--border)]");
  expect(dialogDef.endsWith("max-w-xl")).toBe(true);

  const alertDef = alertDialogContentVariants();
  expect(alertDef).not.toContain("transition-all");
  expect(alertDef).not.toContain("bg-main");
  expect(alertDef).not.toContain("bg-overlay");
  expect(alertDef).not.toContain("rounded-(--radius-base)");
  expect(alertDef).not.toContain("#000000");
  expect(alertDef).toContain("m-auto");
  expect(alertDef).toContain("w-full");
  expect(alertDef).toContain("max-w-lg");
  expect(alertDef).toContain("shadow-[4px_4px_0_0_var(--border)]");

  const alertSm = alertDialogContentVariants({ size: "sm", class: "p-8" });
  expect(alertSm).toContain("w-full");
  expect(alertSm).toContain("max-w-sm");
  expect(alertSm).not.toContain("max-w-lg");
  expect(alertSm.endsWith("p-8")).toBe(true);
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

test("toastVariants uses zero-warning built-in tokens, no transition-all, and appends class last across all 6 variants", () => {
  for (const variant of [
    "default",
    "success",
    "info",
    "warning",
    "error",
    "loading",
  ] as const) {
    const classes = toastVariants({ variant, class: "max-w-md" });
    expect(classes).not.toContain("transition-all");
    expect(classes).not.toContain("bg-main");
    expect(classes).not.toContain("bg-secondary-background");
    expect(classes).not.toContain("rounded-(--radius-base)");
    expect(classes).not.toContain("text-destructive-foreground");
    expect(classes).not.toContain("#000000");
    expect(classes).toContain("border-2");
    expect(classes).toContain("border-border");
    expect(classes).toContain("rounded-(--radius)");
    expect(classes).toContain("shadow-[4px_4px_0_0_var(--border)]");
    expect(classes.endsWith("max-w-md")).toBe(true);

    if (variant === "error") {
      expect(classes).toContain("bg-destructive");
      expect(classes).toContain("text-foreground");
    } else {
      expect(classes).toContain("bg-primary");
      expect(classes).toContain("text-primary-foreground");
    }
  }
});

test("sidebarMenuButtonVariants uses zero-warning built-in tokens, ring-offset-2, no transition-all, and useSidebar throws outside provider", () => {
  const def = sidebarMenuButtonVariants();
  expect(def).not.toContain("transition-all");
  expect(def).not.toContain("bg-main");
  expect(def).not.toContain("bg-secondary-background");
  expect(def).not.toContain("rounded-(--radius-base)");
  expect(def).not.toContain("#000000");
  expect(def).toContain("rounded-(--radius)");
  expect(def).toContain("focus-visible:ring-2");
  expect(def).toContain("focus-visible:ring-ring");
  expect(def).toContain("focus-visible:ring-offset-2");
  expect(def).toContain("h-9");

  const active = sidebarMenuButtonVariants({ isActive: true, size: "lg", class: "mt-1" });
  expect(active).toContain("h-11");
  expect(active).toContain("bg-primary");
  expect(active).toContain("text-primary-foreground");
  expect(active).toContain("border-border");
  expect(active).toContain("shadow-[4px_4px_0_0_var(--border)]");
  expect(active.endsWith("mt-1")).toBe(true);

  const outline = sidebarMenuButtonVariants({ variant: "outline", size: "sm" });
  expect(outline).toContain("h-8");
  expect(outline).toContain("bg-secondary");
  expect(outline).toContain("border-border");
  expect(outline).toContain("shadow-[4px_4px_0_0_var(--border)]");

  expect(() => useSidebar()).toThrow("useSidebar must be used within a SidebarProvider.");
});

test("itemVariants and itemMediaVariants use zero-warning built-in tokens, ring-offset-2 when interactive, and zero transition-all", () => {
  const def = itemVariants();
  expect(def).not.toContain("transition-all");
  expect(def).not.toContain("bg-main");
  expect(def).not.toContain("rounded-(--radius-base)");
  expect(def).not.toContain("#000000");
  expect(def).toContain("rounded-(--radius)");
  expect(def).toContain("border-2");
  expect(def).toContain("p-4");

  const outline = itemVariants({
    variant: "outline",
    size: "sm",
    interactive: true,
    class: "mt-2",
  });
  expect(outline).toContain("border-border");
  expect(outline).toContain("bg-secondary");
  expect(outline).toContain("shadow-[4px_4px_0_0_var(--border)]");
  expect(outline).toContain("py-3");
  expect(outline).toContain("focus-visible:ring-2");
  expect(outline).toContain("focus-visible:ring-ring");
  expect(outline).toContain("focus-visible:ring-offset-2");
  expect(outline.endsWith("mt-2")).toBe(true);

  const muted = itemVariants({ variant: "muted", size: "xs" });
  expect(muted).toContain("border-border");
  expect(muted).toContain("bg-background");
  expect(muted).toContain("py-2.5");

  const mediaDef = itemMediaVariants();
  expect(mediaDef).toContain("bg-transparent");
  const mediaIcon = itemMediaVariants({ variant: "icon", size: "xs", class: "me-1" });
  expect(mediaIcon).toContain("bg-primary");
  expect(mediaIcon).toContain("text-primary-foreground");
  expect(mediaIcon).toContain("border-2");
  expect(mediaIcon).toContain("border-border");
  expect(mediaIcon).toContain("rounded-(--radius)");
  expect(mediaIcon).toContain("shadow-[4px_4px_0_0_var(--border)]");
  expect(mediaIcon).toContain("size-7");
  expect(mediaIcon.endsWith("me-1")).toBe(true);
});

test("buttonGroupVariants, inputGroupAddonVariants, and inputGroupButtonVariants use zero-warning built-in tokens, no transition-all, and append class last", () => {
  const bgHoriz = buttonGroupVariants();
  expect(bgHoriz).toContain("flex-row");
  expect(bgHoriz).toContain("border-2");
  expect(bgHoriz).toContain("border-border");
  expect(bgHoriz).toContain("rounded-(--radius)");
  expect(bgHoriz).toContain("shadow-[4px_4px_0_0_var(--border)]");
  for (const forbidden of FORBIDDEN_CLASS_TOKENS) {
    expect(bgHoriz).not.toContain(forbidden);
  }

  const bgVert = buttonGroupVariants({ orientation: "vertical", class: "w-full" });
  expect(bgVert).toContain("flex-col");
  expect(bgVert.endsWith("w-full")).toBe(true);

  const igStart = inputGroupAddonVariants();
  expect(igStart).toContain("ps-3");
  const igEnd = inputGroupAddonVariants({ align: "inline-end", class: "gap-2" });
  expect(igEnd).toContain("pe-3");
  expect(igEnd.endsWith("gap-2")).toBe(true);
  const igBlockStart = inputGroupAddonVariants({ align: "block-start" });
  expect(igBlockStart).toContain("w-full");
  const igBlockEnd = inputGroupAddonVariants({ align: "block-end" });
  expect(igBlockEnd).toContain("w-full");

  const igBtnXs = inputGroupButtonVariants();
  expect(igBtnXs).toContain("h-7");
  expect(igBtnXs).toContain("shadow-none");
  const igBtnIconSm = inputGroupButtonVariants({ size: "icon-sm", class: "ms-auto" });
  expect(igBtnIconSm).toContain("size-8");
  expect(igBtnIconSm.endsWith("ms-auto")).toBe(true);
});

test("toggleVariants uses zero-warning built-in tokens, border-2, rounded-(--radius), ring-offset-2, no transition-all, and appends class last", () => {
  const def = toggleVariants();
  for (const forbidden of FORBIDDEN_CLASS_TOKENS) {
    expect(def).not.toContain(forbidden);
  }
  expect(def).toContain("border-2");
  expect(def).toContain("rounded-(--radius)");
  expect(def).toContain("aria-pressed:bg-primary");
  expect(def).toContain("aria-pressed:text-primary-foreground");
  expect(def).toContain("focus-visible:ring-2");
  expect(def).toContain("focus-visible:ring-ring");
  expect(def).toContain("focus-visible:ring-offset-2");
  expect(def).toContain("h-10");

  const outlineSm = toggleVariants({ variant: "outline", size: "sm", class: "px-4" });
  expect(outlineSm).toContain("border-border");
  expect(outlineSm).toContain("bg-secondary");
  expect(outlineSm).toContain("shadow-[4px_4px_0_0_var(--border)]");
  expect(outlineSm).toContain("h-9");
  expect(outlineSm.endsWith("px-4")).toBe(true);

  const lg = toggleVariants({ size: "lg" });
  expect(lg).toContain("h-11");
});

test("createToastManager exposes a single public options parameter and supports push, duplicate-id replacement, visible limit, update, dismiss, dismissAll, and promise transitions", async () => {
  expect(createToastManager.length).toBe(1);
  const manager = createToastManager({ timeout: 4000, limit: 2 });

  try {
    expect(manager.isEmpty()).toBe(true);
    expect(manager.len()).toBe(0);
    expect(manager.entries()).toEqual([]);

    const id1 = manager.add({ id: "t1", title: "First" });
    expect(id1).toBe("t1");
    expect(manager.isEmpty()).toBe(false);
    expect(manager.len()).toBe(1);
    expect(manager.get("t1")).toMatchObject({
      id: "t1",
      variant: "default",
      title: "First",
      timeout: 4000,
    });

    // Duplicate-id push replaces existing toast in place without growing count & preserves callbacks
    const onUndo = () => {};
    manager.push({
      id: "t1",
      title: "First replaced",
      description: "Updated body",
      action: { label: "Undo", onPress: onUndo },
    });
    expect(manager.len()).toBe(1);
    expect(manager.get("t1")).toMatchObject({
      id: "t1",
      title: "First replaced",
      description: "Updated body",
    });
    expect(manager.get("t1")?.action?.onPress).toBe(onUndo);

    // Shorthand variant helpers & default loading timeout = Infinity
    const id2 = manager.success("Saved");
    const id3 = manager.loading("Syncing...");
    expect(manager.len()).toBe(3);
    expect(manager.get(id2)).toMatchObject({ variant: "success", title: "Saved", timeout: 4000 });
    expect(manager.get(id3)).toMatchObject({
      variant: "loading",
      title: "Syncing...",
      timeout: Infinity,
    });

    // Visible limit caps non-ending toasts to newest `limit` (oldest first)
    const vis2 = manager.visible(2);
    expect(vis2.map((entry) => entry.id)).toEqual([id2, id3]);
    expect(manager.visible().map((entry) => entry.id)).toEqual([id2, id3]);

    // Update transitions variant & restores finite timeout when leaving loading
    expect(manager.update(id3, { variant: "info", title: "Sync queued" })).toBe(true);
    expect(manager.update("nonexistent", { title: "Nope" })).toBe(false);
    expect(manager.get(id3)).toMatchObject({
      variant: "info",
      title: "Sync queued",
      timeout: 4000,
    });

    // Dismiss transitions target to ending
    let dismissedCount = 0;
    const id4 = manager.warning({
      title: "Careful",
      onDismiss: () => {
        dismissedCount += 1;
      },
    });
    expect(manager.dismiss(id4)).toBe(true);
    expect(manager.dismiss(id4)).toBe(false);
    expect(dismissedCount).toBe(1);
    const endingEntry = manager.entries().find((e) => e.id === id4);
    expect(endingEntry?.status).toBe("ending");

    // dismissAll transitions all remaining non-ending toasts
    const dismissedAll = manager.dismissAll();
    expect(dismissedAll.sort()).toEqual(["t1", id2, id3].sort());
    expect(manager.dismissAll()).toEqual([]);

    // promise() transitions loading -> success and loading -> error
    let resolveWork!: (value: string) => void;
    const workOk = new Promise<string>((resolve) => {
      resolveWork = resolve;
    });
    const okPromise = manager.promise(workOk, {
      loading: { id: "p-ok", title: "Uploading..." },
      success: (val) => ({ title: `Uploaded ${val}` }),
      error: "Upload failed",
    });
    expect(manager.get("p-ok")).toMatchObject({
      variant: "loading",
      title: "Uploading...",
      timeout: Infinity,
    });
    resolveWork("report.pdf");
    await expect(okPromise).resolves.toBe("report.pdf");
    expect(manager.get("p-ok")).toMatchObject({
      variant: "success",
      title: "Uploaded report.pdf",
      timeout: 4000,
    });

    let rejectWork!: (err: Error) => void;
    const workErr = new Promise<string>((_, reject) => {
      rejectWork = reject;
    });
    const errPromise = manager.promise(workErr, {
      loading: { id: "p-err", title: "Deleting..." },
      success: "Deleted",
      error: (err) => ({ title: `Failed: ${(err as Error).message}` }),
    });
    expect(manager.get("p-err")).toMatchObject({
      variant: "loading",
      title: "Deleting...",
      timeout: Infinity,
    });
    rejectWork(new Error("timeout"));
    await expect(errPromise).rejects.toThrow("timeout");
    expect(manager.get("p-err")).toMatchObject({
      variant: "error",
      title: "Failed: timeout",
      timeout: 4000,
    });
  } finally {
    manager.dispose();
    expect(manager.isEmpty()).toBe(true);
  }
});

test("top-level toast helper delegates lazily to default manager without import-time side effects", () => {
  const id = toast.info("Lazy default toast");
  expect(typeof id).toBe("string");
  expect(toast.dismiss(id)).toBe(true);
  toast.dismissAll();
  useToastManager().dispose();
});

test("Toaster applies its motion prop and migrates active entries even when toast() instantiated the default manager pre-mount", () => {
  let unmount: (() => void) | undefined;
  try {
    // Instantiate the shared default manager before <Toaster> mounts (default Sonner motion: 400ms enter / 200ms exit)
    const activeId = toast.info({
      id: "pre-mount-active",
      title: "Queued before mount",
      description: "Must survive Toaster motion reconfiguration",
      timeout: 5000,
    });
    const endingId = toast.warning({
      id: "pre-mount-ending",
      title: "Dismissed before mount",
      timeout: 5000,
    });
    expect(toast.dismiss(endingId)).toBe(true);

    // Mount Toaster with instant 0ms enter/exit motion
    unmount = mount(() =>
      Toaster({
        motion: { duration: 0, exitDuration: 0 },
      }),
    );

    const mgr = useToastManager();
    // Both pre-mount entries must be migrated intact with their statuses preserved
    expect(mgr.get(activeId)).toMatchObject({
      id: activeId,
      title: "Queued before mount",
      description: "Must survive Toaster motion reconfiguration",
      variant: "info",
    });
    expect(mgr.entries().find((e) => e.id === endingId)?.status).toBe("ending");

    // With duration=0 and exitDuration=0 applied to the underlying Rust ToastManager,
    // advancing at t=0 immediately removes the ending toast and presents the active toast
    const step1 = mgr.advance(false);
    expect(step1.presented).toContain(activeId);
    expect(step1.removed.map((e) => e.id)).toContain(endingId);
    expect(mgr.entries().find((e) => e.id === activeId)?.status).toBe("present");

    // Dismissing the active toast now exits immediately under exitDuration=0
    expect(toast.dismiss(activeId)).toBe(true);
    const step2 = mgr.advance(false);
    expect(step2.removed.map((e) => e.id)).toContain(activeId);
    expect(mgr.isEmpty()).toBe(true);
  } finally {
    unmount?.();
    useToastManager().dispose();
  }
});
