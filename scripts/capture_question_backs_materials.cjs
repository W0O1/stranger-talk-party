const { chromium } = require('C:/Users/Jelly/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/.pnpm/playwright@1.61.1/node_modules/playwright');
const fs = require('node:fs');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
  const page = await browser.newPage({ viewport: { width: 1800, height: 1125 }, deviceScaleFactor: 1 });
  await page.goto('http://127.0.0.1:4173/docs/question-card-back-materials.html', { waitUntil: 'networkidle' });
  const out = path.resolve('docs/previews/question-card-backs/materials');
  fs.mkdirSync(out, { recursive: true });
  for (const id of ['01', '02', '03', '04', '05']) {
    const file = path.join(out, `material-card-back-${id}.jpg`);
    await page.locator(`[data-design="${id}"]`).screenshot({ path: file, type: 'jpeg', quality: 95 });
    console.log(file);
  }
  await browser.close();
})().catch((error) => { console.error(error); process.exit(1); });
