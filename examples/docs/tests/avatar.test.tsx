import { expect, open, test } from "nsh/test";
import { isRealTarget, snap } from "./helpers/visual";

test("Avatar renders sm/default/lg sizes, initials and custom fallbacks, AvatarBadge, AvatarGroup/AvatarGroupCount, accessibility roles, and updates on applyPalette", async () => {
  const app = await open("./fixtures/avatar.tsx", {
    platform: "macos",
    width: 680,
    height: 760,
  });

  // Size presets: sm = 32px, default = 40px, lg = 48px
  const smLayout = app.layout("id:avatar-sm");
  const defaultLayout = app.layout("id:avatar-default");
  const lgLayout = app.layout("id:avatar-lg");
  expect(smLayout).not.toBeNull();
  expect(defaultLayout).not.toBeNull();
  expect(lgLayout).not.toBeNull();
  expect(smLayout!.width).toBe(32);
  expect(smLayout!.height).toBe(32);
  expect(defaultLayout!.width).toBe(40);
  expect(defaultLayout!.height).toBe(40);
  expect(lgLayout!.width).toBe(48);
  expect(lgLayout!.height).toBe(48);

  // Automatic uppercase initials fallback when no src
  expect(app.texts()).toContain("AL");
  expect(app.texts()).toContain("GH");
  expect(app.texts()).toContain("AT");

  // Custom fallback JSX slot
  expect(app.shows("id:avatar-custom-glyph")).toBe(true);
  expect(app.texts()).toContain("??");

  // Real platform decodes inline SVG image to "loaded"; headless reports "loading" until resolved/failed
  if (await isRealTarget(app)) {
    await app.waitUntil(() => app.texts().includes("SvgStatus: loaded"), {
      timeout: 3000,
    });
    expect(app.texts()).toContain("SvgStatus: loaded");
    expect(app.texts()).not.toContain("KJ");
  } else {
    expect(app.texts()).toContain("SvgStatus: loading");
  }

  // Accessibility: named image role vs explicit label vs decorative hidden ("")
  expect(app.accessibility("id:avatar-sm")).toMatchObject({
    role: "image",
    label: "Ada Lovelace",
  });
  expect(app.accessibility("id:avatar-custom-fallback")).toMatchObject({
    role: "image",
    label: "Guest profile",
  });
  expect(app.accessibility("id:avatar-decorative")).toBeNull();

  // AvatarBadge: proportionally sized without clipping and merged into Avatar's single image node
  const badgeSm = app.layout("id:avatar-badge-sm");
  const badgeDef = app.layout("id:avatar-badge-default");
  const badgeLg = app.layout("id:avatar-badge-lg");
  expect(badgeSm).not.toBeNull();
  expect(badgeDef).not.toBeNull();
  expect(badgeLg).not.toBeNull();
  expect(badgeSm!.width).toBe(12);
  expect(badgeDef!.width).toBe(16);
  expect(badgeLg!.width).toBe(20);
  expect(badgeSm!.clipped).toBe(false);
  expect(badgeDef!.clipped).toBe(false);
  expect(badgeLg!.clipped).toBe(false);
  expect(app.accessibility("id:avatar-badge-host-sm")).toMatchObject({
    role: "image",
    label: "Linus Torvalds, online",
  });

  // AvatarGroup: limit=3 renders first 3 members, omits 4th & 5th, overlaps horizontally, and renders "+2"
  expect(app.shows("id:group-member-1")).toBe(true);
  expect(app.shows("id:group-member-2")).toBe(true);
  expect(app.shows("id:group-member-3")).toBe(true);
  expect(app.shows("id:group-member-4")).toBe(false);
  expect(app.shows("id:group-member-5")).toBe(false);
  expect(app.texts()).toContain("+2");
  expect(app.texts()).not.toContain("DF");
  expect(app.texts()).not.toContain("EF");

  const m1 = app.layout("id:group-member-1");
  const m2 = app.layout("id:group-member-2");
  expect(m1).not.toBeNull();
  expect(m2).not.toBeNull();
  expect(m2!.x).toBeLessThan(m1!.x + m1!.width);

  expect(app.accessibility("id:avatar-group-auto")).toMatchObject({
    role: "group",
    label: "Core team, 5 members",
  });

  // AvatarGroup with explicit total=7 and AvatarGroupCount overflow ("+5")
  expect(app.shows("id:avatar-group-explicit-count")).toBe(true);
  expect(app.texts()).toContain("+5");
  expect(app.accessibility("id:avatar-group-explicit")).toMatchObject({
    role: "group",
    label: "Engineering team",
  });

  // AvatarGroup with total=6, limit=2, size="sm" propagates sm size (32px) and auto-calculates "+4"
  expect(app.texts()).toContain("+4");
  const smGroupMember = app.layout("id:sm-group-member-1");
  expect(smGroupMember).not.toBeNull();
  expect(smGroupMember!.width).toBe(32);
  expect(smGroupMember!.height).toBe(32);

  await snap(app, "avatar", "default");

  // Live applyPalette() updates cleanly
  await app.press("id:avatar-palette-rose");
  expect(app.texts()).toContain("Palette: rose");
  await snap(app, "avatar", "palette-rose");
});

test("Avatar handles fallbackDelay with manual clock and transitions to error fallback on failImages (headless)", async () => {
  let app: Awaited<ReturnType<typeof open>>;
  try {
    app = await open("./fixtures/avatar.tsx", {
      platform: "macos",
      width: 680,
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

  // Before fallbackDelay (300ms) elapses, delayed avatar hides its fallback ("DK")
  expect(app.texts()).toContain("DelayedStatus: loading");
  expect(app.texts()).not.toContain("DK");

  // Advancing less than 300ms still keeps fallback hidden
  await app.clock!.runFor(200);
  expect(app.texts()).not.toContain("DK");

  // Advancing past 300ms reveals fallback initials ("DK")
  await app.clock!.runFor(150);
  expect(app.texts()).toContain("DK");

  // Failing the remote image transitions onStatusChange to "error" and shows fallback initials ("MH")
  expect(app.texts()).toContain("RemoteStatus: loading");
  await app.failImages("https://cdn.example.com/avatars/*");
  expect(app.texts()).toContain("RemoteStatus: error");
  expect(app.texts()).toContain("DelayedStatus: error");
  expect(app.texts()).toContain("MH");
  expect(app.texts()).toContain("DK");
});
