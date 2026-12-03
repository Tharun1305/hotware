const puppeteer = require('puppeteer-core');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: true });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.evaluateOnNewDocument(() => {
    sessionStorage.setItem('hotware_intro_seen', 'true');
  });
  await page.goto('http://localhost:3000/prices', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 500));

  const btn = await page.$('#hw-ai-chatbot-button');
  const box = await btn.boundingBox();
  console.log('CPU Chip Button bounding box:', box);

  // Take close-up screenshot of CPU button
  await page.screenshot({
    path: 'scripts/cpu-button-verified.png',
    clip: {
      x: Math.max(0, Math.round(box.x - 20)),
      y: Math.max(0, Math.round(box.y - 20)),
      width: Math.round(box.width + 40),
      height: Math.round(box.height + 40)
    }
  });
  console.log('Saved scripts/cpu-button-verified.png');

  // Verify text content
  const text = await page.$eval('#hw-ai-chatbot-button', el => el.innerText.trim());
  console.log('Button text content:', JSON.stringify(text));

  await browser.close();
})();
