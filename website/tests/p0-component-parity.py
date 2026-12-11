import sys
from datetime import date, timedelta

from playwright.sync_api import expect, sync_playwright


base = sys.argv[1].rstrip("/") if len(sys.argv) > 1 else "http://localhost:3000"


def verify_calendar(page):
    page.goto(f"{base}/docs/calendar/")
    preview = page.get_by_role("group", name="calendar — Range")
    preview.scroll_into_view_if_needed()
    year = date.today().year
    middle = date(year, 1, 14)
    if middle.weekday() == 5:
        middle += timedelta(days=1)
    january = preview.get_by_role("button", name=middle.isoformat(), exact=True).filter(visible=True)
    february = preview.get_by_role("button", name=f"{year}-02-03", exact=True).filter(visible=True)
    expect(february).to_be_visible()
    assert february.bounding_box()["x"] - january.bounding_box()["x"] > 200, "The two months are stacked in the desktop preview"
    next_day = preview.get_by_role("button", name=(middle + timedelta(days=1)).isoformat(), exact=True).filter(visible=True)
    day_face = ".nsh-border"
    left = january.locator(day_face).bounding_box()
    right = next_day.locator(day_face).bounding_box()
    assert abs(left["x"] + left["width"] - right["x"]) < 1, "The selected week has a gap between dates"
    assert january.locator(day_face).evaluate("element => getComputedStyle(element).borderRightWidth") == "0px"
    assert next_day.locator(day_face).evaluate("element => getComputedStyle(element).borderLeftWidth") == "0px"


def verify_carousel(page):
    page.goto(f"{base}/docs/carousel/")
    preview = page.get_by_role("group", name="Carousel — NSH preview")
    initial_slide = preview.get_by_text("1", exact=True)
    expect(initial_slide).to_be_visible()
    preview.evaluate("""preview => {
      const slide = [...preview.querySelectorAll('.nsh-run')].find(node => node.textContent === '1')
      const start = slide.getBoundingClientRect().x
      window.slidePositions = []
      function observe() {
        window.slidePositions.push(start - slide.getBoundingClientRect().x)
        window.slideFrame = requestAnimationFrame(observe)
      }
      observe()
    }""")
    preview.get_by_role("button", name="Next slide").click()
    page.wait_for_timeout(550)
    positions = page.evaluate("() => { cancelAnimationFrame(window.slideFrame); return window.slidePositions }")
    end = max(positions)
    between = {round(position) for position in positions if 3 < position < end - 3}
    assert len(between) >= 3, f"Next painted {len(between)} intermediate positions"
    track = preview.locator(".nsh-snap-x")
    expect(track).to_have_css("scroll-snap-type", "x mandatory")


def verify_drawer(page):
    page.goto(f"{base}/docs/drawer/")
    preview = page.get_by_role("group", name="drawer — Nested")
    preview.scroll_into_view_if_needed()
    preview.get_by_role("button", name="Open Drawer", exact=True).click()
    for name in ("Nested Drawer", "Third Drawer", "Fourth Drawer"):
        page.get_by_role("button", name=f"Open {name}", exact=True).click()
        expect(page.get_by_role("dialog", name=name, exact=True)).to_be_visible()
    dialogs = page.locator('.nsh-viewport[role="dialog"]:popover-open')
    expect(dialogs).to_have_count(4)
    page.wait_for_timeout(400)
    panels = dialogs.evaluate_all("nodes => nodes.map(node => node.children[1].getBoundingClientRect().toJSON())")
    assert all(left["x"] < right["x"] - 5 for left, right in zip(panels, panels[1:])), "Parent drawers overlap with no visible offset"
    assert all(left["height"] < right["height"] - 5 for left, right in zip(panels, panels[1:])), "Parent drawers retain the top drawer's height"
    for name in ("Fourth Drawer", "Third Drawer", "Nested Drawer", "Drawer"):
        dialog = page.get_by_role("dialog", name=name, exact=True)
        dialog.get_by_role("button", name="Close", exact=True).click()
        expect(dialog).to_have_count(0)


