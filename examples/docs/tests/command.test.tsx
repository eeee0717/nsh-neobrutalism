import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("inline Command filters items, skips disabled, supports loading/empty, keyboard navigation, CommandRef, and live palette switch", async () => {
  const app = await open("./fixtures/command.tsx", {
    platform: "macos",
    width: 640,
    height: 960,
  });

  expect(app.texts()).toContain("Selected: none");
  expect(app.texts()).toContain("Create New File");
  expect(app.texts()).toContain("Open Terminal");
  expect(app.texts()).toContain("Deploy Production (Locked)");
  expect(app.texts()).toContain("Theme: Neobrutalist Blue");
  expect(app.texts()).toContain("Preferences");
  expect(app.shows("id:cmd-header")).toBe(true);
  expect(app.shows("id:cmd-footer")).toBe(true);
  expect(app.layout("id:cmd-inline")?.clipped).toBe(false);
  expect(app.layout("text:Create New File")?.clipped).toBe(false);
  const listboxLayout = app.layout("id:cmd-inline >> role:listbox");
  const itemRowLayout = app.layout("id:cmd-inline >> text:Create New File");
  const lastRow = app.layout("id:cmd-inline >> role:option[Preferences]");
  expect(listboxLayout).not.toBeNull();
  expect(itemRowLayout).not.toBeNull();
  expect(itemRowLayout!.x - listboxLayout!.x).toBeGreaterThanOrEqual(4);
  expect(lastRow).not.toBeNull();
  expect(lastRow!.y + lastRow!.height).toBeLessThanOrEqual(listboxLayout!.y + listboxLayout!.height);
  expect(lastRow!.y + lastRow!.height).toBeLessThanOrEqual(app.layout("id:cmd-footer")!.y);

  await snap(app, "command", "default");

  // CommandRef methods: matchedCount, highlight, focus
  await app.press("id:cmd-ref-count");
  await app.waitUntil(() => app.texts().includes("Matched: 5"));
  await app.press("id:cmd-ref-highlight");
  expect(app.texts()).toContain("Highlighted: settings");
  await app.press("id:cmd-ref-focus");

  // Keyboard navigation: ArrowDown wraps past end to first item ("new-file"), PageDown -> last ("settings"), PageUp -> first ("new-file"), ArrowDown -> "open-terminal", ArrowDown skips disabled ("locked-deploy") -> "theme-blue"
  await app.keyboard.press("ArrowDown");
  expect(app.texts()).toContain("Highlighted: new-file");
  await app.keyboard.press("PageDown");
  expect(app.texts()).toContain("Highlighted: settings");
  await app.keyboard.press("PageUp");
  expect(app.texts()).toContain("Highlighted: new-file");
  await app.keyboard.press("ArrowDown");
  expect(app.texts()).toContain("Highlighted: open-terminal");
  expect(app.viewStyle("id:cmd-inline >> role:option[Open Terminal]")?.backgroundColor).toBe("#5294ffff");
  await app.keyboard.press("ArrowDown");
  expect(app.texts()).toContain("Highlighted: theme-blue");

  // Enter selects highlighted item
  await app.keyboard.press("Enter");
  expect(app.texts()).toContain("Selected: theme-blue");

  // Disabled item rejects pointer press
  await expect(app.press("text:Deploy Production (Locked)")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });

  // Search filtering by keyword ("console" -> Open Terminal)
  await app.type("label:Search workspace commands", "console");
  expect(app.texts()).toContain("Query: console");
  expect(app.texts()).toContain("Open Terminal");
  expect(app.texts()).not.toContain("Create New File");
  await app.press("id:cmd-ref-count");
  await app.waitUntil(() => app.texts().includes("Matched: 1"));
  await app.press("id:cmd-ref-focus");

  // Escape clears non-empty query BEFORE firing onCancel
  await app.keyboard.press("Escape");
  expect(app.texts()).toContain("Query: ");
  expect(app.texts()).toContain("CancelCount: 0");
  expect(app.texts()).toContain("Create New File");

  // Second Escape (empty query) fires onCancel
  await app.keyboard.press("Escape");
  expect(app.texts()).toContain("CancelCount: 1");

  // Empty fallback when query matches nothing
  await app.type("label:Search workspace commands", "zzzznotfound");
  expect(app.texts()).toContain("No results found.");

  // Loading state suppresses empty fallback and sets busy A11y state on listbox
  await app.press("id:cmd-toggle-loading");
  expect(app.texts()).not.toContain("No results found.");
  expect(app.accessibility("id:cmd-inline >> role:listbox")).toMatchObject({
    busy: true,
  });
  await app.press("id:cmd-toggle-loading");
  expect(app.texts()).toContain("No results found.");
  await app.press("id:cmd-ref-focus");
  await app.keyboard.press("Escape");
  expect(app.texts()).toContain("Create New File");

  // Custom renderItem & non-searchable command
  expect(app.texts()).toContain("Custom: Alpha Run");
  await app.press("text:Custom: Beta Build");
  expect(app.texts()).toContain("Selected: beta");

  // Live palette switch
  await app.press("id:cmd-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await snap(app, "command", "palette-emerald");
});

