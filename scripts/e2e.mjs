import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';

const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'zh-CN' });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push('PAGEERROR ' + error.message));
page.on('console', (message) => { if (message.type() === 'error') errors.push('CONSOLE ' + message.text()); });
const checkpoints = [];
const ok = (name) => { checkpoints.push(name); console.log('PASS ' + name); };
const clickVisible = async (locator) => { const total = await locator.count(); for (let index = 0; index < total; index += 1) { const item = locator.nth(index); if (await item.isVisible() && !(await item.evaluate((element) => Boolean(element.closest('[inert]'))))) { await item.click(); return; } } throw new Error('No active locator to click'); };

await page.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle' });
await page.getByText('今天的小事').waitFor();
await page.getByText('900').first().waitFor();
ok('home dashboard and seeded hydration');

// ---------- Shelf: add, detail, consume, completed filter ----------
await page.getByRole('tab', { name: '货架' }).click();
await page.getByText('我的货架').waitFor();
assert.ok(await page.getByText('库存 8 样 · 5 样需留意').count() >= 1);
await page.getByRole('button', { name: '入库', exact: true }).click();
await page.getByPlaceholder('例如：海盐薯片、鲜牛奶、苹果').fill('测试酸奶');
await page.getByRole('button', { name: '放进货架' }).click();
await page.getByRole('button', { name: /^测试酸奶，1包，新鲜/ }).waitFor();
await page.getByText('库存 9 样 · 5 样需留意').last().waitFor();
ok('manual inventory add updates shelf and count');

await page.getByRole('button', { name: /^测试酸奶，1包，新鲜/ }).click();
await page.getByText('食物详情').waitFor();
await page.getByRole('button', { name: /吃掉 1/ }).click();
await page.getByText('已经在之前吃完啦').waitFor();
await clickVisible(page.getByRole('button', { name: '关闭', exact: true }));
await page.getByText('库存 8 样 · 5 样需留意').last().waitFor();
await page.getByText('清单', { exact: true }).click();
await page.getByRole('button', { name: '已吃完' }).click();
await page.getByRole('button', { name: /^测试酸奶，已吃完/ }).waitFor();
ok('consume moves item to finished history');

// Scanner: known and unknown sample codes.
await page.getByRole('button', { name: '扫码入库' }).click();
await page.getByText('预览模式 · 点击示例体验离线识别').waitFor();
await page.getByRole('button', { name: '未知条码' }).click();
await page.getByText('条码已带入').waitFor();
assert.ok(await page.getByText('6999999999999').count() >= 1);
assert.equal(await page.getByPlaceholder('例如：海盐薯片、鲜牛奶、苹果').inputValue(), '');
ok('unknown barcode keeps code and asks for manual details');
await clickVisible(page.getByRole('button', { name: '关闭', exact: true }));
await page.getByRole('button', { name: '扫码入库' }).click();
await page.locator('button:not([aria-label])').filter({ hasText: '厚乳酸奶' }).click();
await page.getByText('条码已带入').waitFor();
assert.equal(await page.getByPlaceholder('例如：海盐薯片、鲜牛奶、苹果').inputValue(), '厚乳酸奶');
ok('offline catalog match prefills inventory form');
await clickVisible(page.getByRole('button', { name: '关闭', exact: true }));

// ---------- Ledger: add, edit, delete ----------
await page.getByRole('tab', { name: '账本' }).click();
await page.getByText('钱都去哪儿了？').waitFor();
await page.getByText('¥5,806.50').waitFor();
await clickVisible(page.getByRole('button', { name: '记一笔' }));
await page.getByPlaceholder('0.00').fill('18.80');
await page.getByRole('button', { name: '交通' }).click();
await page.getByRole('button', { name: '现金' }).click();
await page.getByPlaceholder('比如：和朋友吃了一顿火锅').fill('测试出行');
await page.getByRole('button', { name: '记下这笔' }).click();
await page.getByText('测试出行').waitFor();
await page.getByText('¥5,787.70').waitFor();
ok('manual expense saves and updates balance');

await page.getByRole('button', { name: /支出 测试出行/ }).click();
await page.getByText('编辑这笔账').waitFor();
await page.getByPlaceholder('比如：和朋友吃了一顿火锅').fill('测试出行已改');
await page.getByRole('button', { name: '保存修改' }).click();
await page.getByText('测试出行已改').waitFor();
ok('editing a bill updates records');

await page.getByRole('button', { name: /支出 测试出行已改/ }).click();
await page.getByRole('button', { name: '删除这笔账单' }).click();
await page.getByText('要删除这笔账单吗？').waitFor();
await page.getByRole('button', { name: '删除账单' }).click();
await page.getByText('¥5,806.50').waitFor();
assert.equal(await page.getByText('测试出行已改', { exact: true }).count(), 0);
ok('confirmed delete removes bill and restores analytics');

// ---------- Water: quick add, undo, custom add/delete, goal celebration ----------
await page.getByRole('tab', { name: '喝水' }).click();
await page.getByText('今天，好好喝水。').waitFor();
await page.getByText('350', { exact: true }).waitFor({ state: 'detached' }).catch(() => {});
assert.equal(await page.getByText('900', { exact: true }).count() > 0, true);
await page.getByRole('button', { name: '喝 300 毫升' }).click();
await page.getByText('1200', { exact: true }).first().waitFor();
await page.getByRole('button', { name: '撤销上一杯' }).click();
await page.getByText('900', { exact: true }).first().waitFor();
ok('quick water add and undo latest work');

await page.getByRole('button', { name: '自定义饮水量' }).click();
await page.getByPlaceholder('0').fill('450');
await page.getByRole('button', { name: '记下这一杯' }).click();
await page.getByText('1350', { exact: true }).first().waitFor();
await page.getByRole('button', { name: /删除 .* 的喝水记录/ }).first().click();
await page.getByText('900', { exact: true }).first().waitFor();
ok('custom water amount can be added and removed');

await page.getByRole('button', { name: '喝 500 毫升' }).click();
await page.getByText('1400', { exact: true }).first().waitFor();
await page.getByRole('button', { name: '喝 500 毫升' }).click();
await page.getByText('今日达标，妥妥为你鼓掌！', { exact: true }).waitFor();
ok('reaching the hydration goal shows celebration');

// Persistence within the same browser storage after navigating home and reloading.
await page.getByRole('tab', { name: '今日' }).click();
await page.getByText('今天的小事').waitFor();
await page.reload({ waitUntil: 'networkidle' });
await page.getByText('今天的小事').waitFor();
await page.getByRole('tab', { name: '喝水' }).click();
await page.getByText('1900', { exact: true }).first().waitFor();
ok('local persistence survives reload');

// ---------- Settings: target adjustment and reminder preference ----------
await page.getByRole('button', { name: '喝水目标与提醒设置' }).click();
await page.getByText('把妥妥调成你喜欢的样子').waitFor();
await page.getByRole('button', { name: '目标增加100毫升' }).click();
await page.waitForTimeout(350);
assert.ok((await page.locator('body').innerText()).includes('1900 ml'));
const switches = page.getByRole('switch');
assert.equal(await switches.count(), 2);
await switches.first().click();
await switches.first().click();
ok('settings adjust goal and reminder preferences');

const unexpected = errors.filter((line) => !line.includes('favicon') && !line.includes('404'));
console.log(JSON.stringify({ passed: checkpoints.length, errors, unexpected }, null, 2));
assert.deepEqual(unexpected, []);
await browser.close();













