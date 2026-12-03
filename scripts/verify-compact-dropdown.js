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

  const getMetrics = () => {
    const navDiv = document.querySelector('header > div');
    const header = document.querySelector('header');
    const panel = document.querySelector('nav div.relative div.liquid-glass-elevated');
    const hR = header.getBoundingClientRect();
    const nR = navDiv.getBoundingClientRect();
    const pR = panel ? panel.getBoundingClientRect() : null;
    return {
      header: { y: hR.y, height: hR.height, width: hR.width },
      nav: { y: nR.y, height: nR.height, width: nR.width },
      panel: pR ? { y: pR.y, height: pR.height, width: pR.width } : null
    };
  };

  const before = await page.evaluate(getMetrics);
  console.log('BEFORE OPEN:', before);

  const modulesBtn = await page.$('nav > div > button');
  await modulesBtn.click();
  await new Promise(r => setTimeout(r, 200));

  const after = await page.evaluate(getMetrics);
  console.log('AFTER OPEN (FINAL):', after);

  await page.screenshot({ path: 'C:/Users/Tharun Balaji/.gemini/antigravity/brain/16836c28-450e-41bb-953e-50bc7b0621c9/modules-box-no-lines.png', clip: { x: 500, y: 0, width: 780, height: 350 } });

  await browser.close();
}

verify().catch(console.error);
