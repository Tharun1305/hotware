const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  const artifactDir = path.resolve('C:/Users/Tharun Balaji/.gemini/antigravity/brain/16836c28-450e-41bb-953e-50bc7b0621c9');

  console.log('--- TEST 1: Logo Disappeared During Intro Animation ---');
  // Navigate without setting hotware_intro_seen so intro plays naturally
  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });

  // Check immediately while intro is active (at 300ms)
  await new Promise(r => setTimeout(r, 300));
  const logoOpacityAtStart = await page.$eval('#hotware-navbar-logo', el => window.getComputedStyle(el).opacity);
  console.log(`Logo opacity at 300ms (during intro center): ${logoOpacityAtStart}`);

  const startScreenshot = path.join(artifactDir, 'intro-stage1-navbar-logo-disappeared.png');
  await page.screenshot({
    path: startScreenshot,
    clip: { x: 300, y: 0, width: 840, height: 260 }
  });
  console.log('Saved screenshot of navbar during intro start to:', startScreenshot);

  // Check at 1500ms (during flight/travel towards navbar)
  await new Promise(r => setTimeout(r, 1200));
  const logoOpacityDuringTravel = await page.$eval('#hotware-navbar-logo', el => window.getComputedStyle(el).opacity);
  console.log(`Logo opacity at 1500ms (during flight/travel): ${logoOpacityDuringTravel}`);

  const travelScreenshot = path.join(artifactDir, 'intro-stage2-flight-no-overlap.png');
  await page.screenshot({
    path: travelScreenshot,
    clip: { x: 300, y: 0, width: 840, height: 260 }
  });
  console.log('Saved screenshot of travel with no overlap to:', travelScreenshot);

  // Wait until 2400ms (after complete event at 1950ms)
  await new Promise(r => setTimeout(r, 900));
  const logoOpacityAfterComplete = await page.$eval('#hotware-navbar-logo', el => window.getComputedStyle(el).opacity);
  console.log(`Logo opacity at 2400ms (after complete): ${logoOpacityAfterComplete}`);

  const completeScreenshot = path.join(artifactDir, 'intro-stage3-logo-revealed-perfect.png');
  await page.screenshot({
    path: completeScreenshot,
    clip: { x: 300, y: 0, width: 840, height: 260 }
  });
  console.log('Saved screenshot of revealed navbar logo to:', completeScreenshot);

  await browser.close();
  console.log('\nVerification complete!');
})();
