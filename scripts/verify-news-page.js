const puppeteer = require('puppeteer-core');
const path = require('path');

(async () => {
  try {
    const browser = await puppeteer.launch({
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });

    console.log('Navigating to http://localhost:3000/news...');
    await page.goto('http://localhost:3000/news', { waitUntil: 'networkidle2', timeout: 30000 });

    await new Promise(r => setTimeout(r, 1500));

    // Check if the search input exists
    const searchInputs = await page.$$('input[placeholder*="Search headline"]');
    console.log('Search input count:', searchInputs.length);

    // Check if AUTHORIZED WIRE ARCHIVE text exists
    const pageText = await page.evaluate(() => document.body.innerText);
    const hasWireArchive = pageText.includes('AUTHORIZED WIRE ARCHIVE');
    console.log('Has AUTHORIZED WIRE ARCHIVE:', hasWireArchive);

    const artifactPath = path.join(
      'C:\\Users\\Tharun Balaji\\.gemini\\antigravity\\brain\\16836c28-450e-41bb-953e-50bc7b0621c9',
      'news-page-verified.png'
    );

    await page.screenshot({ path: artifactPath, fullPage: false });
    console.log('Screenshot saved to:', artifactPath);

    await browser.close();

    if (searchInputs.length > 0 || hasWireArchive) {
      console.error('FAILED: One or both elements are still present on the page!');
      process.exit(1);
    }

    console.log('SUCCESS: Both elements have been cleanly removed!');
    process.exit(0);
  } catch (err) {
    console.error('Error during verification:', err);
    process.exit(1);
  }
})();
