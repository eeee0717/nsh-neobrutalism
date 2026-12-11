import argparse
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


parser = argparse.ArgumentParser()
parser.add_argument("--base", default="http://localhost:3000")
parser.add_argument("--screenshots", type=Path)
args = parser.parse_args()
base = args.base.rstrip("/")
if args.screenshots:
    args.screenshots.mkdir(parents=True, exist_ok=True)


def preview(page, component, sample="default"):
    page.goto(f"{base}/docs/{component}/")
    slug = component if sample == "default" else f"{component}--{sample}"
    region = page.locator(f'[data-component="{slug}"]').first
    region.scroll_into_view_if_needed()
    expect(region.get_by_test_id("sample-content")).to_be_visible()
    return region


def capture(page, name, region=None):
    if args.screenshots:
        (region or page).screenshot(path=args.screenshots / f"{name}.png")


with sync_playwright() as api:
    browser = api.chromium.launch(channel="chrome")
    page = browser.new_page(viewport={"width": 1440, "height": 950}, reduced_motion="reduce")
    region = preview(page, "combobox", "multiselect")
    region.get_by_role("combobox").click()
    popup = page.locator(".nsh-float:popover-open")
    for name in ("Next.js", "SvelteKit"):
        popup.get_by_role("option", name=name, exact=True).click()
        expect(popup).to_be_visible()
    expect(region.get_by_role("combobox")).to_contain_text("Next.js, SvelteKit")
    capture(page, "combobox-multiselect")
    page.keyboard.press("Escape")
    expect(popup).to_have_count(0)

    for sample, name, initial, query, result in (
        ("users", "Search users", "shadcn", "lee", "leerob"),
        ("timezones", "Search timezones", "(GMT-5) New York", "paris", "(GMT+1) Paris"),
    ):
        region = preview(page, "combobox", sample)
        trigger = region.get_by_role("combobox")
        expect(trigger).to_contain_text(initial)
        trigger.click()
        expect(popup).to_be_visible()
        capture(page, f"combobox-{sample}")
        popup.get_by_role("textbox", name=name).last.fill(query)
        popup.get_by_role("option", name=result, exact=True).click()
        expect(popup).to_have_count(0)
        expect(trigger).to_contain_text(result)
    print("Combobox examples passed")

    region = preview(page, "hover-card", "basic")
    region.get_by_role("link", name="Hover Here").hover()
    expect(popup.get_by_text("Joined December 2021")).to_be_visible()
    capture(page, "hover-card-basic")
    page.mouse.move(20, 20)
    expect(popup).to_have_count(0)
    print("Hover Card Basic passed")

    region = preview(page, "chart")
    expect(region.get_by_text("Showing total visitors for the last 6 months")).to_be_visible()
    expect(region.get_by_text("January - June 2024")).to_be_visible()
    anchor = region.get_by_text("Area Chart - Stacked").first
    card = anchor.locator("xpath=../../..")
    assert abs(card.bounding_box()["width"] - 284) <= 1
    capture(page, "chart-stacked", region)
    print("Stacked chart card passed")

    page.set_viewport_size({"width": 390, "height": 600})
    for sample, button in (("scrollable-content", "Scrollable Content"), ("sticky-footer", "Sticky Footer")):
        region = preview(page, "dialog", sample)
        region.get_by_role("button", name=button, exact=True).click()
        dialog = page.get_by_role("dialog", name="Scrollable Content")
        expect(dialog.get_by_text("Lorem Ipsum", exact=True)).to_be_visible()
        close = dialog.get_by_role("button", name="Close", exact=True).last
        close_top = close.bounding_box()["y"]
        assert 0 <= close_top <= 560
        scroller = dialog.locator(".nsh-scroll").last
        scroller.evaluate("element => element.scrollTop = element.scrollHeight")
        assert scroller.evaluate("element => element.scrollTop") > 0
        assert abs(close.bounding_box()["y"] - close_top) < 1
        capture(page, f"dialog-{sample}")
        close.click()
        expect(dialog).to_have_count(0)
    print("Short-window dialogs passed")

    region = preview(page, "input-otp", "separator")
    cells = region.locator(".nsh-border")
    expect(cells).to_have_count(6)
    boxes = cells.evaluate_all("elements => elements.map(element => element.getBoundingClientRect().toJSON())")
    gaps = [right["x"] - left["right"] for left, right in zip(boxes, boxes[1:])]
    assert gaps == [0, 32, 0, 32, 0], gaps
    field = region.locator("input")
    field.fill("123456")
    expect(field).to_have_value("123456")
    expect(region.get_by_text("6", exact=True)).to_be_visible()
    capture(page, "input-otp-separator", region)
    print("OTP groups and input passed")

    region = preview(page, "toast")
    region.get_by_role("button", name="Show Toast").click()
    notice = page.get_by_role("alert").filter(has_text="Event created")
    expect(notice).to_be_visible()
    bounds = notice.bounding_box()
    assert bounds["x"] >= 16 and bounds["x"] + bounds["width"] <= 374, bounds
    assert abs(bounds["y"] + bounds["height"] - 584) < 2, bounds
    page.evaluate("window.scrollBy(0, 400)")
    assert abs(notice.bounding_box()["y"] - bounds["y"]) < 2
    capture(page, "toast-narrow")
    notice.get_by_role("button", name="Undo").click()
    expect(notice).to_have_count(0)
    print("Narrow viewport toast and Undo passed")
    browser.close()
