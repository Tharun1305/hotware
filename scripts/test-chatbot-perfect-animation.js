const puppeteer = require('puppeteer-core');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: true });

  // 1. Desktop Test
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.evaluateOnNewDocument(() => {
    sessionStorage.setItem('hotware_intro_seen', 'true');
  });
  await page.goto('http://localhost:3000/prices', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 400));

  // Verify initial state: trigger button exists, chatbot window does not
  let triggerBtn = await page.$('#hw-ai-chatbot-button');
  console.log('1. Initial: Trigger button visible:', !!triggerBtn);
  
  // Open chatbot
  await triggerBtn.click();
  await new Promise(r => setTimeout(r, 450)); // let spring animation complete

  // Verify open state:
  const chatbotWindow = await page.$('div[key="chatbot-window"], .origin-bottom-left');
  const backdrop = await page.$('.fixed.inset-0.bg-black\\/45');
  const triggerBtnAfterOpen = await page.$('#hw-ai-chatbot-button');

  console.log('2. Open: Chatbot window rendered:', !!chatbotWindow);
  console.log('3. Open: Backdrop rendered:', !!backdrop);
  console.log('4. Open: Trigger button hidden (no duplicate overlap):', !triggerBtnAfterOpen);

  await page.screenshot({ path: 'scripts/chatbot-desktop-perfect-open.png' });

  // Test closing via Escape key
  await page.keyboard.press('Escape');
  await new Promise(r => setTimeout(r, 400));

  const triggerAfterEsc = await page.$('#hw-ai-chatbot-button');
  const windowAfterEsc = await page.$('.origin-bottom-left');
  console.log('5. Close via Esc: Window closed:', !windowAfterEsc);
  console.log('6. Close via Esc: Trigger button smoothly restored:', !!triggerAfterEsc);

  // Test reopening and closing via backdrop click
  await triggerAfterEsc.click();
  await new Promise(r => setTimeout(r, 400));
  
  // Click backdrop at top right (outside chatbot)
  await page.mouse.click(1200, 200);
  await new Promise(r => setTimeout(r, 400));

  const windowAfterBackdrop = await page.$('.origin-bottom-left');
  console.log('7. Close via Backdrop: Window closed:', !windowAfterBackdrop);

  // 2. Mobile Test (iPhone 14 viewport: 390x844)
  const mobilePage = await browser.newPage();
  await mobilePage.setViewport({ width: 390, height: 844 });
  await mobilePage.evaluateOnNewDocument(() => {
    sessionStorage.setItem('hotware_intro_seen', 'true');
  });
  await mobilePage.goto('http://localhost:3000/prices', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 400));

  const mobileTrigger = await mobilePage.$('#hw-ai-chatbot-button');
  await mobileTrigger.click();
  await new Promise(r => setTimeout(r, 450));

  // Check mobile bounding box of input and window
  const mobileInputBox = await mobilePage.evaluate(() => {
    const input = document.querySelector('input[placeholder*="Ask HW-AI"]');
    const sendBtn = document.querySelector('button[aria-label="Send query"]');
    const windowEl = document.querySelector('.origin-bottom-left');
    if (!input || !sendBtn || !windowEl) return null;
    const ir = input.getBoundingClientRect();
    const wr = windowEl.getBoundingClientRect();
    return {
      window: { top: wr.top, bottom: wr.bottom, height: wr.height, width: wr.width },
      input: { top: ir.top, bottom: ir.bottom, height: ir.height, width: ir.width },
      viewportHeight: window.innerHeight,
      isInputFullyVisible: ir.bottom <= window.innerHeight && ir.top >= 0
    };
  });
  console.log('8. Mobile Input Geometrics:', JSON.stringify(mobileInputBox, null, 2));

  await mobilePage.screenshot({ path: 'scripts/chatbot-mobile-perfect-open.png' });

  await browser.close();
  console.log('All tests completed successfully!');
})();
