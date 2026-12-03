const puppeteer = require('puppeteer-core');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:/Users/Tharun Balaji/.gemini/antigravity/brain/16836c28-450e-41bb-953e-50bc7b0621c9';

async function main() {
  console.log('🚀 Testing HW-AI Separate Page Navigation...');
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
    console.log('1. Loading Explorer Page...');
    await page.goto('http://localhost:3000/explorer', { waitUntil: 'networkidle2' });

    console.log('2. Verifying HW-AI Trigger Button...');
    const btn = await page.waitForSelector('#hw-ai-chatbot-button', { timeout: 8000 });
    if (!btn) throw new Error('#hw-ai-chatbot-button not found');

    const href = await page.$eval('#hw-ai-chatbot-button', el => el.getAttribute('href'));
    console.log(`   ✓ Button links to: ${href}`);

    console.log('3. Clicking HW-AI button...');
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'networkidle2' }),
      btn.click()
    ]);

    const currentUrl = page.url();
    console.log(`   ✓ Navigated to: ${currentUrl}`);
    if (!currentUrl.includes('/advisor')) {
      throw new Error(`Expected URL to contain '/advisor', got ${currentUrl}`);
    }

    console.log('4. Verifying Advisor Terminal loaded on separate page...');
    await page.waitForSelector('input[placeholder*="Ask anything" i], input[type="text"]', { timeout: 8000 });

    // Verify floating button is hidden on /advisor
    const floatingOnAdvisor = await page.$('#hw-ai-chatbot-button');
    console.log(`   Floating button present on /advisor: ${Boolean(floatingOnAdvisor)} (Expected: false)`);
    if (floatingOnAdvisor) {
      throw new Error('Floating button should be hidden when already on /advisor');
    }

    // Capture screenshot of separate advisor page
    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'chatbot-separate-page.png'),
      clip: { x: 0, y: 0, width: 1440, height: 900 }
    });
    console.log('   ✓ Saved chatbot-separate-page.png');

    console.log('🎉 HW-AI Separate Page navigation test passed successfully!');
  } finally {
    await browser.close();
  }
}

main().catch(err => {
  console.error('❌ Failed:', err);
  process.exit(1);
});
