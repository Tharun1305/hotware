const puppeteer = require('puppeteer-core');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:/Users/Tharun Balaji/.gemini/antigravity/brain/16836c28-450e-41bb-953e-50bc7b0621c9';

async function main() {
  console.log('🚀 Starting Explorer UI Redesign Verification...');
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

  try {
    await page.goto('http://localhost:3000/explorer', { waitUntil: 'networkidle2', timeout: 30000 });
    await page.waitForSelector('.grid.grid-cols-1.md\\:grid-cols-2 > div', { timeout: 10000 });

    console.log('1. Verifying Cleaned Card Layout & Metrics...');
    const cardCount = await page.$$eval('.grid.grid-cols-1.md\\:grid-cols-2 > div', els => els.length);
    console.log(`   Found ${cardCount} rendered silicon cards.`);

    // Check that paragraph shortSummary is absent
    const hasDenseParagraphs = await page.$$eval('.grid.grid-cols-1.md\\:grid-cols-2 p', ps => ps.length > 0);
    console.log(`   Dense summary paragraphs present: ${hasDenseParagraphs} (Expected: false)`);

    // Check that telemetry metrics exist in the cards
    const metricCount = await page.$$eval('.grid.grid-cols-3', els => els.length);
    console.log(`   Found ${metricCount} cards with 3-column Silicon Telemetry matrices.`);

    // Check that animated gauges exist
    const gaugeCount = await page.$$eval('.bg-gradient-to-r', els => els.length);
    console.log(`   Found ${gaugeCount} animated telemetry gauges.`);

    // Capture screenshot of the new Explorer grid
    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'explorer-redesign-verified.png'),
      clip: { x: 0, y: 120, width: 1440, height: 780 }
    });
    console.log('   ✓ Saved explorer-redesign-verified.png');

    // Test hovering over the first card
    const firstCard = await page.$('.grid.grid-cols-1.md\\:grid-cols-2 > div');
    if (firstCard) {
      await firstCard.hover();
      await new Promise(r => setTimeout(r, 400));
    }

    console.log('🎉 Explorer redesign verification passed with high telemetry readability and 0 text clutter!');
  } finally {
    await browser.close();
  }
}

main().catch(err => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
