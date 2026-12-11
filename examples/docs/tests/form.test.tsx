import { expect, open, test } from "nsh/test";
import { createForm, useFormField } from "nsh-neobrutalism/form";
import { snap } from "./helpers/visual";

test("Form Basic docs show a dismissible overlay after a valid submit", async () => {
  const app = await open("../App.tsx", {
    platform: "macos",
    width: 720,
    height: 820,
    host: { params: { component: "form--basic" } },
  });

  await app.press("text:Submit");
  expect(app.texts()).toContain("Use 5–32 characters.");
  expect(app.shows("id:docs-toast-viewport")).toBe(false);

  await app.type("text:Login button not working on mobile", "Login button broken");
  await app.type("text:I'm having an issue with the login button on mobile.", "Login fails after entering a valid password.");
  await app.press("text:Submit");
  await app.waitFor("text:You submitted the following values:");
  expect(app.layout("id:docs-toast-viewport")?.clipped).toBe(false);
  await app.press("label:Close");
  await app.waitFor("id:docs-toast-viewport", { state: "gone" });
});

test("useFormField throws outside FormField", () => {
  expect(() => useFormField()).toThrow("useFormField must be used within a FormField.");
});

test("createForm handles concurrent multi-field async validation, single-field validation isolation, reset(nextValues), and reset mid-submit", async () => {
  let resolveA!: (value: Record<string, string> | undefined) => void;
  let callCount = 0;

  const form = createForm({
    defaultValues: { a: "initA", b: "initB" },
    validate: (values) => {
      callCount += 1;
      if (callCount === 1) {
        return new Promise((resolve) => {
          resolveA = resolve;
        });
      }
      const errors: Partial<Record<"a" | "b", string>> = {};
      if (!values.a) errors.a = "A required";
      if (!values.b) errors.b = "B required";
      return errors;
    },
  });

  // 1. Mid-async-submit reset() cancels pending submit callbacks and restores clean state
  let validCalled = 0;
  let invalidCalled = 0;
  const pendingSubmit = form.handleSubmit(
    () => {
      validCalled += 1;
    },
    () => {
      invalidCalled += 1;
    },
  )();
  expect(form.isSubmitting()).toBe(true);
  expect(form.isSubmitted()).toBe(true);
  expect(form.submitCount()).toBe(1);

  form.reset({ a: "nextA", b: "" });
  expect(form.isSubmitting()).toBe(false);
  expect(form.isSubmitted()).toBe(false);
  expect(form.submitCount()).toBe(0);
  expect(form.values()).toEqual({ a: "nextA", b: "" });
  expect(form.dirty()).toEqual({});

  // Resolving stale pre-reset validation must not trigger onValid/onInvalid or overwrite reset errors
  resolveA({ a: "Stale error" });
  await pendingSubmit;
  expect(validCalled).toBe(0);
  expect(invalidCalled).toBe(0);
  expect(form.errors()).toEqual({});

  // 2. Single-field validate("a") preserves existing error on "b"
  form.setValue("a", "");
  expect(form.dirty()).toEqual({ a: true });
  expect(await form.validate()).toBe(false);
  expect(form.errors()).toEqual({ a: "A required", b: "B required" });

  form.setValue("a", "ok");
  expect(await form.validate("a")).toBe(true);
  expect(form.errors()).toEqual({ b: "B required" });
  expect(form.isValid()).toBe(false);
});

