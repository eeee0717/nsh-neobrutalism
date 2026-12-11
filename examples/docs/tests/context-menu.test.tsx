import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("Context Menu Sides places the preview menu on each requested side of the pointer", async () => {
  const app = await open("../App.tsx", {
    platform: "macos",
    width: 820,
    height: 600,
    host: { params: { component: "context-menu--sides" } },
  });

  for (const side of ["top", "right", "bottom", "left"] as const) {
    const selector = `text:Right click (${side})`;
    const trigger = app.layout(selector)!;
    const pointerX = trigger.x + trigger.width / 2;
    const pointerY = trigger.y + trigger.height / 2;
    await app.rightClick(selector);
    await app.waitFor("text:Reload");
    const first = app.layout("text:Back")!;
    const last = app.layout("text:Reload")!;
    const distance = {
      top: pointerY - last.y - last.height,
      right: first.x - pointerX,
      bottom: first.y - pointerY,
      left: pointerX - first.x - first.width,
    }[side];
    expect(distance).toBeGreaterThan(0);
    expect(first.clipped).toBe(false);
    expect(last.clipped).toBe(false);
    await snap(app, "context-menu", `sides-${side}`);
    await app.keyboard.press("Escape");
    await app.waitFor("text:Reload", { state: "gone" });
  }
});

