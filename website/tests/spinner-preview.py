import argparse
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


parser = argparse.ArgumentParser()
parser.add_argument("--base", default="http://localhost:3000")
parser.add_argument("--evidence", type=Path)
args = parser.parse_args()
if args.evidence:
    args.evidence.mkdir(parents=True, exist_ok=True)

samples = {
    "default": ([16], None),
    "size": ([16, 24, 32], None),
    "in-button": ([16, 16], "Please wait"),
    "with-badge": ([12, 12], "Syncing"),
}

with sync_playwright() as api:
    browser = api.chromium.launch(channel="chrome")
    for width in (1500, 390):
        page = browser.new_page(
            viewport={"width": width, "height": 1000},
            reduced_motion="no-preference",
            record_video_dir=args.evidence / "video" if args.evidence and width == 1500 else None,
        )
        page.goto(f"{args.base.rstrip('/')}/docs/spinner/")
        for name, (sizes, label) in samples.items():
            slug = "spinner" if name == "default" else f"spinner--{name}"
            region = page.locator(f'[data-component="{slug}"]').first
            region.scroll_into_view_if_needed()
            spinners = region.get_by_role("progressbar", name="Loading")
            expect(spinners).to_have_count(len(sizes))
            for index, size in enumerate(sizes):
                spinner = spinners.nth(index)
                glyph = spinner.locator("img")
                expect(glyph).to_have_css("width", f"{size}px")
                expect(glyph).to_have_css("height", f"{size}px")
                expect(spinner).to_have_css("width", f"{size}px")
                expect(spinner).to_have_css("height", f"{size}px")
                if label:
                    text = region.get_by_text(label, exact=True).nth(index)
                    spin_box, text_box = spinner.bounding_box(), text.bounding_box()
                    assert abs(spin_box["y"] + size / 2 - text_box["y"] - text_box["height"] / 2) <= 1
                    gap = text_box["x"] - spin_box["x"] - size
                    assert abs(gap - (8 if name == "in-button" else 4)) <= 1
            if name == "in-button":
                for button in region.get_by_role("button").all():
                    expect(button).to_be_disabled()

            motion = spinners.evaluate_all("""async nodes => {
              const glyphs = nodes.map(node => node.querySelector('img').parentElement);
              const frames = glyphs.map(() => new Set());
              const timings = glyphs.map(glyph => {
                const effect = glyph.getAnimations()[0]?.effect;
                return effect && [effect.getTiming().duration, effect.getTiming().iterations === Infinity];
              });
              const started = performance.now();
              await new Promise(resolve => {
                function read(time) {
                  glyphs.forEach((glyph, index) => frames[index].add(getComputedStyle(glyph).transform));
                  if (time - started < 350) requestAnimationFrame(read);
                  else resolve();
                }
                requestAnimationFrame(read);
              });
              return glyphs.map((glyph, index) => [
                timings[index],
                getComputedStyle(glyph).animationTimingFunction,
                frames[index].size,
              ]);
            }""")
            for timing, easing, phases in motion:
                assert timing == [1000, True], (name, timing)
                assert easing in ("linear", "cubic-bezier(0, 0, 1, 1)"), (name, easing)
                assert phases >= 5, (name, phases)
            if args.evidence:
                region.screenshot(path=args.evidence / f"after-{name}-{width}.png")
            print(f"PASS {width}px {name}: exact glyph sizes {sizes}, alignment and continuous rotation", flush=True)
        page.close()
