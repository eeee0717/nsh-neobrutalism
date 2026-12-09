import type { JSX } from "nsh";
import { ButtonDemo } from "./button";
import { CardDemo } from "./card";
import { InputDemo } from "./input";
import { LabelDemo } from "./label";
import { TextareaDemo } from "./textarea";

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
    id: "button",
    name: "Button",
    category: "Core",
    milestone: "v0.1",
    description: "Pressable Neobrutalist button with 4 variants and 8 sizes.",
    demo: ButtonDemo,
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
    id: "input",
    name: "Input",
    category: "Inputs",
    milestone: "v0.1",
    description: "Single-line text input with focus-visible offset ring and invalid state.",
    demo: InputDemo,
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
    id: "textarea",
    name: "Textarea",
    category: "Inputs",
    milestone: "v0.1",
    description: "Multi-line text area with configurable minHeight and invalid state.",
    demo: TextareaDemo,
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
