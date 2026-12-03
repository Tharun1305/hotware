const puppeteer = require('puppeteer-core');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: true });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 950 });
  await page.evaluateOnNewDocument(() => {
    sessionStorage.setItem('hotware_test_bypass', 'true');
  });
  await page.goto('http://localhost:3000/prices', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 600));

  // Check column heights
  const colHeights = await page.evaluate(() => {
    const leftCol = document.querySelector('.lg\\:col-span-8');
    const rightCol = document.querySelector('.lg\\:col-span-4');
    return {
      leftHeight: leftCol ? Math.round(leftCol.getBoundingClientRect().height) : null,
      rightHeight: rightCol ? Math.round(rightCol.getBoundingClientRect().height) : null,
    };
  });
  console.log('Prices column heights:', JSON.stringify(colHeights));

  await page.screenshot({ path: 'scripts/even_prices_layout.png', fullPage: false });
  
  await browser.close();
  console.log('Screenshot captured successfully!');
})();