def verify_non_modal(page):
    page.goto(f"{base}/docs/drawer/")
    preview = page.get_by_role("group", name="drawer — Non Modal")
    preview.scroll_into_view_if_needed()
    trigger = preview.get_by_role("button", name="Non Modal", exact=True)
    trigger.scroll_into_view_if_needed()
    height = preview.bounding_box()["height"]
    trigger.click()
    panel = page.get_by_role("region", name="Non Modal Drawer")
    expect(panel).to_be_visible()
    page.wait_for_timeout(460)
    bounds = panel.bounding_box()
    assert abs(bounds["y"]) < 1 and abs(bounds["height"] - 1000) < 1, "The non-modal drawer opens inside its example"
    assert abs(bounds["x"] + bounds["width"] - 1440) < 1, "The drawer must reach the window edge"
    assert abs(preview.bounding_box()["height"] - height) < 1, "Opening the drawer shifted the documentation"
    page.get_by_role("heading", name="Non Modal", exact=True).click()
    expect(panel).to_be_visible()
    panel.get_by_role("button", name="Close", exact=True).click()
    expect(panel).to_have_count(0)
    trigger.click()
    page.wait_for_timeout(500)
    panel_bounds = panel.bounding_box()
    page.mouse.move(panel_bounds["x"] + 20, 300)
    page.mouse.down()
    page.mouse.move(panel_bounds["x"] + 240, 300, steps=20)
    page.mouse.up()
    expect(panel).to_have_count(0)


def verify_snap_points(page):
    page.goto(f"{base}/docs/drawer/")
    preview = page.get_by_role("group", name="drawer — Snap Points")
    preview.scroll_into_view_if_needed()
    preview.get_by_role("button", name="Open Snap Drawer", exact=True).click()
    dialog = page.get_by_role("dialog", name="Snap points", exact=True)
    handle = dialog.get_by_label("Resize drawer")
    close = dialog.get_by_role("button", name="Close", exact=True)
    expect(handle).to_be_visible()
    page.wait_for_timeout(500)
    first = handle.bounding_box()["y"]
    assert 500 <= first <= 530, f"The initial 496px snap point starts at y={first}"
    expect(close).to_be_in_viewport()
    handle.click()
    page.wait_for_timeout(600)
    assert handle.bounding_box()["y"] < 30, "The second snap point does not reach the top"
    expect(close).to_be_in_viewport()
    handle.click()
    page.wait_for_timeout(600)
    assert abs(handle.bounding_box()["y"] - first) < 2, "The drawer did not return to the initial snap point"
    grabber = handle.bounding_box()
    center_x = grabber["x"] + grabber["width"] / 2
    center_y = grabber["y"] + grabber["height"] / 2
    page.mouse.move(center_x, center_y)
    page.mouse.down()
    page.mouse.move(center_x, 80, steps=20)
    page.mouse.up()
    page.wait_for_timeout(650)
    assert handle.bounding_box()["y"] < 30, "Dragging up did not snap to the larger detent"
    close.click()
    expect(dialog).to_have_count(0)


checks = {
    "calendar": verify_calendar,
    "carousel": verify_carousel,
    "drawer": verify_drawer,
    "non-modal": verify_non_modal,
    "snap-points": verify_snap_points,
}
with sync_playwright() as api:
    browser = api.chromium.launch(channel="chrome")
    page = browser.new_page(viewport={"width": 1440, "height": 1000}, reduced_motion="no-preference")
    failed = []
    for slug in sys.argv[2:] or checks:
        try:
            checks[slug](page)
            print(f"{slug}: passed", flush=True)
        except AssertionError as error:
            failed.append(slug)
            print(f"{slug}: {error}", flush=True)
    browser.close()
    if failed:
        sys.exit(1)
