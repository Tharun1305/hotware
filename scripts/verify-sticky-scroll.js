const puppeteer = require('puppeteer-core');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function verify() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.evaluateOnNewDocument(() => {
    sessionStorage.setItem('hotware_intro_seen', 'true');
  });

  const routes = ['/', '/explorer', '/compare/cpu', '/prices', '/news', '/builder'];
  console.log('Testing Navigation Bar Following Across Routes on Scroll Down...\n');

  for (const route of routes) {
    await page.setViewport({ width: 1280, height: 800 });
    await page.goto(`http://localhost:3000${route}`, { waitUntil: 'networkidle2' });

    // Initial check
    const initial = await page.evaluate(() => {
      const h = document.querySelector('header');
      const r = h.getBoundingClientRect();
      return { top: r.top, height: r.height, isVisible: r.bottom > 0 };
    });

    // Scroll down 750px
    await page.evaluate(() => window.scrollTo(0, 750));
    await new Promise(r => setTimeout(r, 200));

    // Scrolled check
    const scrolled = await page.evaluate(() => {
      const h = document.querySelector('header');
      const r = h.getBoundingClientRect();
      const nav = h.querySelector('div.rounded-full');
      return {
        top: r.top,
        height: r.height,
        scrollY: window.scrollY,
        isStickyVisible: r.top === 0 && r.bottom > 0,
        isElevated: nav.className.includes('liquid-glass-elevated')
      };
    });

    console.log(`Route [${route}]:`);
    console.log(`  ✓ Initial: top=${initial.top}px, visible=${initial.isVisible}`);
    console.log(`  ✓ Scrolled (scrollY=${scrolled.scrollY}px): top=${scrolled.top}px, stickyFollows=${scrolled.isStickyVisible}, elevated=${scrolled.isElevated}`);

    if (!scrolled.isStickyVisible) {
      throw new Error(`Navigation bar failed to follow on scroll for route: ${route}`);
    }
  }

  // Take screenshot while scrolled down on home
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
  await page.evaluate(() => window.scrollTo(0, 900));
  await new Promise(r => setTimeout(r, 200));
  await page.screenshot({ path: 'scripts/navbar-following-live-scroll.png' });
  console.log('\n✓ Saved live proof screenshot to scripts/navbar-following-live-scroll.png');

  await browser.close();
  console.log('\n🎉 ALL ROUTES VERIFIED: Navigation bar follows perfectly throughout all pages and scroll down!');
}

verify().catch(err => {
  console.error('Sticky navigation verification failed:', err);
  process.exit(1);
});
