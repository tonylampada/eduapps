// Run against npm run preview after npm run build. See cachorro/e2e.mjs
// for PLAYWRIGHT_CORE setup. E2E_URL can point at a subpath deployment.
import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM,
  args: ['--enable-unsafe-swiftshader'],
});
try {
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => {
    window.SpeechRecognition = class {
      start() {
        window.recognizer = this;
        this.onstart({});
      }
      abort() {
        window.recognizer = null;
      }
    };
    const decode = AudioContext.prototype.decodeAudioData;
    window.decoded = 0;
    AudioContext.prototype.decodeAudioData = function (bytes, ok, fail) {
      return decode.call(
        this,
        bytes,
        (buffer) => {
          window.decoded++;
          ok(buffer);
        },
        fail,
      );
    };
  });
  const action = (cmd) => page.waitForSelector('canvas[data-action="' + cmd + '"]');
  await page.goto(process.env.E2E_URL || 'http://localhost:4173/games/quintal/');
  await action('idle');
  await page.tap('#narrator');
  await page.tap('#map');
  await page.tap('[data-choice=quintal]');
  await page.waitForTimeout(600);
  await page.tap('#mic');
  await page.evaluate(() =>
    window.recognizer.onresult({ resultIndex: 0, results: [[{ transcript: 'Pipoca dança' }]] }),
  );
  await action('danca');
  await page.tap('#mic');
  assert.equal(await page.evaluate(() => window.recognizer), null);
  await page.waitForFunction(() => window.decoded >= 16);
  for (const cmd of ['pula', 'late', 'senta', 'deita', 'corre', 'pega', 'danca', 'denovo']) {
    await page.tap('[data-cmd="' + cmd + '"]');
    await action(cmd === 'denovo' ? 'danca' : cmd);
  }
  await page.tap('#map');
  await page.tap('[data-choice=casa]');
  await page.waitForSelector('[data-scene=casa]');
  await page.tap('#mic');
  await page.waitForTimeout(2200);
  await page.evaluate(() =>
    window.recognizer.onresult({ resultIndex: 0, results: [[{ transcript: 'bosque' }]] }),
  );
  await page.waitForSelector('[data-scene=bosque]');
  await page.tap('#mic');
  await page.tap('#time');
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.tap('#music');
  await page.tap('#music');
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  const clips = await page.evaluate(async () => {
    const cache = await caches.open((await caches.keys()).find((key) => key.startsWith('quintal:')));
    return (await cache.keys()).filter((req) => req.url.endsWith('.mp3')).length;
  });
  assert.equal(clips, 115);
  await page.context().setOffline(true);
  await page.reload();
  for (const key of ['balao', 'pipa', 'patinho', 'banda', 'estacao', 'chuva']) {
    await page.tap('#map');
    await page.tap('[data-choice=' + key + ']');
    await page.waitForSelector('[data-scene=' + key + ']');
    await page.waitForTimeout(350);
  }
  await page.tap('#map');
  await page.tap('[data-choice=quintal]');
  await page.tap('[data-cmd=pula]');
  await action('pula');
  await page.waitForFunction(() => window.decoded >= 16);
  assert.deepEqual(errors, []);
  console.log('Touch, simulated pt-BR, audio and offline reload passed');
} finally {
  await browser.close();
}
