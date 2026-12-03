const puppeteer = require('puppeteer-core');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  // Expose function to detect hotware:intro-complete event
  let introCompletedAt = null;
  await page.exposeFunction('onIntroComplete', () => {
    introCompletedAt = Date.now();
    console.log('Event hotware:intro-complete received!');
  });

  await page.evaluateOnNewDocument(() => {
    window.addEventListener('hotware:intro-complete', () => {
      window.onIntroComplete();
    });
  });

  console.log('Navigating to http://localhost:3000/ ...');
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle2' });

  // Check at 400ms: during intro center
  await new Promise(r => setTimeout(r, 400));
  const opacityStart = await page.$eval('#hotware-navbar-logo', el => window.getComputedStyle(el).opacity);
  console.log(`Navbar logo opacity during intro center (400ms): ${opacityStart}`);

  // Check at 1400ms: during travel
  await new Promise(r => setTimeout(r, 1000));
  const opacityTravel = await page.$eval('#hotware-navbar-logo', el => window.getComputedStyle(el).opacity);
  console.log(`Navbar logo opacity during travel (1400ms): ${opacityTravel}`);

  // Wait until 2200ms (after arrival at 1800ms)
  await new Promise(r => setTimeout(r, 900));

  const statusAfterArrival = await page.evaluate(() => {
    const navLogo = document.getElementById('hotware-navbar-logo');
    const introElement = document.querySelector('[class*="z-[100]"]');
    const navLogoComputed = navLogo ? window.getComputedStyle(navLogo) : null;
    const introSeen = sessionStorage.getItem('hotware_intro_seen');

    return {
      navLogoOpacity: navLogoComputed ? navLogoComputed.opacity : null,
      navLogoTransform: navLogoComputed ? navLogoComputed.transform : null,
      introElementFoundInDOM: introElement !== null,
      introSeen: introSeen
    };
  });

  console.log('Status after arrival at logo place:', JSON.stringify(statusAfterArrival, null, 2));

  const artifactDir = path.resolve('C:/Users/Tharun Balaji/.gemini/antigravity/brain/16836c28-450e-41bb-953e-50bc7b0621c9');
  const screenshotPath = path.join(artifactDir, 'navbar-logo-clean-handover.png');
  await page.screenshot({
    path: screenshotPath,
    clip: { x: 0, y: 0, width: 1440, height: 100 }
  });
  console.log('Saved clean handover screenshot to:', screenshotPath);

  await browser.close();
  console.log('Done verification!');
})();
