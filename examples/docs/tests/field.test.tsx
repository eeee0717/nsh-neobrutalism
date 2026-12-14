import { expect, open, test } from "nsh/test";
import { snap } from "./helpers/visual";

test("Field renders 10-part composition, label targetRef focus, error alert & empty suppression, and accessibilityDescribedBy", async () => {
  const app = await open("./fixtures/field.tsx", {
    platform: "macos",
    width: 720,
    height: 900,
  });

  expect(app.texts()).toContain("Account Profile");
  expect(app.texts()).toContain("Email address");
  expect(app.texts()).toContain("Preferences");
  expect(app.texts()).toContain("Security alerts");
  expect(app.texts()).toContain("Digest Options");
  expect(app.texts()).toContain("Palette: green");

  // Empty FieldError renders nothing
  expect(app.shows("id:field-empty-error")).toBe(false);
  expect(app.shows("id:field-email-error")).toBe(false);
  expect(app.shows("id:field-sep-plain")).toBe(true);
  expect(app.shows("id:field-sep-labeled")).toBe(true);

  // FieldSet & Field expose group semantics; initial describedBy points to FieldDescription
  expect(app.accessibility("id:field-set")).toMatchObject({
    role: "group",
  });
  expect(app.accessibility("id:field-vertical")).toMatchObject({
    role: "group",
    label: "Email field",
    description: "We use this address for security alerts.",
  });
  expect(app.accessibility("id:field-email-input")).toMatchObject({
    role: "textbox",
    label: "Email address input",
    description: "We use this address for security alerts.",
  });

  // Children-mode FieldError renders with role="alert" when non-empty and disappears when cleared
  expect(app.shows("id:field-children-error")).toBe(true);
  expect(app.accessibility("id:field-children-error")).toMatchObject({
    role: "alert",
  });
  expect(app.accessibility("id:field-optin-checkbox")).toMatchObject({
    label: "Weekly digest",
    description: "Opt in to continue.",
  });
  expect(app.texts()).toContain("Opt in to continue.");
  await app.press("id:field-optin-checkbox");
  expect(app.shows("id:field-children-error")).toBe(false);
  expect(app.accessibility("id:field-optin-checkbox")?.description ?? null).toBeNull();

  // Label press focuses associated Input via targetRef
  await app.press("id:field-email-label");
  expect(app.texts()).toContain("Email focus: 1");

  await snap(app, "field", "default");

  // Trigger validation with empty email -> single error alert, invalid state, describedBy updates to error
  await app.press("id:field-validate-btn");
  expect(app.texts()).toContain("Invalid: true");
  expect(app.shows("id:field-email-error")).toBe(true);
  expect(app.accessibility("id:field-email-error")).toMatchObject({
    role: "alert",
  });
  expect(app.texts()).toContain("Email is required.");
  expect(app.accessibility("id:field-vertical")).toMatchObject({
    role: "group",
    label: "Email field",
    description: "Email is required.",
  });
  expect(app.accessibility("id:field-email-input")).toMatchObject({
    role: "textbox",
    label: "Email address input",
    description: "Email is required.",
  });

  await snap(app, "field", "invalid-single");

  // Type malformed email -> deduplicated multiple errors list
  await app.type("id:field-email-input", "ada");
  const allTexts = app.texts();
  expect(allTexts.filter((t) => t === "• Enter a valid email address.").length).toBe(1);
  expect(allTexts).toContain("• Must include an @ symbol.");

  // Fix email -> FieldError disappears and describedBy falls back to FieldDescription
  await app.type("id:field-email-input", "@nsh.dev");
  expect(app.texts()).toContain("Invalid: false");
  expect(app.shows("id:field-email-error")).toBe(false);
  expect(app.accessibility("id:field-vertical")).toMatchObject({
    description: "We use this address for security alerts.",
  });

  // Automatic Field -> Input / Textarea / Select / Switch / Checkbox propagation without explicit props
  expect(app.accessibility("id:field-auto-input")).toMatchObject({
    role: "textbox",
    label: "Username input",
    description: "Choose a unique handle.",
  });
  expect(app.accessibility("id:field-auto-textarea")).toMatchObject({
    role: "textbox",
    label: "Bio textarea",
    description: "Public workspace profile.",
  });
  expect(app.accessibility("id:field-auto-select >> role:combobox")).toMatchObject({
    label: "Role select",
    description: "Public workspace profile.",
  });
  expect(app.accessibility("id:field-alerts-switch")).toMatchObject({
    label: "Security alerts toggle",
    description: "Receive instant warnings for unusual sign-ins.",
  });
  expect(app.accessibility("id:field-auto-radio")).toMatchObject({
    role: "radiogroup",
    label: "Plan radio group",
  });
  expect(app.accessibility("id:field-auto-radio-free")).toMatchObject({
    role: "radio",
    description: "Public workspace profile.",
  });

  await app.press("id:field-auto-invalid-btn");
  expect(app.shows("id:field-auto-error")).toBe(true);
  expect(app.accessibility("id:field-auto-input")).toMatchObject({
    description: "Handle is already taken.",
  });
  expect(app.accessibility("id:field-auto-radio-free")).toMatchObject({
    description: "Profile selection invalid.",
  });
  await snap(app, "field", "auto-invalid");
  await app.press("id:field-auto-invalid-btn");
  expect(app.shows("id:field-auto-error")).toBe(false);
  expect(app.accessibility("id:field-auto-input")).toMatchObject({
    description: "Choose a unique handle.",
  });
  expect(app.accessibility("id:field-auto-radio-free")).toMatchObject({
    description: "Public workspace profile.",
  });

  // Live palette switching
  await app.press("id:field-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await snap(app, "field", "palette-emerald");
});

test("Field supports horizontal, windowSize-driven responsive orientation, and native RTL layout", async () => {
  const app = await open("./fixtures/field.tsx", {
    platform: "macos",
    width: 720,
    height: 900,
  });

  // Horizontal field places content left of switch
  const contentLayout = app.layout("id:field-horizontal-content");
  const switchLayout = app.layout("id:field-alerts-switch");
  expect(contentLayout).not.toBeNull();
  expect(switchLayout).not.toBeNull();
  expect(contentLayout!.x).toBeLessThan(switchLayout!.x);
  expect(contentLayout!.clipped).toBe(false);
  expect(switchLayout!.clipped).toBe(false);

  // Responsive field at width 720 (>= 640) is horizontal: label to the left of content
  const wideLabel = app.layout("id:field-responsive-label");
  const wideContent = app.layout("id:field-responsive-content");
  expect(wideLabel).not.toBeNull();
  expect(wideContent).not.toBeNull();
  expect(wideLabel!.x).toBeLessThan(wideContent!.x);

  // Shrink viewport below 640 -> responsive field switches to vertical stack (label above content)
  await app.setViewport(480, 900);
  const narrowLabel = app.layout("id:field-responsive-label");
  const narrowContent = app.layout("id:field-responsive-content");
  expect(narrowLabel).not.toBeNull();
  expect(narrowContent).not.toBeNull();
  expect(narrowLabel!.y).toBeLessThan(narrowContent!.y);
  await snap(app, "field", "responsive-narrow");

  // Restore wide viewport -> switches back to horizontal
  await app.setViewport(720, 900);
  const restoredLabel = app.layout("id:field-responsive-label");
  const restoredContent = app.layout("id:field-responsive-content");
  expect(restoredLabel!.x).toBeLessThan(restoredContent!.x);

  // Native RTL flips horizontal order cleanly
  await app.press("id:field-rtl-btn");
  const rtlContent = app.layout("id:field-horizontal-content");
  const rtlSwitch = app.layout("id:field-alerts-switch");
  expect(rtlContent!.x).toBeGreaterThan(rtlSwitch!.x);
  await snap(app, "field", "rtl");
});
