import argparse
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


parser = argparse.ArgumentParser()
parser.add_argument("--base", default="http://localhost:3000")
parser.add_argument("--screenshots", type=Path)
args = parser.parse_args()
if args.screenshots:
    args.screenshots.mkdir(parents=True, exist_ok=True)

base = args.base.rstrip("/")
groups = {"Area": 9, "Bar": 10, "Line": 10, "Pie": 9, "Tooltip": 9}

with sync_playwright() as api:
    browser = api.chromium.launch(channel="chrome")
    for width in (1500, 390):
        context = browser.new_context(
            viewport={"width": width, "height": 1000},
            reduced_motion="reduce",
            permissions=["clipboard-read", "clipboard-write"],
        )
        page = context.new_page()
        page.set_default_timeout(8000)
        errors = []
        page.on("pageerror", lambda error: errors.append(error))
        page.goto(f"{base}/docs/chart/")
        page.get_by_role("navigation", name="Main").get_by_role("link", name="Charts", exact=True).click()
        expect(page).to_have_url(f"{base}/charts/")
        expect(page.get_by_role("heading", name="Charts", exact=True)).to_be_visible()
        docs_link = page.get_by_role("link", name="Chart docs", exact=True)
        assert docs_link.evaluate("link => link.href") == f"{base}/docs/chart/"
        assert page.evaluate("document.documentElement.scrollWidth") == width
        categories = page.get_by_role("navigation", name="Chart types")
        expect(categories.get_by_role("link")).to_have_text(list(groups))
        area_link = categories.get_by_role("link", name="Area", exact=True)
        bar_link = categories.get_by_role("link", name="Bar", exact=True)
        expect(area_link).to_have_attribute("aria-current", "page")
        area_panel = page.get_by_role("region", name="Area chart examples")
        expect(area_panel.get_by_role("img", name="Area Chart - Stacked", exact=True)).to_be_visible()
        expect(page.locator("[data-component]")).to_have_count(groups["Area"])
        if args.screenshots:
            page.screenshot(path=args.screenshots / f"local-{width}.png")

        copy = area_panel.get_by_role("button", name="Copy Area Chart - Stacked", exact=True)
        copy.press("Enter")
        dialog = page.get_by_role("dialog", name="Area Chart - Stacked")
        expect(dialog).to_be_visible()
        code = dialog.locator("pre code")
        expect(code).to_contain_text('from "nsh/base/plot"')
        expect(code).to_contain_text('"id": "area-stacked"')
        expect(code).to_contain_text("function OutlinedBars")
        dialog.get_by_role("button", name="Copy", exact=True).click()
        page.wait_for_function("async source => (await navigator.clipboard.readText()) === source", arg=code.text_content())
        page.keyboard.press("Escape")
        expect(dialog).to_have_count(0)
        expect(copy).to_be_focused()

        area_link.press("Tab")
        expect(bar_link).to_be_focused()
        bar_link.press("Enter")
        expect(page).to_have_url(f"{base}/charts/bar/#charts")
        expect(bar_link).to_have_attribute("aria-current", "page")
        page.go_back()
        expect(area_link).to_have_attribute("aria-current", "page")
        page.go_forward()
        expect(bar_link).to_have_attribute("aria-current", "page")
        for group, count in groups.items():
            categories.get_by_role("link", name=group, exact=True).click()
            expect(page).to_have_url(f"{base}/charts/{group.lower()}/#charts")
            panel = page.get_by_role("region", name=f"{group} chart examples")
            previews = panel.locator("[data-component]")
            expect(previews).to_have_count(count)
            expect(page.locator("[data-component]")).to_have_count(count)
            if width == 1500:
                for preview in previews.all():
                    preview.scroll_into_view_if_needed()
                    plot = preview.get_by_role("img", name=preview.get_attribute("aria-label"), exact=True)
                    expect(plot).to_be_visible()
                    assert plot.bounding_box()["width"] > 100
                print(f"PASS {group}: all {count} charts rendered", flush=True)

        page.goto(f"{base}/charts/#featured-pie-donut-text")
        expect(page).to_have_url(f"{base}/charts/pie/#pie-donut-text")
        expect(categories.get_by_role("link", name="Pie", exact=True)).to_have_attribute("aria-current", "page")
        donut = page.locator("#pie-donut-text")
        expect(donut).to_be_in_viewport()
        if width == 1500:
            expect(donut.get_by_text("1,125", exact=True)).to_be_visible()

        page.goto(f"{base}/charts/#bar-chart")
        expect(page).to_have_url(f"{base}/charts/bar/#charts")
        expect(bar_link).to_have_attribute("aria-current", "page")
        active = page.locator("#bar-active [data-component]")
        active.scroll_into_view_if_needed()
        paint = active.get_by_test_id("chart-bar-paint").locator("canvas")
        expect(paint).to_be_visible()
        safari, firefox, fill = paint.evaluate("""canvas => {
          const context = canvas.getContext("2d");
          const band = canvas.width / 5;
          const row = Math.round(canvas.height * 0.66);
          const strokePixels = index => {
            const edge = Math.round((index + 0.1) * band);
            const colors = context.getImageData(edge - 4, row, 9, 1).data;
            let dark = 0;
            for (let offset = 0; offset < colors.length; offset += 4) {
              if (colors[offset] < 32 && colors[offset + 1] < 32 && colors[offset + 2] < 32 && colors[offset + 3] > 160) dark++;
            }
            return dark;
          };
          return [strokePixels(1), strokePixels(2), [...context.getImageData(Math.round(2.5 * band), row, 1, 1).data]];
        }""")
        assert 1 <= safari < firefox, (width, safari, firefox)
        assert fill[0] > 200 and fill[1] > 170 and fill[2] < 60 and fill[3] == 255, fill
        if args.screenshots:
            active.screenshot(path=args.screenshots / f"bar-active-{width}.png")

        interactive = page.locator('[data-component="chart-gallery--bar-interactive"]')
        interactive.scroll_into_view_if_needed()
        interactive.get_by_role("button", name="Mobile 25,010").click()
        plot = interactive.get_by_role("img", name="Bar Chart - Interactive", exact=True)
        plot.press("Home")
        expect(interactive.get_by_text("Apr 1", exact=True).last).to_be_visible()
        expect(interactive.get_by_text("150", exact=True)).to_be_visible()

        area_link.click()
        area = page.locator('[data-component="chart-gallery--area-interactive"]')
        area.scroll_into_view_if_needed()
        area.get_by_role("combobox", name="Date range").click()
        page.get_by_role("option", name="Last 7 days").click()
        area.get_by_role("img", name="Area Chart - Interactive", exact=True).press("Home")
        expect(area.get_by_text("Jun 23", exact=True).last).to_be_visible()

        page.goto(f"{base}/charts/#tooltip")
        expect(page).to_have_url(f"{base}/charts/tooltip/#charts")
        expect(categories.get_by_role("link", name="Tooltip", exact=True)).to_have_attribute("aria-current", "page")
        tooltip_cases = {
            "default": ("Default tooltip with ChartTooltipContent.", "2024-07-16"),
            "indicator-line": ("Tooltip with line indicator.", "2024-07-16"),
            "indicator-none": ("Tooltip with no indicator.", "2024-07-16"),
            "label-custom": ("Tooltip with custom label from chartConfig.", "Activities"),
            "label-formatter": ("Tooltip with label formatter.", "July 16, 2024"),
            "label-none": ("Tooltip with no label.", None),
            "formatter": ("Tooltip with custom formatter .", None),
            "icons": ("Tooltip with icons.", None),
            "advanced": ("Tooltip with custom formatter and total.", None),
        }
        for name, (description, heading) in tooltip_cases.items():
            example = page.locator(f'[data-component="chart-gallery--tooltip-{name}"]')
            example.scroll_into_view_if_needed()
            expect(example.get_by_text(description, exact=True)).to_be_visible()
            expect(example.get_by_text("Mon", exact=True)).to_be_visible()
            expect(example.get_by_text("Sat", exact=True)).to_be_visible()
            popup = example.get_by_test_id("activity-tooltip")
            expect(popup.get_by_text("380", exact=True)).to_be_visible()
            expect(popup.get_by_text("420", exact=True)).to_be_visible()
            if heading:
                expect(popup.get_by_text(heading, exact=True)).to_be_visible()
            else:
                expect(popup.get_by_text("2024-07-16", exact=True)).to_have_count(0)
            if name == "icons":
                expect(popup.locator("img")).to_have_count(2)
                assert 44 <= popup.bounding_box()["height"] <= 49
                assert popup.bounding_box()["y"] > example.get_by_role("img", name="Tooltip - Icons", exact=True).bounding_box()["y"] + 80
                if args.screenshots:
                    example.screenshot(path=args.screenshots / f"tooltip-icons-{width}.png")
            if name == "advanced":
                expect(popup.get_by_text("800", exact=True)).to_be_visible()
                expect(popup.get_by_text("kcal", exact=True)).to_have_count(3)
        tooltip = page.locator('[data-component="chart-gallery--tooltip-default"]')
        tooltip.scroll_into_view_if_needed()
        plot = tooltip.get_by_role("img", name="Tooltip - Default", exact=True)
        plot.press("End")
        expect(tooltip.get_by_text("400", exact=True)).to_be_visible()
        assert not errors, errors
        print(f"PASS {width}px: category tabs, deep links, copy, device switch, and keyboard tooltip", flush=True)
        context.close()
