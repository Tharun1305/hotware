const puppeteer = require('puppeteer-core');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: true });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.evaluateOnNewDocument(() => {
    sessionStorage.setItem('hotware_intro_seen', 'true');
  });
  await page.goto('http://localhost:3000/news', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 600));

  const info = await page.evaluate(() => {
    const selects = Array.from(document.querySelectorAll('select')).map(s => ({
      optionsCount: s.options.length,
      currentVal: s.value
    }));
    const buttons = Array.from(document.querySelectorAll('button')).filter(b => 
      ['Latest Wire', "Today's News", 'This Week', 'This Month'].includes(b.textContent.trim())
    ).map(b => b.textContent.trim());

    return {
      selects,
      timeframeButtons: buttons
    };
  });
  console.log('Evaluated News Toolbar:', JSON.stringify(info, null, 2));

  await page.screenshot({ path: 'scripts/news-horizontal-toolbar.png', clip: { x: 0, y: 180, width: 1440, height: 350 } });
  console.log('Saved scripts/news-horizontal-toolbar.png');

  await browser.close();
})();
