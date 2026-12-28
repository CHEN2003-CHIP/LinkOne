import { chromium } from 'playwright-core';
import path from 'node:path';
import fs from 'node:fs';

const out = path.resolve('docs/screenshots');
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--font-render-hinting=none'] });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'zh-CN' });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push('PAGEERROR ' + error.message));
page.on('console', (message) => { if (message.type() === 'error') errors.push('CONSOLE ' + message.text()); });

await page.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle' });
await page.getByText('今天的小事').waitFor({ timeout: 15000 });
await page.waitForTimeout(1500);
await page.screenshot({ path: path.join(out, '01-today.png') });

for (const [label, file] of [['货架', '02-shelf.png'], ['账本', '03-ledger.png'], ['喝水', '04-water.png']]) {
  await page.getByRole('tab', { name: label }).click();
  await page.waitForTimeout(label === '喝水' ? 1200 : 800);
  await page.screenshot({ path: path.join(out, file) });
}

// Ledger breakdown and records below the fold.
await page.getByRole('tab', { name: '账本' }).click();
await page.waitForTimeout(450);
await page.getByText('钱都花在哪儿', { exact: true }).evaluate((element) => element.scrollIntoView({ block: 'start' }));
await page.waitForTimeout(650);
await page.screenshot({ path: path.join(out, '03b-ledger-breakdown.png') });
await page.getByText('账单记录', { exact: true }).evaluate((element) => element.scrollIntoView({ block: 'start' }));
await page.waitForTimeout(550);
await page.screenshot({ path: path.join(out, '03c-bills.png') });

// Scanner preview and rich inventory form.
await page.getByRole('tab', { name: '货架' }).click();
await page.waitForTimeout(500);
await page.getByRole('button', { name: '扫码入库' }).click();
await page.getByText('预览模式 · 点击示例体验离线识别').waitFor();
await page.waitForTimeout(450);
await page.screenshot({ path: path.join(out, '06-scanner.png') });
await page.getByRole('button', { name: '关闭扫码', exact: true }).click();
await page.waitForTimeout(350);
await page.getByRole('button', { name: '入库', exact: true }).click();
await page.getByText('常吃快捷填入').waitFor();
await page.waitForTimeout(450);
await page.screenshot({ path: path.join(out, '07-add-food.png') });
await page.getByRole('button', { name: '关闭', exact: true }).click();

// Settings.
await page.getByRole('tab', { name: '今日' }).click();
await page.waitForTimeout(450);
await page.getByRole('button', { name: '打开设置' }).click();
await page.getByText('把妥妥调成你喜欢的样子').waitFor();
await page.waitForTimeout(650);
await page.screenshot({ path: path.join(out, '05-settings.png') });
await page.mouse.wheel(0, 720);
await page.waitForTimeout(550);
await page.screenshot({ path: path.join(out, '05b-settings-goals.png') });

// Achieved state on a clean storage snapshot.
await page.evaluate(() => window.localStorage.clear());
await page.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle' });
await page.getByText('今天的小事').waitFor();
await page.getByRole('tab', { name: '喝水' }).click();
await page.waitForTimeout(700);
await page.getByRole('button', { name: '喝 500 毫升' }).click();
await page.getByRole('button', { name: '喝 500 毫升' }).click();
await page.getByText('今日达标，妥妥为你鼓掌！', { exact: true }).waitFor();
await page.waitForTimeout(1100);
await page.screenshot({ path: path.join(out, '08-water-achieved.png') });

console.log(JSON.stringify({ title: await page.title(), screenshots: fs.readdirSync(out).filter((file) => file.endsWith('.png')).length, errors }, null, 2));
await browser.close();


