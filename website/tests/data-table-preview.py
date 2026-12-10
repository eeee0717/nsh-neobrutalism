import sys

from playwright.sync_api import expect, sync_playwright


base = sys.argv[1].rstrip("/") if len(sys.argv) > 1 else "http://127.0.0.1:3000"

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel="chrome")
    context = browser.new_context(
        viewport={"width": 1440, "height": 1040},
        permissions=["clipboard-read", "clipboard-write"],
    )
    page = context.new_page()
    page.goto(f"{base}/docs/data-table/")
    frame = page.get_by_role("group", name="Data Table — NSH preview")
    table = frame.get_by_role("table", name="Payments")
    expect(table).to_be_visible()
    page.get_by_role("tab", name="Code", exact=True).press("Enter")
    expect(page.get_by_role("tabpanel", name="Code")).to_contain_text("createDataTable")
    page.get_by_role("tab", name="Preview", exact=True).press("Enter")
    expect(table).to_be_visible()
    rows = table.get_by_role("row")
    expect(rows).to_have_count(6)
    metrics = table.evaluate("""element => {
      const style = getComputedStyle(element)
      return {
        height: element.offsetHeight,
        background: style.backgroundColor,
        radius: style.borderRadius,
        shadow: style.boxShadow,
        rowHeights: [...element.querySelectorAll('[role=row]')].map(row => row.offsetHeight),
      }
    }""")
    assert metrics == {
        "height": 300,
        "background": "rgb(222, 239, 254)",
        "radius": "0px",
        "shadow": "none",
        "rowHeights": [48, 50, 50, 50, 50, 48],
    }, metrics

    previous = frame.get_by_role("button", name="Previous", exact=True)
    next_page = frame.get_by_role("button", name="Next", exact=True)
    expect(previous).to_be_disabled()
    expect(next_page).to_be_disabled()
    expect(frame.get_by_text("0 of 5 row(s) selected.")).to_be_visible()

    select_all = table.get_by_role("checkbox", name="Select all")
    rows.nth(1).get_by_role("checkbox", name="Select row").click()
    expect(select_all).to_have_attribute("aria-checked", "mixed")
    expect(frame.get_by_text("1 of 5 row(s) selected.")).to_be_visible()
    select_all.click()
    expect(select_all).to_have_attribute("aria-checked", "true")
    select_all.click()
    expect(frame.get_by_text("0 of 5 row(s) selected.")).to_be_visible()

    email_sort = table.get_by_role("button", name="Email", exact=True)
    email_sort.click()
    expect(rows.nth(1)).to_contain_text("$242.00")
    email_sort.click()
    expect(rows.nth(1)).to_contain_text("$874.00")

    search = frame.get_by_role("textbox", name="Filter emails").last
    search.fill("ken99")
    expect(rows).to_have_count(2)
    expect(rows.nth(1)).to_contain_text("$316.00")
    expect(frame.get_by_text("0 of 1 row(s) selected.")).to_be_visible()
    rows.nth(1).get_by_role("button", name="Open menu").click()
    expect(frame.get_by_role("menuitem", name="View customer")).to_be_visible()
    expect(frame.get_by_role("menuitem", name="View payment details")).to_be_visible()
    frame.get_by_role("menuitem", name="Copy payment ID").click()
    assert page.evaluate("navigator.clipboard.readText()") == "m5gr84i9"
    search.fill("no matching email")
    expect(table.get_by_text("No results.")).to_be_visible()
    search.clear()

    columns = frame.get_by_role("button", name="Columns", exact=True)
    columns.click()
    frame.get_by_role("menuitemcheckbox", name="Amount").click()
    expect(table.get_by_role("columnheader", name="Amount")).to_have_count(0)
    if frame.get_by_role("menuitemcheckbox", name="Amount").count() == 0:
        columns.click()
    frame.get_by_role("menuitemcheckbox", name="Amount").click()
    expect(table.get_by_role("columnheader", name="Amount")).to_be_visible()

    if frame.get_by_role("menuitemcheckbox", name="Amount").is_visible():
        frame.get_by_role("menuitemcheckbox", name="Amount").press("Escape")
    expect(frame.get_by_role("menuitemcheckbox", name="Amount")).to_have_count(0)
    page.set_viewport_size({"width": 390, "height": 844})
    viewport = frame.get_by_test_id("payments-scroll")
    expect(viewport).to_be_visible()
    page.wait_for_function("""() => {
      const element = document.querySelector('[data-component="data-table"] [data-testid="payments-scroll"]')
      return element && element.scrollWidth > element.clientWidth
    }""")
    viewport.evaluate("element => { element.scrollLeft = element.scrollWidth }")
    assert viewport.evaluate("element => element.scrollLeft > 0")
    browser.close()
