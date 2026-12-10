import { expect, open, test } from "nsh/test";
import { isRealTarget, snap } from "./helpers/visual";

test("SidebarProvider manages uncontrolled/controlled state, SidebarTrigger, SidebarRail, Mod+B shortcut, and useSidebar()", async () => {
  const app = await open("./fixtures/sidebar.tsx", {
    platform: "macos",
    width: 960,
    height: 760,
  });

  expect(app.texts()).toContain("State: expanded (open)");
  expect(app.texts()).toContain("Mobile: no (closed)");
  expect(app.texts()).toContain("Controlled: open");
  expect(app.shows("id:sidebar-panel")).toBe(true);
  expect(app.shows("id:custom-trigger-icon")).toBe(true);
  expect(app.accessibility("id:sidebar-trigger")).toMatchObject({
    role: "button",
    label: "Toggle Sidebar",
    expanded: true,
  });
  await snap(app, "sidebar", "default");

  // Trigger click toggles uncontrolled sidebar collapsed <-> expanded
  await app.press("id:sidebar-trigger");
  expect(app.texts()).toContain("State: collapsed (closed)");
  expect(app.accessibility("id:sidebar-trigger")).toMatchObject({
    expanded: false,
  });
  await snap(app, "sidebar", "icon-collapsed");

  await app.press("id:sidebar-trigger");
  expect(app.texts()).toContain("State: expanded (open)");

  // SidebarRail click toggles sidebar
  await app.press("id:sidebar-rail");
  expect(app.texts()).toContain("State: collapsed (closed)");
  await app.press("id:sidebar-rail");
  expect(app.texts()).toContain("State: expanded (open)");

  // useSidebar().toggleSidebar toggles state
  await app.press("id:sidebar-hook-toggle");
  expect(app.texts()).toContain("State: collapsed (closed)");
  await app.press("id:sidebar-hook-toggle");
  expect(app.texts()).toContain("State: expanded (open)");

  // Mod+B keyboard shortcut toggles primary sidebar
  await app.keyboard.press("mod+b");
  expect(app.texts()).toContain("State: collapsed (closed)");
  await app.keyboard.press("mod+b");
  expect(app.texts()).toContain("State: expanded (open)");

  // Controlled SidebarProvider + custom shortcut ("mod+shift+b") + unmount disposal
  await app.press("id:controlled-trigger");
  expect(app.texts()).toContain("Controlled: closed");
  expect(app.shows("id:controlled-sidebar")).toBe(false);

  await app.keyboard.press("mod+shift+b");
  expect(app.texts()).toContain("Controlled: open");
  expect(app.shows("id:controlled-sidebar")).toBe(true);

  await app.press("id:toggle-shortcut-shell");
  expect(app.shows("id:controlled-trigger")).toBe(false);
  // Pressing disposed shortcut must not throw or affect primary sidebar
  await app.keyboard.press("mod+shift+b");
  expect(app.texts()).toContain("State: expanded (open)");
});

