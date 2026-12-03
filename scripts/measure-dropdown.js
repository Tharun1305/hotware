const puppeteer = require('puppeteer-core');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: true });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });
  await page.evaluateOnNewDocument(() => {
    sessionStorage.setItem('hotware_intro_seen', 'true');
  });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
  await page.click('nav > div > button');
  await new Promise(r => setTimeout(r, 200));

  const heights = await page.evaluate(() => {
    const items = Array.from(document.querySelectorAll('nav div.liquid-glass-elevated a'));
    const panel = document.querySelector('nav div.liquid-glass-elevated');
    return {
      itemCount: items.length,
      panelHeight: panel ? panel.getBoundingClientRect().height : 0,
      itemHeights: items.map(i => ({ text: i.innerText.trim(), h: i.getBoundingClientRect().height })),
      thirdItemBottomRelativeToPanel: items[2] && panel ? items[2].getBoundingClientRect().bottom - panel.getBoundingClientRect().top : 0
    };
  });
  console.log(JSON.stringify(heights, null, 2));
  await browser.close();
})();
