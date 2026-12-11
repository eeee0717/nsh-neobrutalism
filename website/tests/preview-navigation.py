import sys
from playwright.sync_api import expect, sync_playwright


base = sys.argv[1].rstrip("/") if len(sys.argv) > 1 else "http://127.0.0.1:3000"
with sync_playwright() as api:
    browser = api.chromium.launch(channel="chrome")
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.goto(f"{base}/")
    expect(page).to_have_url(f"{base}/docs/")
    expect(page.get_by_role("heading", name="Introduction", level=1)).to_be_visible()
    navigation = page.get_by_role("navigation", name="Main")
    navigation.get_by_role("link", name="Components", exact=True).click()
    expect(page).to_have_url(f"{base}/docs/accordion/")
    hero = page.locator('.nsh-preview').first
    preview = hero
    expect(preview.get_by_test_id("demo-accordion")).to_be_visible()
    hero.evaluate("preview => { window.initialPreview = preview.querySelector('.nsh-root') }")
    expect(preview.get_by_role("button", name="Is it accessible?")).to_have_count(1)
    expect(page.locator("article h3[id]")).to_have_text(["Default", "Basic", "Multiple", "Disabled"])
    basic = page.get_by_role("group", name="accordion — Basic")
    basic.scroll_into_view_if_needed()
    first = basic.get_by_role("button", name="How do I reset my password?")
    second = basic.get_by_role("button", name="Can I change my subscription plan?")
    expect(first).to_have_attribute("aria-expanded", "true")
    second.click()
    expect(first).to_have_attribute("aria-expanded", "false")
    expect(second).to_have_attribute("aria-expanded", "true")
    multiple = page.get_by_role("group", name="accordion — Multiple")
    multiple.scroll_into_view_if_needed()
    multiple.get_by_role("button", name="Privacy & Security").click()
    expect(multiple.get_by_role("button", name="Notification Settings")).to_have_attribute("aria-expanded", "true")
    expect(multiple.get_by_role("button", name="Privacy & Security")).to_have_attribute("aria-expanded", "true")
    disabled = page.get_by_role("group", name="accordion — Disabled")
    disabled.scroll_into_view_if_needed()
    expect(disabled.get_by_role("button", name="Premium feature information")).to_be_disabled()
    page.get_by_role("tablist", name="Basic example").get_by_role("tab", name="Code").click()
    expect(page.get_by_role("tabpanel", name="Code")).to_contain_text("How do I reset my password?")
    for slug in ("alert", "accordion", "alert"):
        page.locator(f'aside a[href$="/docs/{slug}/"]').first.click()
        expect(preview.get_by_test_id(f"demo-{slug}")).to_be_visible()
        original = page.get_by_role("link", name="Original docs")
        expect(original).to_have_attribute("href", f"https://www.neobrutalism.dev/docs/{slug}")
        expect(original).to_have_attribute("target", "_blank")
        assert hero.evaluate("preview => preview.querySelector('.nsh-root') === window.initialPreview"), "Component navigation restarted the player"
        expect(page.get_by_role("heading", level=1)).to_be_in_viewport()
    expect(page.locator("article iframe")).to_have_count(0)
    expect(page.get_by_role("link", name="Open full-size preview")).to_have_count(0)
    navigation.get_by_role("link", name="NSH Neobrutalism home").click()
    expect(page).to_have_url(f"{base}/docs/")
    expect(page.get_by_role("heading", name="Introduction", level=1)).to_be_visible()
    browser.close()
