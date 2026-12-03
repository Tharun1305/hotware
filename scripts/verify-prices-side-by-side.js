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

  console.log('Navigating to http://localhost:3000/prices...');
  await page.goto('http://localhost:3000/prices', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 800));

  const artifactDir = path.resolve('C:/Users/Tharun Balaji/.gemini/antigravity/brain/16836c28-450e-41bb-953e-50bc7b0621c9');

  const screenshotPath = path.join(artifactDir, 'prices-side-by-side-verified.png');
  await page.screenshot({
    path: screenshotPath,
    clip: { x: 0, y: 60, width: 1440, height: 500 }
  });
  console.log('Saved screenshot of side-by-side header cards to:', screenshotPath);

  await browser.close();
  console.log('Done!');
})();
