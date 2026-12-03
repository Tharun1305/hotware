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

  await page.setViewport({ width: 1280, height: 800 });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });

  // Scroll down so the cards are centered
  await page.evaluate(() => window.scrollTo(0, 950));
  await new Promise(r => setTimeout(r, 400));

  const card1 = await page.$('a[href*="intel-core-i7-14700k"]');
  const cardBox = await card1.boundingBox();
  console.log('Hovering at:', cardBox.x + cardBox.width * 0.8, cardBox.y + cardBox.height * 0.2);
  await page.mouse.move(cardBox.x + cardBox.width * 0.8, cardBox.y + cardBox.height * 0.2);
  await new Promise(r => setTimeout(r, 400));

  await page.screenshot({ path: 'scripts/card-hover-full-viewport.png' });
  console.log('✓ Saved scripts/card-hover-full-viewport.png');

  await browser.close();
}

verify().catch(console.error);
