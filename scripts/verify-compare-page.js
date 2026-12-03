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

    console.log('Navigating to http://localhost:3000/compare...');
    await page.goto('http://localhost:3000/compare', { waitUntil: 'networkidle2', timeout: 30000 });

    // Wait a brief moment for animations to settle
    await new Promise(r => setTimeout(r, 1500));

    const artifactPath = path.join(
      'C:\\Users\\Tharun Balaji\\.gemini\\antigravity\\brain\\16836c28-450e-41bb-953e-50bc7b0621c9',
      'compare-page-verified.png'
    );

    await page.screenshot({ path: artifactPath, fullPage: true });
    console.log('Screenshot saved to:', artifactPath);

    const hasCards = await page.$$eval('h2', h2s => h2s.map(h => h.innerText));
    console.log('Page H2s:', hasCards);

    const hasShowdowns = await page.$$eval('h4', h4s => h4s.map(h => h.innerText));
    console.log('Page H4s (Showdowns):', hasShowdowns);

    await browser.close();
    process.exit(0);
  } catch (err) {
    console.error('Error during verification:', err);
    process.exit(1);
  }
})();
