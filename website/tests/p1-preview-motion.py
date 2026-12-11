import argparse
import json
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


parser = argparse.ArgumentParser()
parser.add_argument("--base", default="http://localhost:3000")
parser.add_argument("--evidence", type=Path)
parser.add_argument("--video", type=Path)
parser.add_argument("components", nargs="*")
args = parser.parse_args()

cases = {
    "accordion": ("Is it accessible?", "Yes. It adheres to the WAI-ARIA design pattern.", "click"),
    "alert-dialog": ("Open", "Are you absolutely sure?", "click"),
    "combobox": ("Select framework...", "SvelteKit", "click"),
    "dialog": ("Edit Profile", "Edit profile", "click"),
    "dropdown-menu": ("Open", "My Account", "click"),
    "context-menu": ("Right click here", "Back", "right"),
    "hover-card": ("Hover", "The React Framework – created and maintained by @vercel.", "hover"),
    "popover": ("Open popover", "Dimensions", "click"),
    "select": ("Select a fruit", "Apple", "click"),
    "toast": ("Show Toast", "Event created", "click"),
    "tooltip": ("Hover", "Add to library", "hover"),
}
selections = {
    "switch": ("[role=switch]", "aria-checked"),
    "toggle": ("[aria-pressed]", "aria-pressed"),
    "toggle-group": ("[aria-pressed]", "aria-pressed"),
}

recorder = """({label, scout}) => {
  const snapshots = []
  const find = (text) => [...document.querySelectorAll('.nsh-run,.nsh-autoselect')]
    .find(element => element.textContent.trim() === text && element.getClientRects().length)
  function capture() {
    const node = find(label) || (scout && find(scout))
    const chain = []
    for (let current = node; current && current !== document.body; current = current.parentElement) {
      const rect = current.getBoundingClientRect()
      const style = getComputedStyle(current)
      chain.push({
        name: current.getAttribute('data-testid') || current.getAttribute('role') || current.className,
        x: rect.x, y: rect.y, width: rect.width, height: rect.height,
        opacity: Number(style.opacity), transform: style.transform,
      })
    }
    snapshots.push({ time: performance.now(), open: Boolean(find(label)), chain })
    window.calibrationFrame = requestAnimationFrame(capture)
  }
  window.calibrationFrames = snapshots
  capture()
}"""


def motion_in_frames(frames, component, direction):
    intermediate = set()
    layers = {}
    for frame in frames:
        if not frame["open"]:
            continue
        for index, layer in enumerate(frame["chain"]):
            opacity = layer["opacity"]
            if 0.02 < opacity < 0.98:
                intermediate.add(round(opacity, 2))
            identity = (index, str(layer["name"]))
            layers.setdefault(identity, set()).add((
                round(layer["y"], 1), round(layer["height"], 1),
                round(layer["width"], 1), layer["transform"],
            ))
    most = max(map(len, layers.values()), default=0)
    label = f"{component} {direction}"
    assert len(intermediate) >= 3 or most >= 4, (
        f"{label}: {len(intermediate)} intermediate opacities and {most} geometry or transform samples"
    )
    if component in ("alert-dialog", "dialog", "toast"):
        transforms = {
            layer["transform"] for frame in frames if frame["open"] for layer in frame["chain"]
            if layer["transform"].startswith("matrix(")
        }
        assert len(transforms) >= 4, f"{label}: panel motion stops at {len(transforms)} transform values"