test("Form validates via Standard Schema v1 & plain/field validators, supports default onSubmit + onChange revalidation, submit/async isSubmitting/reset, and propagates invalid + accessibilityDescribedBy to all 6 control families", async () => {
  const app = await open("./fixtures/form.tsx", {
    platform: "macos",
    width: 760,
    height: 980,
  });

  // Initial state: no errors visible (empty suppression), initial describedBy points to FormDescription
  expect(app.shows("id:msg-username")).toBe(false);
  expect(app.shows("id:msg-email")).toBe(false);
  expect(app.shows("id:msg-bio")).toBe(false);
  expect(app.shows("id:msg-role")).toBe(false);
  expect(app.shows("id:msg-plan")).toBe(false);
  expect(app.shows("id:msg-alerts")).toBe(false);
  expect(app.shows("id:msg-terms")).toBe(false);

  expect(app.texts()).toContain("isSubmitting=false isSubmitted=false submitCount=0 isValid=true");
  expect(app.texts()).toContain("useFormField(username): touched=false dirty=false invalid=false");

  expect(app.accessibility("id:input-username")).toMatchObject({
    role: "textbox",
    description: "Public handle (min 3 chars).",
  });
  expect(app.accessibility("id:input-email")).toMatchObject({
    role: "textbox",
    description: "Account notification address.",
  });
  expect(app.accessibility("id:input-bio")).toMatchObject({
    role: "textbox",
    description: "Short profile summary.",
  });
  expect(app.accessibility("id:input-role >> role:combobox")).toMatchObject({
    description: "Workspace permission level.",
  });
  expect(app.accessibility("id:input-plan-free")).toMatchObject({
    role: "radio",
    description: "Billing tier.",
  });
  expect(app.accessibility("id:input-alerts")).toMatchObject({
    role: "switch",
    description: "Require security alerts.",
  });
  expect(app.accessibility("id:input-terms")).toMatchObject({
    role: "checkbox",
    description: "Required before saving.",
  });

  await snap(app, "form", "default");

  // Default mode="onSubmit": typing invalid value before first submit does NOT nag immediately
  await app.clear("id:input-username");
  await app.type("id:input-username", "a");
  expect(app.shows("id:msg-username")).toBe(false);
  expect(app.texts()).toContain("useFormField(username): touched=false dirty=true invalid=false");

  // Submit invalid form -> blocked, errors appear with role="alert", describedBy switches to FormMessage
  await app.press("id:btn-submit");
  expect(app.texts()).toContain("validSubmits=0 invalidSubmits=1 lastEmail=(none)");
  expect(app.texts()).toContain("isSubmitting=false isSubmitted=true submitCount=1 isValid=false");
  expect(app.shows("id:msg-username")).toBe(true);
  expect(app.shows("id:msg-email")).toBe(true);
  expect(app.shows("id:msg-terms")).toBe(true);
  expect(app.accessibility("id:msg-email")).toMatchObject({ role: "alert" });
  expect(app.texts()).toContain("Username must be at least 3 characters.");
  expect(app.texts()).not.toContain("Secondary username issue that should be ignored.");
  expect(app.texts()).toContain("Email is required.");
  expect(app.texts()).toContain("Accept terms to continue.");
  expect(app.accessibility("id:input-email")).toMatchObject({
    description: "Email is required.",
  });
  expect(app.accessibility("id:input-terms")).toMatchObject({
    description: "Accept terms to continue.",
  });

  // Also test invalid + describedBy propagation across Textarea, Select, Switch, and RadioGroup
  await app.press("id:btn-clear-all-for-invalid-test");
  expect(app.accessibility("id:input-bio")).toMatchObject({
    description: "Bio must be at least 5 characters.",
  });
  expect(app.accessibility("id:input-role >> role:combobox")).toMatchObject({
    description: "Role is required.",
  });
  expect(app.accessibility("id:input-plan-free")).toMatchObject({
    description: "Plan is required.",
  });
  expect(app.accessibility("id:input-alerts")).toMatchObject({
    description: "Enable security alerts.",
  });

  await snap(app, "form", "invalid");

  // Reset restores defaults and clears errors/touched/dirty/submit state
  await app.press("id:btn-reset");
  expect(app.shows("id:msg-username")).toBe(false);
  expect(app.shows("id:msg-email")).toBe(false);
  expect(app.shows("id:msg-bio")).toBe(false);
  expect(app.shows("id:msg-role")).toBe(false);
  expect(app.shows("id:msg-plan")).toBe(false);
  expect(app.shows("id:msg-alerts")).toBe(false);
  expect(app.shows("id:msg-terms")).toBe(false);
  expect(app.texts()).toContain("isSubmitting=false isSubmitted=false submitCount=0 isValid=true");
  expect(app.texts()).toContain("useFormField(username): touched=false dirty=false invalid=false");
  expect(app.accessibility("id:input-email")).toMatchObject({
    description: "Account notification address.",
  });

  // Trigger submit to enter reValidateMode="onChange"
  await app.press("id:btn-submit");
  expect(app.shows("id:msg-email")).toBe(true);
  expect(app.shows("id:msg-terms")).toBe(true);

  // reValidateMode="onChange": fixing fields clears errors live while typing/toggling
  await app.type("id:input-email", "ada");
  expect(app.texts()).toContain("Enter a valid email address.");
  await app.type("id:input-email", "@nsh.dev");
  expect(app.shows("id:msg-email")).toBe(false);
  expect(app.accessibility("id:input-email")).toMatchObject({
    description: "Account notification address.",
  });

  // Plain form-level validator & field-level validator
  await app.clear("id:input-username");
  await app.type("id:input-username", "reserved");
  expect(app.texts()).toContain("Username is reserved.");
  await app.clear("id:input-username");
  await app.type("id:input-username", "taken");
  expect(app.texts()).toContain("Field validator: taken.");
  await app.clear("id:input-username");
  await app.type("id:input-username", "ada_lovelace");
  expect(app.shows("id:msg-username")).toBe(false);

  // Check terms -> form is now valid
  await app.press("id:input-terms");
  expect(app.shows("id:msg-terms")).toBe(false);

  // Submit valid form -> async onValid tracks isSubmitting=true until resolved
  await app.press("id:btn-submit");
  expect(app.texts()).toContain("isSubmitting=true isSubmitted=true submitCount=2 isValid=true");
  await app.press("id:btn-finish-async-submit");
  expect(app.texts()).toContain("isSubmitting=false isSubmitted=true submitCount=2 isValid=true");
  expect(app.texts()).toContain("validSubmits=1 invalidSubmits=2 lastEmail=ada@nsh.dev");

  // Manual setError & clearErrors
  await app.press("id:btn-set-manual-error");
  expect(app.shows("id:msg-email")).toBe(true);
  expect(app.texts()).toContain("Manual server error.");
  await app.press("id:btn-clear-errors");
  expect(app.shows("id:msg-email")).toBe(false);
});

