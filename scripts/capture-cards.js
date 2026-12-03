const puppeteer = require('puppeteer-core');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:/Users/Tharun Balaji/.gemini/antigravity/brain/16836c28-450e-41bb-953e-50bc7b0621c9';

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox']
  });
  const page = await browser.newPage();
  await page.evaluateOnNewDocument(() => {
    sessionStorage.setItem('hotware_intro_seen', 'true');
  });
  await page.setViewport({ width: 1440, height: 1100 });
  await page.goto('http://localhost:3000/explorer', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1000));
  
  // Full page view from top
  await page.screenshot({ 
    path: path.join(ARTIFACT_DIR, 'explorer-redesign-overview.png'),
    clip: { x: 0, y: 0, width: 1440, height: 1100 }
  });
  console.log('Saved explorer-redesign-overview.png');

  // Scroll down slightly to capture the cards directly without header overlap
  await page.evaluate(() => window.scrollTo(0, 220));
  await new Promise(r => setTimeout(r, 500));

  await page.screenshot({ 
    path: path.join(ARTIFACT_DIR, 'explorer-cards-closeup.png'),
    clip: { x: 380, y: 70, width: 1040, height: 750 }
  });
  console.log('Saved explorer-cards-closeup.png');

  await browser.close();
})();
