const { chromium } = require('C:/Users/Jelly/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/.pnpm/playwright@1.61.1/node_modules/playwright');
const fs = require('node:fs');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
  await page.goto('http://127.0.0.1:4173/docs/red-hawkins-concepts.html', { waitUntil: 'networkidle' });
  const outputDirectory = path.resolve('docs/previews/red-hawkins-concepts');
  fs.mkdirSync(outputDirectory, { recursive: true });
  for (let index = 1; index <= 6; index += 1) {
    const id = String(index).padStart(2, '0');
    const board = page.locator(`[data-red-concept="${id}"]`);
    await board.scrollIntoViewIfNeeded();
    await page.waitForTimeout(120);
    const output = path.join(outputDirectory, `red-concept-${id}.jpg`);
    await board.screenshot({ path: output, type: 'jpeg', quality: 90 });
    console.log(output);
  }
  await browser.close();
})().catch(error => { console.error(error); process.exit(1); });
