import assert from 'node:assert/strict';
import { paths, acts, labels } from './diretor.js';
const { chromium } = await import(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM,
  args: ['--enable-unsafe-swiftshader'],
});
try {
  const page = await browser.newPage({ hasTouch: true, viewport: { width: 840, height: 630 } });
  const errors = [];
  page.on('pageerror', (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await page.addInitScript((fast) => {
    window.SpeechRecognition = class {
      start() {
        window.input = this;
      }
      abort() {
        window.input = null;
      }
    };
    if (fast) {
      // Step the audio clock one second per rendered frame.
      let clock = 0;
      window.AudioContext = class extends AudioContext {
        get currentTime() {
          return clock;
        }
      };
      const raf = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (fn) =>
        raf((t) => {
          clock++;
          fn(t);
        });
    }
  }, !process.env.REALTIME);
  const url = process.env.E2E_URL || 'http://localhost:4285/games/quintal/diretor.html';
  const seen = async (key) => page.waitForSelector('[data-shot="' + key + '"]', { timeout: 50000 });
  let offline = false;
  for (const branch of paths.caixa)
    for (const final of paths[branch]) {
      if (process.env.REALTIME && final !== 'asas') continue;
      await page.goto(url);
      await page.tap('#start');
      const start = Date.now();
      await seen('qcaixa');
      if (process.env.REALTIME) console.log('opening', Date.now() - start);
      assert.deepEqual(
        await page.locator('#cards button').allTextContents(),
        paths.caixa.map((k) => labels[k]),
      );
      await page.tap('[data-answer="' + branch + '"]');
      const selected = Date.now();
      await seen('q' + branch);
      if (process.env.REALTIME) console.log('branch', Date.now() - selected);
      assert.deepEqual(
        await page.locator('#cards button').allTextContents(),
        paths[branch].map((k) => labels[k]),
      );
      await page.tap('#mic');
      await page.evaluate((text) => input.onresult({ results: [[{ transcript: text }]] }), labels[final]);
      await seen(acts[final][0][0]);
      await page.waitForSelector('#end:not([hidden])');
      assert.equal(await page.locator('#report p').count(), 2);
      console.log(branch, final, offline ? 'offline' : 'online');
      assert.deepEqual(errors, []);
      if (!offline) {
        await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
        await page.context().setOffline(true);
        offline = true;
        await page.setViewportSize({ width: 600, height: 800 });
      }
    }
} finally {
  await browser.close();
}
