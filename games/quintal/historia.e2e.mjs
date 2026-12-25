import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM,
  args: ['--enable-unsafe-swiftshader'],
});
try {
  const page = await browser.newPage({ hasTouch: true, viewport: { width: 960, height: 720 } });
  const errors = [];
  page.on('pageerror', (e) => {
    errors.push(e.message);
    console.error(e);
  });
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await page.addInitScript(() => {
    window.SpeechRecognition = class {
      start() {
        window.micTest = this;
      }
      abort() {
        window.micTest = null;
      }
    };
    window.played = 0;
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      window.played++;
      return start.apply(this, args);
    };
  });
  await page.goto(process.env.E2E_URL || 'http://localhost:4284/games/quintal/historia.html');
  const shot = async (key) => {
    await page.waitForSelector('[data-shot="' + key + '"]', { timeout: 40000 });
    console.log(key);
    if (process.env.SHOTS) {
      await page.waitForTimeout(700);
      await page.screenshot({ path: process.env.SHOTS + '/' + key + '.png' });
    }
  };
  if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + '/cover.png' });
  await page.tap('#start');
  await shot('sol');
  await page.tap('#pause');
  await page.tap('#resume');
  await shot('busca');
  await shot('q1');
  assert.equal(await page.locator('#cards button:disabled').count(), 3);
  await page.tap('[data-answer=bola]');
  await shot('alto');
  await shot('oito');
  await shot('q2');
  await page.tap('#mic');
  await page.evaluate(() => micTest.onresult({ results: [[{ transcript: 'a pipa' }]] }));
  await shot('arvore');
  await shot('salto');
  await shot('voo');
  await page.setViewportSize({ width: 768, height: 1024 });
  await shot('q3');
  await page.tap('[data-answer="balão"]');
  await shot('desce');
  await shot('fim');
  await page.waitForSelector('#end:not([hidden])');
  assert.ok(await page.evaluate(() => window.played >= 16));
  assert.equal(await page.locator('#report p').count(), 3);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await page.context().setOffline(true);
  await page.reload();
  await page.tap('#start');
  await shot('sol');
  assert.ok(await page.evaluate(() => window.played > 0));
  assert.deepEqual(errors, []);
  console.log('Episode, touch, simulated speech and offline reload passed');
} finally {
  await browser.close();
}
