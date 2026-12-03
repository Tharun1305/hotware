const puppeteer = require('puppeteer-core');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: true });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.evaluateOnNewDocument(() => {
    sessionStorage.setItem('hotware_intro_seen', 'true');
  });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 400));

  // 1. Click search input on home page
  console.log('1. Clicking home page search input...');
  const heroSearchInput = await page.$('input[placeholder*="Search chips"]');
  if (heroSearchInput) {
    await heroSearchInput.click();
    await new Promise(r => setTimeout(r, 400));
  }

  // 2. Press Ctrl+K
  console.log('2. Pressing Ctrl+K...');
  await page.keyboard.down('Control');
  await page.keyboard.press('KeyK');
  await page.keyboard.up('Control');
  await new Promise(r => setTimeout(r, 400));

  await page.screenshot({ path: 'scripts/search-overlap-repro.png' });
  console.log('Saved scripts/search-overlap-repro.png');

  await browser.close();
})();
