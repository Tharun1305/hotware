const puppeteer = require('puppeteer-core');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: true });
  
  // 1. Desktop test
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.evaluateOnNewDocument(() => {
    sessionStorage.setItem('hotware_intro_seen', 'true');
  });
  await page.goto('http://localhost:3000/prices', { waitUntil: 'networkidle2' });
  
  // Click chatbot button
  await page.click('#hw-ai-chatbot-button');
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: 'scripts/chatbot-desktop-open.png' });

  // 2. Mobile test
  const mobilePage = await browser.newPage();
  await mobilePage.setViewport({ width: 390, height: 844 });
  await mobilePage.evaluateOnNewDocument(() => {
    sessionStorage.setItem('hotware_intro_seen', 'true');
  });
  await mobilePage.goto('http://localhost:3000/prices', { waitUntil: 'networkidle2' });
  await mobilePage.click('#hw-ai-chatbot-button');
  await new Promise(r => setTimeout(r, 400));
  await mobilePage.screenshot({ path: 'scripts/chatbot-mobile-open.png' });

  await browser.close();
  console.log('Screenshots captured');
})();
