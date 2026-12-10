import sys

from playwright.sync_api import expect, sync_playwright


base = sys.argv[1].rstrip("/") if len(sys.argv) > 1 else "http://localhost:3000"

with sync_playwright() as api:
    browser = api.chromium.launch(channel="chrome")
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    for slug, title, trigger_name, dialog_name in (
        ("command", "Command", "Open command palette", "Command Palette"),
        ("drawer", "Drawer", "Open", "Are you absolutely sure?"),
        ("sheet", "Sheet", "Open", "Edit profile"),
    ):
        page.goto(f"{base}/docs/{slug}/")
        preview = page.get_by_role("group", name=f"{title} — NSH preview")
        trigger = preview.get_by_role("button", name=trigger_name, exact=True)
        expect(trigger).to_be_visible()
        trigger.scroll_into_view_if_needed()
        trigger.focus()
        original_url = page.url
        original_height = preview.evaluate("element => element.offsetHeight")
        original_scroll = page.evaluate("window.scrollY")
        trigger.press("Enter")
        dialog = page.get_by_role("dialog", name=dialog_name, exact=True)
        expect(dialog).to_be_visible()
        assert dialog.evaluate("""element => {
          const layer = element.closest('.nsh-viewport');
          if (!layer?.matches(':popover-open')) return false;
          const bounds = layer.getBoundingClientRect();
          return bounds.x === 0 && bounds.y === 0 &&
            bounds.width === document.documentElement.clientWidth &&
            bounds.height === document.documentElement.clientHeight;
        }"""), f"{title} did not open over the page"
        if slug == "sheet":
            expect(dialog.get_by_text("Save changes")).to_be_in_viewport()
        page.keyboard.press("Escape")
        expect(dialog).to_have_count(0)
        expect(trigger).to_be_focused()
        assert page.url == original_url
        assert preview.evaluate("element => element.offsetHeight") == original_height
        assert abs(page.evaluate("window.scrollY") - original_scroll) < 2

    page.goto(f"{base}/docs/dropdown-menu/")
    preview = page.get_by_role("group", name="Dropdown Menu — NSH preview")
    preview.get_by_role("button", name="Open", exact=True).click()
    menu = page.get_by_role("menu")
    expect(menu.get_by_text("Log out")).to_be_visible()
    assert menu.evaluate("element => !!element.closest('.nsh-float:popover-open')")
    assert menu.bounding_box()["height"] > preview.bounding_box()["height"]
    page.get_by_role("heading", name="Dropdown Menu", exact=True).click()
    expect(menu).to_have_count(0)
    browser.close()
