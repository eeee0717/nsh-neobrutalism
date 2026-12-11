import { expect, open, test } from "nsh/test";
import { isRealTarget, snap } from "./helpers/visual";

test("Textarea supports multiline newlines, minHeight, onContentSizeChange, readonly, disabled, invalid, Label focus, a11y, and live palette switching", async () => {
  const app = await open("./fixtures/textarea.tsx", {
    platform: "macos",
    width: 640,
    height: 760,
  });

  expect(app.value("id:ta-controlled")).toBe("");
  expect(app.value("id:ta-tall")).toBe("Starts tall");
  expect(app.value("id:ta-readonly")).toBe("Read-only notes");
  expect(app.value("id:ta-disabled")).toBe("Disabled notes");

  // minHeight is applied as LayoutStyle and preserves consumer style
  const tallLayout = app.layout("id:ta-tall");
  expect(tallLayout).not.toBeNull();
  expect(tallLayout!.height).toBeGreaterThanOrEqual(140);
  const tallOpacity = app.viewStyle("id:ta-tall")?.opacity ?? 1;
  expect(tallOpacity).toBeGreaterThan(0.9);
  expect(tallOpacity).toBeLessThan(1);

  expect(app.enabled("id:ta-controlled")).toBe(true);
  expect(app.enabled("id:ta-disabled")).toBe(false);
  expect(app.viewStyle("id:ta-disabled")?.effectiveOpacity).toBeLessThan(1);

  expect(app.accessibility("id:ta-controlled")).toMatchObject({
    role: "textbox",
    label: "Notes textarea",
    disabled: false,
  });
  expect(app.accessibility("id:ta-disabled")).toMatchObject({
    role: "textbox",
    label: "Disabled textarea",
    disabled: true,
  });

  await snap(app, "textarea", "default");

  // Label press focuses associated Textarea via callback ref
  await app.press("id:ta-notes-label");
  expect(app.texts()).toContain("Notes focus count: 1");

  // Multiline typing with newline updates value and fires onContentSizeChange
  const initialHeightText = app.texts().find((t) => t.startsWith("Content height: "));
  await app.type("id:ta-controlled", "Line one\nLine two");
  expect(app.value("id:ta-controlled")).toBe("Line one\nLine two");
  expect(app.texts()).toContain("Controlled: Line one\\nLine two");
  const updatedHeightText = app.texts().find((t) => t.startsWith("Content height: "));
  expect(updatedHeightText).toBeDefined();
  expect(Number(updatedHeightText!.replace("Content height: ", ""))).toBeGreaterThan(
    Number(initialHeightText!.replace("Content height: ", "")),
  );

  await snap(app, "textarea", "focus-visible");

  const editorHeight = app.layout("id:ta-controlled")!.height;
  const overflowText = Array.from({ length: 12 }, (_, index) => `Line ${index + 1}`).join("\n");
  await app.clear("id:ta-controlled");
  await app.type("id:ta-controlled", overflowText);
  expect(app.value("id:ta-controlled")).toBe(overflowText);
  expect(editorHeight).toBe(80);
  expect(app.layout("id:ta-controlled")!.height).toBe(editorHeight);

  await app.clear("id:ta-controlled");
  expect(app.value("id:ta-controlled")).toBe("");

  // Readonly & disabled reject edits
  expect(app.enabled("id:ta-readonly")).toBe(false);
  const realTarget = await isRealTarget(app);
  if (!realTarget) {
    await expect(app.type("id:ta-readonly", "extra")).rejects.toThrow(/not editable/);
  } else {
    await app.type("id:ta-readonly", "extra").catch(() => {});
  }
  expect(app.value("id:ta-readonly")).toBe("Read-only notes");

  await expect(app.press("id:ta-disabled")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
  if (!realTarget) {
    await expect(app.type("id:ta-disabled", "extra")).rejects.toThrow(/not editable/);
  } else {
    await app.type("id:ta-disabled", "extra").catch(() => {});
  }
  expect(app.value("id:ta-disabled")).toBe("Disabled notes");

  // Live palette switch
  await app.press("id:ta-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await snap(app, "textarea", "palette-emerald");
});
