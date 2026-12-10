import { expect, open, test } from "nsh/test";
import { isRealTarget, snap } from "./helpers/visual";

test("Marquee renders items, gives children precedence over items, hides cloned track from accessibility, preserves gap & RTL, and updates palette", async () => {
  const app = await open("./fixtures/marquee.tsx", {
    platform: "macos",
    width: 680,
    height: 760,
  });
  const realTarget = await isRealTarget(app);

  // 1. items prop renders dual tracks visually and fallback item is suppressed when children are provided
  expect(app.texts().filter((t) => t === "Alpha").length).toBe(2);
  expect(app.texts().filter((t) => t === "Beta").length).toBe(2);
  expect(app.texts().filter((t) => t === "Gamma").length).toBe(2);
  expect(app.texts().filter((t) => t === "ChipOne").length).toBe(2);
  expect(app.texts().filter((t) => t === "ChipTwo").length).toBe(2);
  expect(app.texts()).not.toContain("IgnoredFallback");

  // 2. Dual-track A11y invariant: accessibility tree exposes Track 1 items once (Track 2 has accessibilityElementsHidden={true})
  const collectNames = (node: ReturnType<typeof app.accessibility>): string[] => {
    if (!node) return [];
    const names: string[] = [];
    if (node.name) names.push(node.name);
    for (const child of node.children ?? []) {
      names.push(...collectNames(child));
    }
    return names;
  };
  const rootNames = collectNames(app.accessibility());
  expect(rootNames.filter((n) => n === "ChipOne").length).toBe(1);
  expect(rootNames.filter((n) => n === "ChipTwo").length).toBe(1);
  expect(app.accessibility("id:marquee-children-track-2")).toBeNull();

  // 2b. Track 1 -> Track 2 trailing gap seam alignment (tolerance on live-animating real target for inter-IPC frame skew)
  const t1 = app.layout("id:marquee-items-track-1");
  const t2 = app.layout("id:marquee-items-track-2");
  expect(t1).not.toBeNull();
  expect(t2).not.toBeNull();
  if (realTarget) {
    expect(Math.abs(t2!.x - (t1!.x + t1!.width))).toBeLessThanOrEqual(5);
  } else {
    expect(t2!.x).toBe(t1!.x + t1!.width);
  }

  // 3. RTL layout reverses horizontal order of track items
  const ltrFirst = app.layout("id:marquee-rtl-track-1 >> id:marquee-rtl-first");
  const ltrSecond = app.layout("id:marquee-rtl-track-1 >> id:marquee-rtl-second");
  expect(ltrFirst).not.toBeNull();
  expect(ltrSecond).not.toBeNull();
  expect(ltrFirst!.x).toBeLessThan(ltrSecond!.x);

  await app.press("id:marquee-toggle-rtl");
  const rtlFirst = app.layout("id:marquee-rtl-track-1 >> id:marquee-rtl-first");
  const rtlSecond = app.layout("id:marquee-rtl-track-1 >> id:marquee-rtl-second");
  expect(rtlFirst).not.toBeNull();
  expect(rtlSecond).not.toBeNull();
  expect(rtlFirst!.x).toBeGreaterThan(rtlSecond!.x);
  const rtlT1 = app.layout("id:marquee-rtl-track-1");
  const rtlT2 = app.layout("id:marquee-rtl-track-2");
  expect(rtlT1).not.toBeNull();
  expect(rtlT2).not.toBeNull();
  expect(rtlT2!.x).toBeLessThan(rtlT1!.x);
  if (realTarget) {
    expect(Math.abs(rtlT2!.x + rtlT2!.width - rtlT1!.x)).toBeLessThanOrEqual(5);
  } else {
    expect(rtlT2!.x + rtlT2!.width).toBe(rtlT1!.x);
  }
  await snap(app, "marquee", "rtl");

  // Toggle back to LTR
  await app.press("id:marquee-toggle-rtl");

  // 4. Default styling & live palette switching
  expect(app.viewStyle("id:marquee-items")?.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:marquee-rtl")?.backgroundColor).toBe("#5294ffff");
  await snap(app, "marquee", "default");

  await app.press("id:marquee-outside-target");
  expect(app.texts()).toContain("Palette: emerald");
  expect(app.viewStyle("id:marquee-rtl")?.backgroundColor).not.toBe("#5294ffff");

  await snap(app, "marquee", "palette-emerald");

  // 5. Exact seam alignment when Zero Speed stops animation
  await app.press("id:marquee-zero-speed");
  if (realTarget) {
    await app.wait(50);
  }
  const staticT1 = app.layout("id:marquee-hover-track-1");
  const staticT2 = app.layout("id:marquee-hover-track-2");
  expect(staticT1).not.toBeNull();
  expect(staticT2).not.toBeNull();
  expect(staticT2!.x).toBe(staticT1!.x + staticT1!.width);
});

test("Marquee advances with manual clock, freezes in place on hover via stop(), and resumes linearly without snapping to 0 (headless)", async () => {
  const probe = await open("./fixtures/marquee.tsx", {
    platform: "macos",
    width: 680,
    height: 760,
  });
  if (await isRealTarget(probe)) {
    return;
  }

  const app = await open("./fixtures/marquee.tsx", {
    platform: "macos",
    width: 680,
    height: 760,
    clock: {},
  });

  const readOffset = async (): Promise<number> => {
    await app.press("id:marquee-read-offset");
    const entry = app.texts().find((t) => t.startsWith("Offset: "));
    expect(entry).toBeDefined();
    return Number(entry!.replace("Offset: ", ""));
  };

  const trackLayout = app.layout("id:marquee-hover-track-1");
  expect(trackLayout).not.toBeNull();
  const trackW = trackLayout!.width;
  expect(trackW).toBeGreaterThan(0);

  // Pause clock so non-looping steps (hover/press) never fast-forward finishCycle
  await app.clock!.pause();

  // Advance clock by 750ms of a 3000ms cycle -> offset moves negatively (~ -trackW * 0.25)
  await app.clock!.runFor(750);
  const movedVal = await readOffset();
  expect(movedVal).toBeLessThan(-trackW * 0.15);
  expect(movedVal).toBeGreaterThan(-trackW * 0.45);

  // Hover pauses in place via offset.stop()
  await app.hover("id:marquee-hover");
  expect(app.texts()).toContain("Hover: 1/0");
  const pausedVal = await readOffset();
  expect(pausedVal).toBeLessThan(-trackW * 0.15);

  await app.clock!.runFor(600);
  const stillPausedVal = await readOffset();
  expect(Math.abs(stillPausedVal - pausedVal)).toBeLessThan(0.5);

  // Leave resumes linearly from pausedVal toward -W without snapping back to 0
  await app.hover("id:marquee-outside-target");
  expect(app.texts()).toContain("Hover: 1/1");

  // Advance 300ms -> continues further negative from pausedVal (not snapped to 0!)
  await app.clock!.runFor(300);
  const resumedVal = await readOffset();
  expect(resumedVal).toBeLessThan(pausedVal - 5);

  // Advance past end of remaining cycle (~2400ms more) -> wraps cleanly into next loop iteration
  await app.clock!.runFor(2400);
  const loopedVal = await readOffset();
  expect(loopedVal).toBeLessThanOrEqual(0);
  expect(loopedVal).toBeGreaterThan(-trackW);

  // Rapid hover enter/leave transitions respect generation token and leave running smoothly
  await app.hover("id:marquee-hover");
  await app.hover("id:marquee-outside-target");
  await app.hover("id:marquee-hover");
  const rapidPaused = await readOffset();
  await app.clock!.runFor(300);
  expect(Math.abs((await readOffset()) - rapidPaused)).toBeLessThan(0.5);
  await app.hover("id:marquee-outside-target");
  await app.clock!.runFor(300);
  expect(await readOffset()).toBeLessThan(rapidPaused - 5);

  // Reverse direction (-W -> 0): offset advances positively from -W toward 0
  await app.press("id:marquee-toggle-reverse");
  await app.clock!.runFor(750);
  const revVal = await readOffset();
  expect(revVal).toBeGreaterThan(-trackW);
  expect(revVal).toBeLessThan(0);

  // Zero speed guard stops animation safely at 0
  await app.press("id:marquee-zero-speed");
  const stoppedVal = await readOffset();
  expect(stoppedVal).toBe(0);
  await app.clock!.runFor(500);
  expect(await readOffset()).toBe(0);
});

test("Marquee pauseOnHover freezes and resumes linearly in real time on native target (ADR-0003)", async () => {
  const app = await open("./fixtures/marquee.tsx", {
    platform: "macos",
    width: 680,
    height: 760,
  });

  if (!(await isRealTarget(app))) {
    return;
  }

  const restX = app.layout("id:marquee-hover")!.x;
  await app.wait(350);

  // Hover freezes presentation position in place without moving mouse away
  await app.hover("id:marquee-hover");
  expect(app.texts()).toContain("Hover: 1/0");
  await app.wait(50);
  const paused1 = app.layout("id:marquee-hover-track-1 >> id:marquee-hover-item-1")!;
  await app.wait(150);
  const paused2 = app.layout("id:marquee-hover-track-1 >> id:marquee-hover-item-1")!;
  expect(paused1.x).toBeLessThan(restX - 2);
  expect(Math.abs(paused2.x - paused1.x)).toBeLessThan(0.5);

  // Moving pointer away resumes linearly past paused2.x without snapping back to restX
  await app.hover("id:marquee-read-offset");
  expect(app.texts()).toContain("Hover: 1/1");
  await app.wait(150);
  const resumed = app.layout("id:marquee-hover-track-1 >> id:marquee-hover-item-1")!;
  expect(resumed.x).toBeLessThan(paused2.x - 2);
});

test("Marquee degrades to single non-animated track inside horizontal Scroll when reducedMotion is true", async () => {
  const app = await open("./fixtures/marquee.tsx", {
    platform: "macos",
    width: 680,
    height: 760,
    reducedMotion: true,
  });

  // Single non-cloned track: each item appears only ONCE (not duplicated)
  expect(app.texts().filter((t) => t === "Alpha").length).toBe(1);
  expect(app.texts().filter((t) => t === "Beta").length).toBe(1);
  expect(app.texts().filter((t) => t === "Gamma").length).toBe(1);
  expect(app.texts().filter((t) => t === "ChipOne").length).toBe(1);
  expect(app.texts().filter((t) => t === "ChipTwo").length).toBe(1);

  // >= 4px inner clearance inside <Scroll horizontal> prevents clipping shadowed children
  const marqueeBox = app.layout("id:marquee-children");
  const shadowBadge = app.layout("id:marquee-shadow-badge");
  expect(marqueeBox).not.toBeNull();
  expect(shadowBadge).not.toBeNull();
  expect(shadowBadge!.clipped).toBe(false);
  expect(shadowBadge!.x - marqueeBox!.x).toBeGreaterThanOrEqual(4);
  expect(shadowBadge!.y - marqueeBox!.y).toBeGreaterThanOrEqual(4);

  // Horizontal <Scroll> allows scrolling to clipped trailing items when reducedMotion is true
  const seg4Before = app.layout("id:marquee-narrow-4");
  expect(seg4Before).not.toBeNull();
  expect(seg4Before!.clipped).toBe(true);
  await app.scroll("id:marquee-narrow-scroll", 180);
  const seg4After = app.layout("id:marquee-narrow-4");
  expect(seg4After).not.toBeNull();
  expect(seg4After!.x).toBeLessThan(seg4Before!.x);

  await snap(app, "marquee", "reduced-motion");
});
