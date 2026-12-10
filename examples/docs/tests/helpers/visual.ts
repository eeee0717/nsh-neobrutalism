import { platform } from "os";
import type { App } from "nsh/test";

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
export async function isRealTarget(app: App): Promise<boolean> {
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
