const { chromium } = require('C:/Users/Jelly/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/.pnpm/playwright@1.61.1/node_modules/playwright');
const fs = require('node:fs');
const path = require('node:path');

(async () => {
  const start = Number.parseInt(process.argv[2] || '1', 10);
  const end = Number.parseInt(process.argv[3] || String(start), 10);
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
  });
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
  await page.goto('http://127.0.0.1:4173/docs/concept-gallery.html', { waitUntil: 'networkidle' });
  const outDir = path.resolve('docs/previews/concepts');
  fs.mkdirSync(outDir, { recursive: true });
  for (let index = start; index <= end; index += 1) {
    const id = String(index).padStart(2, '0');
    const board = page.locator(`[data-concept="${id}"]`);
    await board.scrollIntoViewIfNeeded();
    await page.waitForTimeout(150);
    const output = path.join(outDir, `concept-${id}.jpg`);
    await board.screenshot({ path: output, type: 'jpeg', quality: 90 });
    console.log(output);
  }
  await browser.close();
})().catch(error => {
  console.error(error);
  process.exit(1);
});
