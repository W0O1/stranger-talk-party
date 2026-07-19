const { chromium } = require('C:/Users/Jelly/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/.pnpm/playwright@1.61.1/node_modules/playwright');
const fs = require('node:fs');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1400 }, deviceScaleFactor: 1 });
  await page.goto('http://127.0.0.1:4173/docs/finalist-system-comparison.html', { waitUntil: 'networkidle' });
  const outDir = path.resolve('docs/previews/finalist-systems');
  fs.mkdirSync(outDir, { recursive: true });
  for (const id of ['01', '03', '04', '06']) {
    const board = page.locator(`[data-finalist="${id}"]`);
    await board.scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    const output = path.join(outDir, `finalist-${id}.jpg`);
    await board.screenshot({ path: output, type: 'jpeg', quality: 92 });
    console.log(output);
  }
  await browser.close();
})().catch(error => { console.error(error); process.exit(1); });
