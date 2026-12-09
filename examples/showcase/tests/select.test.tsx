import { expect, open, test, type App } from "nsh/test";
import { snap } from "./helpers/visual";

async function isHeadless(app: App): Promise<boolean> {
  try {
    await app.screenshot(null);
    return false;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes("needs a real platform")) {
      return true;
    }
    throw error;
  }
}

test("Select renders placeholder/defaultValue, selects items in uncontrolled and controlled modes, and respects disabled/invalid", async () => {
  const app = await open("./fixtures/select.tsx", {
    platform: "macos",
    width: 640,
    height: 960,
  });

  expect(app.texts()).toContain("Choose a fruit");
  expect(app.texts()).toContain("Banana");
  expect(app.texts()).toContain("Apple");
  expect(app.texts()).toContain("Uncontrolled: none");
  expect(app.texts()).toContain("Controlled: banana");
  expect(app.texts()).toContain("Palette: blue");

  expect(app.enabled("label:Favorite fruit")).toBe(true);
  expect(app.enabled("label:Disabled fruit")).toBe(false);

  expect(app.accessibility("label:Favorite fruit")).toMatchObject({
    role: "combobox",
    expanded: false,
    disabled: false,
    value: "Choose a fruit",
  });
  expect(app.accessibility("label:Disabled fruit")).toMatchObject({
    role: "combobox",
    disabled: true,
    value: "Locked",
  });

  const defaultLayout = app.layout("label:Favorite fruit");
  const smLayout = app.layout("label:Small fruit");
  expect(defaultLayout).not.toBeNull();
  expect(smLayout).not.toBeNull();
  expect(smLayout!.height).toBeLessThan(defaultLayout!.height);

  await snap(app, "select", "default");

  // Open uncontrolled select and verify disabled item does not select
  await app.press("label:Favorite fruit");
  expect(app.accessibility("label:Favorite fruit")?.expanded).toBe(true);
  await snap(app, "select", "open-popup");
  await expect(app.press("text:Cherry")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
  expect(app.texts()).toContain("Uncontrolled: none");

  // Pick Mango and verify trigger text updated (not just popup text)
  await app.press("text:Mango");
  expect(app.texts()).toContain("Uncontrolled: mango");
  expect(app.texts()).not.toContain("Choose a fruit");
  expect(app.accessibility("label:Favorite fruit")).toMatchObject({
    expanded: false,
    value: "Mango",
  });

  // Controlled open + controlled value (snap selected state to verify default Check Chrome Icon)
  expect(app.texts()).toContain("ControlledOpen: closed");
  await app.press("label:Controlled fruit");
  expect(app.texts()).toContain("ControlledOpen: open");
  await snap(app, "select", "open-selected");
  await app.press("text:Apple >> nth=3");
  expect(app.texts()).toContain("Controlled: apple");
  expect(app.texts()).toContain("ControlledOpen: closed");

  // Disabled select cannot be opened
  await expect(app.press("label:Disabled fruit")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });

  // Live palette switch updates cleanly
  await app.press("id:select-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await snap(app, "select", "palette-emerald");
});

test("Select supports desktop keyboard navigation, skipping disabled items, and Escape dismissal", async () => {
  const app = await open("./fixtures/select.tsx", {
    platform: "macos",
    width: 640,
    height: 960,
  });

  // Tab focuses the first Select trigger ("Favorite fruit")
  await app.keyboard.press("Tab");
  await snap(app, "select", "focus-visible");

  // Open with Enter, move down once (Apple -> skips disabled Cherry -> Banana), select with Enter
  await app.keyboard.press("Enter");
  expect(app.accessibility("label:Favorite fruit")?.expanded).toBe(true);
  await app.keyboard.press("ArrowDown");
  await app.keyboard.press("Enter");
  expect(app.texts()).toContain("Uncontrolled: banana");
  expect(app.accessibility("label:Favorite fruit")).toMatchObject({
    expanded: false,
    value: "Banana",
  });

  // Re-open with Space, move to Mango, and dismiss with Escape without changing value
  await app.keyboard.press("Space");
  expect(app.accessibility("label:Favorite fruit")?.expanded).toBe(true);
  await app.keyboard.press("ArrowDown");
  await app.keyboard.press("Escape");
  expect(app.accessibility("label:Favorite fruit")?.expanded).toBe(false);
  expect(app.texts()).toContain("Uncontrolled: banana");

  // Open with ArrowDown, navigate to Mango, and select with Enter
  await app.keyboard.press("ArrowDown");
  expect(app.accessibility("label:Favorite fruit")?.expanded).toBe(true);
  await app.keyboard.press("ArrowDown");
  await app.keyboard.press("Enter");
  expect(app.texts()).toContain("Uncontrolled: mango");
  expect(app.accessibility("label:Favorite fruit")).toMatchObject({
    expanded: false,
    value: "Mango",
  });
});

test("Select supports grouped items, searchable filtering, empty state, cleanable clear button, and icon/trigger overrides", async () => {
  const app = await open("./fixtures/select.tsx", {
    platform: "macos",
    width: 640,
    height: 960,
  });

  // Searchable + grouped items + empty fallback
  expect(app.layout("label:Searchable fruit")?.clipped).toBe(false);
  await app.press("label:Searchable fruit");
  expect(app.accessibility("label:Searchable fruit")?.expanded).toBe(true);
  expect(app.texts()).toContain("GROUP: ORCHARD");
  expect(app.texts()).toContain("GROUP: TROPICAL");
  expect(app.shows("id:fruit-search")).toBe(true);
  await snap(app, "select", "open-searchable");

  // `nsh-platform-macos 0.9.0` mounts Select popups in a NonactivatingPanel where synthetic
  // `app.type` keystrokes drop before reaching the FieldEditor; run live search filtering
  // assertions in headless mode while verifying open popup + selection on both modes.
  if (await isHeadless(app)) {
    await app.type("id:fruit-search", "man");
    expect(app.texts()).toContain("Query: man");
    expect(app.texts()).toContain("Mango");
    expect(app.shows("id:select-empty")).toBe(false);

    await app.clear("id:fruit-search");
    await app.type("id:fruit-search", "zzz");
    expect(app.shows("id:select-empty")).toBe(true);
    expect(app.texts()).toContain("No matching fruit");

    await app.clear("id:fruit-search");
  }
  await app.press("text:Banana >> nth=1");
  expect(app.accessibility("label:Searchable fruit")?.value).toBe("Banana");

  // Default cleanable clear button (X icon) clears selection and leaves popup closed
  expect(app.texts()).toContain("Cleanable: apple");
  expect(app.shows("label:Clear fruit choice")).toBe(true);
  await app.press("label:Clear fruit choice");
  expect(app.texts()).toContain("Cleanable: none");
  expect(app.texts()).toContain("Pick to clear");
  expect(app.accessibility("label:Cleanable fruit")?.expanded).toBe(false);
  expect(app.shows("label:Clear fruit choice")).toBe(false);

  // Icon overrides (triggerIcon, checkIcon, clearButton) work cleanly
  expect(app.texts()).toContain("Overrides: apple");
  await app.press("label:Override icons fruit");
  await app.press("text:Mango");
  expect(app.texts()).toContain("Overrides: mango");
  await app.press("label:Clear override choice");
  expect(app.texts()).toContain("Overrides: none");
  expect(app.texts()).toContain("Custom icons");

  // Custom trigger override
  expect(app.texts()).toContain("CustomBtn: empty");
  await app.press("label:Custom trigger fruit");
  await app.press("text:Mango");
  expect(app.texts()).toContain("CustomTrigger: mango");
  expect(app.texts()).toContain("CustomBtn: mango");
});

test("Select mobile Sheet fallback renders and opens without crashing on iOS", async () => {
  let app: Awaited<ReturnType<typeof open>>;
  try {
    app = await open("./fixtures/select.tsx", {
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

  await app.press("label:Favorite fruit");
  expect(app.accessibility("label:Favorite fruit")?.expanded).toBe(true);
  await app.press("text:Mango");
  expect(app.texts()).toContain("Uncontrolled: mango");
  expect(app.accessibility("label:Favorite fruit")).toMatchObject({
    expanded: false,
    value: "Mango",
  });
});