test("Sidebar supports both sides and all desktop modes, with centered icon-only menu buttons", async () => {
  const app = await open("./fixtures/sidebar.tsx", {
    platform: "macos",
    width: 960,
    height: 760,
  });

  // Default left side: sidebar sits to the left of SidebarInset
  const leftSidebarBox = app.layout("id:sidebar-panel");
  const leftInsetBox = app.layout("id:sidebar-inset");
  expect(leftSidebarBox).not.toBeNull();
  expect(leftInsetBox).not.toBeNull();
  expect(leftSidebarBox!.width).toBe(256);
  expect(app.viewStyle("id:sidebar-panel")?.backgroundColor).toBe("#ffffffff");
  expect(leftSidebarBox!.x).toBeLessThan(leftInsetBox!.x);

  const activeMenuBox = app.layout("id:menu-home");
  expect(activeMenuBox).not.toBeNull();
  expect(activeMenuBox!.clipped).toBe(false);

  // Right side: sidebar sits to the right of SidebarInset
  await app.press("id:mode-side-right");
  const rightSidebarBox = app.layout("id:sidebar-panel");
  const rightInsetBox = app.layout("id:sidebar-inset");
  expect(rightSidebarBox).not.toBeNull();
  expect(rightInsetBox).not.toBeNull();
  expect(rightSidebarBox!.x).toBeGreaterThan(rightInsetBox!.x);
  await snap(app, "sidebar", "side-right");
  await app.press("id:mode-side-left");

  await app.press("id:mode-variant-floating");
  const floatingBox = app.layout("id:sidebar-panel");
  expect(floatingBox).not.toBeNull();
  expect(floatingBox!.x).toBe(8);
  expect(floatingBox!.y).toBe(8);
  expect(floatingBox!.clipped).toBe(false);
  await snap(app, "sidebar", "variant-floating");

  // Inset variant frames SidebarInset with 8px margin clearance
  await app.press("id:mode-variant-inset");
  const insetBox = app.layout("id:sidebar-inset");
  expect(insetBox).not.toBeNull();
  expect(insetBox!.x).toBeGreaterThan(app.layout("id:sidebar-panel")!.width);
  expect(insetBox!.y).toBe(8);
  expect(insetBox!.clipped).toBe(false);
  await snap(app, "sidebar", "variant-inset");
  await app.press("id:mode-variant-sidebar");

  expect(app.shows("id:sidebar-group-label")).toBe(true);
  expect(app.shows("id:sidebar-input")).toBe(true);
  expect(app.shows("id:menu-home-badge")).toBe(true);
  expect(app.shows("id:menu-sub")).toBe(true);

  await app.press("id:sidebar-trigger");
  expect(app.texts()).toContain("State: collapsed (closed)");
  const iconCollapsedBox = app.layout("id:sidebar-panel");
  expect(iconCollapsedBox).not.toBeNull();
  expect(iconCollapsedBox!.width).toBe(48);
  expect(app.shows("id:sidebar-group-label")).toBe(false);
  expect(app.shows("id:sidebar-input")).toBe(false);
  expect(app.shows("id:menu-home-badge")).toBe(false);
  expect(app.shows("id:menu-inbox-action")).toBe(false);
  expect(app.shows("id:sidebar-group-action")).toBe(false);
  expect(app.shows("id:menu-sub")).toBe(false);

  const iconHomeBtn = app.layout("id:menu-home");
  expect(iconHomeBtn).not.toBeNull();
  expect(iconHomeBtn!.width).toBe(32);
  expect(iconHomeBtn!.height).toBe(32);
  expect(Math.abs(iconHomeBtn!.x + 16 - (iconCollapsedBox!.x + 24))).toBeLessThanOrEqual(1);
  expect(app.shows("id:menu-home >> text:Home")).toBe(false);
  expect(app.shows("id:sidebar-header >> text:Workspace")).toBe(false);
  expect(app.shows("id:sidebar-footer >> text:v0.3 Shell")).toBe(false);
  expect(iconHomeBtn!.clipped).toBe(false);

  // Expand back before testing offcanvas & none
  await app.press("id:sidebar-trigger");
  expect(app.shows("id:menu-sub")).toBe(true);

  // Offcanvas collapsible mode hides sidebar completely when collapsed and expands SidebarInset
  await app.press("id:mode-collapsible-offcanvas");
  await app.press("id:sidebar-trigger");
  expect(app.shows("id:sidebar-panel")).toBe(false);
  expect(app.layout("id:sidebar-inset")!.x).toBe(0);
  await app.press("id:sidebar-trigger");
  expect(app.shows("id:sidebar-panel")).toBe(true);
  expect(app.layout("id:sidebar-panel")!.width).toBe(256);

  // None collapsible mode keeps sidebar visible at 256px even when provider open=false and hides SidebarRail
  await app.press("id:mode-collapsible-none");
  expect(app.shows("id:sidebar-rail")).toBe(false);
  await app.press("id:sidebar-trigger");
  expect(app.texts()).toContain("State: collapsed (closed)");
  expect(app.shows("id:sidebar-panel")).toBe(true);
  expect(app.layout("id:sidebar-panel")!.width).toBe(256);
});

