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

  await page.setViewport({ width: 1440, height: 1000 });
  await page.goto('http://localhost:3000/explorer', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1200));

  // Find the HP Victus card
  const cards = await page.$$('div.contain-paint');
  for (const card of cards) {
    const text = await page.evaluate(el => el.textContent, card);
    if (text.includes('HP Victus') || text.includes('15.6" 144Hz') || text.includes('CHASSIS PANEL')) {
      const box = await card.boundingBox();
      if (box) {
        await page.screenshot({
          path: 'C:/Users/Tharun Balaji/.gemini/antigravity/brain/16836c28-450e-41bb-953e-50bc7b0621c9/explorer-hp-victus-points.png',
          clip: {
            x: Math.max(0, box.x - 5),
            y: Math.max(0, box.y - 5),
            width: box.width + 10,
            height: box.height + 10
          }
        });
        console.log('Saved HP Victus screenshot successfully!');
        break;
      }
    }
  }

  await browser.close();
})();
