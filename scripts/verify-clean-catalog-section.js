const puppeteer = require('puppeteer-core');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:/Users/Tharun Balaji/.gemini/antigravity/brain/16836c28-450e-41bb-953e-50bc7b0621c9';

async function main() {
  console.log('🚀 Checking Cleaned Section // 02 Portal...');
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
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });

    // Look for the "Click to Explore More" button
    const exploreBtn = await page.evaluate(() => {
      const a = Array.from(document.querySelectorAll('a')).find(el => 
        el.textContent && el.textContent.includes('Click to Explore More')
      );
      return a ? { text: a.textContent.trim(), href: a.getAttribute('href') } : null;
    });

    console.log('   "Click to Explore More" button:', exploreBtn);
    if (!exploreBtn || exploreBtn.href !== '/explorer') {
      throw new Error(`Expected "Click to Explore More" button pointing to /explorer`);
    }

    // Scroll to Section 02
    await page.evaluate(() => {
      const sec = Array.from(document.querySelectorAll('section')).find(s => 
        s.textContent && s.textContent.includes('SECTION // 02')
      );
      if (sec) sec.scrollIntoView({ behavior: 'instant', block: 'center' });
    });
    await new Promise(r => setTimeout(r, 600));

    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'clean-catalog-section.png'),
    });
    console.log('   ✓ Saved clean-catalog-section.png');

    console.log('🎉 Cleaned Section // 02 portal verified successfully!');
  } finally {
    await browser.close();
  }
}

main().catch(err => {
  console.error('❌ Failed:', err);
  process.exit(1);
});