test("CommandDialog opens centered via trigger or shortcut, auto-focuses search, clears query before closing on Escape, closes on selection, and restores trigger focus", async () => {
  const app = await open("./fixtures/command.tsx", {
    platform: "macos",
    width: 800,
    height: 600,
  });

  expect(app.texts()).toContain("DialogOpen: closed");
  expect(app.shows("id:cmd-dialog-panel")).toBe(false);

  // Focus trigger via Tab and open with Enter so trigger focus restoration can be verified
  await app.keyboard.press("Tab");
  await app.keyboard.press("Enter");
  await app.waitFor("id:cmd-dialog-panel");
  expect(app.texts()).toContain("DialogOpen: open");

  // Centered modal layout (inner Command surface is centered, not docked at (0, 0))
  const dialogCmdLayout = app.layout("id:cmd-dialog");
  expect(dialogCmdLayout).not.toBeNull();
  expect(dialogCmdLayout!.x).toBeGreaterThan(50);
  expect(dialogCmdLayout!.y).toBeGreaterThan(50);
  expect(dialogCmdLayout!.clipped).toBe(false);
  const centerX = dialogCmdLayout!.x + dialogCmdLayout!.width / 2;
  const centerY = dialogCmdLayout!.y + dialogCmdLayout!.height / 2;
  expect(Math.abs(centerX - 400)).toBeLessThan(20);
  expect(Math.abs(centerY - 300)).toBeLessThan(30);

  // Accessibility metadata on DialogContent
  expect(app.accessibility("id:cmd-dialog-panel")).toMatchObject({
    role: "dialog",
    label: "Global Command Menu",
    description: "Search commands and jump to actions.",
  });

  await app.wait(200);
  await snap(app, "command", "dialog-open");

  // Type into auto-focused search input (or verify autoFocus works by typing directly / targeting search)
  await app.type("label:Search global commands", "term");
  expect(app.shows("id:cmd-dialog >> text:Open Terminal")).toBe(true);
  expect(app.shows("id:cmd-dialog >> text:Create New File")).toBe(false);

  // First Escape clears non-empty query without closing dialog; second Escape closes dialog
  await app.keyboard.press("Escape");
  expect(app.shows("id:cmd-dialog-panel")).toBe(true);
  expect(app.shows("id:cmd-dialog >> text:Create New File")).toBe(true);
  await app.keyboard.press("Escape");
  await app.waitFor("id:cmd-dialog-panel", { state: "gone" });
  expect(app.texts()).toContain("DialogOpen: closed");
  expect(app.texts()).toContain("DialogCancel: 1");

  // Trigger focus restoration: pressing Enter re-opens the dialog immediately if focus was restored!
  await app.keyboard.press("Enter");
  await app.waitFor("id:cmd-dialog-panel");
  expect(app.texts()).toContain("DialogOpen: open");

  // Selecting an item via ArrowDown (from initial 1st item "new-file" -> "open-terminal") + Enter fires onSelect and closes dialog
  await app.keyboard.press("ArrowDown");
  await app.keyboard.press("Enter");
  await app.waitFor("id:cmd-dialog-panel", { state: "gone" });
  expect(app.texts()).toContain("DialogSelected: open-terminal");
  expect(app.texts()).toContain("DialogOpen: closed");

  // Focus was restored to trigger after selection dismissal too: Enter re-opens, then Escape closes
  await app.keyboard.press("Enter");
  await app.waitFor("id:cmd-dialog-panel");
  await app.keyboard.press("Escape");
  await app.waitFor("id:cmd-dialog-panel", { state: "gone" });

  // Shortcut mod+k toggles CommandDialog open and closed
  await app.keyboard.press("mod+k");
  await app.waitFor("id:cmd-dialog-panel");
  expect(app.texts()).toContain("DialogOpen: open");
  await app.keyboard.press("mod+k");
  await app.waitFor("id:cmd-dialog-panel", { state: "gone" });
  expect(app.texts()).toContain("DialogOpen: closed");

  // closeOnSelect={false} + showCloseButton={true} + backdrop press
  await app.press("id:cmd-dialog-stay-trigger");
  await app.waitFor("id:cmd-dialog-stay-panel");
  await app.press("id:cmd-dialog-stay >> text:Open Terminal");
  expect(app.texts()).toContain("StaySelected: open-terminal");
  expect(app.shows("id:cmd-dialog-stay-panel")).toBe(true);
  await app.press("id:cmd-dialog-close-btn");
  await app.waitFor("id:cmd-dialog-stay-panel", { state: "gone" });

  // Backdrop press dismissal
  await app.press("id:cmd-dialog-stay-trigger");
  await app.waitFor("id:cmd-dialog-stay-panel");
  await app.press("id:cmd-dialog-stay-backdrop", { position: { x: 16, y: 16 } });
  await app.waitFor("id:cmd-dialog-stay-panel", { state: "gone" });
});
