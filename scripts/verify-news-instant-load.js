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
  await new Promise(r => setTimeout(r, 800));

  const artifactDir = path.resolve('C:/Users/Tharun Balaji/.gemini/antigravity/brain/16836c28-450e-41bb-953e-50bc7b0621c9');

  const visibleArticlesInfo = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('.space-y-6 .grid > div'));
    return cards.map(c => {
      const rect = c.getBoundingClientRect();
      const style = window.getComputedStyle(c);
      const title = c.querySelector('h2')?.textContent?.trim() || '';
      return {
        title: title.slice(0, 30),
        top: Math.round(rect.top),
        height: Math.round(rect.height),
        opacity: style.opacity,
        isVisibleInViewport: rect.top < 900
      };
    });
  });
  console.log('Visible articles on opening page:', JSON.stringify(visibleArticlesInfo.slice(0, 4), null, 2));

  // Take opening viewport screenshot (no scroll)
  const screenshotPath = path.join(artifactDir, 'news-page-instant-load-verified.png');
  await page.screenshot({
    path: screenshotPath,
    clip: { x: 0, y: 0, width: 1440, height: 900 }
  });
  console.log('Saved opening viewport screenshot to:', screenshotPath);

  await browser.close();
  console.log('Done!');
})();
