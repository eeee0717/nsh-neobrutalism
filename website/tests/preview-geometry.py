import sys
from playwright.sync_api import expect, sync_playwright


base = sys.argv[1].rstrip("/") if len(sys.argv) > 1 else "http://127.0.0.1:3000"


def start_recording(preview, selector, anchor):
    preview.evaluate("""(preview, { selector, anchor }) => {
      const control = preview.querySelector(selector)
      const heading = document.querySelector(anchor)
      window.previewFrames = []
      function sample() {
        window.previewFrames.push([
          control.getBoundingClientRect().top,
          preview.offsetHeight, heading.getBoundingClientRect().top, window.scrollY,
        ])
        window.previewRequest = requestAnimationFrame(sample)
      }
      sample()
    }""", {"selector": selector, "anchor": anchor})


def assert_stable(page, scenario):
    frames = page.evaluate("() => { cancelAnimationFrame(window.previewRequest); return window.previewFrames }")
    drift = [max(values) - min(values) for values in zip(*frames)]
    assert len(frames) > 10 and max(drift) < 1, f"{scenario}: pixel drift {drift}"


with sync_playwright() as api:
    browser = api.chromium.launch(channel="chrome")
    page = browser.new_page(viewport={"width": 1440, "height": 900}, device_scale_factor=2)
    page.goto(f"{base}/docs/accordion/")
    for width in (1440, 390):
        page.set_viewport_size({"width": width, "height": 900})
        preview = page.get_by_role("group", name="Accordion — NSH preview")
        button = preview.get_by_role("button", name="Is it accessible?")
        expect(button).to_be_visible()
        preview.scroll_into_view_if_needed()
        page.wait_for_timeout(200)
        start_recording(preview, "[role=button]", "#installation")
        box = button.bounding_box()
        for index in range(10):
            page.mouse.click(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
            expect(button).to_have_attribute("aria-expanded", "true" if index % 2 == 0 else "false")
            page.wait_for_timeout(60)
        assert_stable(page, f"Accordion rapid clicks at {width}px")

    page.set_viewport_size({"width": 1440, "height": 900})
    page.goto(f"{base}/docs/alert/")
    for preview in page.locator("article .nsh-preview").all():
        preview.scroll_into_view_if_needed()
        expect(preview.get_by_test_id("sample-content")).to_be_attached()
    page.evaluate("window.scrollTo(0, document.documentElement.scrollHeight)")
    preview = page.get_by_role("group", name="alert — With Button")
    expect(preview.get_by_role("button", name="Undo")).to_be_visible()
    page.wait_for_timeout(300)
    start_recording(preview, "[role=alert]", "#with-button")
    page.wait_for_timeout(1500)
    assert_stable(page, "Alert at rest")
    browser.close()
