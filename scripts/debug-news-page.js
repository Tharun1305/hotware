const puppeteer = require('puppeteer-core');
const path = require('path');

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

  await page.setViewport({ width: 1440, height: 900 });

  console.log('Navigating to http://localhost:3000/news...');
  await page.goto('http://localhost:3000/news', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1000));

  const artifactDir = path.resolve('C:/Users/Tharun Balaji/.gemini/antigravity/brain/16836c28-450e-41bb-953e-50bc7b0621c9');

  const info = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('article, .group, a[target="_blank"]'));
    const items = Array.from(document.querySelectorAll('.space-y-6 > div > *'));
    return {
      cardsCount: cards.length,
      itemsCount: items.length,
      itemStyles: items.slice(0, 3).map(el => {
        const s = window.getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return { opacity: s.opacity, transform: s.transform, top: r.top, height: r.height };
      })
    };
  });
  console.log('Page DOM info:', JSON.stringify(info, null, 2));

  const screenshotPath = path.join(artifactDir, 'news-debug-screenshot.png');
  await page.screenshot({ path: screenshotPath, fullPage: false });
  console.log('Saved screenshot to:', screenshotPath);

  await browser.close();
  console.log('Done!');
})();
