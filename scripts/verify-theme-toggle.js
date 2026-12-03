const puppeteer = require('puppeteer-core');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:/Users/Tharun Balaji/.gemini/antigravity/brain/16836c28-450e-41bb-953e-50bc7b0621c9';

async function main() {
  console.log('🚀 Starting Theme Toggle Verification...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.evaluateOnNewDocument(() => {
    sessionStorage.setItem('hotware_intro_seen', 'true');
  });
  await page.setViewport({ width: 1280, height: 800 });

  try {
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle0', timeout: 30000 });
    await page.waitForSelector('header button[aria-label*="theme" i]', { timeout: 10000 });

    console.log('1. Checking Desktop Theme Toggle in Dark Mode...');
    const themeBtn = await page.$('header button[aria-label*="theme" i]');
    if (!themeBtn) {
      throw new Error('Theme toggle button not found in header');
    }

    const darkThemeAttr = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    console.log(`   Current theme: ${darkThemeAttr}`);

    // Screenshot navbar in Dark Mode
    const headerEl = await page.$('header');
    await headerEl.screenshot({
      path: path.join(ARTIFACT_DIR, 'navbar-theme-dark.png'),
    });
    console.log('   ✓ Saved navbar-theme-dark.png');

    console.log('2. Clicking Theme Toggle to switch to Light Mode...');
    await themeBtn.click();
    await new Promise(r => setTimeout(r, 600));

    const lightThemeAttr = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    console.log(`   New theme after toggle: ${lightThemeAttr}`);
    if (lightThemeAttr !== 'light') {
      throw new Error(`Expected theme 'light', got '${lightThemeAttr}'`);
    }

    // Screenshot navbar in Light Mode
    await headerEl.screenshot({
      path: path.join(ARTIFACT_DIR, 'navbar-theme-light.png'),
    });
    console.log('   ✓ Saved navbar-theme-light.png');

    console.log('3. Clicking Theme Toggle again to restore Dark Mode...');
    await themeBtn.click();
    await new Promise(r => setTimeout(r, 600));
    const restoredTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    console.log(`   Restored theme: ${restoredTheme}`);

    console.log('4. Checking Mobile Viewport Theme Toggle...');
    await page.setViewport({ width: 390, height: 844 });
    await new Promise(r => setTimeout(r, 400));
    const mobileThemeBtn = await page.$('header button[aria-label*="theme" i]');
    if (!mobileThemeBtn) {
      throw new Error('Theme toggle not visible in mobile viewport header');
    }

    await headerEl.screenshot({
      path: path.join(ARTIFACT_DIR, 'navbar-theme-mobile.png'),
    });
    console.log('   ✓ Saved navbar-theme-mobile.png');

    console.log('🎉 All Theme Toggle verifications passed successfully!');
  } finally {
    await browser.close();
  }
}

main().catch(err => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