test("Form supports onBlur & onChange modes, monotonic stale async validation guard, cleanup unregistration, RTL, and Palette switching", async () => {
  const app = await open("./fixtures/form.tsx", {
    platform: "macos",
    width: 760,
    height: 980,
  });

  // onBlur mode: typing does not trigger async validator until blur
  await app.type("id:input-handle", "first");
  expect(app.texts()).toContain("AsyncCheck: idle | handleErr=none | noteErr=none");

  // Trigger 1st async validation via native Input blur (slow, will resolve with error)
  await app.press("id:btn-blur-handle");
  expect(app.texts()).toContain("AsyncCheck: pending:1 | handleErr=none | noteErr=none");

  // Type updated value and trigger 2nd async validation via native Input blur (faster, resolves valid)
  await app.clear("id:input-handle");
  await app.type("id:input-handle", "second");
  await app.press("id:btn-blur-handle");
  expect(app.texts()).toContain("AsyncCheck: pending:2 | handleErr=none | noteErr=none");

  // Resolve 2nd first -> valid
  await app.press("id:btn-resolve-second-valid");
  expect(app.shows("id:msg-handle")).toBe(false);

  // Resolve 1st later (stale!) -> must NOT overwrite valid state with "Stale handle error"
  await app.press("id:btn-resolve-first-stale");
  expect(app.shows("id:msg-handle")).toBe(false);
  expect(app.texts()).not.toContain("Stale handle error");

  // Conditional FormField cleanup() unregisters field-level validator on unmount
  await app.press("id:btn-validate-note");
  expect(app.shows("id:msg-note")).toBe(true);
  expect(app.texts()).toContain("Conditional note too short.");

  await app.press("id:btn-toggle-note");
  expect(app.shows("id:item-note")).toBe(false);
  expect(app.texts()).toContain("AsyncCheck: pending:2 | handleErr=none | noteErr=none");

  // onChange async Standard Schema v1 form validates immediately as user types
  await app.type("id:input-code", "BAD");
  expect(app.shows("id:msg-code")).toBe(true);
  expect(app.texts()).toContain("Code must equal OK42.");
  await app.clear("id:input-code");
  await app.type("id:input-code", "OK42");
  expect(app.shows("id:msg-code")).toBe(false);

  // RTL layout flips header row cleanly
  const ltrLabel = app.layout("id:label-username");
  const ltrBadge = app.layout("id:form-username-inspector");
  expect(ltrLabel).not.toBeNull();
  expect(ltrBadge).not.toBeNull();
  expect(ltrLabel!.x).toBeLessThan(ltrBadge!.x);

  await app.press("id:btn-rtl");
  const rtlLabel = app.layout("id:label-username");
  const rtlBadge = app.layout("id:form-username-inspector");
  expect(rtlLabel!.x).toBeGreaterThan(rtlBadge!.x);
  await snap(app, "form", "rtl");

  // Live palette switching
  await app.press("id:btn-palette-emerald");
  expect(app.texts()).toContain("Palette: emerald");
  await snap(app, "form", "palette-emerald");
});
