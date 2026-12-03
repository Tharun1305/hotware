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
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1000));

  // Check Price Momentum section
  const sectionData = await page.evaluate(() => {
    const heading = document.getElementById('price-momentum-heading');
    const section = heading ? heading.closest('section') : null;
    const textContent = section ? section.textContent : '';
    const hasLegendStrip = textContent.includes('MOMENTUM //') || textContent.includes('CURRENT INDIAN BEST');
    const hasSlashes = textContent.includes('SECTION //');

    return {
      hasLegendStrip,
      hasSlashes,
      headingText: heading ? heading.textContent.trim() : null
    };
  });

  console.log('Price Momentum Section Check:', JSON.stringify(sectionData, null, 2));

  // Take screenshot of the Price Momentum filter bar showing the clean area where the strip was
  const filterBar = await page.$('div[role="group"][aria-label*="Filter price movements"]');
  if (filterBar) {
    const parentBox = await page.evaluate(el => {
      const parent = el.parentElement;
      const rect = parent.getBoundingClientRect();
      return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
    }, filterBar);

    const artifactDir = path.resolve('C:/Users/Tharun Balaji/.gemini/antigravity/brain/16836c28-450e-41bb-953e-50bc7b0621c9');
    const screenshotPath = path.join(artifactDir, 'price-momentum-strip-removed.png');
    await page.screenshot({
      path: screenshotPath,
      clip: {
        x: Math.max(0, parentBox.x - 20),
        y: Math.max(0, parentBox.y - 60),
        width: Math.min(1440, parentBox.width + 40),
        height: parentBox.height + 120
      }
    });
    console.log('Saved screenshot of clean price momentum bar to:', screenshotPath);
  }

  await browser.close();
  console.log('Done!');
})();
