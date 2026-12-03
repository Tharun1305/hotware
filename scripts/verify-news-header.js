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

  console.log('Navigating to http://localhost:3000/news...');
  await page.goto('http://localhost:3000/news', { waitUntil: 'networkidle2' });

  // Evaluate kicker text and badge elements
  const kickerInfo = await page.evaluate(() => {
    const main = document.querySelector('main');
    if (!main) return null;
    const allSpans = Array.from(main.querySelectorAll('span'));
    const hotwareSpans = allSpans.filter(s => s.textContent.trim() === 'HOTWARE');
    const siliconWire = allSpans.filter(s => s.textContent.includes('SILICON WIRE'));
    const telemetryNews = allSpans.filter(s => s.textContent.includes('TELEMETRY & FABRICATION'));

    return {
      hotwareSpanCount: hotwareSpans.length,
      hotwareClasses: hotwareSpans[0]?.className,
      hotwareParentClasses: hotwareSpans[0]?.parentElement?.className,
      siliconWireCount: siliconWire.length,
      telemetryNewsCount: telemetryNews.length
    };
  });

  console.log('Kicker info:', kickerInfo);

  await page.screenshot({ path: 'scripts/news-header-verified.png', clip: { x: 0, y: 0, width: 1440, height: 420 } });
  console.log('✓ Saved scripts/news-header-verified.png');

  await browser.close();
}

verify().catch(console.error);
