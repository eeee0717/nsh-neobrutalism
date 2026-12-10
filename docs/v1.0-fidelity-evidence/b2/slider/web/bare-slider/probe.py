import argparse
import functools
import hashlib
import json
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def measure(thumb):
    return thumb.evaluate("""e => {
      const rect = e.getBoundingClientRect();
      return {value: Number(e.getAttribute('aria-valuenow')), centerX: rect.x + rect.width / 2};
    }""")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("site", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    handler = functools.partial(Handler, directory=str(args.site.resolve()))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as playwright:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = playwright.chromium.launch(channel="chrome", headless=True)
        viewport = {"width": 800, "height": 350}
        result = {"browser": browser.version, "viewport": viewport, "cases": []}
        result["package"] = {file.name: hashlib.sha256(file.read_bytes()).hexdigest()
                             for pattern in ["app.*.js", "nsh.*.wasm"]
                             for file in args.site.glob(pattern)}
        for locale, surface in [("en-US", "ltr"), ("ar-EG", "rtl")]:
            page = browser.new_page(viewport=viewport, device_scale_factor=1, locale=locale)
            page.goto(f"http://127.0.0.1:{server.server_port}/")
            page.get_by_role("slider", name="Slider rtl").wait_for(timeout=30000)
            surface_info = page.evaluate("""() => [navigator.language,
              getComputedStyle(document.querySelector('.nsh-root')).direction,
              document.querySelector('.nsh-root').getAttribute('dir')]""")
            for ancestor in ["ltr", "rtl"]:
                thumb = page.get_by_role("slider", name=f"Slider {ancestor}")
                thumb.focus()
                case = {"locale": locale, "surface": surface, "surfaceInfo": surface_info, "ancestor": ancestor, "keys": {}}
                case["firstMarkerX"] = page.get_by_test_id(f"first-{ancestor}").bounding_box()["x"]
                case["secondMarkerX"] = page.get_by_test_id(f"second-{ancestor}").bounding_box()["x"]
                for key in ["Home", "End"]:
                    thumb.press(key)
                    page.wait_for_timeout(50)
                    case["keys"][key] = measure(thumb)
                    page.screenshot(path=str(args.output / f"{surface}-surface_{ancestor}-ancestor_{key.lower()}.png"))
                thumb.press("Home")
                for step in range(10):
                    thumb.press("ArrowUp")
                case["keys"]["baseline"] = measure(thumb)
                for label, key in [("leftFrom50", "ArrowLeft"), ("returnTo50", "ArrowRight"), ("rightFrom50", "ArrowRight")]:
                    thumb.press(key)
                    page.wait_for_timeout(40)
                    case["keys"][label] = measure(thumb)
                ends = sorted(case["keys"][key]["centerX"] for key in ["Home", "End"])
                box = thumb.bounding_box()
                case["pointer"] = {}
                for fraction in [0.25, 0.75]:
                    x = ends[0] + (ends[1] - ends[0]) * fraction
                    page.mouse.click(x, box["y"] + box["height"] / 2)
                    page.wait_for_timeout(50)
                    case["pointer"][str(fraction)] = measure(thumb)
                result["cases"].append(case)
            page.close()
        (args.output / "measurements.json").write_text(json.dumps(result, indent=2) + "\n")
        browser.close()
        server.shutdown()


if __name__ == "__main__":
    main()
