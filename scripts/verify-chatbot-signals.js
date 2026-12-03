const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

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

  // Wait for the button
  await page.waitForSelector('#hw-ai-chatbot-button', { visible: true });
  await new Promise(r => setTimeout(r, 1000));

  const artifactDir = path.resolve('C:/Users/Tharun Balaji/.gemini/antigravity/brain/16836c28-450e-41bb-953e-50bc7b0621c9');
  
  // Capture top-right region specifically where the button and its signal traces are
  const buttonBox = await page.$eval('#hw-ai-chatbot-button', el => {
    const rect = el.getBoundingClientRect();
    return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
  });
  console.log('Button Box:', buttonBox);

  // Take screenshot of top-right corner with margin for signal traces
  const cropPath = path.join(artifactDir, 'chatbot-cpu-signals-closeup.png');
  await page.screenshot({
    path: cropPath,
    clip: {
      x: Math.max(0, Math.floor(buttonBox.x - 50)),
      y: 0,
      width: Math.min(1440, Math.ceil(1440 - (buttonBox.x - 50))),
      height: 100
    }
  });
  console.log('Saved closeup screenshot to:', cropPath);

  // Take full top navbar + chatbot screenshot
  const fullPath = path.join(artifactDir, 'chatbot-top-right-verified.png');
  await page.screenshot({
    path: fullPath,
    clip: {
      x: 0,
      y: 0,
      width: 1440,
      height: 120
    }
  });
  console.log('Saved full viewport top screenshot to:', fullPath);

  await browser.close();
  console.log('Done!');
})();
