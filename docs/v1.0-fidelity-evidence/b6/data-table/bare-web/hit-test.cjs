const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

async function probe() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 900, height: 580 }, deviceScaleFactor: 1 });
  const address = process.argv[2] || 'http://127.0.0.1:18876/';
  const directory = process.argv[3] || '.';
  const file = name => path.join(directory, name);
  const steps = [];
  await page.goto(address);
  const read = async () => ({
    counters: await page.getByTestId('result').innerText(),
    checks: await page.getByRole('checkbox').evaluateAll(nodes => Object.fromEntries(nodes.map(node =>
      [node.dataset.testid, node.getAttribute('aria-checked')]))),
  });
  await page.getByTestId('result').waitFor();
  await page.screenshot({ path: file('default.png') });
  for (const [id, action] of [
    ['control', 'pointer'], ['check-0', 'pointer'], ['check-1', 'pointer'],
    ['action-0', 'pointer'], ['action-1', 'pointer'], ['all', 'pointer'], ['all', 'pointer'],
    ['control', 'Space'], ['check-0', 'Space'], ['all', 'Space'], ['action-1', 'Enter'],
  ]) {
    const node = page.getByTestId(id);
    const before = await read();
    const geometry = await node.evaluate(target => {
      function describe(element) {
        const bounds = element.getBoundingClientRect();
        return {
          tag: element.tagName, role: element.getAttribute('role'), testID: element.dataset.testid,
          className: element.className, rect: [bounds.x, bounds.y, bounds.width, bounds.height],
          pointerEvents: getComputedStyle(element).pointerEvents,
        };
      }
      const rect = target.getBoundingClientRect();
      const point = [rect.x + rect.width / 2, rect.y + rect.height / 2];
      const hits = document.elementsFromPoint(...point);
      return { target: describe(target), point, topInsideTarget: target.contains(hits[0]), hitStack: hits.slice(0, 9).map(describe) };
    });
    if (geometry.target.rect[2] < 1 || geometry.target.rect[3] < 1) throw new Error(`Empty target ${id}`);
    if (action === 'pointer') {
      await page.mouse.click(...geometry.point);
    } else {
      await node.focus();
      await page.keyboard.press(action);
    }
    await page.waitForTimeout(180);
    const after = await read();
    const screenshot = `${String(steps.length + 1).padStart(2, '0')}-${id}-${action}.png`;
    await page.screenshot({ path: file(screenshot) });
    steps.push({ id, action, before, geometry, after, screenshot });
  }
  fs.writeFileSync(file('observations.json'), JSON.stringify({ address, browser: browser.version(), steps }, null, 2));
  await browser.close();
}

probe().catch(error => { console.error(error); process.exit(1); });
