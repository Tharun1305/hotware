const puppeteer = require('puppeteer-core');
const path = require('path');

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

  await page.setViewport({ width: 1440, height: 1000 });

  console.log('Navigating to http://localhost:3000/explorer...');
  await page.goto('http://localhost:3000/explorer', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1200));

  // Find a laptop card (or first card) to check the points
  const cardData = await page.evaluate(() => {
    // Look for cards
    const cards = Array.from(document.querySelectorAll('div.contain-paint'));
    const metrics = [];
    let targetCardIndex = 0;

    // Check if any card has laptop specs or metrics
    cards.forEach((card, idx) => {
      const dots = card.querySelectorAll('.animate-dot-breathe, .animate-dot-breathe-delayed, .animate-dot-breathe-slow');
      if (dots.length > 0) {
        const textLines = Array.from(card.querySelectorAll('.font-mono')).map(el => el.textContent.trim());
        metrics.push({ index: idx, dotsCount: dots.length, textLines: textLines.slice(0, 8) });
      }
    });

    return { totalCards: cards.length, metrics };
  });

  console.log('Telemetry spec points detected:', JSON.stringify(cardData, null, 2));

  const artifactDir = path.resolve('C:/Users/Tharun Balaji/.gemini/antigravity/brain/16836c28-450e-41bb-953e-50bc7b0621c9');

  // Take screenshot of explorer grid showing multiple cards
  const gridScreenshotPath = path.join(artifactDir, 'explorer-cards-points-verified.png');
  await page.screenshot({
    path: gridScreenshotPath,
    clip: { x: 100, y: 150, width: 1240, height: 600 }
  });
  console.log('Saved grid screenshot to:', gridScreenshotPath);

  // Take closeup screenshot of the first hardware card
  const firstCard = await page.$('div.contain-paint');
  if (firstCard) {
    const box = await firstCard.boundingBox();
    if (box) {
      const closeupPath = path.join(artifactDir, 'explorer-card-points-closeup.png');
      await page.screenshot({
        path: closeupPath,
        clip: {
          x: Math.max(0, box.x - 10),
          y: Math.max(0, box.y - 10),
          width: box.width + 20,
          height: box.height + 20
        }
      });
      console.log('Saved closeup screenshot to:', closeupPath);
    }
  }

  // Also select Laptop filter to view the exact laptop card from user screenshot
  try {
    const laptopTab = await page.$('button[data-filter="laptops"], button:has-text("Laptops")');
    // or evaluate click on laptop filter
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const laptopBtn = buttons.find(b => b.textContent && b.textContent.toLowerCase().includes('laptop'));
      if (laptopBtn) laptopBtn.click();
    });
    await new Promise(r => setTimeout(r, 800));

    const laptopCard = await page.$('div.contain-paint');
    if (laptopCard) {
      const box = await laptopCard.boundingBox();
      if (box) {
        const laptopCloseupPath = path.join(artifactDir, 'explorer-laptop-points-closeup.png');
        await page.screenshot({
          path: laptopCloseupPath,
          clip: {
            x: Math.max(0, box.x - 10),
            y: Math.max(0, box.y - 10),
            width: box.width + 20,
            height: box.height + 20
          }
        });
        console.log('Saved laptop closeup screenshot to:', laptopCloseupPath);
      }
    }
  } catch (err) {
    console.log('Filter click error:', err.message);
  }

  await browser.close();
  console.log('Done verification!');
})();
