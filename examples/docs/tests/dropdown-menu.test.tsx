import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("DropdownMenu opens on trigger press, handles standard/destructive/disabled/closeOnSelect items, and dismisses on Escape and outside press", async () => {
  const app = await open("./fixtures/dropdown-menu.tsx", {
    platform: "macos",
    width: 720,
    height: 640,
  });

  expect(app.texts()).toContain("Action: none");
  expect(app.texts()).toContain("Open: closed");
  await app.waitFor("id:item-profile", { state: "gone" });

  // Open via trigger press
  await app.press("id:trigger-basic");
  expect(app.texts()).toContain("Open: open");
  expect(app.shows("id:menu-label")).toBe(true);
  expect(app.shows("id:item-profile")).toBe(true);
  expect(app.shows("id:shortcut-profile")).toBe(true);
  expect(app.shows("id:item-delete")).toBe(true);
  expect(app.layout("id:item-profile")?.clipped).toBe(false);
  expect(app.layout("id:item-delete")?.clipped).toBe(false);
  await snap(app, "dropdown-menu", "open-basic");

  expect(app.accessibility("id:item-profile")).toMatchObject({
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
  expect(app.shows("id:item-profile")).toBe(true);

  // Selecting standard item fires onSelect and closes menu
  await app.press("id:item-profile");
  expect(app.texts()).toContain("Action: profile");
  expect(app.texts()).toContain("Open: closed");
  await app.waitFor("id:item-profile", { state: "gone" });

  // Re-open and select destructive item
  await app.press("id:trigger-basic");
  await app.press("id:item-delete");
  expect(app.texts()).toContain("Action: delete");
  expect(app.texts()).toContain("Open: closed");

  // Re-open and dismiss with Escape
  await app.press("id:trigger-basic");
  expect(app.texts()).toContain("Open: open");
  await app.keyboard.press("Escape");
  expect(app.texts()).toContain("Open: closed");
  await app.waitFor("id:item-profile", { state: "gone" });

  // Re-open and dismiss with outside press
  await app.press("id:trigger-basic");
  expect(app.texts()).toContain("Open: open");
  await app.press("id:outside-target");
  expect(app.texts()).toContain("Open: closed");
  await app.waitFor("id:item-profile", { state: "gone" });
});

test("DropdownMenuCheckboxItem and DropdownMenuRadioGroup/RadioItem manage controlled/uncontrolled selection and accessibility roles", async () => {
  const app = await open("./fixtures/dropdown-menu.tsx", {
    platform: "macos",
    width: 720,
    height: 640,
  });

  expect(app.texts()).toContain("StatusBar: on | Panel: off");
  expect(app.texts()).toContain("Position: bottom | Align: left");

  await app.press("id:trigger-choices");

  // Checkbox accessibility roles & initial checked states
  expect(app.accessibility("id:check-statusbar")).toMatchObject({
    role: "menuitemcheckbox",
    checked: "true",
    disabled: false,
  });
  expect(app.accessibility("id:check-panel")).toMatchObject({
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
  await app.press("id:check-statusbar");
  expect(app.texts()).toContain("StatusBar: off | Panel: off");
  expect(app.accessibility("id:check-statusbar")?.checked).toBe("false");

  await app.press("id:check-panel");
  expect(app.texts()).toContain("StatusBar: off | Panel: on");
  expect(app.accessibility("id:check-panel")?.checked).toBe("true");

  await app.press("id:check-uncontrolled");
  expect(app.accessibility("id:check-uncontrolled")?.checked).toBe("true");

  await expect(app.press("id:check-disabled")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });

  // Controlled RadioGroup accessibility roles & exclusive selection
  expect(app.accessibility("id:radio-top")).toMatchObject({
    role: "menuitemradio",
    checked: "false",
  });
  expect(app.accessibility("id:radio-bottom")).toMatchObject({
    role: "menuitemradio",
    checked: "true",
  });
  expect(app.accessibility("id:radio-right")).toMatchObject({
    role: "menuitemradio",
    checked: "false",
  });
  expect(app.accessibility("id:radio-disabled")).toMatchObject({
    role: "menuitemradio",
    disabled: true,
  });

  await app.press("id:radio-top");
  expect(app.texts()).toContain("Position: top | Align: left");
  expect(app.accessibility("id:radio-top")?.checked).toBe("true");
  expect(app.accessibility("id:radio-bottom")?.checked).toBe("false");

  await app.press("id:radio-right");
  expect(app.texts()).toContain("Position: right | Align: left");
  expect(app.accessibility("id:radio-right")?.checked).toBe("true");
  expect(app.accessibility("id:radio-top")?.checked).toBe("false");

  await expect(app.press("id:radio-disabled")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });

  // Uncontrolled RadioGroup exclusive selection
  expect(app.accessibility("id:radio-align-left")?.checked).toBe("true");
  expect(app.accessibility("id:radio-align-center")?.checked).toBe("false");
  await app.press("id:radio-align-center");
  expect(app.texts()).toContain("Position: right | Align: center");
  expect(app.accessibility("id:radio-align-left")?.checked).toBe("false");
  expect(app.accessibility("id:radio-align-center")?.checked).toBe("true");

  await snap(app, "dropdown-menu", "open-choices");

  await app.keyboard.press("Escape");
  await app.waitFor("id:check-statusbar", { state: "gone" });
});

test("DropdownMenuSub supports cascading submenus via hover and keyboard (ArrowRight/Enter/Space/ArrowLeft/Escape)", async () => {
  const app = await open("./fixtures/dropdown-menu.tsx", {
    platform: "macos",
    width: 720,
    height: 640,
  });

  await app.press("id:trigger-basic");
  expect(app.texts()).toContain("SubOpen: closed");
  await app.waitFor("id:sub-item-email", { state: "gone" });
  expect(app.accessibility("id:sub-invite-trigger")).toMatchObject({
    role: "menuitem",
    expanded: false,
  });

  // Hover opens submenu (BaseSubmenu opens after its built-in hover delay)
  await app.hover("id:sub-invite-trigger");
  await app.waitFor("id:sub-item-email", { state: "shown" });
  expect(app.texts()).toContain("SubOpen: open");
  expect(app.accessibility("id:sub-invite-trigger")?.expanded).toBe(true);
  expect(app.shows("id:sub-invite-content")).toBe(true);
  expect(app.shows("id:sub-item-email")).toBe(true);
  expect(app.shows("id:sub-item-message")).toBe(true);
  await snap(app, "dropdown-menu", "open-submenu");

  // Selecting submenu item triggers onSelect and closes entire menu
  await app.press("id:sub-item-email");
  expect(app.texts()).toContain("Action: invite-email");
  expect(app.texts()).toContain("Open: closed");
  await app.waitFor("id:sub-item-email", { state: "gone" });

  // Keyboard cascade: Tab focuses trigger -> Enter opens menu -> ArrowDown skips disabled -> navigate to Invite Users -> ArrowRight opens submenu
  await app.keyboard.press("Tab");
  await app.keyboard.press("Enter");
  expect(app.texts()).toContain("Open: open");
  // Focus is on item-profile (0). Enabled items: item-profile(0), item-keep-open(1), sub-invite(2), sub-custom-icon(3), item-delete(4)
  await app.keyboard.press("ArrowDown"); // -> item-keep-open (skips item-disabled)
  await app.keyboard.press("ArrowDown"); // -> sub-invite
  await app.keyboard.press("ArrowRight"); // opens sub-invite, focuses sub-item-email
  expect(app.texts()).toContain("SubOpen: open");
  expect(app.shows("id:sub-item-email")).toBe(true);

  // ArrowLeft closes submenu back to sub-invite trigger (parent menu remains open)
  await app.keyboard.press("ArrowLeft");
  expect(app.texts()).toContain("SubOpen: closed");
  await app.waitFor("id:sub-item-email", { state: "gone" });
  expect(app.texts()).toContain("Open: open");

  // Space opens submenu again, Escape closes only submenu
  await app.keyboard.press("Space");
  expect(app.texts()).toContain("SubOpen: open");
  await app.keyboard.press("Escape");
  expect(app.texts()).toContain("SubOpen: closed");
  expect(app.texts()).toContain("Open: open");

  // Enter opens submenu, ArrowDown moves to Message, Enter selects it and closes whole menu
  await app.keyboard.press("Enter");
  expect(app.texts()).toContain("SubOpen: open");
  await app.keyboard.press("ArrowDown");
  await app.keyboard.press("Enter");
  expect(app.texts()).toContain("Action: invite-message");
  expect(app.texts()).toContain("Open: closed");

  // Chrome Icon override submenu works, disabled submenu (and disabled SubTrigger) do not open
  await app.press("id:trigger-basic");
  expect(app.accessibility("id:sub-disabled-trigger")).toMatchObject({
    role: "menuitem",
    disabled: true,
  });
  await app.hover("id:sub-disabled-trigger");
  await app.wait(250);
  expect(app.shows("id:sub-disabled-item")).toBe(false);

  // Disabled set only on DropdownMenuSubTrigger must disable underlying BaseSubmenu (hover/press/keyboard)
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

  // Keyboard navigation skips both disabled submenus: sub-custom-trigger -> ArrowDown lands on item-delete (not sub-trigger-disabled)
  await app.keyboard.press("End"); // item-delete
  await app.keyboard.press("ArrowUp"); // sub-custom-trigger (skips both disabled submenus)
  await app.keyboard.press("ArrowDown"); // back to item-delete
  await app.keyboard.press("ArrowRight"); // item-delete has no submenu, sub-trigger-disabled must stay closed
  expect(app.shows("id:sub-trigger-disabled-item")).toBe(false);

  await app.hover("id:sub-custom-trigger");
  await app.waitFor("id:sub-item-pdf", { state: "shown" });
  expect(app.shows("id:sub-item-pdf")).toBe(true);
  await app.press("id:sub-item-pdf");
  expect(app.texts()).toContain("Action: export-pdf");
});

test("DropdownMenu supports full desktop keyboard navigation (Enter/Space/ArrowDown/ArrowUp/Home/End), controlled open, focus restoration, and live palette switching", async () => {
  const app = await open("./fixtures/dropdown-menu.tsx", {
    platform: "macos",
    width: 720,
    height: 640,
  });

  // Tab focuses trigger-basic
  await app.keyboard.press("Tab");

  // Enter opens menu with focus on first enabled item (Profile)
  await app.keyboard.press("Enter");
  expect(app.texts()).toContain("Open: open");

  // End jumps to last enabled item (Delete Account), Home jumps back to first (Profile)
  await app.keyboard.press("End");
  await snap(app, "dropdown-menu", "keyboard-focus");
  await app.keyboard.press("Home");
  await app.keyboard.press("ArrowDown"); // skips disabled Billing -> lands on Pin Item (closeOnSelect={false})
  await app.keyboard.press("Enter");
  expect(app.texts()).toContain("KeepOpen: 1");
  expect(app.texts()).toContain("Open: open");

  // Escape dismisses menu AND restores focus to trigger-basic
  await app.keyboard.press("Escape");
  expect(app.texts()).toContain("Open: closed");

  // Space re-opens menu immediately because focus was restored to trigger-basic
  await app.keyboard.press("Space");
  expect(app.texts()).toContain("Open: open");
  await app.keyboard.press("Escape");
  expect(app.texts()).toContain("Open: closed");

  // ArrowDown on focused trigger opens menu; ArrowDown -> Pin Item, then ArrowUp skips disabled Billing back to Profile
  await app.keyboard.press("ArrowDown");
  expect(app.texts()).toContain("Open: open");
  await app.keyboard.press("ArrowDown"); // -> Pin Item
  await app.keyboard.press("ArrowUp"); // skips disabled Billing -> Profile
  await app.keyboard.press("Enter");
  expect(app.texts()).toContain("Action: profile");
  expect(app.texts()).toContain("Open: closed");

  // ArrowUp on focused trigger opens menu cleanly and focuses the last enabled item (Delete Account)
  // Note: kept as the final trigger-keyboard sequence because nsh 0.9.0 macOS does not restore
  // trigger focus on close after ArrowUp-triggered open (see docs/upstream-nsh-issues.md #12).
  await app.keyboard.press("ArrowUp");
  expect(app.texts()).toContain("Open: open");
  await app.keyboard.press("Enter");
  expect(app.texts()).toContain("Action: delete");
  expect(app.texts()).toContain("Open: closed");

  // Controlled DropdownMenu open/close synchronization
  expect(app.texts()).toContain("ControlledOpen: closed");
  await app.press("id:trigger-controlled");
  expect(app.texts()).toContain("ControlledOpen: open");
  expect(app.shows("id:controlled-item-copy")).toBe(true);
  await app.press("id:controlled-item-copy");
  expect(app.texts()).toContain("Action: controlled-copy");
  expect(app.texts()).toContain("ControlledOpen: closed");

  // Live palette switch updates popup chrome cleanly
  await app.press("id:palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await app.press("id:trigger-basic");
  expect(app.shows("id:item-profile")).toBe(true);
  await snap(app, "dropdown-menu", "palette-emerald");
  await app.keyboard.press("Escape");
});
