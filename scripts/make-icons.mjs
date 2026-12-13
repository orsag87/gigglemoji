// Renders the app icons from the emoji parts (run once; output is committed).
import { createServer } from 'vite';
import { chromium } from 'playwright';
const server = await createServer({ configFile: false, root: process.cwd(), server: { middlewareMode: true }, logLevel: 'error' });
const { toSvg } = await server.ssrLoadModule('/src/model/render.ts');
const { applyOption, defaultModel } = await server.ssrLoadModule('/src/model/model.ts');
let m = { ...defaultModel(), base: 'bunny', color: 'yellow', eyes: 'sparkly', mouth: 'bigsmile' };
m = applyOption(m, 'extra', 'blush');
const svg = toSvg(m).replace(/href="\/fluent\//g, 'href="file://' + process.cwd() + '/public/fluent/');
const browser = await chromium.launch();
const page = await browser.newPage();
async function icon(size, pad, file) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0"><div style="width:${size}px;height:${size}px;background:linear-gradient(150deg,#ff8ac2,#ff4fa3 45%,#4fc3ff);display:grid;place-items:center"><div style="width:${size * (1 - pad * 2)}px;height:${size * (1 - pad * 2)}px">${svg.replace('<svg ', '<svg width="100%" height="100%" ')}</div></div></body></html>`);
  await page.screenshot({ path: `public/icons/${file}`, clip: { x: 0, y: 0, width: size, height: size } });
}
await icon(192, 0.06, 'icon-192.png');
await icon(512, 0.06, 'icon-512.png');
await icon(512, 0.16, 'icon-maskable-512.png');
await icon(180, 0.07, 'apple-touch-icon.png');
await browser.close();
await server.close();
