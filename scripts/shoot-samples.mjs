// Dev helper: render sample sheets and screenshot them.
import { createServer } from 'vite';
import { chromium } from 'playwright';
const out = process.argv[2];
const sheets = process.argv.slice(3);
const server = await createServer({ configFile: false, root: process.cwd(), server: { port: 5199 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1140, height: 900 } });
page.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text()));
page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
for (const s of sheets) {
  await page.goto(`http://localhost:5199/dev/samples.html?s=${s}`);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${out}/sheet-${s}.png`, fullPage: true });
}
await browser.close();
await server.close();
