const puppeteer = require('puppeteer-core');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: true });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });
  await page.evaluateOnNewDocument(() => {
    sessionStorage.setItem('hotware_intro_seen', 'true');
  });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
  
  // Open modules dropdown
  await page.click('nav > div > button');
  await new Promise(r => setTimeout(r, 300));

  const panelRect = await page.evaluate(() => {
    const panel = document.querySelector('nav div.liquid-glass-elevated');
    const r = panel.getBoundingClientRect();
    const items = Array.from(document.querySelectorAll('nav div.liquid-glass-elevated a'));
    const thirdItem = items[2].getBoundingClientRect();
    const divider = document.querySelector('nav div.liquid-glass-elevated .border-t');
    return {
      x: Math.round(r.x),
      y: Math.round(r.y),
      width: Math.round(r.width),
      height: Math.round(r.height),
      thirdItemBottomRelToContainer: thirdItem.bottom - r.y - 8,
      dividerTopRelToContainer: divider ? divider.getBoundingClientRect().top - r.y - 8 : null
    };
  });
  console.log('Panel info:', JSON.stringify(panelRect, null, 2));

  // Take full panel screenshot
  await page.screenshot({
    path: 'scripts/dropdown-exact-initial.png',
    clip: {
      x: Math.max(0, panelRect.x - 20),
      y: Math.max(0, panelRect.y - 45),
      width: panelRect.width + 40,
      height: panelRect.height + 60
    }
  });

  // Scroll down
  await page.evaluate(() => {
    const scrollContainer = document.querySelector('nav div.liquid-glass-elevated .overflow-y-auto');
    if (scrollContainer) scrollContainer.scrollTop = 120;
  });
  await new Promise(r => setTimeout(r, 200));

  await page.screenshot({
    path: 'scripts/dropdown-exact-scrolled.png',
    clip: {
      x: Math.max(0, panelRect.x - 20),
      y: Math.max(0, panelRect.y - 45),
      width: panelRect.width + 40,
      height: panelRect.height + 60
    }
  });

  await browser.close();
  console.log('Done');
})();
