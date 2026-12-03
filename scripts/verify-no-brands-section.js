const puppeteer = require('puppeteer-core');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:/Users/Tharun Balaji/.gemini/antigravity/brain/16836c28-450e-41bb-953e-50bc7b0621c9';

async function main() {
  console.log('🚀 Checking Home Page without Brands Section...');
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

  try {
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });

    const brandsTitle = await page.evaluate(() => {
      const el = Array.from(document.querySelectorAll('h2, h3, h4, span, div')).find(
        e => e.textContent && e.textContent.includes('Tracked Hardware Manufacturers')
      );
      return Boolean(el);
    });

    console.log(`   'Tracked Hardware Manufacturers' section exists: ${brandsTitle} (Expected: false)`);
    if (brandsTitle) {
      throw new Error('Tracked Hardware Manufacturers section still found on Home page!');
    }

    // Scroll to bottom of home page
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await new Promise(r => setTimeout(r, 600));

    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'home-bottom-no-brands.png'),
    });
    console.log('   ✓ Saved home-bottom-no-brands.png');

    console.log('🎉 Brand module successfully removed from home page!');
  } finally {
    await browser.close();
  }
}

main().catch(err => {
  console.error('❌ Failed:', err);
  process.exit(1);
});
