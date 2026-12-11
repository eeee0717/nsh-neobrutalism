import argparse
import re
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


parser = argparse.ArgumentParser()
parser.add_argument("--base", default="http://localhost:3000")
parser.add_argument("--width", type=int, default=1440)
parser.add_argument("--screenshots", type=Path)
parser.add_argument("components", nargs="*")
args = parser.parse_args()

root = Path(__file__).resolve().parents[2]
audit = (root / "docs/v1.0-fidelity-audit.md").read_text()
components = args.components or re.findall(r"^### `([^`]+)` — P1$", audit, re.M)
if args.screenshots:
    args.screenshots.mkdir(parents=True, exist_ok=True)

failed = []
checked = 0
body_text = {
    "card": "Enter your email below to login to your account",
    "item": "A simple item with title and description.",
    "scroll-area": "Jokester began sneaking into the castle in the middle of the night",
}
with sync_playwright() as api:
    browser = api.chromium.launch(channel="chrome")
    for component in components:
        page = browser.new_page(viewport={"width": args.width, "height": 950})
        page.set_default_timeout(7000)
        try:
            page.goto(f"{args.base.rstrip('/')}/docs/{component}/")
            previews = page.locator(".nsh-preview[data-component]")
            expected = {
                component if sample.stem == "default" else f"{component}--{sample.stem}"
                for sample in (root / "examples/docs/samples" / component).glob("*.tsx")
            }
            rendered = previews.evaluate_all("nodes => nodes.map(node => node.dataset.component)")
            assert expected == set(rendered), f"missing {expected - set(rendered)}, extra {set(rendered) - expected}"
            assert rendered, "no preview"
            for index, sample in enumerate(rendered):
                try:
                    preview = previews.nth(index)
                    preview.scroll_into_view_if_needed()
                    content = preview.get_by_test_id("sample-content")
                    expect(content).to_be_visible()
                    assert content.evaluate(
                        """element => [...element.children].some(child => {
                            const bounds = child.getBoundingClientRect()
                            return bounds.width > 0 && bounds.height > 0
                        })"""
                    ), "empty preview"
                    assert preview.evaluate(
                        """element => {
                            const box = element.getBoundingClientRect()
                            return box.x >= -1 && box.right <= window.innerWidth + 1
                        }"""
                    ), "preview extends past the window"
                    if sample in body_text:
                        text = content.get_by_text(body_text[sample])
                        expect(text).to_be_visible()
                        bounds = text.bounding_box()
                        assert bounds["width"] >= 100, "body text collapses into a narrow column"
                        if sample != "scroll-area":
                            assert bounds["height"] <= 150, "body text wraps more than expected"
                    if sample == "card":
                        title = content.get_by_text("Login to your account", exact=True).bounding_box()
                        description = content.get_by_text(body_text[sample]).bounding_box()
                        assert title["y"] < description["y"] and abs(title["x"] - description["x"]) < 1
                    if sample == "item--group":
                        for title in ("Inbox", "Sent", "Archive"):
                            label = content.locator(f'[aria-label="{title}"]')
                            bounds = label.evaluate("element => element.getBoundingClientRect().toJSON()")
                            assert bounds["width"] >= 80 and bounds["height"] <= 24, (
                                f"{title} is squeezed to {bounds['width']}×{bounds['height']}"
                            )
                        description = content.get_by_text("View all incoming messages.", exact=True)
                        expect(description).to_be_visible()
                        assert description.bounding_box()["height"] <= 48
                    if sample == "scroll-area":
                        run = content.locator(".nsh-run").filter(has_text="Jokester began sneaking").first
                        expect(run).to_have_css("font-size", "16px")
                        expect(run).to_have_css("line-height", "26px")
                    if sample == "checkbox--disabled":
                        checkbox = content.get_by_role("checkbox").bounding_box()
                        label = content.get_by_text("Enable notifications", exact=True)
                        bounds = label.bounding_box()
                        assert abs(bounds["x"] - checkbox["x"] - checkbox["width"] - 8) <= 1, (
                            f"disabled checkbox and label are separated: {checkbox}, {bounds}"
                        )
                    if args.screenshots:
                        preview.screenshot(path=args.screenshots / f"{sample}.png")
                    if index:
                        tabs = preview.locator("xpath=../..")
                        tabs.get_by_role("tab", name="Code", exact=True).click()
                        expect(tabs.get_by_role("tabpanel").locator("code")).to_contain_text("import ")
                        tabs.get_by_role("tab", name="Preview", exact=True).click()
                        expect(content).to_be_visible()
                    checked += 1
                except Exception as error:
                    failed.append(sample)
                    print(f"FAIL {sample} {error}", flush=True)
            print(f"{component}: {len(rendered)} previews", flush=True)
        except Exception as error:
            failed.append(component)
            print(f"FAIL {component} {error}", flush=True)
        finally:
            page.close()
    browser.close()

print(f"{checked} previews passed at {args.width}px. Failed: {', '.join(failed) or 'none'}")
raise SystemExit(bool(failed))
