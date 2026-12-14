import { expect, open, test } from "nsh/test";
import { isRealTarget, snap } from "./helpers/visual";

test("InputGroup supports inline/block addons, addon-press focus forwarding, typing, button passthrough, disabled/invalid, RTL, and palette switching", async () => {
  const app = await open("./fixtures/input-group.tsx", {
    platform: "macos",
    width: 640,
    height: 960,
  });

  expect(app.texts()).toContain("Search:  | Focus: 0 | Submitted: none");
  expect(app.texts()).toContain("Palette: green");
  expect(app.enabled("id:ig-search-input")).toBe(true);
  expect(app.enabled("id:ig-disabled-input")).toBe(false);
  expect(app.enabled("id:ig-disabled-btn")).toBe(false);

  expect(app.accessibility("id:ig-search-group")).toMatchObject({
    role: "group",
    label: "Search input group",
  });
  expect(app.accessibility("id:ig-search-input")).toMatchObject({
    role: "textbox",
    label: "Search query",
    disabled: false,
  });
  expect(app.accessibility("id:ig-disabled-input")).toMatchObject({
    role: "textbox",
    label: "Disabled grouped input",
    disabled: true,
  });

  // Inline layout geometry
  const startAddon = app.layout("id:ig-search-addon-start");
  const searchInput = app.layout("id:ig-search-input");
  const endAddon = app.layout("id:ig-search-addon-end");
  expect(startAddon).not.toBeNull();
  expect(searchInput).not.toBeNull();
  expect(endAddon).not.toBeNull();
  expect(startAddon!.x).toBeLessThan(searchInput!.x);
  expect(searchInput!.x).toBeLessThan(endAddon!.x);
  expect(app.layout("id:ig-search-group")!.clipped).toBe(false);

  // Block addon vertical geometry
  const blockStart = app.layout("id:ig-block-start");
  const textarea = app.layout("id:ig-textarea");
  const blockEnd = app.layout("id:ig-block-end");
  expect(blockStart).not.toBeNull();
  expect(textarea).not.toBeNull();
  expect(blockEnd).not.toBeNull();
  expect(blockStart!.y).toBeLessThan(textarea!.y);
  expect(textarea!.y).toBeLessThan(blockEnd!.y);
  expect(app.layout("id:ig-textarea-group")!.clipped).toBe(false);

  await snap(app, "input-group", "default");

  // Pressing inline-start addon focuses the registered inner input via InputRef
  await app.press("id:ig-search-addon-start");
  expect(app.texts()).toContain("Search:  | Focus: 1 | Submitted: none");
  await snap(app, "input-group", "focus-within");

  // Typing & submission inside InputGroupInput
  await app.type("id:ig-search-input", "button");
  expect(app.value("id:ig-search-input")).toBe("button");
  expect(app.texts()).toContain("6 chars");
  await app.submit("id:ig-search-input");
  expect(app.texts()).toContain("Search: button | Focus: 1 | Submitted: button");

  // Inline-end InputGroupButton passthrough clears query
  await app.press("id:ig-search-clear");
  expect(app.value("id:ig-search-input")).toBe("");
  expect(app.texts()).toContain("0 chars");

  // Pressing inline-start text addon focuses URL input, and inline-end button updates it without stealing focus
  await app.press("id:ig-url-addon-start");
  expect(app.texts()).toContain("URL:  | URLFocus: 1");
  await app.press("id:ig-url-check");
  expect(app.value("id:ig-url-input")).toBe("checked");
  expect(app.texts()).toContain("URL: checked | URLFocus: 1");

  // Block-start addon with single-line InputGroupInput preserves natural input height and vertical stacking
  const blockInputHeader = app.layout("id:ig-block-input-header");
  const blockInput = app.layout("id:ig-block-input");
  expect(blockInputHeader).not.toBeNull();
  expect(blockInput).not.toBeNull();
  expect(blockInputHeader!.y).toBeLessThan(blockInput!.y);
  expect(blockInput!.height).toBeGreaterThanOrEqual(32);

  // Mixed block + inline addons: block-start above, inline-start + input + inline-end side-by-side, block-end below
  const mixedBlockStart = app.layout("id:ig-mixed-block-start");
  const mixedInlineStart = app.layout("id:ig-mixed-inline-start");
  const mixedInput = app.layout("id:ig-mixed-input");
  const mixedInlineEnd = app.layout("id:ig-mixed-inline-end");
  const mixedBlockEnd = app.layout("id:ig-mixed-block-end");
  expect(mixedBlockStart).not.toBeNull();
  expect(mixedInlineStart).not.toBeNull();
  expect(mixedInput).not.toBeNull();
  expect(mixedInlineEnd).not.toBeNull();
  expect(mixedBlockEnd).not.toBeNull();
  expect(mixedBlockStart!.y).toBeLessThan(mixedInput!.y);
  expect(mixedInput!.y).toBeLessThan(mixedBlockEnd!.y);
  expect(mixedInlineStart!.x).toBeLessThan(mixedInput!.x);
  expect(mixedInput!.x).toBeLessThan(mixedInlineEnd!.x);
  expect(Math.abs(mixedInlineStart!.y - mixedInlineEnd!.y)).toBeLessThan(12);
  expect(app.layout("id:ig-mixed-group")!.clipped).toBe(false);

  // Pressing block-start addon focuses InputGroupTextarea
  await app.press("id:ig-block-start");
  expect(app.texts()).toContain("Comment:  | CommentFocus: 1 | Sent: 0");
  await app.type("id:ig-textarea", "Great!");
  expect(app.value("id:ig-textarea")).toBe("Great!");
  expect(app.texts()).toContain("6/140");

  // Block-start and block-end InputGroupButton passthrough
  await app.press("id:ig-block-template");
  expect(app.value("id:ig-textarea")).toBe("LGTM");
  await app.press("id:ig-send-btn");
  expect(app.texts()).toContain("Comment: LGTM | CommentFocus: 1 | Sent: 1");

  // Disabled InputGroup rejects pointer presses and typing
  await expect(app.press("id:ig-disabled-btn")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
  const realTarget = await isRealTarget(app);
  if (!realTarget) {
    await expect(app.type("id:ig-disabled-input", "extra")).rejects.toThrow(/not editable/);
  } else {
    await app.type("id:ig-disabled-input", "extra").catch(() => {});
  }
  expect(app.value("id:ig-disabled-input")).toBe("readonly");

  // Native RTL horizontal order mirroring
  await app.press("id:ig-toggle-rtl");
  const rtlStart = app.layout("id:ig-search-addon-start");
  const rtlInput = app.layout("id:ig-search-input");
  const rtlEnd = app.layout("id:ig-search-addon-end");
  expect(rtlStart!.x).toBeGreaterThan(rtlInput!.x);
  expect(rtlInput!.x).toBeGreaterThan(rtlEnd!.x);
  await snap(app, "input-group", "rtl");

  // Live palette switch
  await app.press("id:ig-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await snap(app, "input-group", "palette-emerald");
});
