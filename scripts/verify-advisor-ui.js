const puppeteer = require('puppeteer-core');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:3000/advisor', { waitUntil: 'networkidle2' });
  await page.evaluate(() => sessionStorage.setItem('hotware_test_bypass', 'true'));
  await page.reload({ waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 600));

  const metrics = await page.evaluate(() => {
    const input = document.querySelector('input[placeholder*="Lookup"]');
    const searchWrap = input ? input.closest('div.flex-1')?.parentElement : null;
    const aside = document.querySelector('aside');
    return {
      searchBar: searchWrap ? {
        width: Math.round(searchWrap.getBoundingClientRect().width),
        height: Math.round(searchWrap.getBoundingClientRect().height)
      } : null,
      aside: aside ? {
        width: Math.round(aside.getBoundingClientRect().width),
        height: Math.round(aside.getBoundingClientRect().height)
      } : null,
    };
  });
  console.log('Advisor layout metrics:', JSON.stringify(metrics));

  await page.screenshot({ path: 'scripts/advisor_compact_verified.png', clip: { x: 0, y: 0, width: 900, height: 650 } });
  
  await browser.close();
  console.log('Advisor screenshot captured successfully!');
})();
