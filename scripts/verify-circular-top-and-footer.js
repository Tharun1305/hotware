const puppeteer = require('puppeteer-core');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.evaluateOnNewDocument(() => {
    sessionStorage.setItem('hotware_intro_seen', 'true');
  });
  await page.setViewport({ width: 1280, height: 800 });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });

  // Scroll down with mouse wheel
  await page.mouse.wheel({ deltaY: 900 });
  await new Promise(r => setTimeout(r, 600));

  // Override style to position: fixed !important
  await page.evaluate(() => {
    const btn = document.querySelector('button[aria-label="Scroll back to top"]');
    if (btn) btn.style.setProperty('position', 'fixed', 'important');
  });

  const btn = await page.$('button[aria-label="Scroll back to top"]');
  console.log('Button found:', !!btn);
  if (btn) {
    const box = await btn.boundingBox();
    console.log('Button box with fixed:', box);
  }

  await page.screenshot({ path: 'scripts/circle-button-perfect.png' });
  await browser.close();
})();
