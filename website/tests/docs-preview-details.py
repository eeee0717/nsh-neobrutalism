import sys

from playwright.sync_api import expect, sync_playwright


base = sys.argv[1].rstrip("/") if len(sys.argv) > 1 else "http://localhost:3000"


def kbd(page):
    page.goto(f"{base}/docs/kbd/#in-tooltip")
    preview = page.get_by_role("group", name="kbd — In Tooltip")
    button = preview.get_by_role("button", name="Save Changes", exact=True)
    button.scroll_into_view_if_needed()
    canvas, trigger = preview.bounding_box(), button.bounding_box()
    for position, size in (("x", "width"), ("y", "height")):
        assert abs((canvas[position] + canvas[size] / 2) - (trigger[position] + trigger[size] / 2)) < 2
    button.hover()
    expect(preview.get_by_text("Save Changes", exact=True)).to_be_visible()


def progress(page):
    page.goto(f"{base}/docs/progress/")
    bar = page.get_by_role("group", name="Progress — NSH preview").get_by_role("progressbar")
    expect(bar).to_have_attribute("aria-valuenow", "13")
    samples = bar.evaluate("""async bar => {
      const fill = bar.firstElementChild.firstElementChild
      const start = performance.now()
      const widths = []
      while (performance.now() - start < 950) {
        widths.push(Math.round(fill.getBoundingClientRect().width))
        await new Promise(requestAnimationFrame)
      }
      return widths
    }""")
    expect(bar).to_have_attribute("aria-valuenow", "66")
    first, last = samples[0], samples[-1]
    assert last > first
    assert len({width for width in samples if first < width < last}) >= 3, "The fill jumps between values"

    controlled = page.get_by_role("group", name="progress — Controlled")
    controlled.scroll_into_view_if_needed()
    slider = controlled.get_by_role("slider")
    bar = controlled.get_by_role("progressbar")
    expect(bar).to_have_attribute("aria-valuenow", "50")
    samples = bar.evaluate_handle("""bar => {
      const fill = bar.firstElementChild.firstElementChild
      const widths = []
      return {
        widths,
        interval: setInterval(() => widths.push(Math.round(fill.getBoundingClientRect().width)), 16)
      }
    }""")
    page.wait_for_timeout(100)
    slider.press("End")
    expect(bar).to_have_attribute("aria-valuenow", "100")
    page.wait_for_timeout(300)
    widths = samples.evaluate("sample => { clearInterval(sample.interval); return sample.widths }")
    assert len({width for width in widths if widths[0] < width < widths[-1]}) >= 3, "The slider update jumps between values"


def sidebar(page):
    page.goto(f"{base}/docs/sidebar/")
    preview = page.get_by_role("group", name="Sidebar — NSH preview")
    preview.get_by_role("button", name="Toggle Sidebar").click()
    playground = preview.get_by_role("button", name="Playground", exact=True)
    expect(playground).to_be_visible()
    page.wait_for_timeout(300)
    assert playground.evaluate("""item => {
      const scroll = item.closest('.nsh-scroll')
      const outline = parseFloat(getComputedStyle(item).outlineWidth)
      const inkTop = item.getBoundingClientRect().top - outline
      return outline === 2 && inkTop - scroll.getBoundingClientRect().top >= 2
    }"""), "The first icon's outline is clipped by the rail"


def tabs(page):
    page.goto(f"{base}/docs/tabs/")
    disabled = page.get_by_role("group", name="tabs — Disabled")
    icons = page.get_by_role("group", name="tabs — Icons")
    expect(disabled.get_by_role("tab", name="Home", exact=True)).to_be_attached()
    expect(icons.get_by_role("tab", name="Code", exact=True)).to_be_attached()
    expect(disabled.get_by_role("tab", name="Disabled", exact=True)).to_be_disabled()
    code = icons.get_by_role("tab", name="Code", exact=True)
    code.click()
    expect(code).to_have_attribute("aria-selected", "true")
    expect(icons.locator('[role="tab"] img')).to_have_count(2)


checks = {"kbd": kbd, "progress": progress, "sidebar": sidebar, "tabs": tabs}
with sync_playwright() as api:
    browser = api.chromium.launch(channel="chrome")
    page = browser.new_page(viewport={"width": 1440, "height": 1000}, reduced_motion="no-preference")
    failures = []
    for name in sys.argv[2:] or checks:
        try:
            checks[name](page)
            print(f"{name}: passed", flush=True)
        except AssertionError as error:
            failures.append(name)
            print(f"{name}: {error}", flush=True)
    browser.close()
    if failures:
        sys.exit(1)
