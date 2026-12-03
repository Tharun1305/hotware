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

  // 1. Check top navbar links
  const topNavLinks = await page.$$eval('nav > a, nav > div > button', els =>
    els.map(el => el.textContent.replace(/\s+/g, ' ').trim())
  );
  console.log('Top Navbar Items:', topNavLinks);

  // 2. Check bottom-left chatbot button
  const chatbotBtn = await page.$('#hw-ai-chatbot-button');
  if (!chatbotBtn) {
    throw new Error('Chatbot button (#hw-ai-chatbot-button) not found!');
  }
  const btnRect = await chatbotBtn.boundingBox();
  console.log('Chatbot Button Bounding Box:', btnRect);

  // Take screenshot of page with closed chatbot button
  await page.screenshot({ path: 'scripts/chatbot-button-closed.png' });
  console.log('Saved scripts/chatbot-button-closed.png');

  // 3. Click chatbot button to open floating chat
  await chatbotBtn.click();
  await new Promise(r => setTimeout(r, 400));

  const chatDrawerExists = await page.$('input[placeholder*="Ask HW-AI"]');
  console.log('Chat Input Exists:', !!chatDrawerExists);

  // Take screenshot of page with opened floating chat
  await page.screenshot({ path: 'scripts/chatbot-drawer-open.png' });
  console.log('Saved scripts/chatbot-drawer-open.png');

  await browser.close();
}

verify().catch(err => {
  console.error('Verification failed:', err);
  process.exit(1);
});
