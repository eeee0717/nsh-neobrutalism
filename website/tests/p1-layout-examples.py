import argparse
import json
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


parser = argparse.ArgumentParser()
parser.add_argument("--base", default="http://localhost:3000")
parser.add_argument("--evidence", type=Path)
args = parser.parse_args()
if args.evidence:
    args.evidence.mkdir(parents=True, exist_ok=True)


def sample(page, slug, name=None, index=0):
    key = f"{slug}--{name}" if name else slug
    region = page.locator(f'[data-component="{key}"]').nth(index)
    region.scroll_into_view_if_needed()
    expect(region.get_by_test_id(f"demo-{key}")).to_be_visible()
    return region


def capture(locator, name, width):
    if args.evidence:
        locator.screenshot(path=args.evidence / f"after-{name}-{width}.png")


def drag(page, divider, delta_x, delta_y):
    bounds = divider.bounding_box()
    x = bounds["x"] + bounds["width"] / 2
    y = bounds["y"] + bounds["height"] / 2
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + delta_x, y + delta_y, steps=8)
    page.mouse.up()


with sync_playwright() as api:
    browser = api.chromium.launch(channel="chrome")
    for width in (1500, 390):
        page = browser.new_page(
            viewport={"width": width, "height": 1000},
            record_video_dir=args.evidence / "video" if args.evidence and width == 1500 else None,
        )
        page.set_default_timeout(8000)
        page.goto(f"{args.base}/docs/marquee/")
        region = sample(page, "marquee")
        ticker = region.get_by_test_id("demo-marquee")
        ticker.hover()
        frames = ticker.evaluate("""async element => {
          const items = element.querySelectorAll(".nsh-run");
          if (items.length !== 10) throw Error("Expected two full tracks");
          const first = items[0], second = items[5];
          const started = performance.now(), frames = [];
          return new Promise(resolve => {
            function read(time) {
              frames.push([time, first.getBoundingClientRect().x, second.getBoundingClientRect().x]);
              if (time - started < 5500) requestAnimationFrame(read);
              else resolve(frames);
            }
            requestAnimationFrame(read);
          });
        }""")
        distances = [frame[2] - frame[1] for frame in frames]
        track = distances[0]
        assert track > ticker.bounding_box()["width"]
        assert max(distances) - min(distances) < 1
        steps = [second[1] - first[1] for first, second in zip(frames, frames[1:])]
        assert sum(step < -0.25 for step in steps) > 40
        seams = [step for step in steps if step > track / 2]
        assert seams and all(abs(step - track) < 16 for step in seams), seams
        traveled = frames[0][1] - frames[-1][1] + len(seams) * track
        elapsed = frames[-1][0] - frames[0][0]
        assert abs(elapsed * track / traveled - 5000) < 200
        assert abs(ticker.bounding_box()["height"] - 140) < 1
        capture(ticker, "marquee", width)
        if args.evidence:
            (args.evidence / f"marquee-frames-{width}.json").write_text(json.dumps(frames))
        page.emulate_media(reduced_motion="reduce")
        expect(ticker.get_by_text("Item 1", exact=True)).to_have_count(1)
        page.emulate_media(reduced_motion="no-preference")
        print(f"PASS Marquee {width}px: motion on hover, seamless wrap, reduced-motion track", flush=True)

        page.goto(f"{args.base}/docs/resizable/")
        region = sample(page, "resizable")
        group = region.get_by_test_id("demo-resizable")
        left = group.get_by_text("One", exact=True).locator("xpath=../..")
        top = group.get_by_text("Two", exact=True).locator("xpath=../..")
        horizontal = group.get_by_label("Resize left and right panels", exact=True)
        vertical = group.get_by_label("Resize upper and lower panels", exact=True)
        pointer_dividers = group.get_by_role("slider", name="Resize panel")
        if width == 1500:
            assert abs(left.bounding_box()["width"] - 221) < 2
        assert abs(top.bounding_box()["height"] - 50) < 2
        capture(group, "resizable", width)
        for focus, divider, panel, key, dimension, dx, dy in (
            (horizontal, pointer_dividers.last, left, "ArrowRight", "width", 36, 0),
            (vertical, pointer_dividers.first, top, "ArrowDown", "height", 0, 32),
        ):
            start = panel.bounding_box()[dimension]
            focus.press(key)
            expect(focus).to_be_focused()
            page.wait_for_timeout(100)
            keyed = panel.bounding_box()[dimension]
            assert keyed > start + 7, (width, key, start, keyed)
            drag(page, divider, dx, dy)
            page.wait_for_timeout(100)
            moved = panel.bounding_box()[dimension]
            assert moved > keyed + 20, (width, key, keyed, moved)
        capture(group, "resizable-resized", width)
        print(f"PASS Resizable {width}px: starting proportions, arrow keys and both drag axes", flush=True)

        page.goto(f"{args.base}/docs/table/")
        for name, index, rows in ((None, 0, 7), (None, 1, 7), ("footer", 0, 3)):
            region = sample(page, "table", name, index)
            table = region.get_by_role("table")
            caption = region.get_by_text("A list of your recent invoices.", exact=True)
            expect(table.get_by_role("row")).to_have_count(rows + 2)
            frame = table.bounding_box()
            assert abs(caption.bounding_box()["y"] - frame["y"] - frame["height"] - 16) < 1
            amount = table.get_by_text("Amount", exact=True)
            for text in ("$250.00", "$350.00", "$2,500.00"):
                value = table.get_by_text(text, exact=True)
                assert abs((amount.bounding_box()["x"] + amount.bounding_box()["width"])
                           - (value.bounding_box()["x"] + value.bounding_box()["width"])) < 2
            capture(region, f"table-{name or index}", width)
            if width == 390:
                scroller = region.locator(".nsh-scroll.nsh-ox").first
                scrollbar = region.get_by_label("Scroll table horizontally", exact=True)
                expect(scrollbar).to_be_visible()
                caption_box = caption.bounding_box()
                assert scrollbar.bounding_box()["y"] >= caption_box["y"] + caption_box["height"] - 1
                before = amount.bounding_box()["x"]
                scroller.hover()
                page.mouse.wheel(550, 0)
                expect(scroller).to_have_js_property(
                    "scrollLeft", scroller.evaluate("node => node.scrollWidth - node.clientWidth")
                )
                assert amount.bounding_box()["x"] < before - 20
                bounds = scroller.bounding_box()
                assert amount.bounding_box()["x"] + amount.bounding_box()["width"] <= bounds["x"] + bounds["width"]
                capture(region, f"table-{name or index}-scrolled", width)
        region = sample(page, "table", "actions")
        buttons = region.get_by_role("button", name="Open menu")
        expect(buttons).to_have_count(3)
        buttons.first.click()
        menu = page.get_by_role("menu")
        for item in ("Edit", "Duplicate", "Delete"):
            expect(menu.get_by_role("menuitem", name=item)).to_be_visible()
        capture(page, "table-actions", width)
        page.keyboard.press("Escape")
        expect(menu).to_have_count(0)
        for slug in ("marquee", "resizable", "table"):
            page.goto(f"{args.base}/docs/{slug}/")
            region = sample(page, slug)
            page.get_by_role("tab", name="Code", exact=True).first.click()
            expect(page.get_by_role("tabpanel", name="Code")).to_contain_text("export default function Example()")
            page.get_by_role("tab", name="Preview", exact=True).first.click()
            expect(region.get_by_test_id(f"demo-{slug}")).to_be_visible()
        print(f"PASS Table {width}px: all examples, column alignment, scroll and Actions; all source tabs", flush=True)
        page.close()
