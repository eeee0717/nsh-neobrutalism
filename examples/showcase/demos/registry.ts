import type { JSX } from "nsh";
import { AccordionDemo } from "./accordion";
import { AlertDemo } from "./alert";
import { AlertDialogDemo } from "./alert-dialog";
import { AvatarDemo } from "./avatar";
import { BadgeDemo } from "./badge";
import { BreadcrumbDemo } from "./breadcrumb";
import { ButtonDemo } from "./button";
import { ButtonGroupDemo } from "./button-group";
import { CalendarDemo } from "./calendar";
import { CardDemo } from "./card";
import { CarouselDemo } from "./carousel";
import { ChartDemo } from "./chart";
import { CheckboxDemo } from "./checkbox";
import { CollapsibleDemo } from "./collapsible";
import { ComboboxDemo } from "./combobox";
import { CommandDemo } from "./command";
import { ContextMenuDemo } from "./context-menu";
import { DataTableDemo } from "./data-table";
import { DialogDemo } from "./dialog";
import { DrawerDemo } from "./drawer";
import { DropdownMenuDemo } from "./dropdown-menu";
import { EmptyDemo } from "./empty";
import { FieldDemo } from "./field";
import { FormDemo } from "./form";
import { HoverCardDemo } from "./hover-card";
import { ImageCardDemo } from "./image-card";
import { InputDemo } from "./input";
import { InputGroupDemo } from "./input-group";
import { InputOTPDemo } from "./input-otp";
import { ItemDemo } from "./item";
import { KbdDemo } from "./kbd";
import { LabelDemo } from "./label";
import { MarqueeDemo } from "./marquee";
import { PaginationDemo } from "./pagination";
import { PopoverDemo } from "./popover";
import { ProgressDemo } from "./progress";
import { RadioGroupDemo } from "./radio-group";
import { ResizableDemo } from "./resizable";
import { ScrollAreaDemo } from "./scroll-area";
import { SelectDemo } from "./select";
import { SheetDemo } from "./sheet";
import { SidebarDemo } from "./sidebar";
import { SkeletonDemo } from "./skeleton";
import { SliderDemo } from "./slider";
import { SpinnerDemo } from "./spinner";
import { SwitchDemo } from "./switch";
import { TableDemo } from "./table";
import { TabsDemo } from "./tabs";
import { TextareaDemo } from "./textarea";
import { ToastDemo } from "./toast";
import { ToggleDemo } from "./toggle";
import { ToggleGroupDemo } from "./toggle-group";
import { TooltipDemo } from "./tooltip";

/** Functional navigation categories for the Showcase workbench sidebar. */
export type ComponentCategory =
  | "Core"
  | "Inputs"
  | "Feedback"
  | "Overlays"
  | "Navigation"
  | "Layout"
  | "Data Display";

/** Ordered list of functional categories rendered in the Showcase sidebar. */
export const CATEGORIES: readonly ComponentCategory[] = [
  "Core",
  "Inputs",
  "Feedback",
  "Overlays",
  "Navigation",
  "Layout",
  "Data Display",
];

/** Release milestone tags for component entries. */
export type Milestone = "v0.1" | "v0.2" | "v0.3" | "v1.0";

/** Ordered list of release milestones. */
export const MILESTONES: readonly Milestone[] = ["v0.1", "v0.2", "v0.3", "v1.0"];

/** Milestone filter option including `"all"`. */
export type MilestoneFilter = "all" | Milestone;

/** Metadata entry describing a single Showcase component demo. */
export interface DemoEntry {
  id: string;
  name: string;
  category: ComponentCategory;
  milestone: Milestone;
  description?: string;
  demo: () => JSX.Element;
}

