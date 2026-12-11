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
    return region


def box(element):
    expect(element).to_be_visible()
    return element.evaluate("element => element.getBoundingClientRect().toJSON()")


def capture(region, name, width):
    if args.screenshots:
        region.screenshot(path=args.screenshots / f"{name}-{width}.png")


def centered(region, first, last):
    preview = box(region)
    start, end = box(first), box(last)
    assert abs((start["left"] + end["right"]) / 2 - (preview["left"] + preview["right"]) / 2) <= 2


def submit_form(page, region, button, value, screenshot=None):
    expect(region.get_by_role("alert")).to_have_count(0)
    height = box(region)["height"]
    region.get_by_role("button", name=button, exact=True).click()
    toast = page.get_by_test_id("docs-toast-viewport").get_by_role("alert")
    expect(toast).to_contain_text("You submitted the following values:")
    expect(toast).to_contain_text(value)
    assert box(region)["height"] == height
    bounds = box(toast)
    viewport = page.viewport_size
    assert bounds["left"] >= 16 and bounds["top"] >= 16
    assert abs(bounds["right"] - (viewport["width"] - 16)) <= 2
    assert abs(bounds["bottom"] - (viewport["height"] - 16)) <= 2
    if screenshot:
        page.evaluate("window.scrollBy(0, 200)")
        assert box(toast) == bounds
        capture(page, screenshot, viewport["width"])
    toast.get_by_role("button", name="Close").click()
    expect(toast).to_have_count(0)


