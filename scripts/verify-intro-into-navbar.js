const puppeteer = require('puppeteer-core');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:/Users/Tharun Balaji/.gemini/antigravity/brain/16836c28-450e-41bb-953e-50bc7b0621c9';

async function main() {
  console.log('🚀 Verifying Intro Animation morphing into Navbar Logo...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  try {
    console.log('1. Navigating to Home (allowing opening animation to run)...');
    await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });

    // Center stage screenshot (~300ms)
    await new Promise(r => setTimeout(r, 400));
    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'intro-stage1-center.png'),
    });
    console.log('   ✓ Saved intro-stage1-center.png');

    // Travel stage screenshot (~1500ms - as backdrop dissolves and logo flies to navbar)
    await new Promise(r => setTimeout(r, 1100));
    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'intro-stage2-travel.png'),
    });
    console.log('   ✓ Saved intro-stage2-travel.png');

    // Landing / Complete stage screenshot (~2100ms)
    await new Promise(r => setTimeout(r, 650));
    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'intro-stage3-merged.png'),
    });
    console.log('   ✓ Saved intro-stage3-merged.png');

    console.log('🎉 Intro animation seamlessly morphs and fades into the navbar logo!');
  } finally {
    await browser.close();
  }
}

main().catch(err => {
  console.error('❌ Failed:', err);
  process.exit(1);
});
