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

    console.log('Capturing Home Page...');
    await page.goto('http://localhost:3000/', { waitUntil: 'networkidle2', timeout: 30000 });
    await new Promise(r => setTimeout(r, 1200));

    const homeArtifact = path.join(
      'C:\\Users\\Tharun Balaji\\.gemini\\antigravity\\brain\\16836c28-450e-41bb-953e-50bc7b0621c9',
      'homepage-10-out-of-10.png'
    );
    await page.screenshot({ path: homeArtifact, fullPage: false });
    console.log('Homepage screenshot saved to:', homeArtifact);

    await browser.close();
    process.exit(0);
  } catch (err) {
    console.error('Error during verification:', err);
    process.exit(1);
  }
})();