/** Central registry of all Showcase component demos. */
export const DEMO_REGISTRY: readonly DemoEntry[] = [
  {
    id: "accordion",
    name: "Accordion",
    category: "Layout",
    milestone: "v0.2",
    description: "Stacked disclosure sections with single/multiple modes, rotating chevron, and reveal springs.",
    demo: AccordionDemo,
  },
  {
    id: "alert",
    name: "Alert",
    category: "Feedback",
    milestone: "v0.1",
    description: "Status banner with role=alert, 4px shadow, and optional icon.",
    demo: AlertDemo,
  },
  {
    id: "alert-dialog",
    name: "AlertDialog",
    category: "Overlays",
    milestone: "v0.2",
    description: "Blocking confirmation modal with role=alertdialog, default/sm sizes, and media slot.",
    demo: AlertDialogDemo,
  },
  {
    id: "avatar",
    name: "Avatar",
    category: "Data Display",
    milestone: "v0.2",
    description: "Circular profile frame with image fallback, status badges, and overflow groups.",
    demo: AvatarDemo,
  },
  {
    id: "badge",
    name: "Badge",
    category: "Data Display",
    milestone: "v0.1",
    description: "Static or interactive status tag with button and link modes.",
    demo: BadgeDemo,
  },
  {
    id: "breadcrumb",
    name: "Breadcrumb",
    category: "Navigation",
    milestone: "v0.3",
    description: "Navigation landmark trail with nsh/base Link items, current-page semantics, ellipsis, and custom separators.",
    demo: BreadcrumbDemo,
  },
  {
    id: "button",
    name: "Button",
    category: "Core",
    milestone: "v0.1",
    description: "Pressable Neobrutalist button with 4 variants and 8 sizes.",
    demo: ButtonDemo,
  },
  {
    id: "button-group",
    name: "ButtonGroup",
    category: "Core",
    milestone: "v0.3",
    description: "Grouped Neobrutalist action bar with horizontal/vertical orientations, dividers, and text slots.",
    demo: ButtonGroupDemo,
  },
  {
    id: "calendar",
    name: "Calendar",
    category: "Inputs",
    milestone: "v0.3",
    description: "Single and range date picker with month/year views, disabled matchers, and keyboard navigation.",
    demo: CalendarDemo,
  },
  {
    id: "card",
    name: "Card",
    category: "Layout",
    milestone: "v0.1",
    description: "Bordered container with 4px offset shadow and slot hierarchy.",
    demo: CardDemo,
  },
  {
    id: "carousel",
    name: "Carousel",
    category: "Layout",
    milestone: "v0.3",
    description: "Horizontal and vertical slide deck with looping, pagination indicators, and unclipped shadowed cards.",
    demo: CarouselDemo,
  },
  {
    id: "chart",
    name: "Chart",
    category: "Data Display",
    milestone: "v1.0",
    description: "Neobrutalist ChartContainer, ChartPlot, ChartTooltipContent, and ChartLegend over nsh/base/plot.",
    demo: ChartDemo,
  },
  {
    id: "checkbox",
    name: "Checkbox",
    category: "Inputs",
    milestone: "v0.1",
    description: "Tri-state toggle box supporting checked, unchecked, and indeterminate states.",
    demo: CheckboxDemo,
  },
  {
    id: "collapsible",
    name: "Collapsible",
    category: "Layout",
    milestone: "v0.2",
    description: "Context-wired disclosure trigger and content region supporting controlled state and reveal springs.",
    demo: CollapsibleDemo,
  },
  {
    id: "combobox",
    name: "Combobox",
    category: "Inputs",
    milestone: "v0.3",
    description: "Searchable single and multi-select input with live filtering, clear button, and shadowed popup.",
    demo: ComboboxDemo,
  },
  {
    id: "command",
    name: "Command",
    category: "Inputs",
    milestone: "v0.3",
    description: "Searchable command menu and centered CommandDialog modal with shortcuts, loading, and keyboard navigation.",
    demo: CommandDemo,
  },
  {
    id: "context-menu",
    name: "ContextMenu",
    category: "Overlays",
    milestone: "v0.2",
    description: "Pointer-anchored context menu with items, checkboxes, radio groups, shortcuts, and cascading submenus.",
    demo: ContextMenuDemo,
  },
  {
    id: "data-table",
    name: "DataTable",
    category: "Data Display",
    milestone: "v1.0",
    description: "Two-layer virtualized data grid with multi-row checkbox selection, createDataTable() controller, search, column toggle, and pagination.",
    demo: DataTableDemo,
  },
  {
    id: "dialog",
    name: "Dialog",
    category: "Overlays",
    milestone: "v0.2",
    description: "Centered modal dialog with bg-black/80 backdrop, focus trap, and close button.",
    demo: DialogDemo,
  },
  {
    id: "drawer",
    name: "Drawer",
    category: "Overlays",
    milestone: "v1.0",
    description: "Bottom-first edge-docked drawer with DrawerSwipeHandle grabber, swipe-to-dismiss, and detents.",
    demo: DrawerDemo,
  },
  {
    id: "dropdown-menu",
    name: "DropdownMenu",
    category: "Overlays",
    milestone: "v0.2",
    description: "Trigger-anchored menu with items, checkboxes, radio groups, shortcuts, and cascading submenus.",
    demo: DropdownMenuDemo,
  },
  {
    id: "empty",
    name: "Empty",
    category: "Feedback",
    milestone: "v0.1",
    description: "Dashed-border empty state with media variants and action slots.",
    demo: EmptyDemo,
  },
  {
    id: "field",
    name: "Field",
    category: "Inputs",
    milestone: "v0.3",
    description: "10-part accessible form field composition with responsive orientation, invalid context, and alert errors.",
    demo: FieldDemo,
  },
  {
    id: "form",
    name: "Form",
    category: "Inputs",
    milestone: "v1.0",
    description: "Signal-driven createForm() controller with Standard Schema v1 validation and Field-aligned control propagation.",
    demo: FormDemo,
  },
  {
    id: "hover-card",
    name: "HoverCard",
    category: "Overlays",
    milestone: "v0.2",
    description: "Pointer hover preview card with open/close delays and interactive content.",
    demo: HoverCardDemo,
  },
  {
    id: "image-card",
    name: "ImageCard",
    category: "Data Display",
    milestone: "v0.1",
    description: "Bordered media frame with aspect-[4/3] image and caption strip.",
    demo: ImageCardDemo,
  },
  {
    id: "input",
    name: "Input",
    category: "Inputs",
    milestone: "v0.1",
    description: "Single-line text input with focus-visible offset ring and invalid state.",
    demo: InputDemo,
  },
  {
    id: "input-group",
    name: "InputGroup",
    category: "Inputs",
    milestone: "v0.3",
    description: "Unified Neobrutalist input container with inline/block addons, focus forwarding, and action buttons.",
    demo: InputGroupDemo,
  },
  {
    id: "input-otp",
    name: "InputOTP",
    category: "Inputs",
    milestone: "v0.3",
    description: "One-time verification code input with grouped cells, masking, and alphanumeric validation.",
    demo: InputOTPDemo,
  },
  {
    id: "item",
    name: "Item",
    category: "Data Display",
    milestone: "v0.3",
    description: "Structured list row with default/outline/muted variants, size context, slots, and pressable feedback.",
    demo: ItemDemo,
  },
  {
    id: "kbd",
    name: "Kbd",
    category: "Data Display",
    milestone: "v0.1",
    description: "Accessible keyboard shortcut keycaps and grouped key combinations.",
    demo: KbdDemo,
  },
  {
    id: "label",
    name: "Label",
    category: "Inputs",
    milestone: "v0.1",
    description: "Form label with disabled dimming and press-to-focus targetRef forwarding.",
    demo: LabelDemo,
  },
  {
    id: "marquee",
    name: "Marquee",
    category: "Data Display",
    milestone: "v1.0",
    description: "Pure-TSX dual-track horizontal ticker with pauseOnHover, speed/reverse controls, and reduceMotion scroll fallback.",
    demo: MarqueeDemo,
  },
  {
    id: "pagination",
    name: "Pagination",
    category: "Navigation",
    milestone: "v0.3",
    description: "Data-driven nsh/base Pagination and declarative sub-Components with compact mode, ellipses, and bound auto-disabling.",
    demo: PaginationDemo,
  },
  {
    id: "popover",
    name: "Popover",
    category: "Overlays",
    milestone: "v0.2",
    description: "Anchored bordered popover with structured header slots and Escape/outside dismissal.",
    demo: PopoverDemo,
  },
  {
    id: "progress",
    name: "Progress",
    category: "Feedback",
    milestone: "v0.1",
    description: "Determinate and indeterminate progress bar with header-above-track composition.",
    demo: ProgressDemo,
  },
  {
    id: "radio-group",
    name: "RadioGroup",
    category: "Inputs",
    milestone: "v0.1",
    description: "Exclusive option group with filled dot indicators and arrow roving focus.",
    demo: RadioGroupDemo,
  },
  {
    id: "resizable",
    name: "Resizable",
    category: "Layout",
    milestone: "v0.3",
    description: "Drag-resizable split panes with 2px dividers, GripVertical handles, min/max bounds, and disabled lock.",
    demo: ResizableDemo,
  },
  {
    id: "scroll-area",
    name: "ScrollArea",
    category: "Layout",
    milestone: "v0.3",
    description: "Vertical and horizontal scrollable containers with linked ScrollBar and >= 4px shadow clearance.",
    demo: ScrollAreaDemo,
  },
  {
    id: "select",
    name: "Select",
    category: "Inputs",
    milestone: "v0.1",
    description: "Data-driven option list with search, groups, clear button, and shadowed popup.",
    demo: SelectDemo,
  },
  {
    id: "sheet",
    name: "Sheet",
    category: "Overlays",
    milestone: "v0.2",
    description: "Edge-docked modal panel supporting all four sides, focus trapping, and detents.",
    demo: SheetDemo,
  },
  {
    id: "sidebar",
    name: "Sidebar",
    category: "Navigation",
    milestone: "v0.3",
    description: "23-part collapsible application shell with left/right sides, variants, Mod+B shortcut, and mobile Sheet fallback.",
    demo: SidebarDemo,
  },
  {
    id: "skeleton",
    name: "Skeleton",
    category: "Feedback",
    milestone: "v0.1",
    description: "Animated pulse placeholder hidden from assistive technologies.",
    demo: SkeletonDemo,
  },
  {
    id: "slider",
    name: "Slider",
    category: "Inputs",
    milestone: "v0.1",
    description: "Single-value and two-thumb range slider in horizontal and vertical orientations.",
    demo: SliderDemo,
  },
  {
    id: "spinner",
    name: "Spinner",
    category: "Feedback",
    milestone: "v0.2",
    description: "Animated loading spinner with size presets, currentColor tinting, and icon override.",
    demo: SpinnerDemo,
  },
  {
    id: "switch",
    name: "Switch",
    category: "Inputs",
    milestone: "v0.1",
    description: "Binary settings toggle with default and compact sm sizes.",
    demo: SwitchDemo,
  },
  {
    id: "table",
    name: "Table",
    category: "Data Display",
    milestone: "v0.3",
    description: "Structured Flexbox table in a horizontal Scroll wrapper with primary header/footer and 4px shadow.",
    demo: TableDemo,
  },
  {
    id: "tabs",
    name: "Tabs",
    category: "Navigation",
    milestone: "v0.1",
    description: "Tabbed navigation over nsh/base Tabs with default/line variants and vertical mode.",
    demo: TabsDemo,
  },
  {
    id: "textarea",
    name: "Textarea",
    category: "Inputs",
    milestone: "v0.1",
    description: "Multi-line text area with configurable minHeight and invalid state.",
    demo: TextareaDemo,
  },
  {
    id: "toast",
    name: "Toast",
    category: "Feedback",
    milestone: "v0.2",
    description: "Stacked overlay notifications with variants, promise lifecycle, hover pause, Escape, and swipe.",
    demo: ToastDemo,
  },
  {
    id: "toggle",
    name: "Toggle",
    category: "Inputs",
    milestone: "v0.3",
    description: "Two-state toggle button with default/outline variants, sm/default/lg sizes, and defaultPressed support.",
    demo: ToggleDemo,
  },
  {
    id: "toggle-group",
    name: "ToggleGroup",
    category: "Inputs",
    milestone: "v0.3",
    description: "Single and multiple toggle toolbar with WAI-ARIA roving focus, spacing, and vertical orientation.",
    demo: ToggleGroupDemo,
  },
  {
    id: "tooltip",
    name: "Tooltip",
    category: "Overlays",
    milestone: "v0.2",
    description: "Non-interactive floating hint bubble with TooltipProvider defaults and TooltipTrigger.",
    demo: TooltipDemo,
  },
];

