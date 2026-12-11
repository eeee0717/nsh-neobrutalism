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


def doc(page, component):
    page.goto(f"{base}/docs/{component}/")


def sample(page, component, name="default"):
    slug = component if name == "default" else f"{component}--{name}"
    region = page.locator(f'[data-component="{slug}"]').first
    region.scroll_into_view_if_needed()
    expect(region.get_by_test_id("sample-content")).to_be_visible()
    return region


def box(locator):
    expect(locator).to_be_visible()
    return locator.evaluate("node => node.getBoundingClientRect().toJSON()")


def capture(locator, name, width):
    if args.screenshots:
        locator.screenshot(path=args.screenshots / f"{name}-{width}.png")


with sync_playwright() as api:
    browser = api.chromium.launch(channel="chrome")
    for width in (1500, 390):
        page = browser.new_page(viewport={"width": width, "height": 950}, reduced_motion="reduce")
        page.set_default_timeout(6000)
        floating = page.locator(".nsh-float:popover-open")

        doc(page, "label")
        region = sample(page, "label")
        check = region.get_by_role("checkbox", name="Accept terms and conditions")
        label = region.get_by_text("Accept terms and conditions", exact=True)
        expect(check).not_to_be_checked()
        label.click()
        expect(check).to_be_checked()
        check.press("Space")
        expect(check).not_to_be_checked()
        expect(region.get_by_role("button")).to_have_count(0)
        print(f"Label: text activates the named checkbox and Space reverses it at {width}px", flush=True)

        doc(page, "tooltip")
        region = sample(page, "tooltip")
        trigger = region.get_by_role("button", name="Hover", exact=True)
        trigger.hover()
        expect(floating).to_contain_text("Add to library")
        expect(floating).to_have_css("background-color", "rgb(255, 255, 255)")
        page.keyboard.press("Escape")
        expect(floating).to_have_count(0)
        page.mouse.move(10, 80)
        tabs = region.locator("xpath=../..")
        tabs.get_by_role("tab", name="Preview").press("Tab")
        expect(tabs.get_by_role("tabpanel")).to_be_focused()
        page.keyboard.press("Tab")
        expect(trigger).to_be_focused()
        expect(floating).to_contain_text("Add to library")
        page.keyboard.press("Escape")
        expect(floating).to_have_count(0)
        expect(trigger).to_be_focused()

        region = sample(page, "tooltip", "side")
        for side in ("Left", "Top", "Bottom", "Right"):
            trigger = region.get_by_role("button", name=side, exact=True)
            trigger.hover()
            expect(floating).to_contain_text("Add to library")
            panel, anchor = box(floating), box(trigger)
            assert 0 <= panel["left"] < panel["right"] <= width
            gap = {
                "Left": anchor["left"] - panel["right"],
                "Top": anchor["top"] - panel["bottom"],
                "Bottom": panel["top"] - anchor["bottom"],
                "Right": panel["left"] - anchor["right"],
            }[side]
            if width == 1500 or side in ("Top", "Bottom"):
                assert abs(gap - 4) <= 1, (width, side, panel, anchor)
            page.mouse.move(10, 80)
            expect(floating).to_have_count(0)
        region = sample(page, "tooltip", "with-keyboard-shortcut")
        region.get_by_role("button", name="Save Changes").hover()
        expect(floating.get_by_text("S", exact=True)).to_be_visible()
        capture(page, "tooltip-keyboard-shortcut", width)
        page.keyboard.press("Escape")
        expect(floating).to_have_count(0)
        region = sample(page, "tooltip", "disabled-button")
        disabled = region.get_by_role("button", name="Disabled")
        expect(disabled).to_be_disabled()
        disabled.hover()
        expect(floating).to_contain_text("This feature is currently unavailable")
        print(f"Tooltip: hover, keyboard focus, Escape, four sides and disabled trigger at {width}px", flush=True)

        doc(page, "breadcrumb")
        for name, label in (("default", "Toggle menu"), ("dropdown", "Components")):
            region = sample(page, "breadcrumb", name)
            trigger = region.get_by_role("button", name=label)
            trigger.press("ArrowDown")
            menu = page.get_by_role("menu")
            first_item = menu.get_by_role("menuitem", name="Documentation")
            expect(first_item).to_be_focused()
            expect(menu.get_by_role("menuitem", name="GitHub")).to_be_visible()
            capture(page, f"breadcrumb-{name}-menu", width)
            region.evaluate("""async preview => {
                const height = preview.style.height;
                preview.style.height = `${preview.offsetHeight + 60}px`;
                await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
                preview.style.height = height;
            }""")
            expect(first_item).to_be_focused()
            page.keyboard.press("Escape")
            expect(menu).to_have_count(0)
            expect(trigger).to_be_focused()
        region = sample(page, "breadcrumb", "collapsed")
        expect(region.locator('[aria-label="More"]')).to_be_visible()
        expect(region.locator('[aria-current="page"]')).to_contain_text("Breadcrumb")
        region = sample(page, "breadcrumb", "link-component")
        link = region.get_by_role("link", name="Components")
        section_url = f"{base}/docs/breadcrumb/#link-component"
        expect(link).to_have_attribute("href", "#link-component")
        assert link.evaluate("anchor => anchor.href") == section_url
        link.press("Enter")
        expect(page).to_have_url(section_url)
        page.goto(f"{base}/docs/breadcrumb/")
        region = sample(page, "breadcrumb", "link-component")
        region.get_by_role("link", name="Home").click()
        expect(page).to_have_url(section_url)
        print(f"Breadcrumb: both menus, static ellipsis and section links at {width}px", flush=True)

        doc(page, "field")
        region = sample(page, "field")
        email = region.locator('input[aria-label="Email"]')
        region.get_by_text("Email", exact=True).click()
        expect(email).to_be_focused()
        email.fill("review@example.com")
        expect(email).to_have_value("review@example.com")
        region = sample(page, "field", "horizontal")
        airplane = region.get_by_role("switch", name="Airplane Mode")
        region.get_by_text("Airplane Mode", exact=True).click()
        expect(airplane).to_have_attribute("aria-checked", "true")
        newsletter = region.get_by_role("checkbox", name="Subscribe to newsletter")
        region.get_by_text("Subscribe to newsletter", exact=True).click()
        expect(newsletter).not_to_be_checked()
        region = sample(page, "field", "choice-card")
        region.get_by_text("Team", exact=True).click()
        team = region.get_by_role("radio", name="Team")
        expect(team).to_be_checked()
        expect(team.locator("xpath=../..")).to_have_css("background-color", "rgb(82, 148, 255)")
        expect(region.get_by_role("radio", name="Pro")).not_to_be_checked()
        capture(region, "field-choice-card", width)
        region = sample(page, "field", "with-error")
        expect(region.locator('input[aria-label="Username"]')).to_have_attribute("aria-invalid", "true")
        expect(region.get_by_role("alert")).to_contain_text("must be at least 3 characters")
        print(f"Field: label focus and activation, whole-card selection and error state at {width}px", flush=True)

        doc(page, "pagination")
        region = sample(page, "pagination")
        pages = region.locator('[aria-current="page"]')
        expect(pages).to_contain_text("2")
        expect(region.get_by_role("button", name="3", exact=True)).to_have_count(int(width == 1500))
        expect(region.locator('[aria-label="More pages"]')).to_have_count(int(width == 1500))
        capture(region, "pagination-default", width)
        next_page = region.get_by_role("button", name="Go to next page")
        previous_page = region.get_by_role("button", name="Go to previous page")
        for number in range(3, 11):
            next_page.click()
            expect(pages).to_contain_text(str(number))
        expect(next_page).to_be_disabled()
        previous_page.click()
        expect(pages).to_contain_text("9")
        region = sample(page, "pagination", "simple")
        region.get_by_role("button", name="5", exact=True).click()
        expect(region.locator('[aria-current="page"]')).to_contain_text("5")
        region = sample(page, "pagination", "icons-only")
        controls = region.get_by_role("combobox", name="Rows per page")
        previous_page = region.get_by_role("button", name="Previous page", exact=True)
        next_page = region.get_by_role("button", name="Next page", exact=True)
        assert abs(box(previous_page)["top"] - box(controls)["top"]) <= 2
        assert box(next_page)["right"] < box(region)["right"]
        previous_page.click()
        expect(previous_page).to_be_disabled()
        controls.click()
        page.get_by_role("option", name="100", exact=True).click()
        expect(controls).to_contain_text("100")
        assert box(controls.get_by_text("100", exact=True))["height"] <= 22
        capture(region, "pagination-icons-only", width)
        print(f"Pagination: responsive pages, endpoints and page-size selection at {width}px", flush=True)
        page.close()
