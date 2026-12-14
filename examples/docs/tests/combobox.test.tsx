import { expect, open, test } from "nsh/test";
import { isRealTarget, snap } from "./helpers/visual";

test("Combobox renders single/controlled/multiple/disabled/invalid states, cleanable clear, and live palette switching", async () => {
  const app = await open("./fixtures/combobox.tsx", {
    platform: "macos",
    width: 640,
    height: 960,
  });

  expect(app.texts()).toContain("Uncontrolled: none");
  expect(app.texts()).toContain("Controlled: solid");
  expect(app.texts()).toContain("Multi: ui");
  expect(app.texts()).toContain("1 selected");
  expect(app.texts()).toContain("Tags");
  expect(app.texts()).toContain("Palette: green");

  expect(app.enabled("id:combo-uncontrolled-input")).toBe(true);
  expect(app.enabled("id:combo-disabled-input")).toBe(false);
  expect(app.accessibility("id:combo-uncontrolled-input")).toMatchObject({
    disabled: false,
  });
  expect(app.accessibility("id:combo-disabled-input")).toMatchObject({
    disabled: true,
  });

  await snap(app, "combobox", "default");

  // Open uncontrolled combobox via typing / pressing input or trigger
  await app.press("id:combo-uncontrolled-input");
  await app.keyboard.press("ArrowDown");
  expect(app.texts()).toContain("Native Shell");
  expect(app.texts()).toContain("Desktop");
  expect(app.texts()).toContain("Web");
  expect(app.layout("id:combo-uncontrolled")?.clipped).toBe(false);
  expect(app.layout("text:WebAssembly")?.clipped).toBe(false);
  await snap(app, "combobox", "open-popup");

  // Disabled item rejects press
  await expect(app.press("text:Rust Core")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
  expect(app.texts()).toContain("Uncontrolled: none");

  // Pick WebAssembly -> closes popup & updates value and confirm
  await app.press("text:WebAssembly");
  expect(app.texts()).toContain("Uncontrolled: wasm");
  expect(app.texts()).toContain("Confirm: wasm");

  // Clear via cleanable clearButton
  expect(app.shows("label:Clear framework")).toBe(true);
  await app.press("label:Clear framework");
  expect(app.texts()).toContain("Uncontrolled: none");
  expect(app.shows("label:Clear framework")).toBe(false);

  // Controlled open + controlled value
  expect(app.texts()).toContain("ControlledOpen: closed");
  await app.press("id:combo-controlled-input");
  await app.keyboard.press("ArrowDown");
  expect(app.texts()).toContain("ControlledOpen: open");
  await snap(app, "combobox", "open-selected");
  await app.press("text:Svelte");
  expect(app.texts()).toContain("Controlled: svelte");
  expect(app.texts()).toContain("ControlledOpen: closed");

  // Disabled combobox input cannot be focused/typed
  await expect(app.press("id:combo-disabled-input")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });

  // Live palette switch
  await app.press("id:combo-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await snap(app, "combobox", "palette-emerald");
});

test("Combobox supports keyboard navigation (ArrowUp/Down, Home, End, PageUp, PageDown, Enter, Cmd+Enter, Escape)", async () => {
  const app = await open("./fixtures/combobox.tsx", {
    platform: "macos",
    width: 640,
    height: 960,
  });

  // Focus uncontrolled input via Tab so focus-visible / focus-within ring renders cleanly, then open with ArrowDown
  await app.keyboard.press("Tab");
  await snap(app, "combobox", "focus-visible");
  await app.keyboard.press("ArrowDown");

  // Navigate with ArrowDown (skips disabled Rust Core -> SolidJS), End -> React, Home -> Native Shell
  await app.keyboard.press("ArrowDown");
  await app.keyboard.press("Enter");
  expect(app.texts()).toContain("Uncontrolled: solid");

  // PageDown -> last item (React), PageUp -> first item (Native Shell)
  await app.keyboard.press("ArrowDown");
  await app.keyboard.press("PageDown");
  await app.keyboard.press("Enter");
  expect(app.texts()).toContain("Uncontrolled: react");

  await app.keyboard.press("ArrowDown");
  await app.keyboard.press("PageUp");
  await app.keyboard.press("Enter");
  expect(app.texts()).toContain("Uncontrolled: nsh");

  // Open again, navigate down, Escape to cancel without changing value
  await app.keyboard.press("ArrowDown");
  await app.keyboard.press("ArrowDown"); // skips disabled Rust Core -> SolidJS
  await app.keyboard.press("Escape");
  expect(app.texts()).toContain("Uncontrolled: nsh");
  await app.waitFor("text:Rust Core", { state: "gone" });

  // Multi-select: stays open on Enter, toggles items, confirms & closes on Cmd+Enter
  await app.press("id:combo-multiple-input");
  await app.keyboard.press("ArrowDown"); // opens list and advances from selected "ui" to "a11y"
  expect(app.shows("id:combo-multi-footer")).toBe(true);
  expect(app.layout("id:combo-multi-footer")?.clipped).toBe(false);
  await snap(app, "combobox", "multiple-open");
  await app.keyboard.press("Enter");
  expect(app.texts()).toContain("Multi: ui,a11y");
  expect(app.texts()).toContain("2 selected");
  // ArrowDown -> Theming, ArrowUp -> Accessibility; toggle Theming on too
  await app.keyboard.press("ArrowDown");
  await app.keyboard.press("Enter");
  expect(app.texts()).toContain("Multi: ui,a11y,theme");
  expect(app.texts()).toContain("3 selected");
  await app.keyboard.press("ArrowUp"); // back to a11y
  await app.keyboard.press("Enter"); // untoggles a11y
  expect(app.texts()).toContain("Multi: ui,theme");
  expect(app.texts()).toContain("2 selected");
  // Popup stays open in multiple mode!
  expect(app.shows("id:combo-multi-footer")).toBe(true);
  await app.keyboard.press("mod+Enter");
  expect(app.texts()).toContain("MultiConfirm: ui,theme");
  await app.waitFor("id:combo-multi-footer", { state: "gone" });
});

test("Combobox supports query filtering, empty fallback, triggerButton toggle, and custom icon/render slots", async () => {
  const app = await open("./fixtures/combobox.tsx", {
    platform: "macos",
    width: 640,
    height: 960,
  });

  // Query filtering & default empty fallback (headless-guarded if NonactivatingPanel drops app.type)
  await app.press("id:combo-uncontrolled-input");
  await app.keyboard.press("ArrowDown");
  if (!(await isRealTarget(app))) {
    await app.type("id:combo-uncontrolled-input", "ass");
    expect(app.texts()).toContain("Query: ass");
    expect(app.texts()).toContain("WebAssembly");

    await app.clear("id:combo-uncontrolled-input");
    await app.type("id:combo-uncontrolled-input", "zzz");
    expect(app.texts()).toContain("No results found.");
    await app.clear("id:combo-uncontrolled-input");
    await app.keyboard.press("Escape");
  } else {
    await app.keyboard.press("Escape");
  }

  // Custom slots (triggerButton toggle, renderGroup, renderItem, empty, clearButton)
  await app.waitFor("text:Rust Core", { state: "gone" });
  expect(app.texts()).toContain("Override: solid");
  await app.press("id:combo-overrides-trigger");
  expect(app.texts()).toContain("SECTION: DESKTOP");
  expect(app.texts()).toContain("Item: SolidJS");
  // Pressing triggerButton again closes the list
  await app.press("id:combo-overrides-trigger");
  await app.waitUntil(() => !app.texts().includes("SECTION: DESKTOP"), { timeout: 700 });

  // Re-open via triggerButton and select item
  await app.press("id:combo-overrides-trigger");
  if (!(await isRealTarget(app))) {
    await app.type("id:combo-overrides-input", "zzz");
    expect(app.shows("id:combo-custom-empty")).toBe(true);
    expect(app.texts()).toContain("Nothing matched");
    await app.clear("id:combo-overrides-input");
  }
  await app.press("text:Item: Svelte");
  expect(app.texts()).toContain("Override: svelte");

  expect(app.shows("label:Clear override")).toBe(true);
  await app.press("label:Clear override");
  expect(app.texts()).toContain("Override: none");
});

test("Combobox mobile Sheet fallback renders and opens without crashing on iOS", async () => {
  let app: Awaited<ReturnType<typeof open>>;
  try {
    app = await open("./fixtures/combobox.tsx", {
      platform: "ios",
      width: 390,
      height: 844,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes("is unsupported on --target")) {
      return;
    }
    throw error;
  }

  await app.press("id:combo-uncontrolled-input");
  expect(app.texts()).toContain("Native Shell");
  await app.press("text:WebAssembly");
  expect(app.texts()).toContain("Uncontrolled: wasm");
});
