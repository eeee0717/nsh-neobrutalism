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


def sample(page, component, name="default"):
    slug = component if name == "default" else f"{component}--{name}"
    region = page.locator(f'[data-component="{slug}"]').first
    region.scroll_into_view_if_needed()
    expect(region.get_by_test_id("sample-content")).to_be_visible()
    return region, region.get_by_test_id(f"demo-{slug}").locator(":scope > :last-child")


def box(locator):
    expect(locator).to_be_visible()
    return locator.evaluate("node => node.getBoundingClientRect().toJSON()")


def capture(locator, name, width):
    if args.screenshots:
        locator.screenshot(path=args.screenshots / f"{name}-{width}.png")


with sync_playwright() as api:
    browser = api.chromium.launch(channel="chrome")
    for width in (1500, 390):
        page = browser.new_page(viewport={"width": width, "height": 950}, reduced_motion="no-preference")
        page.set_default_timeout(6000)

        doc(page, "alert")
        region, alert = sample(page, "alert", "long-title-and-description")
        title = alert.get_by_text("This is an extremely long alert title", exact=False)
        assert box(title)["height"] <= 21
        expect(alert.get_by_text("the content length.", exact=False)).to_be_visible()
        region, _ = sample(page, "alert", "with-button")
        alert = region.get_by_role("alert")
        title = alert.get_by_text("The selected emails have", exact=False)
        undo = region.get_by_role("button", name="Undo")
        action, panel = box(undo), box(alert)
        assert box(title)["right"] <= action["left"]
        assert panel["top"] < action["top"] < action["bottom"] < panel["bottom"]
        undo.focus()
        expect(undo).to_be_focused()
        capture(region, "alert-with-button", width)
        print(f"Alert: long content and Undo stay inside the panel at {width}px", flush=True)

        doc(page, "avatar")
        region, _ = sample(page, "avatar", "fallback")
        expect(region.get_by_text("CN", exact=True)).to_be_visible()
        region, _ = sample(page, "avatar", "avatar-group-count")
        expect(region.get_by_text("+3", exact=True)).to_be_visible()
        expect(region.get_by_text("+1", exact=True)).to_have_count(0)
        region, _ = sample(page, "avatar", "avatar-group-with-icon")
        expect(region.locator("img")).to_have_count(4)
        expect(region.get_by_text("+1", exact=True)).to_have_count(0)
        region, _ = sample(page, "avatar", "sizes")
        assert region.locator("img").evaluate_all("nodes => nodes.map(node => node.offsetWidth)") == [32, 40, 48]
        region, _ = sample(page, "avatar", "dropdown")
        trigger = region.get_by_role("button", name="Account menu")
        trigger.press("ArrowDown")
        menu = page.get_by_role("menu")
        expect(menu.get_by_role("menuitem", name="Profile")).to_be_focused()
        assert abs(box(menu)["width"] - 128) <= 1
        capture(page, "avatar-dropdown", width)
        page.keyboard.press("Escape")
        expect(trigger).to_be_focused()
        print(f"Avatar: fallback, sizes, overflow and menu keyboard focus at {width}px", flush=True)

        doc(page, "badge")
        for name in ("default", "neutral", "with-icon"):
            region, badge = sample(page, "badge", name)
            page.wait_for_function(
                """({region, badge}) => {
                    const panel = region.getBoundingClientRect()
                    const item = badge.getBoundingClientRect()
                    return Math.abs(panel.left + panel.right - item.left - item.right) <= 2
                        && Math.abs(panel.top + panel.bottom - item.top - item.bottom) <= 2
                }""",
                arg={"region": region.element_handle(), "badge": badge.element_handle()},
            )
        assert box(badge.locator("img"))["width"] == 12
        capture(region, "badge-with-icon", width)
        print(f"Badge: centered variants and 12px icon at {width}px", flush=True)

        doc(page, "button")
        region, _ = sample(page, "button", "size")
        icons = region.get_by_role("button", name="Submit").locator("img")
        assert icons.evaluate_all("nodes => nodes.map(node => node.offsetWidth)") == [14, 16, 16, 16]
        if width == 1500:
            for name, delta in (("default", 4), ("neutral", 4), ("reverse", -4), ("no-shadow", 0)):
                page.mouse.move(10, 80)
                region, _ = sample(page, "button", name)
                button = region.get_by_role("button", name="Button")
                initial = box(button)
                button.evaluate("""node => {
                    window.buttonFrames = []
                    function record() {
                        window.buttonFrames.push(node.getBoundingClientRect().left)
                        window.buttonRaf = requestAnimationFrame(record)
                    }
                    record()
                }""")
                page.mouse.move(initial["left"] + initial["width"] / 2, initial["top"] + initial["height"] / 2)
                page.wait_for_function(
                    "({node, x}) => Math.abs(node.getBoundingClientRect().left - x) < 0.15",
                    arg={"node": button.element_handle(), "x": initial["left"] + delta},
                )
                frames = page.evaluate("() => { cancelAnimationFrame(window.buttonRaf); return window.buttonFrames }")
                if delta:
                    assert len({round(x, 2) for x in frames if 0.15 < abs(x - initial["left"]) < 3.85}) >= 2
                page.mouse.move(10, 80)
                page.wait_for_function(
                    "({node, x}) => Math.abs(node.getBoundingClientRect().left - x) < 0.15",
                    arg={"node": button.element_handle(), "x": initial["left"]},
                )
                button.focus()
                page.keyboard.down("Space")
                assert abs(box(button)["left"] - initial["left"]) < 0.2
                page.keyboard.up("Space")
        print(f"Button: icon sizes and desktop hover and Space behavior at {width}px", flush=True)

        doc(page, "card")
        region, _ = sample(page, "card")
        email = region.locator('input[aria-label="Email"]')
        region.get_by_text("Email", exact=True).click()
        expect(email).to_be_focused()
        email.fill("review@example.com")
        expect(region.get_by_role("link", name="Sign up", exact=True)).to_be_visible()
        region, _ = sample(page, "card", "spacing")
        email = region.locator('input[aria-label="Email"]')
        email.fill("review@example.com")
        title = region.get_by_text("Login to your account", exact=True)
        card = title.locator("xpath=../../..")
        for spacing in (16, 20, 24, 32):
            control = region.get_by_role("button", name=f"{spacing}px")
            control.click()
            expect(control).to_have_attribute("aria-pressed", "true")
            expect(email).to_have_value("review@example.com")
            header, outer = box(title), box(card)
            assert abs(header["left"] - outer["left"] - 2 - spacing) <= 1
            assert abs(header["top"] - outer["top"] - 2 - spacing) <= 1
            link = box(region.get_by_role("link", name="Sign Up", exact=True))
            assert link["left"] > header["right"] and abs(link["top"] - header["top"]) <= 8
        capture(region, "card-spacing", width)
        region, _ = sample(page, "card", "image")
        image = box(region.locator("img"))
        assert abs(image["height"] - image["width"] * 9 / 16) <= 1
        expect(region.get_by_role("button", name="View Event")).to_be_visible()
        print(f"Card: input focus, four spacing choices, header action and 16:9 image at {width}px", flush=True)

        doc(page, "empty")
        region, empty = sample(page, "empty", "with-input")
        field = region.get_by_placeholder("Try searching for pages...")
        button = region.get_by_role("button", name="Search")
        bounds, input_box, action = box(empty), box(field), box(button)
        assert bounds["left"] < input_box["left"] < input_box["right"] < action["left"]
        assert action["right"] < bounds["right"]
        field.fill("Components")
        expect(field).to_have_value("Components")
        support = region.get_by_role("link", name="Contact support")
        support.focus()
        expect(support).to_be_focused()
        capture(region, "empty-with-input", width)
        print(f"Empty: search stays within the frame and support link takes focus at {width}px", flush=True)
        page.close()
