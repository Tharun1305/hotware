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

  console.log('Navigating to http://localhost:3000/compare...');
  await page.goto('http://localhost:3000/compare', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 600));

  const artifactDir = path.resolve('C:/Users/Tharun Balaji/.gemini/antigravity/brain/16836c28-450e-41bb-953e-50bc7b0621c9');

  // Verify elements:
  const showdownHeader = await page.$('text/Direct Flagship Head-to-Heads');
  const protocolHeader = await page.$('text/Hotware Precision Comparison Protocol');
  console.log('Showdown Header present?', showdownHeader !== null);
  console.log('Protocol Header present?', protocolHeader !== null);

  const fullScreenshotPath = path.join(artifactDir, 'compare-page-cleaned-verified.png');
  await page.screenshot({
    path: fullScreenshotPath,
    fullPage: true
  });
  console.log('Saved full-page screenshot of cleaned compare hub to:', fullScreenshotPath);

  await browser.close();
  console.log('Done!');
})();
