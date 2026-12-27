import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const jobs = [
  ['icon-source.svg', 'icon.png', 1024, false],
  ['icon-foreground-source.svg', 'android-icon-foreground.png', 1024, true],
  ['icon-monochrome-source.svg', 'android-icon-monochrome.png', 1024, true],
  ['splash-source.svg', 'splash-icon.png', 512, true],
  ['icon-source.svg', 'favicon.png', 64, false],
];
for (const [source, target, size, transparent] of jobs) {
  const svg = fs.readFileSync(path.resolve('assets', source), 'utf8');
  const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
  await page.setContent(`<style>html,body{margin:0;width:100%;height:100%;background:transparent;overflow:hidden}svg{display:block;width:100vw;height:100vh}</style>${svg}`);
  await page.screenshot({ path: path.resolve('assets', target), omitBackground: transparent });
  await page.close();
  console.log(`generated assets/${target} (${size}x${size})`);
}
await browser.close();

const appJson = JSON.parse(fs.readFileSync('app.json', 'utf8'));
appJson.expo.android.adaptiveIcon.backgroundColor = '#FFA582';
appJson.expo.plugins = appJson.expo.plugins.map((plugin) => plugin === 'expo-splash-screen' ? ['expo-splash-screen', { backgroundColor: '#FFF8EF', image: './assets/splash-icon.png', imageWidth: 190, resizeMode: 'contain' }] : plugin);
fs.writeFileSync('app.json', JSON.stringify(appJson, null, 2) + '\n');
