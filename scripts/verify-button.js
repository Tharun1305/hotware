const puppeteer = require('puppeteer-core');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: true });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.evaluateOnNewDocument(() => {
    sessionStorage.setItem('hotware_test_bypass', 'true');
  });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 400));
  
  const btn = await page.$('#hw-ai-chatbot-button');
  const box = await btn.boundingBox();
  console.log('Button box:', JSON.stringify(box));
  
  await page.screenshot({ path: 'scripts/small_hw_ai_button.png', clip: { x: 10, y: 830, width: 160, height: 60 } });
  await browser.close();
  console.log('Screenshot captured successfully!');
})();
