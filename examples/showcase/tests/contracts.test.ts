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
  AlertDialog as SubpathAlertDialog,
  AlertDialogAction as SubpathAlertDialogAction,
  AlertDialogCancel as SubpathAlertDialogCancel,
  AlertDialogContent as SubpathAlertDialogContent,
  alertDialogContentVariants,
  AlertDialogDescription as SubpathAlertDialogDescription,
  AlertDialogFooter as SubpathAlertDialogFooter,
  AlertDialogHeader as SubpathAlertDialogHeader,
  AlertDialogMedia as SubpathAlertDialogMedia,
  AlertDialogTitle as SubpathAlertDialogTitle,
  AlertDialogTrigger as SubpathAlertDialogTrigger,
} from "nsh-neobrutalism/alert-dialog";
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
  Dialog as SubpathDialog,
  DialogClose as SubpathDialogClose,
  DialogContent as SubpathDialogContent,
  dialogContentVariants,
  DialogDescription as SubpathDialogDescription,
  DialogFooter as SubpathDialogFooter,
  DialogHeader as SubpathDialogHeader,
  DialogTitle as SubpathDialogTitle,
  DialogTrigger as SubpathDialogTrigger,
} from "nsh-neobrutalism/dialog";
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
import {
  HoverCard as SubpathHoverCard,
  HoverCardContent as SubpathHoverCardContent,
} from "nsh-neobrutalism/hover-card";
import { ImageCard as SubpathImageCard } from "nsh-neobrutalism/image-card";
import { Input as SubpathInput } from "nsh-neobrutalism/input";
import { Kbd as SubpathKbd } from "nsh-neobrutalism/kbd";
import { Label as SubpathLabel } from "nsh-neobrutalism/label";
import {
  Popover as SubpathPopover,
  PopoverContent as SubpathPopoverContent,
  PopoverDescription as SubpathPopoverDescription,
  PopoverHeader as SubpathPopoverHeader,
  PopoverTitle as SubpathPopoverTitle,
} from "nsh-neobrutalism/popover";
import { Progress as SubpathProgress } from "nsh-neobrutalism/progress";
import { RadioGroup as SubpathRadioGroup } from "nsh-neobrutalism/radio-group";
import { Select as SubpathSelect } from "nsh-neobrutalism/select";
import {
  Sheet as SubpathSheet,
  SheetClose as SubpathSheetClose,
  SheetContent as SubpathSheetContent,
  SheetDescription as SubpathSheetDescription,
  SheetFooter as SubpathSheetFooter,
  SheetHeader as SubpathSheetHeader,
  SheetTitle as SubpathSheetTitle,
  SheetTrigger as SubpathSheetTrigger,
  sheetContentVariants,
} from "nsh-neobrutalism/sheet";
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
  createToastManager,
  toast,
  Toast as SubpathToast,
  ToastAction as SubpathToastAction,
  ToastClose as SubpathToastClose,
  ToastDescription as SubpathToastDescription,
  Toaster as SubpathToaster,
  ToastTitle as SubpathToastTitle,
  toastVariants,
  useToastManager,
} from "nsh-neobrutalism/toast";
import {
  Tooltip as SubpathTooltip,
  TooltipProvider as SubpathTooltipProvider,
  TooltipTrigger as SubpathTooltipTrigger,
} from "nsh-neobrutalism/tooltip";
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

  expect(rootBarrel.AlertDialog).toBe(SubpathAlertDialog);
  expect(rootBarrel.AlertDialogTrigger).toBe(SubpathAlertDialogTrigger);
  expect(rootBarrel.AlertDialogContent).toBe(SubpathAlertDialogContent);
  expect(rootBarrel.AlertDialogHeader).toBe(SubpathAlertDialogHeader);
  expect(rootBarrel.AlertDialogFooter).toBe(SubpathAlertDialogFooter);
  expect(rootBarrel.AlertDialogMedia).toBe(SubpathAlertDialogMedia);
  expect(rootBarrel.AlertDialogTitle).toBe(SubpathAlertDialogTitle);
  expect(rootBarrel.AlertDialogDescription).toBe(SubpathAlertDialogDescription);
  expect(rootBarrel.AlertDialogAction).toBe(SubpathAlertDialogAction);
  expect(rootBarrel.AlertDialogCancel).toBe(SubpathAlertDialogCancel);
  expect(rootBarrel.alertDialogContentVariants).toBe(alertDialogContentVariants);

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

  expect(rootBarrel.Dialog).toBe(SubpathDialog);
  expect(rootBarrel.DialogTrigger).toBe(SubpathDialogTrigger);
  expect(rootBarrel.DialogContent).toBe(SubpathDialogContent);
  expect(rootBarrel.DialogHeader).toBe(SubpathDialogHeader);
  expect(rootBarrel.DialogFooter).toBe(SubpathDialogFooter);
  expect(rootBarrel.DialogTitle).toBe(SubpathDialogTitle);
  expect(rootBarrel.DialogDescription).toBe(SubpathDialogDescription);
  expect(rootBarrel.DialogClose).toBe(SubpathDialogClose);
  expect(rootBarrel.dialogContentVariants).toBe(dialogContentVariants);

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

  expect(rootBarrel.HoverCard).toBe(SubpathHoverCard);
  expect(rootBarrel.HoverCardContent).toBe(SubpathHoverCardContent);

  expect(rootBarrel.ImageCard).toBe(SubpathImageCard);
  expect(rootBarrel.Input).toBe(SubpathInput);
  expect(rootBarrel.Kbd).toBe(SubpathKbd);
  expect(typeof rootBarrel.KbdGroup).toBe("function");
  expect(rootBarrel.Label).toBe(SubpathLabel);

  expect(rootBarrel.Popover).toBe(SubpathPopover);
  expect(rootBarrel.PopoverContent).toBe(SubpathPopoverContent);
  expect(rootBarrel.PopoverHeader).toBe(SubpathPopoverHeader);
  expect(rootBarrel.PopoverTitle).toBe(SubpathPopoverTitle);
  expect(rootBarrel.PopoverDescription).toBe(SubpathPopoverDescription);

  expect(rootBarrel.Progress).toBe(SubpathProgress);
  expect(typeof rootBarrel.ProgressTrack).toBe("function");
  expect(typeof rootBarrel.ProgressIndicator).toBe("function");
  expect(typeof rootBarrel.ProgressLabel).toBe("function");
  expect(typeof rootBarrel.ProgressValue).toBe("function");

  expect(rootBarrel.RadioGroup).toBe(SubpathRadioGroup);
  expect(typeof rootBarrel.RadioGroupItem).toBe("function");
  expect(rootBarrel.Select).toBe(SubpathSelect);
  expect(rootBarrel.Sheet).toBe(SubpathSheet);
  expect(rootBarrel.SheetTrigger).toBe(SubpathSheetTrigger);
  expect(rootBarrel.SheetClose).toBe(SubpathSheetClose);
  expect(rootBarrel.SheetContent).toBe(SubpathSheetContent);
  expect(rootBarrel.SheetHeader).toBe(SubpathSheetHeader);
  expect(rootBarrel.SheetFooter).toBe(SubpathSheetFooter);
  expect(rootBarrel.SheetTitle).toBe(SubpathSheetTitle);
  expect(rootBarrel.SheetDescription).toBe(SubpathSheetDescription);
  expect(rootBarrel.sheetContentVariants).toBe(sheetContentVariants);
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

  expect(rootBarrel.Toaster).toBe(SubpathToaster);
  expect(rootBarrel.Toast).toBe(SubpathToast);
  expect(rootBarrel.ToastTitle).toBe(SubpathToastTitle);
  expect(rootBarrel.ToastDescription).toBe(SubpathToastDescription);
  expect(rootBarrel.ToastAction).toBe(SubpathToastAction);
  expect(rootBarrel.ToastClose).toBe(SubpathToastClose);
  expect(rootBarrel.toastVariants).toBe(toastVariants);
  expect(rootBarrel.createToastManager).toBe(createToastManager);
  expect(rootBarrel.useToastManager).toBe(useToastManager);
  expect(rootBarrel.toast).toBe(toast);

  expect(rootBarrel.Tooltip).toBe(SubpathTooltip);
  expect(rootBarrel.TooltipProvider).toBe(SubpathTooltipProvider);
  expect(rootBarrel.TooltipTrigger).toBe(SubpathTooltipTrigger);

  expect("Icon" in rootBarrel).toBe(false);
  expect("Check" in rootBarrel).toBe(false);
  expect("ChevronDown" in rootBarrel).toBe(false);
  expect("ChevronRight" in rootBarrel).toBe(false);
  expect("CircleCheck" in rootBarrel).toBe(false);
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

test("createToastManager supports push, duplicate-id replacement, visible limit, update, dismiss, dismissAll, and promise transitions", async () => {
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
});
