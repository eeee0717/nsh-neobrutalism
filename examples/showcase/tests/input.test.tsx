import { expect, open, test } from "nsh/test";
import { isRealTarget, snap } from "./helpers/visual";

test("Input supports typing, clearing, submission, masked, readonly, disabled, invalid, Label focus, a11y, and live palette switching", async () => {
  const app = await open("./fixtures/input.tsx", {
    platform: "macos",
    width: 640,
    height: 640,
  });

  expect(app.value("id:input-controlled")).toBe("");
  expect(app.value("id:input-uncontrolled")).toBe("initial");
  expect(app.value("id:input-readonly")).toBe("locked-value");
  expect(app.value("id:input-disabled")).toBe("cannot-edit");

  expect(app.enabled("id:input-controlled")).toBe(true);
  expect(app.enabled("id:input-disabled")).toBe(false);
  expect(app.viewStyle("id:input-disabled")?.effectiveOpacity).toBeLessThan(1);

  expect(app.accessibility("id:input-controlled")).toMatchObject({
    role: "textbox",
    label: "Email input",
    disabled: false,
  });
  expect(app.accessibility("id:input-disabled")).toMatchObject({
    role: "textbox",
    label: "Disabled input",
    disabled: true,
  });
  expect(app.accessibility("id:input-invalid")).toMatchObject({
    role: "textbox",
    label: "Invalid input",
  });

  await snap(app, "input", "default");

  // Label press focuses associated Input via callback ref
  await app.press("id:input-email-label");
  expect(app.texts()).toContain("Email focus count: 1");

  // Controlled typing, focus-visible capture while focused, submission, and clearing
  await app.type("id:input-controlled", "ada@nsh.dev");
  expect(app.value("id:input-controlled")).toBe("ada@nsh.dev");
  expect(app.texts()).toContain("Controlled: ada@nsh.dev");

  await snap(app, "input", "focus-visible");

  await app.submit("id:input-controlled");
  expect(app.texts()).toContain("Submitted: ada@nsh.dev");

  await app.clear("id:input-controlled");
  expect(app.value("id:input-controlled")).toBe("");
  expect(app.texts()).toContain("Controlled: ");

  // Uncontrolled typing
  await app.type("id:input-uncontrolled", "-v2");
  expect(app.value("id:input-uncontrolled")).toBe("initial-v2");

  // Masked password entry
  await app.type("id:input-masked", "hunter2");
  expect(app.value("id:input-masked")).toBe("hunter2");

  // Readonly & disabled reject edits
  expect(app.enabled("id:input-readonly")).toBe(false);
  const realTarget = await isRealTarget(app);
  if (!realTarget) {
    await expect(app.type("id:input-readonly", "extra")).rejects.toThrow(/not editable/);
  } else {
    await app.type("id:input-readonly", "extra").catch(() => {});
  }
  expect(app.value("id:input-readonly")).toBe("locked-value");

  await expect(app.press("id:input-disabled")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
  if (!realTarget) {
    await expect(app.type("id:input-disabled", "extra")).rejects.toThrow(/not editable/);
  } else {
    await app.type("id:input-disabled", "extra").catch(() => {});
  }
  expect(app.value("id:input-disabled")).toBe("cannot-edit");
  expect(app.value("id:input-masked")).toBe("hunter2");

  // Live palette switch
  await app.press("id:input-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await snap(app, "input", "palette-emerald");
});
