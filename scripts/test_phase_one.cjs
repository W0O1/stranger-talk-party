const { chromium } = require('C:/Users/Jelly/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/.pnpm/playwright@1.61.1/node_modules/playwright');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

async function validateData() {
  const { CHARACTERS, CARDS, ECHOES } = await import(pathToFileURL(path.resolve('scripts/game-data.mjs')).href);
  if (CHARACTERS.length !== 25 || CHARACTERS[0].subject !== '001' || CHARACTERS[0].name !== 'HENRY') throw new Error('Roster data is incomplete or Henry is not subject 001');
  if (new Set(CHARACTERS.map(item => item.subject)).size !== CHARACTERS.length) throw new Error('Character subjects must be unique');
  if (CHARACTERS.some(item => !item.ability?.name || !item.ability?.family)) throw new Error('Every character needs a valid ability identifier and family');
  if (CARDS.length < 72 || ECHOES.length < 12) throw new Error('Card or Echo pool is too small');
  if (new Set(CARDS.map(item => item.id)).size !== CARDS.length) throw new Error('Card ids must be unique');
  if (CARDS.some(item => !['ordinary', 'deep', 'special'].includes(item.signal) || !['text', 'choice', 'event', 'asset'].includes(item.kind))) throw new Error('Card signal/kind metadata is invalid');
}

async function addPlayers(page) {
  await page.locator('[data-action="rules"]').click();
  await page.locator('[data-action="rule-next"]').click();
  await page.locator('[data-action="rule-next"]').click();
  await page.locator('[data-action="rule-next"]').click();
  for (const name of ['Jelly', 'Alex', 'Sam']) {
    await page.locator('#playerName').fill(name);
    await page.locator('[data-action="add-player"]').click();
  }
  const firstPlayer = await page.locator('#roster .roster-person').first().textContent();
  if (!firstPlayer.includes('Jelly') || !firstPlayer.includes('ELEVEN')) throw new Error('Eleven must be the initial character selection');
}

async function revealCurrent(page) {
  const signal = await page.locator('body').getAttribute('data-signal');
  const card = page.locator('#storyCard');
  if (signal === 'special') {
    await card.click();
    await page.locator('[data-action="accept-special"]').click();
    await page.waitForTimeout(2200);
  } else if (signal === 'deep') {
    await card.dispatchEvent('pointerdown', { button: 0 });
    await page.waitForTimeout(1100);
    await card.dispatchEvent('pointerup', { button: 0 });
  } else {
    await card.click();
  }
  await page.locator('#storyCard.is-revealed').waitFor();
}

