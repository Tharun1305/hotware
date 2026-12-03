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
  await page.evaluateOnNewDocument(() => {
    sessionStorage.setItem('hotware_intro_seen', 'true');
  });

  await page.setViewport({ width: 1440, height: 900 });

  console.log('Navigating to http://localhost:3000/...');
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 800));

  const artifactDir = path.resolve('C:/Users/Tharun Balaji/.gemini/antigravity/brain/16836c28-450e-41bb-953e-50bc7b0621c9');

  // Measure bounding rects
  const rects = await page.evaluate(() => {
    const nav = document.querySelector('header > div');
    const toggle = document.querySelector('header button[role="switch"]');
    const n = nav.getBoundingClientRect();
    const t = toggle.getBoundingClientRect();
    return {
      nav: { left: n.left, right: n.right, top: n.top, bottom: n.bottom, width: n.width, height: n.height },
      toggle: { left: t.left, right: t.right, top: t.top, bottom: t.bottom, width: t.width, height: t.height },
      rightMargin: n.right - t.right,
      topMargin: t.top - n.top,
      bottomMargin: n.bottom - t.bottom
    };
  });
  console.log('Bounding boxes & margins:', JSON.stringify(rects, null, 2));

  // Take high-resolution closeup screenshot of the right end of the navbar
  const cropPath = path.join(artifactDir, 'theme-toggle-fit-closeup.png');
  await page.screenshot({
    path: cropPath,
    clip: {
      x: Math.floor(rects.toggle.left - 60),
      y: Math.max(0, Math.floor(rects.nav.top - 10)),
      width: Math.ceil(rects.nav.right - rects.toggle.left + 80),
      height: Math.ceil(rects.nav.height + 20)
    }
  });
  console.log('Saved closeup screenshot to:', cropPath);

  // Full navbar screenshot
  const navPath = path.join(artifactDir, 'navbar-full-fit-verified.png');
  await page.screenshot({
    path: navPath,
    clip: {
      x: Math.floor(rects.nav.left - 20),
      y: Math.max(0, Math.floor(rects.nav.top - 10)),
      width: Math.ceil(rects.nav.width + 40),
      height: Math.ceil(rects.nav.height + 20)
    }
  });
  console.log('Saved full navbar screenshot to:', navPath);

  await browser.close();
  console.log('Done!');
})();
