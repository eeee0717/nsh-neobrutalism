import { platform } from "os";
import { expect, type App } from "nsh/test";

const realTargetCache = new WeakMap<App, Promise<boolean>>();

async function detectRealTarget(app: App): Promise<string> {
  const fromEnv = process.env?.NSH_TEST_TARGET;
  if (fromEnv && fromEnv.length > 0) {
    return fromEnv;
  }
  try {
    await app.forward();
    return "web";
  } catch (error) {
    const code = (error as { code?: string } | null)?.code;
    if (code && code !== "ERR_NSH_TEST_UNSUPPORTED") {
      return "web";
    }
  }
  return platform() || "real";
}

/** Returns true when running against a real platform target rather than headless `nsh test`. */
export function isRealTarget(app: App): Promise<boolean> {
  const cached = realTargetCache.get(app);
  if (cached) {
    return cached;
  }
  const probe = (async () => {
    try {
      await app.screenshot(null);
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (message.includes("needs a real platform")) {
        return false;
      }
      throw error;
    }
  })();
  realTargetCache.set(app, probe);
  return probe;
}

/** Wait for visual transitions to settle on real platform targets; no-op in headless `nsh test`. */
export async function waitForVisual(app: App, ms: number): Promise<void> {
  if (await isRealTarget(app)) {
    await app.wait(ms);
  }
}

/**
 * Press the topmost modal backdrop cleanly on both real macOS targets and headless `nsh test`
 * (where `app.press(coveredBgSelector)` rejects with `ERR_NSH_TEST_COVERED` naming `view:<id>`).
 */
export async function pressBackdrop(
  app: App,
  coveredBgSelector: string,
  position: { x: number; y: number },
): Promise<void> {
  try {
    await app.press(coveredBgSelector);
  } catch (error) {
    const err = error as { code?: string; message?: string };
    expect(err.code).toBe("ERR_NSH_TEST_COVERED");
    const match = (err.message ?? String(error)).match(/view:\d+/);
    expect(match).not.toBeNull();
    await app.press(match![0], { position });
  }
}

/**
 * Capture a screenshot for real-target visual inspection (`--target macos` / `--target web`).
 * Silently no-ops under headless `nsh test`.
 */
export async function snap(
  app: App,
  component: string,
  name: string,
): Promise<void> {
  if (!(await isRealTarget(app))) {
    return;
  }

  const target = await detectRealTarget(app);
  await app.screenshot(`.test-shots/${target}/${component}/${name}.png`);
}