def selection_motion(page, preview, component):
    selector, attribute = selections[component]
    control = preview.locator(selector).first
    expect(control).to_be_visible()
    initial = control.get_attribute(attribute)
    assert initial in ("true", "false")
    control.evaluate("""element => {
      const layers = [element, ...element.querySelectorAll('div')]
      const samples = []
      function capture() {
        samples.push(layers.map(node => getComputedStyle(node).backgroundColor))
        window.selectionFrame = requestAnimationFrame(capture)
      }
      capture()
      window.selectionColors = samples
    }""")
    control.click()
    expect(control).to_have_attribute(attribute, "false" if initial == "true" else "true")
    page.wait_for_timeout(240)
    colors = page.evaluate("() => { cancelAnimationFrame(window.selectionFrame); return window.selectionColors }")
    assert max(len(set(layer)) for layer in zip(*colors)) >= 4, "selection fill jumped between two colors"
    control.press("Space")
    control.press("Space")
    control.press("Space")
    expect(control).to_have_attribute(attribute, initial)
    if args.evidence:
        (args.evidence / f"{component}-selection.json").write_text(json.dumps(colors))


if args.evidence:
    args.evidence.mkdir(parents=True, exist_ok=True)
if args.video:
    args.video.mkdir(parents=True, exist_ok=True)
failed = []
with sync_playwright() as api:
    browser = api.chromium.launch(channel="chrome")
    for component in args.components or [*cases, *selections]:
        page = browser.new_page(
            viewport={"width": 1440, "height": 950},
            reduced_motion="no-preference",
            record_video_dir=args.video,
        )
        page.set_default_timeout(5000)
        try:
            page.goto(f"{args.base.rstrip('/')}/docs/{component}/")
            preview = page.locator(f'.nsh-preview[data-component="{component}"]').first
            preview.scroll_into_view_if_needed()
            if component in selections:
                selection_motion(page, preview, component)
                print(f"PASS {component} selection and rapid keyboard toggles", flush=True)
                continue
            trigger, content, action = cases[component]
            target = preview.get_by_text(trigger, exact=True).first
            expect(target).to_be_visible()
            target.scroll_into_view_if_needed()
            page.evaluate(recorder, {"label": content, "scout": trigger if component == "accordion" else ""})
            if action == "hover":
                target.hover()
            else:
                target.click(button="right" if action == "right" else "left")
            expect(page.get_by_text(content, exact=True).first).to_be_visible()
            page.wait_for_timeout(950)
            if component == "toast":
                notice = page.get_by_role("alert").filter(has_text=content)
                bounds = notice.bounding_box()
                assert bounds["y"] > preview.bounding_box()["y"] + preview.bounding_box()["height"]
                assert abs(bounds["y"] + bounds["height"] - (950 - 16)) < 2
            opening = page.evaluate("() => { cancelAnimationFrame(window.calibrationFrame); return window.calibrationFrames }")
            if args.evidence:
                (args.evidence / f"{component}-opening.json").write_text(json.dumps(opening))
                page.screenshot(path=args.evidence / f"{component}-open.png")
            page.evaluate(recorder, {"label": content, "scout": trigger if component == "accordion" else ""})
            if component == "accordion":
                target.click()
            elif action == "hover":
                page.mouse.move(1350, 30)
            elif component == "toast":
                page.get_by_role("button", name="Close", exact=True).click()
            elif component == "dialog":
                page.get_by_role("dialog", name=content, exact=True).get_by_role("button", name="Close").press("Escape")
            else:
                page.keyboard.press("Escape")
            expect(page.get_by_text(content, exact=True).first).to_be_hidden()
            closing = page.evaluate("() => { cancelAnimationFrame(window.calibrationFrame); return window.calibrationFrames }")
            if args.evidence:
                (args.evidence / f"{component}-closing.json").write_text(json.dumps(closing))
            motion_in_frames(opening, component, "opens")
            motion_in_frames(closing, component, "closes")
            print(f"PASS {component} entrance and exit", flush=True)
        except Exception as error:
            failed.append(component)
            print(f"FAIL {component}: {str(error).split('Aria snapshot:')[0]}", flush=True)
        finally:
            page.close()
            if args.video and page.video:
                page.video.save_as(args.video / f"{component}.webm")
                page.video.delete()
    browser.close()

raise SystemExit(bool(failed))