with sync_playwright() as api:
    browser = api.chromium.launch(channel="chrome")
    for width in (1500, 390):
        page = browser.new_page(viewport={"width": width, "height": 950}, reduced_motion="reduce")
        page.set_default_timeout(5000)

        doc(page, "button-group")
        region = sample(page, "button-group")
        buttons = region.get_by_role("button")
        centered(region, buttons.first, buttons.last)
        capture(region, "button-group-default", width)
        region = sample(page, "button-group", "with-input")
        region.get_by_placeholder("Search...").fill("Components")
        expect(region.get_by_placeholder("Search...")).to_have_value("Components")
        region = sample(page, "button-group", "with-dropdown")
        trigger = region.get_by_role("button", name="More options")
        centered(region, region.get_by_role("button", name="Update"), trigger)
        trigger.click()
        expect(page.get_by_role("menuitem", name="Disable")).to_be_visible()
        page.get_by_role("menuitem", name="Uninstall").click()
        expect(page.get_by_role("menu")).to_have_count(0)
        region = sample(page, "button-group", "vertical")
        upper = box(region.get_by_role("button", name="Zoom in"))
        lower = box(region.get_by_role("button", name="Zoom out"))
        assert abs(upper["bottom"] - lower["top"]) <= 2 and abs(upper["left"] - lower["left"]) <= 1
        print(f"Button Group: alignment, input, menu and vertical seam at {width}px", flush=True)

        doc(page, "input-group")
        region = sample(page, "input-group", "with-button")
        groups = region.get_by_role("group")
        search = region.get_by_role("button", name="Search", exact=True)
        assert abs(box(groups.first)["right"] - box(search)["right"]) <= 3
        field = region.get_by_placeholder("Search the docs...")
        field.fill("Quick check")
        search.click()
        expect(region.get_by_text("Quick check", exact=True)).to_be_visible()
        expect(region.locator("input[readonly]")).to_have_count(1)
        capture(region, "input-group-with-button", width)
        region = sample(page, "input-group", "block-start")
        label = region.get_by_text("First Name", exact=True)
        field = region.locator("input")
        assert box(label)["bottom"] < box(field)["top"]
        label.click()
        expect(field).to_be_focused()
        capture(region, "input-group-block-start", width)
        region = sample(page, "input-group", "textarea")
        editor = region.locator("textarea")
        editor.fill("First line\nSecond line")
        expect(editor).to_have_value("First line\nSecond line")
        assert box(region.get_by_role("button", name="Send"))["top"] > box(editor)["bottom"]
        print(f"Input Group: flush buttons, addon focus and multiline input at {width}px", flush=True)

        doc(page, "form")
        region = sample(page, "form")
        username = region.get_by_placeholder("ekmas")
        username.fill("a")
        username.press("Enter")
        expect(region.get_by_role("alert")).to_contain_text("at least 2 characters")
        username.fill("ekmas")
        with page.expect_console_message(predicate=lambda message: "username: ekmas" in message.text):
            username.press("Enter")
        expect(region.get_by_role("alert")).to_have_count(0)
        expect(page.get_by_test_id("docs-toast-viewport")).to_have_count(0)
        expect(region.get_by_text("Saved: ekmas", exact=True)).to_have_count(0)
        region = sample(page, "form", "basic")
        region.get_by_role("button", name="Submit").click()
        expect(region.get_by_role("alert")).to_have_count(2)
        expect(page.get_by_test_id("docs-toast-viewport")).to_have_count(0)
        title = region.locator("input")
        title.fill("Login button broken")
        editor = region.locator("textarea")
        note = "Login fails after I enter a valid password."
        editor.fill(note)
        expect(region.get_by_text(f"{len(note)}/100 characters", exact=True)).to_be_visible()
        submit_form(page, region, "Submit", "Login button broken", "form-basic-toast")
        region.get_by_role("button", name="Reset").click()
        expect(title).to_have_value("")
        expect(editor).to_have_value("")
        capture(region, "form-basic", width)
        region = sample(page, "form", "array")
        emails = region.locator("input")
        expect(emails).to_have_count(2)
        emails.first.fill("first@example.com")
        region.get_by_role("button", name="Add Email Address").click()
        expect(emails).to_have_count(3)
        region.get_by_role("button", name="Remove email address").nth(1).click()
        expect(emails).to_have_count(2)
        expect(emails.first).to_have_value("first@example.com")
        region.get_by_role("button", name="Save").click()
        expect(region.get_by_role("alert")).to_be_visible()
        emails.last.fill("last@example.com")
        submit_form(page, region, "Save", "last@example.com")
        region.get_by_role("button", name="Reset").click()
        expect(emails.first).to_have_value("")
        capture(region, "form-array", width)
        region = sample(page, "form", "complex")
        save = region.get_by_role("button", name="Save Preferences")
        save.click()
        expect(region.get_by_role("alert")).to_have_count(2)
        region.get_by_role("radio", name="Pro").click()
        region.get_by_role("combobox").click()
        page.get_by_role("option", name="Yearly").click()
        region.get_by_role("checkbox", name="Analytics").click()
        region.get_by_role("switch", name="Email notifications").click()
        submit_form(page, region, "Save Preferences", '"billingPeriod": "yearly"')

        for name, selector, value in (
            ("input", "input", "demo_user"),
            ("textarea", "textarea", "This is a valid description."),
        ):
            region = sample(page, "form", name)
            region.locator(selector).fill(value)
            submit_form(page, region, "Save", value)
        for name, role, label, value in (
            ("select", "combobox", None, '"language": "en"'),
            ("checkbox", "checkbox", "Email notifications", '"email"'),
            ("radio-group", "radio", "Pro (1M tokens/month)", '"plan": "pro"'),
            ("switch", "switch", "Multi-factor authentication", "true"),
        ):
            region = sample(page, "form", name)
            region.get_by_role(role, name=label, exact=True).click()
            if name == "select":
                page.get_by_role("option", name="English", exact=True).click()
            submit_form(page, region, "Save", value)
        print(f"Form: nine page-level toasts, validation, reset and default logging at {width}px", flush=True)

        doc(page, "slider")
        region = sample(page, "slider", "two-thumbs")
        thumbs = region.get_by_role("slider")
        expect(thumbs).to_have_count(2)
        thumb = thumbs.first
        expect(thumb).to_have_attribute("aria-valuenow", "25")
        thumb.scroll_into_view_if_needed()
        rail = thumb.locator("xpath=..")
        expect(rail).not_to_have_css("overflow", "hidden")
        initial = box(thumb)
        assert initial["width"] == initial["height"] == 20
        mouse_x = initial["left"] + initial["width"] / 2
        mouse_y = initial["top"] + 2
        page.mouse.move(mouse_x, mouse_y)
        page.mouse.down()
        page.mouse.move(mouse_x + 25, mouse_y, steps=8)
        page.mouse.up()
        assert 25 < int(thumb.get_attribute("aria-valuenow")) < 50
        assert box(thumb)["left"] > initial["left"]
        expect(thumbs.last).to_have_attribute("aria-valuenow", "50")
        capture(region, "slider-two-thumbs", width)
        region = sample(page, "slider", "vertical")
        thumb = region.get_by_role("slider")
        before = box(thumb)
        thumb.press("ArrowUp")
        expect(thumb).to_have_attribute("aria-valuenow", "26")
        assert box(thumb)["top"] < before["top"]
        print(f"Slider: visible and draggable thumbs, vertical keyboard movement at {width}px", flush=True)

        doc(page, "toggle")
        region = sample(page, "toggle", "outline")
        italic = region.get_by_role("button", name="Toggle italic")
        initial = box(italic)
        italic.press("Space")
        expect(italic).to_have_attribute("aria-pressed", "true")
        assert box(italic) == initial
        italic.press("Space")
        expect(italic).to_have_attribute("aria-pressed", "false")
        region = sample(page, "toggle", "disabled")
        expect(region.get_by_role("button", name="Toggle underline")).to_be_disabled()
        print(f"Toggle: selection without displacement and disabled state at {width}px", flush=True)

        doc(page, "toggle-group")
        region = sample(page, "toggle-group", "single")
        all_button = region.get_by_role("button", name="Show all")
        missed = region.get_by_role("button", name="Show missed")
        centered(region, all_button, region.get_by_role("button", name="Show archived"))
        all_button.press("ArrowRight")
        expect(missed).to_be_focused()
        page.keyboard.press("Space")
        expect(missed).to_have_attribute("aria-pressed", "true")
        expect(all_button).to_have_attribute("aria-pressed", "false")
        region = sample(page, "toggle-group", "spacing")
        joined = region.get_by_role("button")
        centered(region, joined.first, joined.last)
        assert abs(box(joined.first)["right"] - box(joined.nth(1))["left"]) <= 1
        capture(region, "toggle-group-spacing", width)
        region = sample(page, "toggle-group", "vertical")
        italic = region.get_by_role("button", name="Toggle italic")
        underline = region.get_by_role("button", name="Toggle underline")
        tabs = region.locator("xpath=../..")
        tabs.get_by_role("tab", name="Preview").press("Tab")
        expect(tabs.get_by_role("tabpanel")).to_be_focused()
        page.keyboard.press("Tab")
        expect(italic).to_be_focused()
        page.keyboard.press("ArrowDown")
        expect(underline).to_be_focused()
        page.keyboard.press("Space")
        expect(underline).to_have_attribute("aria-pressed", "true")
        expect(italic).to_have_attribute("aria-pressed", "true")
        region = sample(page, "toggle-group", "custom")
        normal = region.get_by_role("button", name="Normal")
        preview_text = box(normal.get_by_text("Aa", exact=True))
        assert preview_text["height"] <= 26
        assert box(normal.get_by_text("Normal", exact=True))["height"] <= 16
        region.get_by_role("button", name="Bold").click()
        expect(region.get_by_role("button", name="Bold")).to_have_attribute("aria-pressed", "true")
        capture(region, "toggle-group-custom", width)
        print(f"Toggle Group: horizontal and vertical roving focus, selection and seams at {width}px", flush=True)
        page.close()
