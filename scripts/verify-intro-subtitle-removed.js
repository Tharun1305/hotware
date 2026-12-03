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

  console.log('Navigating to http://localhost:3000/ to check intro animation...');
  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });

  // Wait 1.1s so it reaches stage 'liquidize' where the subtitle used to appear
  await new Promise(r => setTimeout(r, 1100));

  const introTextCheck = await page.evaluate(() => {
    const textFound = Array.from(document.querySelectorAll('*')).filter(el =>
      el.textContent && el.textContent.includes('Apple Liquid Glass Hardware Intelligence Platform')
    );
    return {
      subtitleElementCount: textFound.length
    };
  });
  console.log('Intro subtitle check:', introTextCheck);

  await page.screenshot({ path: 'scripts/intro-no-subtitle.png' });
  console.log('✓ Captured scripts/intro-no-subtitle.png');

  await browser.close();
  console.log('✓ Verification completed.');
}

verify().catch(console.error);