test("ContextMenu opens on rightClick at pointer, ignores rightClick when disabled, handles standard/destructive/disabled/closeOnSelect items, and dismisses on Escape and outside press", async () => {
  const app = await open("./fixtures/context-menu.tsx", {
    platform: "macos",
    width: 820,
    height: 720,
  });

  expect(app.texts()).toContain("Action: none");
  expect(app.texts()).toContain("Open: closed");
  expect(app.texts()).toContain("DisabledOpenCount: 0");
  await app.waitFor("id:item-back", { state: "gone" });

  // Disabled context menu does nothing on secondary click
  await app.rightClick("id:trigger-disabled");
  expect(app.shows("id:disabled-menu-item")).toBe(false);
  expect(app.texts()).toContain("DisabledOpenCount: 0");

  // Open via desktop secondary click (rightClick)
  await app.rightClick("id:trigger-basic");
  expect(app.texts()).toContain("Open: open");
  expect(app.shows("id:menu-label")).toBe(true);
  expect(app.shows("id:item-back")).toBe(true);
  expect(app.shows("id:shortcut-back")).toBe(true);
  expect(app.shows("id:item-delete")).toBe(true);
  expect(app.layout("id:item-back")?.clipped).toBe(false);
  expect(app.layout("id:item-delete")?.clipped).toBe(false);
  await snap(app, "context-menu", "open-right-click");

  expect(app.accessibility("id:item-back")).toMatchObject({
    role: "menuitem",
    disabled: false,
  });
  expect(app.accessibility("id:item-disabled")).toMatchObject({
    role: "menuitem",
    disabled: true,
  });

  // Disabled item cannot be selected
  await expect(app.press("id:item-disabled")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
  expect(app.texts()).toContain("Action: none");

  // closeOnSelect={false} triggers onSelect while keeping menu open
  await app.press("id:item-keep-open");
  expect(app.texts()).toContain("KeepOpen: 1");
  expect(app.texts()).toContain("Open: open");
  expect(app.shows("id:item-back")).toBe(true);

  // Selecting standard item fires onSelect and closes menu
  await app.press("id:item-back");
  expect(app.texts()).toContain("Action: back");
  expect(app.texts()).toContain("Open: closed");
  await app.waitFor("id:item-back", { state: "gone" });

  // Re-open and select destructive item
  await app.wait(50);
  await app.rightClick("id:trigger-basic");
  await app.waitFor("id:item-delete", { state: "shown" });
  await app.press("id:item-delete");
  expect(app.texts()).toContain("Action: delete");
  expect(app.texts()).toContain("Open: closed");

  // Re-open and dismiss with Escape
  await app.wait(50);
  await app.rightClick("id:trigger-basic");
  await app.waitFor("id:item-back", { state: "shown" });
  expect(app.texts()).toContain("Open: open");
  await app.keyboard.press("Escape");
  expect(app.texts()).toContain("Open: closed");
  await app.waitFor("id:item-back", { state: "gone" });

  // Re-open and dismiss with outside press
  await app.wait(50);
  await app.rightClick("id:trigger-basic");
  await app.waitFor("id:item-back", { state: "shown" });
  expect(app.texts()).toContain("Open: open");
  await app.press("id:outside-target");
  expect(app.texts()).toContain("Open: closed");
  await app.waitFor("id:item-back", { state: "gone" });
});

test("ContextMenuCheckboxItem and ContextMenuRadioGroup/RadioItem manage controlled/uncontrolled selection and accessibility roles", async () => {
  const app = await open("./fixtures/context-menu.tsx", {
    platform: "macos",
    width: 820,
    height: 720,
  });

  expect(app.texts()).toContain("Bookmarks: on | FullUrls: off");
  expect(app.texts()).toContain("Person: pedro | Density: compact");

  await app.rightClick("id:trigger-choices");

  // Checkbox accessibility roles & initial checked states
  expect(app.accessibility("id:check-bookmarks")).toMatchObject({
    role: "menuitemcheckbox",
    checked: "true",
    disabled: false,
  });
  expect(app.accessibility("id:check-urls")).toMatchObject({
    role: "menuitemcheckbox",
    checked: "false",
  });
  expect(app.accessibility("id:check-uncontrolled")).toMatchObject({
    role: "menuitemcheckbox",
    checked: "false",
  });
  expect(app.accessibility("id:check-disabled")).toMatchObject({
    role: "menuitemcheckbox",
    checked: "true",
    disabled: true,
  });

  // Toggle controlled & uncontrolled checkboxes (closeOnSelect={false})
  await app.press("id:check-bookmarks");
  expect(app.texts()).toContain("Bookmarks: off | FullUrls: off");
  expect(app.accessibility("id:check-bookmarks")?.checked).toBe("false");

  await app.press("id:check-urls");
  expect(app.texts()).toContain("Bookmarks: off | FullUrls: on");
  expect(app.accessibility("id:check-urls")?.checked).toBe("true");

  await app.press("id:check-uncontrolled");
  expect(app.accessibility("id:check-uncontrolled")?.checked).toBe("true");

  await expect(app.press("id:check-disabled")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });

  // Controlled RadioGroup accessibility roles & exclusive selection
  expect(app.accessibility("id:radio-pedro")).toMatchObject({
    role: "menuitemradio",
    checked: "true",
  });
  expect(app.accessibility("id:radio-colm")).toMatchObject({
    role: "menuitemradio",
    checked: "false",
  });
  expect(app.accessibility("id:radio-ada")).toMatchObject({
    role: "menuitemradio",
    checked: "false",
  });
  expect(app.accessibility("id:radio-disabled")).toMatchObject({
    role: "menuitemradio",
    disabled: true,
  });

  await app.press("id:radio-colm");
  expect(app.texts()).toContain("Person: colm | Density: compact");
  expect(app.accessibility("id:radio-colm")?.checked).toBe("true");
  expect(app.accessibility("id:radio-pedro")?.checked).toBe("false");

  await app.press("id:radio-ada");
  expect(app.texts()).toContain("Person: ada | Density: compact");
  expect(app.accessibility("id:radio-ada")?.checked).toBe("true");
  expect(app.accessibility("id:radio-colm")?.checked).toBe("false");

  await expect(app.press("id:radio-disabled")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });

  // Uncontrolled RadioGroup exclusive selection
  expect(app.accessibility("id:radio-density-compact")?.checked).toBe("true");
  expect(app.accessibility("id:radio-density-cozy")?.checked).toBe("false");
  await app.press("id:radio-density-cozy");
  expect(app.texts()).toContain("Person: ada | Density: cozy");
  expect(app.accessibility("id:radio-density-compact")?.checked).toBe("false");
  expect(app.accessibility("id:radio-density-cozy")?.checked).toBe("true");

  await snap(app, "context-menu", "open-choices");

  await app.keyboard.press("Escape");
  await app.waitFor("id:check-bookmarks", { state: "gone" });
});

