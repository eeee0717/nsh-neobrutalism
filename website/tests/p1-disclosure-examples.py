import argparse
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


parser = argparse.ArgumentParser()
parser.add_argument("--base", default="http://localhost:3000")
parser.add_argument("--screenshots", type=Path)
args = parser.parse_args()
if args.screenshots:
    args.screenshots.mkdir(parents=True, exist_ok=True)


def doc(page, component):
    page.goto(f"{args.base.rstrip('/')}/docs/{component}/")


def sample(page, component, name):
    slug = component if name == "default" else f"{component}--{name}"
    region = page.locator(f'[data-component="{slug}"]').last
    region.scroll_into_view_if_needed()
    expect(region.get_by_test_id("sample-content")).to_be_visible()
    return region


def capture(page, name, width):
    if args.screenshots:
        page.screenshot(path=args.screenshots / f"after-{name}-{width}.png")


def bounds(locator):
    expect(locator).to_be_visible()
    return locator.evaluate("element => element.getBoundingClientRect().toJSON()")


def close(page, floating):
    page.keyboard.press("Escape")
    expect(floating).to_have_count(0)


with sync_playwright() as api:
    browser = api.chromium.launch(channel="chrome")
    for width in (1500, 390):
        page = browser.new_page(viewport={"width": width, "height": 950}, reduced_motion="reduce")
        floating = page.locator(".nsh-float:popover-open")

        doc(page, "collapsible")
        region = sample(page, "collapsible", "settings-panel")
        fields = region.locator("input")
        expect(fields).to_have_count(2)
        first, second = bounds(fields.nth(0)), bounds(fields.nth(1))
        assert first["width"] > 30 and abs(first["y"] - second["y"]) <= 1
        assert abs(first["width"] - second["width"]) <= 1 and second["x"] > first["right"]
        region.get_by_role("button", name="Show all radius fields").click()
        expect(fields).to_have_count(4)
        third, fourth = bounds(fields.nth(2)), bounds(fields.nth(3))
        assert abs(third["x"] - first["x"]) <= 1 and abs(fourth["x"] - second["x"]) <= 1
        assert third["y"] > first["bottom"]
        fields.nth(2).fill("15")
        capture(page, "collapsible-settings-panel", width)
        region.get_by_role("button", name="Show fewer radius fields").click()
        expect(fields).to_have_count(2)
        region.get_by_role("button", name="Show all radius fields").click()
        expect(fields.nth(2)).to_have_value("15")
        region = sample(page, "collapsible", "basic")
        product = region.get_by_role("button", name="Product details")
        product.click()
        expect(region.get_by_role("button", name="Learn More")).to_be_visible()
        product.click()
        expect(region.get_by_role("button", name="Learn More")).to_be_hidden()
        region = sample(page, "collapsible", "default")
        toggle = region.get_by_role("button", name="Toggle")
        toggle.click()
        expect(region.get_by_text("@radix-ui/colors", exact=True)).to_be_visible()
        toggle.click()
        expect(region.get_by_text("@radix-ui/colors", exact=True)).to_be_hidden()
        print(f"Collapsible: 3 examples passed at {width}px", flush=True)

        doc(page, "context-menu")
        for name, action in (
            ("default", "Back"), ("basic", "Back"), ("submenu", "Copy"),
            ("shortcuts", "Back"), ("groups", "New File"), ("icons", "Copy"),
            ("checkboxes", "Show Bookmarks Bar"), ("radio", "Light"), ("destructive", "Delete"),
        ):
            region = sample(page, "context-menu", name)
            target = region.get_by_text("Right click here", exact=True)
            target.click(button="right")
            expect(floating.get_by_text(action, exact=True)).to_be_visible()
            if name in ("default", "submenu"):
                floating.get_by_role("menuitem", name="More Tools").hover()
                expect(floating.get_by_text("Developer Tools", exact=True)).to_be_visible()
                if name == "default":
                    parent, submenu = bounds(floating.nth(0)), bounds(floating.nth(1))
                    assert abs(parent["width"] - 256) <= 1 and abs(submenu["width"] - 192) <= 1
                capture(page, f"context-menu-{name}", width)
                page.keyboard.press("Escape")
                expect(floating).to_have_count(1)
            if name in ("checkboxes", "radio"):
                if name == "checkboxes":
                    choice = floating.get_by_role("menuitemcheckbox", name="Show Bookmarks Bar")
                    expect(choice).to_have_attribute("aria-checked", "true")
                    selected = "false"
                else:
                    choice = floating.get_by_role("menuitemradio", name="Dark")
                    selected = "true"
                choice.click()
                expect(floating).to_have_count(0)
                target.click(button="right")
                expect(choice).to_have_attribute("aria-checked", selected)
            close(page, floating)
        region = sample(page, "context-menu", "sides")
        region.evaluate("node => node.scrollIntoView({ block: 'center' })")
        sides = ("top", "right", "bottom", "left")
        targets = [region.get_by_text(f"Right click ({side})", exact=True) for side in sides]
        top, right, bottom, left = map(bounds, targets)
        assert top["x"] < right["x"] and bottom["x"] < left["x"]
        assert top["y"] < bottom["y"] and right["y"] < left["y"]
        for side, target in zip(sides, targets):
            hit = bounds(target)
            x = round(hit["x"] + hit["width"] / 2)
            y = round(hit["y"] + hit["height"] / 2)
            page.mouse.click(x, y, button="right")
            expect(floating.get_by_text("Reload", exact=True)).to_be_visible()
            panel = bounds(floating)
            assert panel["left"] >= 0 and panel["right"] <= width and panel["bottom"] <= 950
            expected = "left" if side == "right" and width == 390 else side
            gap = {
                "top": y - panel["bottom"],
                "right": panel["left"] - x,
                "bottom": panel["top"] - y,
                "left": x - panel["right"],
            }[expected]
            assert 0 <= gap <= 4, f"{side} should open {expected} near {(x, y)}: {panel}"
            capture(page, f"context-menu-sides-{side}", width)
            close(page, floating)
        target = region.locator("[aria-haspopup]").filter(has_text="Right click (top)").first
        target.click()
        expect(floating).to_have_count(0)
        target.focus()
        page.keyboard.press("Shift+F10")
        expect(floating.get_by_role("menuitem", name="Back")).to_be_focused()
        close(page, floating)
        expect(target).to_be_focused()
        print(f"Context Menu: 10 examples passed at {width}px", flush=True)

        doc(page, "popover")
        region = sample(page, "popover", "align")
        for label in ("Start", "Center", "End"):
            button = region.get_by_role("button", name=label, exact=True)
            button.click()
            expect(floating.get_by_text(f"Aligned to {label.lower()}", exact=True)).to_be_visible()
            panel = bounds(floating)
            anchor = bounds(button)
            assert abs(panel["width"] - 160) <= 1 and panel["left"] >= 0 and panel["right"] <= width
            if width == 1500:
                edge = "right" if label == "End" else "left"
                offset = (anchor["width"] - panel["width"]) / 2 if label == "Center" else 0
                assert abs(panel[edge] - anchor[edge] - offset) <= 1
            capture(page, f"popover-align-{label.lower()}", width)
            close(page, floating)
        for name, button, labels, panel_width in (
            ("default", "Open popover", ("Width", "Max. width", "Height", "Max. height"), 320),
            ("basic", "Open Popover", (), 288),
            ("with-form", "Open Popover", ("Width", "Height"), 256),
        ):
            region = sample(page, "popover", name)
            region.get_by_role("button", name=button, exact=True).click()
            expect(floating.get_by_text("Dimensions", exact=True)).to_be_visible()
            panel = bounds(floating)
            assert panel["left"] >= 0 and panel["right"] <= width and abs(panel["width"] - panel_width) <= 1
            positions = []
            for label in labels:
                field = floating.locator(f'input[aria-label="{label}"]')
                field.fill("80px")
                positions.append(bounds(field)["x"])
            assert not positions or max(positions) - min(positions) <= 1
            capture(page, f"popover-{name}", width)
            page.mouse.click(12, 120)
            expect(floating).to_have_count(0)
        print(f"Popover: 4 examples passed at {width}px", flush=True)
        page.close()

    page = browser.new_page(viewport={"width": 390, "height": 850}, has_touch=True, is_mobile=True)
    doc(page, "context-menu")
    region = sample(page, "context-menu", "sides")
    target = region.get_by_text("Long press (top)", exact=True)
    target.scroll_into_view_if_needed()
    hit = bounds(target)
    x = round(hit["x"] + hit["width"] / 2)
    y = round(hit["y"] + hit["height"] / 2)
    touch = page.context.new_cdp_session(page)
    touch.send("Input.dispatchTouchEvent", {
        "type": "touchStart", "touchPoints": [{"x": x, "y": y}],
    })
    floating = page.locator(".nsh-float:popover-open")
    expect(floating.get_by_role("menuitem", name="Reload")).to_be_visible()
    assert 0 <= y - bounds(floating)["bottom"] <= 4
    touch.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    print("Context Menu Sides: touch long press opens above the contact point", flush=True)
