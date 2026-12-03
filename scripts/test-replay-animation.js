const puppeteer = require('puppeteer-core');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:/Users/Tharun Balaji/.gemini/antigravity/brain/16836c28-450e-41bb-953e-50bc7b0621c9';

async function main() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });

  console.log('Triggering hotware:replay-intro...');
  await page.evaluate(() => {
    window.dispatchEvent(new CustomEvent('hotware:replay-intro'));
  });

  // 1. Center reveal (at 250ms)
  await new Promise(r => setTimeout(r, 250));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'anim-frame1-center.png') });
  console.log('Saved anim-frame1-center.png');

  // 2. Specular sweep (at 600ms)
  await new Promise(r => setTimeout(r, 450));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'anim-frame2-sweep.png') });
  console.log('Saved anim-frame2-sweep.png');

  // 3. Travel stage (at 1450ms)
  await new Promise(r => setTimeout(r, 750));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'anim-frame3-travel.png') });
  console.log('Saved anim-frame3-travel.png');

  // 4. Merged into navbar logo (at 2100ms)
  await new Promise(r => setTimeout(r, 650));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'anim-frame4-merged.png') });
  console.log('Saved anim-frame4-merged.png');

  await browser.close();
}

main().catch(console.error);