(async () => {
  await validateData();
  const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
  const out = path.resolve('docs/previews/phase-one');
  fs.mkdirSync(out, { recursive: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await page.screenshot({ path: path.join(out, '01-entry-desktop.jpg'), type: 'jpeg', quality: 93 });
  await page.locator('[data-action="audio-settings"]').click();
  await page.locator('#audioDialog[open]').waitFor();
  await page.screenshot({ path: path.join(out, '01b-audio-desktop.jpg'), type: 'jpeg', quality: 93 });
  await page.locator('#audioDialog .dialog-close').click();
  await addPlayers(page);
  await page.screenshot({ path: path.join(out, '02-party-desktop.jpg'), type: 'jpeg', quality: 93 });
  await page.locator('[data-action="start"]').click();
  await page.locator('[data-view="game"].is-active').waitFor();
  const desktopRatio = await page.locator('#storyCard').evaluate(element => element.getBoundingClientRect().width / element.getBoundingClientRect().height);
  if (Math.abs(desktopRatio - (4 / 3)) > 0.03) throw new Error(`Desktop card ratio is ${desktopRatio}, expected 4:3`);
  await page.screenshot({ path: path.join(out, '03-ordinary-desktop.jpg'), type: 'jpeg', quality: 93 });
  for (let round = 0; round < 12; round += 1) {
    const signal = await page.locator('body').getAttribute('data-signal');
    if (round === 1) {
      await page.locator('[data-action="ability"]').click();
      await page.locator('#abilityConsentDialog[open]').waitFor();
      await page.locator('#declineAbility').click();
      if ((await page.locator('#abilityButton small').textContent()) === 'USED') throw new Error('Declined targeted ability was consumed');
      await page.locator('[data-action="ability"]').click();
      await page.locator('#abilityConsentDialog[open]').waitFor();
      await page.locator('#confirmAbility').click();
      await page.waitForFunction(() => document.querySelector('#abilityButton small')?.textContent === 'USED');
      if ((await page.locator('#abilityButton small').textContent()) !== 'USED') throw new Error('Confirmed once-per-game ability was not consumed');
    }
    if (round === 5) await page.screenshot({ path: path.join(out, '04-deep-desktop.jpg'), type: 'jpeg', quality: 93 });
    if (signal === 'special') await page.screenshot({ path: path.join(out, '05-special-desktop.jpg'), type: 'jpeg', quality: 93 });
    if (round === 11 && signal === 'special') {
      await page.locator('#storyCard').click();
      await page.locator('[data-action="reject-special"]').click();
      await page.waitForTimeout(100);
      if ((await page.locator('body').getAttribute('data-signal')) !== 'ordinary') throw new Error('Closed special signal was not replaced with an ordinary card');
    }
    await revealCurrent(page);
    if (round === 9) {
      await page.locator('[data-action="protocol"]').click();
      if ((await page.locator('#protocolTitle').textContent()) === 'Signal stable.') throw new Error('Persistent protocol is not visible');
      await page.locator('#protocolDialog .dialog-close').click();
    }
    if (round === 2) {
      await page.locator('[data-action="close-gate"]').click();
      if (await page.locator('[data-action="next"]').isHidden()) throw new Error('Close the Gate did not skip revealed content');
      await page.locator('[data-action="next"]').click();
      continue;
    }
    await page.locator('[data-action="answer-done"]').click();
    if (round === 0) await page.screenshot({ path: path.join(out, '03b-echo-desktop.jpg'), type: 'jpeg', quality: 93 });
    if (await page.locator('[data-action="close-gate"]').isHidden()) throw new Error('Close the Gate disappeared during Echo');
    await page.locator('[data-action="echo-done"]').click();
    await page.locator('[data-action="next"]').click();
  }
  await page.locator('[data-view="report"].is-active').waitFor();
  await page.screenshot({ path: path.join(out, '06-report-desktop.jpg'), type: 'jpeg', quality: 93 });
  if (errors.length) throw new Error(`Page errors: ${errors.join(' | ')}`);

  const mobile = await browser.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 1 });
  await mobile.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await mobile.screenshot({ path: path.join(out, '07-entry-mobile.jpg'), type: 'jpeg', quality: 93 });
  await addPlayers(mobile);
  await mobile.locator('[data-action="start"]').click();
  await mobile.locator('[data-view="game"].is-active').waitFor();
  const mobileRatio = await mobile.locator('#storyCard').evaluate(element => element.getBoundingClientRect().width / element.getBoundingClientRect().height);
  if (Math.abs(mobileRatio - (3 / 4)) > 0.03) throw new Error(`Mobile card ratio is ${mobileRatio}, expected 3:4`);
  await mobile.screenshot({ path: path.join(out, '08-ordinary-mobile.jpg'), type: 'jpeg', quality: 93 });
  const overflow = await mobile.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  if (overflow) throw new Error('Mobile layout has horizontal overflow');
  const mobileCenterOffset = await mobile.locator('#storyCard').evaluate(element => { const box = element.getBoundingClientRect(); return Math.abs((box.left + box.width / 2) - innerWidth / 2); });
  if (mobileCenterOffset > 3) throw new Error(`Mobile card is ${mobileCenterOffset}px off center`);
  for (let round = 0; round < 10; round += 1) {
    const signal = await mobile.locator('body').getAttribute('data-signal');
    if (signal === 'deep') await mobile.screenshot({ path: path.join(out, '09-deep-mobile.jpg'), type: 'jpeg', quality: 93 });
    if (signal === 'special') await mobile.screenshot({ path: path.join(out, '10-special-mobile.jpg'), type: 'jpeg', quality: 93 });
    await revealCurrent(mobile);
    if (round === 0) {
      const questionSize = await mobile.locator('#cardText').evaluate(element => Number.parseFloat(getComputedStyle(element).fontSize));
      if (questionSize < 22) throw new Error(`Mobile question text is only ${questionSize}px`);
    }
    await mobile.locator('[data-action="answer-done"]').click();
    await mobile.locator('[data-action="echo-done"]').click();
    await mobile.locator('[data-action="next"]').click();
  }

  const reduced = await browser.newPage({ viewport: { width: 1000, height: 760 }, reducedMotion: 'reduce' });
  await reduced.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await addPlayers(reduced);
  await reduced.locator('[data-action="start"]').click();
  await reduced.locator('#storyCard').click();
  await reduced.locator('#storyCard.is-revealed').waitFor();
  const reducedFront = await reduced.locator('#storyCard .card-front').evaluate(element => getComputedStyle(element).display);
  if (reducedFront === 'none') throw new Error('Reduced-motion reveal did not expose the card front');
  await browser.close();
  console.log('Phase one browser journey passed.');
})().catch(error => { console.error(error); process.exit(1); });
