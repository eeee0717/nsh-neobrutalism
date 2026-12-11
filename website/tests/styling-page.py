import argparse
import json
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


parser = argparse.ArgumentParser()
parser.add_argument("--base", default="http://localhost:3000")
parser.add_argument("--screenshots", type=Path)
args = parser.parse_args()
if args.screenshots:
    args.screenshots.mkdir(parents=True, exist_ok=True)


def check_page(page, width):
    page.goto(f"{args.base.rstrip('/')}/styling/")
    expect(page.get_by_role("heading", name="Styling", exact=True)).to_be_visible()
    controls = page.get_by_role("group", name="Settings and controls", exact=True)
    chart = page.get_by_role("group", name="Chart styling", exact=True)
    expect(chart.get_by_role("img", name="Bar Chart - Multiple")).to_be_visible()
    expect(controls.get_by_role("switch", name="Notifications")).to_be_checked()
    expect(controls.get_by_role("checkbox", name="Subscribe to newsletter")).to_be_checked()
    expect(controls.get_by_role("textbox", name="Search components")).to_be_visible()
    expect(controls.get_by_role("textbox", name="Ask anything")).to_be_visible()
    expect(controls.get_by_test_id("styling-alert")).to_have_css("border-radius", "5px")
    assert page.evaluate("document.documentElement.scrollWidth") == width
    if width == 1500:
        expect(page.get_by_role("group", name="Chat and activity")).to_contain_text("Pull request opened")
        expect(page.get_by_role("group", name="Scroll area styling")).to_contain_text("Jokester")
        assert abs(controls.bounding_box()["y"] - chart.bounding_box()["y"]) < 1
    else:
        expect(page.get_by_role("group", name="Chat and activity")).not_to_be_visible()
        assert chart.bounding_box()["y"] < controls.bounding_box()["y"]
    page.evaluate("window.scrollTo(0, 0)")
    if args.screenshots:
        page.screenshot(path=args.screenshots / f"local-{width}.png", full_page=True)

    page.get_by_role("button", name="Customize", exact=True).click()
    drawer = page.get_by_role("dialog", name="Customize styling")
    expect(drawer).to_be_visible()
    expect(drawer.get_by_role("combobox", name="Font")).to_have_text("DM Sans")
    if args.screenshots:
        page.screenshot(path=args.screenshots / f"local-customize-{width}.png")

    def option(group, choice):
        button = drawer.get_by_role("group", name=group, exact=True).get_by_role("button", name=choice, exact=True)
        button.click()
        expect(button).to_have_attribute("aria-pressed", "true")

    def pick(label, choice):
        drawer.get_by_role("combobox", name=label, exact=True).click()
        page.get_by_role("option", name=choice, exact=True).click()
        expect(drawer.get_by_role("combobox", name=label, exact=True)).to_have_text(choice)

    option("Color Mode", "Duotone")
    pick("Color", "Emerald")
    pick("Font", "Inter")
    option("Border Radius", "0 px")
    option("Horizontal Box Shadow", "-4 px")
    option("Vertical Box Shadow", "2 px")
    option("Heading Font Weight", "900")
    option("Base Font Weight", "600")
    drawer.get_by_role("button", name="Save changes").click()
    expect(drawer).not_to_be_visible()
    alert = controls.get_by_test_id("styling-alert")
    expect(alert).to_have_css("border-radius", "0px")
    expect(alert).to_have_css("box-shadow", "rgb(0, 0, 0) -4px 2px 0px 0px")
    expect(controls.get_by_text("Notifications", exact=True)).to_have_css("font-weight", "900")
    expect(controls.get_by_text("Play a sound for new messages.", exact=True)).to_have_css("font-weight", "600")
    expect(page.locator("html")).to_have_css("--base-font-family", '"Inter", sans-serif')
    expect(page.locator("head link#nsh-styling-font-stylesheet")).to_have_attribute(
        "href", "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap"
    )

    page.get_by_role("button", name="Copy", exact=True).click()
    copy = page.get_by_role("dialog", name="Install this theme")
    bootstrap = copy.get_by_role("tabpanel", name="NSH CLI").locator("pre").nth(1)
    expect(bootstrap).to_contain_text('applyPalette("emerald", "duotone",')
    expect(bootstrap).to_contain_text('"radius": 0')
    bootstrap.get_by_role("button", name="Copy", exact=True).click()
    page.wait_for_function("async () => (await navigator.clipboard.readText()).includes('applyPalette(\"emerald\", \"duotone\"')")
    copy.get_by_role("tab", name="Manual").click()
    manual = copy.get_by_role("tabpanel", name="Manual").locator("pre code").first
    theme = json.loads(manual.inner_text())
    assert theme["cssVars"]["theme"]["radius"] == "0px"
    assert theme["cssVars"]["theme"]["box-shadow-x"] == "-4px"
    assert theme["cssVars"]["theme"]["heading-font-weight"] == 900
    if args.screenshots:
        page.screenshot(path=args.screenshots / f"local-copy-{width}.png")
    page.keyboard.press("Escape")
    expect(copy).not_to_be_visible()

    page.reload()
    expect(alert).to_have_css("border-radius", "0px")
    expect(alert).to_have_css("box-shadow", "rgb(0, 0, 0) -4px 2px 0px 0px")
    expect(page.locator("html")).to_have_css("--base-font-family", '"Inter", sans-serif')
    page.evaluate("localStorage.setItem('unrelated-preview-state', 'saved')")
    page.get_by_role("button", name="Customize", exact=True).click()
    drawer.get_by_role("button", name="Reset", exact=True).click()
    expect(drawer.get_by_role("combobox", name="Color")).to_have_text("Blue")
    expect(drawer.get_by_role("combobox", name="Font")).to_have_text("DM Sans")
    page.keyboard.press("Escape")
    expect(alert).to_have_css("border-radius", "5px")
    assert page.evaluate("localStorage.getItem('unrelated-preview-state')") == "saved"
    controls.get_by_role("button", name="Toggle repositories").click()
    expect(controls.get_by_text("@radix-ui/colors", exact=True)).to_be_visible()
    controls.get_by_role("slider", name="Volume").press("ArrowRight")
    expect(controls.get_by_text("41%", exact=True)).to_be_visible()


with sync_playwright() as api:
    browser = api.chromium.launch(channel="chrome")
    for width in (1500, 390):
        context = browser.new_context(
            viewport={"width": width, "height": 950}, reduced_motion="reduce",
            permissions=["clipboard-read", "clipboard-write"],
        )
        page = context.new_page()
        page.set_default_timeout(8000)
        errors = []
        page.on("pageerror", lambda error: errors.append(error))
        check_page(page, width)
        assert not errors, errors
        print(f"PASS {width}px: preview layout, controls, live theme, clipboard, saved preferences and reset", flush=True)
        context.close()