test("ContextMenuSub supports cascading submenus via hover and keyboard (ArrowRight/Space/Enter/ArrowLeft/Escape)", async () => {
  const app = await open("./fixtures/context-menu.tsx", {
    platform: "macos",
    width: 820,
    height: 720,
  });

  await app.rightClick("id:trigger-basic");
  expect(app.texts()).toContain("SubOpen: closed");
  await app.waitFor("id:sub-item-save", { state: "gone" });
  expect(app.accessibility("id:sub-more-trigger")).toMatchObject({
    role: "menuitem",
    expanded: false,
  });

  // Hover opens submenu (BaseSubmenu built-in hover delay)
  await app.hover("id:sub-more-trigger");
  await app.waitFor("id:sub-item-save", { state: "shown" });
  expect(app.texts()).toContain("SubOpen: open");
  expect(app.accessibility("id:sub-more-trigger")?.expanded).toBe(true);
  expect(app.shows("id:sub-more-content")).toBe(true);
  expect(app.shows("id:sub-item-save")).toBe(true);
  expect(app.shows("id:sub-item-shortcut")).toBe(true);
  await snap(app, "context-menu", "open-submenu");

  // Selecting submenu item triggers onSelect and closes entire menu
  await app.press("id:sub-item-save");
  expect(app.texts()).toContain("Action: save-page");
  expect(app.texts()).toContain("Open: closed");
  await app.waitFor("id:sub-item-save", { state: "gone" });

  // Keyboard cascade after pointer open:
  // Home deterministically focuses first enabled item (item-back(0)) across headless and macOS,
  // ArrowDown skips disabled Forward -> item-keep-open(1), next ArrowDown -> sub-more(2)
  await app.wait(50);
  await app.rightClick("id:trigger-basic");
  await app.waitFor("id:item-back", { state: "shown" });
  expect(app.texts()).toContain("Open: open");
  await app.keyboard.press("Home"); // -> item-back (0)
  await app.keyboard.press("ArrowDown"); // -> item-keep-open (1, skips disabled Forward)
  await app.keyboard.press("ArrowDown"); // -> sub-more (2)
  await app.keyboard.press("ArrowRight"); // opens sub-more, focuses sub-item-save
  expect(app.texts()).toContain("SubOpen: open");
  expect(app.shows("id:sub-item-save")).toBe(true);

  // ArrowLeft closes submenu back to sub-more trigger (parent menu remains open)
  await app.keyboard.press("ArrowLeft");
  expect(app.texts()).toContain("SubOpen: closed");
  await app.waitFor("id:sub-item-save", { state: "gone" });
  expect(app.texts()).toContain("Open: open");

  // Space opens submenu again, Escape closes only submenu
  await app.keyboard.press("Space");
  expect(app.texts()).toContain("SubOpen: open");
  await app.keyboard.press("Escape");
  expect(app.texts()).toContain("SubOpen: closed");
  expect(app.texts()).toContain("Open: open");

  // Enter opens submenu, ArrowDown moves to Create Shortcut, Enter selects it and closes whole menu
  await app.keyboard.press("Enter");
  expect(app.texts()).toContain("SubOpen: open");
  await app.keyboard.press("ArrowDown");
  await app.keyboard.press("Enter");
  expect(app.texts()).toContain("Action: create-shortcut");
  expect(app.texts()).toContain("Open: closed");

  // Disabled submenu (and disabled SubTrigger) do not open; Chrome Icon override submenu works
  await app.rightClick("id:trigger-basic");
  expect(app.accessibility("id:sub-disabled-trigger")).toMatchObject({
    role: "menuitem",
    disabled: true,
  });
  await app.hover("id:sub-disabled-trigger");
  await app.wait(250);
  expect(app.shows("id:sub-disabled-item")).toBe(false);

  expect(app.accessibility("id:sub-trigger-disabled-trigger")).toMatchObject({
    role: "menuitem",
    disabled: true,
  });
  await app.hover("id:sub-trigger-disabled-trigger");
  await app.wait(250);
  expect(app.shows("id:sub-trigger-disabled-item")).toBe(false);
  await expect(app.press("id:sub-trigger-disabled-trigger")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
  expect(app.shows("id:sub-trigger-disabled-item")).toBe(false);

  await app.hover("id:sub-custom-trigger");
  await app.waitFor("id:sub-item-copy-link", { state: "shown" });
  expect(app.shows("id:sub-item-copy-link")).toBe(true);
  await app.press("id:sub-item-copy-link");
  expect(app.texts()).toContain("Action: share-link");
});

test("ContextMenu controlled open={true} opens below trigger with focus on first enabled item, supports arrow/Home/End navigation, and responds to live palette switching", async () => {
  const app = await open("./fixtures/context-menu.tsx", {
    platform: "macos",
    width: 820,
    height: 720,
  });

  // Verify pointer-anchored rightClick opens near trigger midpoint (above trigger bottom)
  const basicTrigger = app.layout("id:trigger-basic")!;
  await app.rightClick("id:trigger-basic");
  const rightClickFirstItem = app.layout("id:menu-label")!;
  expect(rightClickFirstItem.y).toBeLessThan(basicTrigger.y + basicTrigger.height);
  await app.keyboard.press("Escape");

  // Controlled open={true} opens below trigger with keyboard focus already on first enabled item (skips leading disabled item)
  expect(app.texts()).toContain("ControlledOpen: closed");
  const controlledTrigger = app.layout("id:trigger-controlled")!;
  await app.press("id:open-controlled-btn");
  expect(app.texts()).toContain("ControlledOpen: open");
  expect(app.shows("id:controlled-item-copy")).toBe(true);

  const controlledPopupItem = app.layout("id:controlled-item-leading-disabled")!;
  expect(controlledPopupItem.clipped).toBe(false);
  expect(controlledPopupItem.y).toBeGreaterThanOrEqual(
    controlledTrigger.y + controlledTrigger.height,
  );
  await snap(app, "context-menu", "controlled-open");

  // Pressing Enter immediately activates the first enabled item (Copy Selection), skipping leading disabled item
  await app.keyboard.press("Enter");
  expect(app.texts()).toContain("Action: controlled-copy");
  expect(app.texts()).toContain("ControlledOpen: closed");

  // Re-open controlled menu, test ArrowDown/ArrowUp skipping disabled, End/Home, and Enter selection
  await app.press("id:open-controlled-btn");
  expect(app.texts()).toContain("ControlledOpen: open");
  await app.keyboard.press("End"); // -> Archive
  await app.keyboard.press("Home"); // -> Copy Selection (first enabled)
  await app.keyboard.press("ArrowDown"); // skips Paste (Disabled) -> Duplicate
  await app.keyboard.press("ArrowUp"); // skips Paste (Disabled) -> Copy Selection
  await app.keyboard.press("ArrowDown"); // -> Duplicate
  await app.keyboard.press("Enter");
  expect(app.texts()).toContain("Action: controlled-duplicate");
  expect(app.texts()).toContain("ControlledOpen: closed");

  // Re-open controlled menu, End jumps to last enabled item (Archive), Enter selects it
  await app.press("id:open-controlled-btn");
  expect(app.texts()).toContain("ControlledOpen: open");
  await app.keyboard.press("End");
  await app.keyboard.press("Enter");
  expect(app.texts()).toContain("Action: controlled-archive");
  expect(app.texts()).toContain("ControlledOpen: closed");

  // Re-open controlled menu via rightClick and dismiss with Escape (fires onCancel)
  await app.rightClick("id:trigger-controlled");
  expect(app.texts()).toContain("ControlledOpen: open");
  await app.keyboard.press("Escape");
  expect(app.texts()).toContain("ControlledOpen: closed");
  expect(app.texts()).toContain("Cancels: 1");

  // Live palette switch updates popup chrome cleanly
  await app.press("id:palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await app.rightClick("id:trigger-basic");
  expect(app.shows("id:item-back")).toBe(true);
  await snap(app, "context-menu", "palette-emerald");
  await app.keyboard.press("Escape");
});