/** Filter demo entries by optional milestone and case-insensitive keyword query. */
export function filterDemos(
  entries: readonly DemoEntry[],
  options?: { milestone?: MilestoneFilter; query?: string },
): DemoEntry[] {
  const milestone = options?.milestone ?? "all";
  const query = options?.query?.trim().toLowerCase() ?? "";

  return entries.filter((entry) => {
    if (milestone !== "all" && entry.milestone !== milestone) {
      return false;
    }
    if (!query) {
      return true;
    }
    return (
      entry.name.toLowerCase().includes(query) ||
      entry.id.toLowerCase().includes(query) ||
      entry.category.toLowerCase().includes(query) ||
      (entry.description?.toLowerCase().includes(query) ?? false)
    );
  });
}

/** Group demo entries into ordered non-empty category sections. */
export function groupDemosByCategory(
  entries: readonly DemoEntry[],
): Array<{ category: ComponentCategory; items: DemoEntry[] }> {
  const groups: Array<{ category: ComponentCategory; items: DemoEntry[] }> = [];

  for (const category of CATEGORIES) {
    const items = entries
      .filter((entry) => entry.category === category)
      .sort((a, b) => a.name.localeCompare(b.name));
    if (items.length > 0) {
      groups.push({ category, items });
    }
  }

  return groups;
}