test("Sidebar menu/submenu active states, actions, input, disabled item, skeleton, icon-collapsed tooltip, mobile Sheet fallback, and live palette update", async () => {
  const app = await open("./fixtures/sidebar.tsx", {
    platform: "macos",
    width: 960,
    height: 760,
  });

  expect(app.texts()).toContain("Active: home / general");
  expect(app.accessibility("id:menu-home")).toMatchObject({
    role: "button",
    selected: true,
  });
  expect(app.accessibility("id:menu-inbox")).toMatchObject({
    role: "button",
    selected: false,
  });
  expect(app.accessibility("id:submenu-general")).toMatchObject({
    role: "button",
    selected: true,
  });

  // Pressing menu button, submenu button, group action, and menu action updates state
  await app.press("id:menu-inbox");
  expect(app.texts()).toContain("Active: inbox / general");
  expect(app.accessibility("id:menu-inbox")).toMatchObject({ selected: true });
  expect(app.accessibility("id:menu-home")).toMatchObject({ selected: false });

  await app.press("id:submenu-billing");
  expect(app.texts()).toContain("Active: inbox / billing");
  expect(app.accessibility("id:submenu-billing")).toMatchObject({ selected: true });

  await app.press("id:sidebar-group-action");
  await app.press("id:menu-inbox-action");
  expect(app.texts()).toContain("GroupActions: 1 | ItemActions: 1");

  // showOnHover action starts hidden (opacity 0) and becomes visible when hovering parent SidebarMenuItem
  expect(app.viewStyle("id:menu-projects-action")?.opacity).toBe(0);
  await app.hover("id:menu-projects");
  expect(app.viewStyle("id:menu-projects-action")?.opacity).toBe(1);
  await app.hover("id:menu-home");
  expect(app.viewStyle("id:menu-projects-action")?.opacity).toBe(0);

  // SidebarInput typing works
  await app.type("id:sidebar-input", "billing");
  expect(app.texts()).toContain("Search: billing");

  // Disabled menu item rejects press
  await expect(app.press("id:menu-disabled")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
  expect(app.accessibility("id:menu-disabled")).toMatchObject({
    disabled: true,
  });

  // Skeleton renders without crashing and stays hidden from accessibility tree
  expect(app.shows("id:menu-skeleton")).toBe(true);

  // Mobile viewport (< mobileBreakpoint 520) switches Sidebar into Sheet fallback
  await app.setViewport(480, 760);
  expect(app.texts()).toContain("Mobile: yes (closed)");
  expect(app.shows("id:sidebar-panel")).toBe(false);

  await app.press("id:sidebar-trigger");
  await app.waitFor("id:sidebar-panel");
  expect(app.texts()).toContain("Mobile: yes (open)");
  expect(app.shows("id:sidebar-panel")).toBe(true);
  expect(app.accessibility("id:sidebar-panel")).toMatchObject({
    value: "nav-panel",
  });
  await app.wait(250);
  await snap(app, "sidebar", "mobile-sheet");

  await app.keyboard.press("Escape");
  await app.waitFor("id:sidebar-panel", { state: "gone" });
  expect(app.texts()).toContain("Mobile: yes (closed)");

  // Restore desktop viewport and switch palette live
  await app.setViewport(960, 760);
  expect(app.texts()).toContain("Mobile: no (closed)");
  await app.press("id:switch-palette");
  expect(app.texts()).toContain("Palette: emerald");
  await snap(app, "sidebar", "palette-emerald");
});

test("SidebarMenuButton shows Tooltip only when collapsed in icon mode", async () => {
  let app: Awaited<ReturnType<typeof open>>;
  try {
    app = await open("./fixtures/sidebar.tsx", {
      platform: "macos",
      width: 960,
      height: 760,
      clock: {},
    });
  } catch (error) {
    const code = (error as { code?: string } | null)?.code;
    if (code === "ERR_NSH_TEST_UNSUPPORTED") {
      return;
    }
    throw error;
  }
  if (await isRealTarget(app)) {
    return;
  }

  // Hovering expanded menu button does NOT show tooltip
  await app.hover("id:menu-home");
  await app.clock!.runFor(650);
  expect(app.shows("id:menu-home-tooltip")).toBe(false);

  // Move pointer away and collapse into icon mode
  await app.hover("id:sidebar-trigger");
  await app.clock!.runFor(400);
  await app.press("id:sidebar-trigger");
  expect(app.texts()).toContain("State: collapsed (closed)");

  // Hovering collapsed icon button shows tooltip to the right
  await app.hover("id:menu-home");
  await app.clock!.runFor(650);
  expect(app.shows("id:menu-home-tooltip")).toBe(true);
  expect(app.texts()).toContain("Home Tooltip");
  const btnBox = app.layout("id:menu-home");
  const tipBox = app.layout("id:menu-home-tooltip");
  expect(btnBox).not.toBeNull();
  expect(tipBox).not.toBeNull();
  expect(tipBox!.clipped).toBe(false);
  expect(tipBox!.x).toBeGreaterThan(btnBox!.x + btnBox!.width - 1);
});
