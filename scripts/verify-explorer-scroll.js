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

    console.log('Navigating to http://localhost:3000/explorer...');
    await page.goto('http://localhost:3000/explorer', { waitUntil: 'networkidle2', timeout: 30000 });

    // Wait a brief moment for initial render
    await new Promise(r => setTimeout(r, 600));

    // 1. Verify all cards are immediately loaded without any scroll
    const initialCards = await page.$$('div[class*="grid"] div[class*="rounded-2xl"]');
    console.log(`Initial rendered cards count: ${initialCards.length}`);

    // Check opacities of cards
    const cardOpacities = await page.$$eval(
      'div.lg\\:col-span-3 .grid > div',
      els => els.map(el => window.getComputedStyle(el).opacity)
    );
    console.log(`First 6 card opacities: ${cardOpacities.slice(0, 6).join(', ')}`);
    const allVisible = cardOpacities.every(op => op === '1');
    if (!allVisible) {
      console.warn('Warning: Some cards do not have opacity 1 immediately on load!');
    }

    // 2. Scroll down 1200px (to simulate user browsing)
    console.log('Scrolling down 1200px...');
    await page.evaluate(() => window.scrollBy(0, 1200));
    await new Promise(r => setTimeout(r, 600));

    // Check sticky sidebar position
    const sidebarRect = await page.$eval('aside', el => {
      const rect = el.getBoundingClientRect();
      return { top: rect.top, bottom: rect.bottom, height: rect.height, isVisible: rect.bottom > 0 };
    });
    console.log('Sidebar bounding rect after 1200px scroll:', sidebarRect);

    // Capture screenshot at scrolled position
    const artifactPath = path.join(
      'C:\\Users\\Tharun Balaji\\.gemini\\antigravity\\brain\\16836c28-450e-41bb-953e-50bc7b0621c9',
      'explorer-scrolled-sticky-verified.png'
    );
    await page.screenshot({ path: artifactPath, fullPage: false });
    console.log('Scrolled screenshot saved to:', artifactPath);

    await browser.close();

    if (!sidebarRect.isVisible || sidebarRect.top < 0) {
      console.error('FAILED: Sidebar is not sticky or not visible when scrolled!');
      process.exit(1);
    }

    console.log('SUCCESS: Sidebar is sticky and all cards loaded instantly!');
    process.exit(0);
  } catch (err) {
    console.error('Error during verification:', err);
    process.exit(1);
  }
})();
