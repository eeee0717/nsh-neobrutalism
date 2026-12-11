import sys

from playwright.sync_api import expect, sync_playwright


base = sys.argv[1].rstrip("/") if len(sys.argv) > 1 else "http://localhost:3000"


def preview(page, component, sample):
    page.goto(f"{base}/docs/{component}/")
    region = page.locator(f'[data-component="{component}--{sample}"]').first
    region.scroll_into_view_if_needed()
    expect(region.get_by_test_id("sample-content")).to_be_visible()
    return region


with sync_playwright() as api:
    browser = api.chromium.launch(channel="chrome")
    page = browser.new_page(viewport={"width": 1440, "height": 950}, reduced_motion="reduce")

    region = preview(page, "checkbox", "table")
    row = region.get_by_role("row").nth(1)
    columns = row.get_by_role("cell").evaluate_all("cells => cells.map(cell => cell.offsetWidth)")
    assert columns[0] <= 35 and columns[2] >= 245, columns
    first = row.get_by_role("checkbox")
    expect(row).to_have_css("background-color", "rgb(82, 148, 255)")
    expect(first).to_be_checked()
    first.click()
    expect(first).not_to_be_checked()
    expect(row).not_to_have_css("background-color", "rgb(82, 148, 255)")
    scroll = region.get_by_test_id("checkbox-table-scroll")
    assert scroll.evaluate("element => element.scrollWidth <= element.clientWidth + 1")
    page.set_viewport_size({"width": 390, "height": 950})
    scroll.evaluate("element => { element.scrollLeft = element.scrollWidth }")
    assert scroll.evaluate("element => element.scrollLeft > 0")
    page.set_viewport_size({"width": 1440, "height": 950})
    print("Checkbox table columns and selection passed")

    for component, role, label in (
        ("radio-group", "radio", "Pro"),
        ("switch", "switch", "Share across devices"),
    ):
        region = preview(page, component, "choice-card")
        control = region.get_by_role(role, name=label, exact=True)
        expect(control).to_have_attribute("aria-checked", "false")
        region.get_by_text(label, exact=True).click()
        expect(control).to_have_attribute("aria-checked", "true")
        card = region.get_by_text(label, exact=True).locator("xpath=../../../..")
        expect(card).to_have_css("background-color", "rgb(82, 148, 255)")
        if role == "switch":
            control.press("Space")
            expect(control).to_have_attribute("aria-checked", "false")
            expect(card).to_have_css("background-color", "rgb(255, 255, 255)")
        print(f"{component} Choice Card passed")

    region = preview(page, "input", "file")
    with page.expect_file_chooser() as chooser:
        region.get_by_role("button", name="Choose file").click()
    chooser.value.set_files({"name": "example.png", "mimeType": "image/png", "buffer": b"example"})
    expect(region.get_by_role("button", name="Choose file")).to_contain_text("example.png")
    print("Input File passed")

    region = preview(page, "textarea", "field")
    region.get_by_text("Message", exact=True).click()
    editor = region.locator("textarea")
    expect(editor).to_be_focused()
    editor.fill("First line\nSecond line")
    expect(editor).to_have_value("First line\nSecond line")
    control_height = editor.evaluate("element => element.parentElement.offsetHeight")
    text = "\n".join(f"Line {index}" for index in range(25))
    editor.fill(text)
    expect(editor).to_have_value(text)
    assert editor.evaluate("element => element.parentElement.offsetHeight") == control_height == 80
    assert editor.evaluate("element => element.scrollHeight > element.clientHeight")
    editor.evaluate("element => { element.scrollTop = 0 }")
    editor.hover()
    page.mouse.wheel(0, 200)
    page.wait_for_function("element => element.scrollTop > 0", arg=editor.element_handle())
    print("Textarea label and multiline input passed")

    region = preview(page, "select", "with-icon")
    trigger = region.get_by_role("combobox", name="Chart type")
    expect(trigger).to_contain_text("With Icon")
    trigger.click()
    page.get_by_role("option", name="Bar", exact=True).click()
    expect(trigger).to_contain_text("Bar")

    region = preview(page, "select", "large-list")
    trigger = region.get_by_role("combobox", name="Large List")
    trigger.press("ArrowDown")
    menu = page.get_by_role("listbox")
    expect(menu).to_be_visible()
    assert menu.bounding_box()["height"] <= 384
    page.keyboard.press("End")
    page.keyboard.press("Enter")
    expect(trigger).to_contain_text("Item 99")
    print("Select icons, selection and long list passed")
    browser.close()
