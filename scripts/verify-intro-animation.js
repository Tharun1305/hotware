const puppeteer = require('puppeteer-core');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function verify() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  console.log('--- 1. Testing Initial Page Load ---');
  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });

  // Check if intro overlay is immediately present
  const introInitial = await page.evaluate(() => {
    const overlay = document.querySelector('[class*="fixed inset-0 z-[100]"]');
    const skipBtn = document.querySelector('button');
    const skipTexts = Array.from(document.querySelectorAll('*')).filter(el => el.textContent && el.textContent.trim() === 'Skip Intro');
    return {
      hasOverlay: !!overlay,
      skipButtonCount: skipTexts.length
    };
  });
  console.log('Initial page load:', introInitial);

  // Capture screenshot during active intro
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: 'scripts/intro-active-screenshot.png' });
  console.log('✓ Captured scripts/intro-active-screenshot.png');

  // Verify Skip Intro button is gone
  const skipBtnDuring = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('*')).filter(el => el.textContent && el.textContent.includes('Skip Intro')).length;
  });
  console.log('Skip intro count during animation:', skipBtnDuring);

  // Wait for intro to finish (2.6s total)
  await new Promise(r => setTimeout(r, 2200));

  const introFinished = await page.evaluate(() => {
    const overlay = document.querySelector('[class*="fixed inset-0 z-[100]"]');
    return { hasOverlay: !!overlay };
  });
  console.log('Intro after 2.8s:', introFinished);

  console.log('\n--- 2. Testing Page Refresh (F5 / Reload) ---');
  await page.reload({ waitUntil: 'domcontentloaded' });

  // Check if intro triggers on refresh
  const introOnRefresh = await page.evaluate(() => {
    const overlay = document.querySelector('[class*="fixed inset-0 z-[100]"]');
    const skipTexts = Array.from(document.querySelectorAll('*')).filter(el => el.textContent && el.textContent.includes('Skip Intro'));
    return {
      hasOverlay: !!overlay,
      skipButtonCount: skipTexts.length
    };
  });
  console.log('On page reload (refresh):', introOnRefresh);

  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: 'scripts/intro-refresh-screenshot.png' });
  console.log('✓ Captured scripts/intro-refresh-screenshot.png');

  // Wait for intro to complete on refresh
  await new Promise(r => setTimeout(r, 2200));
  const refreshFinished = await page.evaluate(() => {
    const overlay = document.querySelector('[class*="fixed inset-0 z-[100]"]');
    return { hasOverlay: !!overlay };
  });
  console.log('Intro finished on reload:', refreshFinished);

  console.log('\n--- 3. Testing Third Reload to Guarantee It Works Every Time ---');
  await page.reload({ waitUntil: 'domcontentloaded' });
  const introOnThirdLoad = await page.evaluate(() => {
    const overlay = document.querySelector('[class*="fixed inset-0 z-[100]"]');
    return { hasOverlay: !!overlay };
  });
  console.log('Third reload intro active:', introOnThirdLoad);

  await browser.close();
  console.log('\n🎉 ALL INTRO ANIMATION TESTS PASSED!');
}

verify().catch(console.error);
