const { chromium } = require('C:/Users/Jelly/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/.pnpm/playwright@1.61.1/node_modules/playwright');

const mode = process.argv[2] || 'desktop';
const target = process.argv[3] || 'entry';
const viewport = mode === 'mobile' ? { width: 390, height: 844 } : { width: 1440, height: 900 };

async function waitForScreen(page, name) {
  await page.locator(`[data-screen="${name}"].is-active`).waitFor({ state: 'visible' });
  await page.waitForTimeout(650);
}

async function reachParty(page) {
  await page.click('[data-action="open-rules"]');
  await waitForScreen(page, 'rules');
  await page.click('[data-action="rule-next"]');
  await page.click('[data-action="rule-next"]');
  await page.click('[data-action="rule-next"]');
  await waitForScreen(page, 'party');
  await page.waitForFunction(() => {
    const portrait = document.querySelector('#featuredPortrait');
    return portrait?.complete && portrait.naturalWidth > 0;
  });
}

async function addPlayers(page) {
  for (const name of ['Joy', 'Max', 'Dustin']) {
    await page.fill('#playerName', name);
    await page.click('[data-action="player-add"]');
  }
}

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
  });
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });

  const artIndex = process.argv.indexOf('--art');
  const art = artIndex >= 0 ? process.argv[artIndex + 1] : '';
  const previewUrl = art ? `http://127.0.0.1:4173/?art=${encodeURIComponent(art)}` : 'http://127.0.0.1:4173';
  await page.goto(previewUrl, { waitUntil: 'networkidle' });
  await waitForScreen(page, 'entry');

  if (target === 'rules') {
    await page.click('[data-action="open-rules"]');
    await waitForScreen(page, 'rules');
  }
  if (target === 'party' || target === 'game' || target === 'revealed' || target === 'report') {
    await reachParty(page);
  }
  if (target === 'game' || target === 'revealed' || target === 'report') {
    await addPlayers(page);
    await page.click('[data-action="party-start"]');
    await waitForScreen(page, 'game');
  }
  if (target === 'revealed') {
    await page.click('#storyCard');
    await page.waitForTimeout(700);
  }
  if (target === 'report') {
    for (let round = 0; round < 12; round += 1) {
      await page.click('#storyCard');
      await page.locator('#nextCardButton:not(:disabled)').waitFor({ state: 'visible' });
      await page.waitForTimeout(650);
      const consequence = page.locator('#consequenceDialog[open]');
      if (await consequence.count()) await consequence.locator('button[value="close"]').click();
      await page.click('#nextCardButton');
      if (round < 11) {
        await page.waitForFunction(() => !document.querySelector('#storyCard')?.classList.contains('is-revealed'));
      }
    }
    await waitForScreen(page, 'report');
  }

  if (process.argv.includes('--diagnostics')) {
    const result = await page.evaluate(() => ({
      screen: document.body.dataset.currentScreen,
      viewport: [innerWidth, innerHeight],
      horizontalOverflow: document.documentElement.scrollWidth - innerWidth,
      activeScreenOverflow: (() => {
        const screen = document.querySelector('.screen.is-active');
        return screen ? [screen.scrollWidth - screen.clientWidth, screen.scrollHeight - screen.clientHeight] : null;
      })(),
      focused: document.activeElement?.id || document.activeElement?.className || document.activeElement?.tagName
    }));
    console.log(JSON.stringify({ ...result, errors }, null, 2));
  } else if (process.argv.includes('--output')) {
    const outputIndex = process.argv.indexOf('--output');
    const outputPath = process.argv[outputIndex + 1];
    const fs = require('node:fs');
    const path = require('node:path');
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    await page.screenshot({ path: outputPath, type: 'jpeg', quality: 84 });
    console.log(path.resolve(outputPath));
  } else {
    const image = await page.screenshot({ type: 'jpeg', quality: 68 });
    process.stdout.write(image.toString('base64'));
  }

  await browser.close();
})().catch(error => {
  console.error(error);
  process.exit(1);
});
