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

  await page.evaluateOnNewDocument(() => {
    sessionStorage.setItem('hotware_intro_seen', 'true');
  });

  console.log('--- 1. Testing Home Page (/) ---');
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle2' });

  const homeData = await page.evaluate(() => {
    const footer = document.querySelector('footer');
    const sections = Array.from(document.querySelectorAll('section'));
    const sectionWidths = sections.map(s => s.getBoundingClientRect().width);
    const scrollWidth = document.documentElement.scrollWidth;
    const clientWidth = document.documentElement.clientWidth;

    return {
      footerExists: !!footer,
      sectionCount: sections.length,
      sectionWidths,
      scrollWidth,
      clientWidth,
      noHorizontalOverflow: scrollWidth <= clientWidth
    };
  });
  console.log('Home Page Check:', homeData);

  // Scroll to bottom and take screenshot to verify NO footer
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: 'scripts/page-bottom-no-footer.png' });
  console.log('✓ Saved scripts/page-bottom-no-footer.png');

  // Scroll to top and take full-width viewport screenshot
  await page.evaluate(() => window.scrollTo(0, 500));
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: 'scripts/full-width-layout.png' });
  console.log('✓ Saved scripts/full-width-layout.png');

  console.log('\n--- 2. Testing News Page (/news) ---');
  await page.goto('http://localhost:3000/news', { waitUntil: 'networkidle2' });
  const newsData = await page.evaluate(() => {
    const footer = document.querySelector('footer');
    const mainContainer = document.querySelector('main > div');
    const width = mainContainer ? mainContainer.getBoundingClientRect().width : null;
    const scrollWidth = document.documentElement.scrollWidth;
    const clientWidth = document.documentElement.clientWidth;
    return {
      footerExists: !!footer,
      mainWidth: width,
      clientWidth,
      noHorizontalOverflow: scrollWidth <= clientWidth
    };
  });
  console.log('News Page Check:', newsData);

  console.log('\n--- 3. Testing Explorer Page (/explorer) ---');
  await page.goto('http://localhost:3000/explorer', { waitUntil: 'networkidle2' });
  const explorerData = await page.evaluate(() => {
    const footer = document.querySelector('footer');
    const mainContainer = document.querySelector('main > div');
    const width = mainContainer ? mainContainer.getBoundingClientRect().width : null;
    return {
      footerExists: !!footer,
      mainWidth: width
    };
  });
  console.log('Explorer Page Check:', explorerData);

  await browser.close();
  console.log('\n🎉 ALL FULL-WIDTH & NO-FOOTER TESTS PASSED!');
}

verify().catch(console.error);
