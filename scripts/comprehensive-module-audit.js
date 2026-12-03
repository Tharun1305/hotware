const puppeteer = require('puppeteer-core');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:3000';

async function runModuleAudit() {
  console.log('================================================================');
  console.log('HOTWARE COMPLETE MODULE-BY-MODULE AUDIT & INTERACTION TESTING');
  console.log(`Target: ${BASE_URL}`);
  console.log('================================================================\n');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  // Bypass intro overlay if set in session
  await page.evaluateOnNewDocument(() => {
    sessionStorage.setItem('hotware_intro_seen', 'true');
  });

  const moduleResults = {};
  const consoleErrors = [];

  page.on('console', msg => {
    if (msg.type() === 'error') {
      const text = msg.text();
      if (!text.includes('Failed to load resource') && !text.includes('ECONNREFUSED')) {
        consoleErrors.push(text);
      }
    }
  });

  page.on('pageerror', err => {
    consoleErrors.push(`Uncaught Page Exception: ${err.message}`);
  });

  async function recordResult(moduleName, testFn) {
    process.stdout.write(`Testing [${moduleName}]... `);
    try {
      await testFn();
      console.log('✅ PASS');
      moduleResults[moduleName] = { status: 'PASS', details: 'All functional assertions verified.' };
    } catch (err) {
      console.log(`❌ FAIL: ${err.message}`);
      moduleResults[moduleName] = { status: 'FAIL', error: err.message };
    }
  }

  try {
    // 1. HOME MODULE (/)
    await recordResult('Home Page', async () => {
      await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle2', timeout: 15000 });
      await page.waitForSelector('h1', { timeout: 5000 });
      const h1Text = await page.$eval('h1', el => el.textContent.trim());
      if (!h1Text) throw new Error('Home hero title missing');

      // Verify theme toggle works without crashing
      const themeToggle = await page.$('button[aria-label*="theme" i], button[title*="theme" i]');
      if (themeToggle) {
        await themeToggle.click();
        await new Promise(r => setTimeout(r, 200));
        await themeToggle.click(); // restore
      }
    });

    // 2. UNIVERSAL SEARCH (Header & Keyboard shortcut)
    await recordResult('Universal Search', async () => {
      await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle2' });
      // Trigger Ctrl+K
      await page.keyboard.down('Control');
      await page.keyboard.press('KeyK');
      await page.keyboard.up('Control');
      await new Promise(r => setTimeout(r, 500));

      const searchInput = await page.$('input[placeholder*="Search" i]');
      if (!searchInput) throw new Error('Search modal input did not appear on Ctrl+K');

      await searchInput.type('rtx 4090', { delay: 30 });
      await new Promise(r => setTimeout(r, 600));

      // Check results
      const results = await page.$$('a[href*="/product/"]');
      if (results.length === 0) throw new Error('Search for "rtx 4090" returned 0 product results');

      // Dismiss search with Escape
      await page.keyboard.press('Escape');
      await new Promise(r => setTimeout(r, 300));
    });

    // 3. HARDWARE EXPLORER (/explorer)
    await recordResult('Hardware Explorer', async () => {
      await page.goto(`${BASE_URL}/explorer`, { waitUntil: 'networkidle2' });
      await page.waitForSelector('input[placeholder*="Search" i], button, .product-card', { timeout: 8000 });

      // Verify product cards rendered
      const productCards = await page.$$('a[href*="/product/"]');
      if (productCards.length === 0) throw new Error('Explorer rendered 0 product cards');

      // Test category pill click
      const categoryPills = await page.$$('button');
      for (const pill of categoryPills) {
        const text = await page.evaluate(el => el.textContent, pill);
        if (text && (text.includes('GPU') || text.includes('Graphics'))) {
          await pill.click();
          break;
        }
      }
      await new Promise(r => setTimeout(r, 500));
    });

    // 4. CPU COMPARISON (/compare/cpu)
    await recordResult('CPU Comparison & Explorer', async () => {
      await page.goto(`${BASE_URL}/compare/cpu`, { waitUntil: 'networkidle2' });
      await page.waitForSelector('input[placeholder*="Search" i], button', { timeout: 8000 });

      // Verify search bar or quick add pills exist
      const searchInputs = await page.$$('input[placeholder*="Search" i]');
      const buttons = await page.$$('button');
      if (searchInputs.length === 0 && buttons.length === 0) {
        throw new Error('CPU comparison product selectors not found');
      }

      // Verify architectural comparison matrix
      const bodyText = await page.evaluate(() => document.body.innerText);
      if (!bodyText.includes('Total Cores') && !bodyText.includes('Clock') && !bodyText.includes('Cache')) {
        throw new Error('Comparison architectural matrix rows not found');
      }
    });

    // 5. GPU COMPARISON (/compare/gpu)
    await recordResult('GPU Comparison', async () => {
      await page.goto(`${BASE_URL}/compare/gpu`, { waitUntil: 'networkidle2' });
      await page.waitForSelector('body', { timeout: 8000 });
      const pageText = await page.evaluate(() => document.body.innerText);
      if (!pageText.includes('GPU') && !pageText.includes('Graphics') && !pageText.includes('RTX')) {
        throw new Error('GPU comparison page missing GPU content');
      }
    });

    // 6. LAPTOP COMPARISON (/compare/laptop)
    await recordResult('Laptop Comparison', async () => {
      await page.goto(`${BASE_URL}/compare/laptop`, { waitUntil: 'networkidle2' });
      await page.waitForSelector('body', { timeout: 8000 });
      const pageText = await page.evaluate(() => document.body.innerText);
      if (!pageText.includes('Laptop') && !pageText.includes('TGP') && !pageText.includes('Display')) {
        throw new Error('Laptop comparison page missing Laptop content');
      }
    });

    // 7. PRODUCT DETAILS - CPU (/product/intel-core-i9-14900k)
    await recordResult('Product Details: Intel CPU', async () => {
      await page.goto(`${BASE_URL}/product/intel-core-i9-14900k`, { waitUntil: 'networkidle2' });
      await page.waitForSelector('h1', { timeout: 8000 });
      const title = await page.$eval('h1', el => el.textContent);
      if (!title.includes('14900K')) throw new Error(`Expected i9-14900K product title, got: ${title}`);

      // Verify specs table exists
      const bodyText = await page.evaluate(() => document.body.innerText);
      if (!bodyText.includes('Socket') && !bodyText.includes('LGA1700')) {
        throw new Error('Missing CPU socket specification on details page');
      }

      // Verify verified benchmark score present
      if (!bodyText.includes('Cinebench') && !bodyText.includes('Benchmark') && !bodyText.includes('PassMark')) {
        throw new Error('Missing verified benchmark data on CPU product details page');
      }
    });

    // 8. PRODUCT DETAILS - GPU (/product/nvidia-geforce-rtx-4090-desktop)
    await recordResult('Product Details: NVIDIA GPU', async () => {
      await page.goto(`${BASE_URL}/product/nvidia-geforce-rtx-4090-desktop`, { waitUntil: 'networkidle2' });
      await page.waitForSelector('h1', { timeout: 8000 });
      const title = await page.$eval('h1', el => el.textContent);
      if (!title.includes('4090')) throw new Error(`Expected RTX 4090 product title, got: ${title}`);

      const bodyText = await page.evaluate(() => document.body.innerText);
      if (!bodyText.includes('24') && !bodyText.includes('VRAM') && !bodyText.includes('GDDR6X')) {
        throw new Error('Missing VRAM specification on RTX 4090 product page');
      }
    });

    // 9. PRODUCT DETAILS - AMD RYZEN (/product/amd-ryzen-7-7800x3d)
    await recordResult('Product Details: AMD Ryzen 3D V-Cache', async () => {
      await page.goto(`${BASE_URL}/product/amd-ryzen-7-7800x3d`, { waitUntil: 'networkidle2' });
      await page.waitForSelector('h1', { timeout: 8000 });
      const title = await page.$eval('h1', el => el.textContent);
      if (!title.includes('7800X3D')) throw new Error(`Expected 7800X3D title, got: ${title}`);

      const bodyText = await page.evaluate(() => document.body.innerText);
      if (!bodyText.includes('AM5') && !bodyText.includes('Zen 4')) {
        throw new Error('Missing AM5 socket or Zen 4 architecture on 7800X3D page');
      }
    });

    // 10. PRICES & PRICE INTELLIGENCE (/prices)
    await recordResult('Prices and Price History', async () => {
      await page.goto(`${BASE_URL}/prices`, { waitUntil: 'networkidle2' });
      await page.waitForSelector('h1, h2', { timeout: 8000 });

      // Verify time range selectors (7D, 30D, 3M, 6M, 1Y)
      const buttons = await page.$$eval('button', els => els.map(e => e.textContent.trim()));
      const hasTimeRanges = ['7D', '30D', '3M', '1Y'].every(t => buttons.includes(t));
      if (!hasTimeRanges) throw new Error('Missing interactive time range buttons on Prices page');

      // Verify price chart / SVG
      const chartSvg = await page.$('svg.recharts-surface, .recharts-responsive-container, svg');
      if (!chartSvg) throw new Error('Price history chart SVG not rendered');
    });

    // 11. PC BUILDER (/builder)
    await recordResult('PC Builder Compatibility Engine', async () => {
      await page.goto(`${BASE_URL}/builder`, { waitUntil: 'networkidle2' });
      await page.waitForSelector('h1, h2, button', { timeout: 8000 });

      const pageText = await page.evaluate(() => document.body.innerText);
      if (!pageText.includes('CPU') || !pageText.includes('GPU') || !pageText.includes('RAM') || !pageText.includes('POWER')) {
        throw new Error('PC Builder missing hardware component slots (CPU/GPU/RAM/Power)');
      }

      // Check compatibility status indicator
      if (!pageText.includes('Compatibility') && !pageText.includes('Compatible') && !pageText.includes('Wattage') && !pageText.includes('HEADROOM')) {
        throw new Error('PC Builder compatibility status not displayed');
      }
    });

    // 12. WATCHLIST (/watchlist)
    await recordResult('Watchlist & Portfolio', async () => {
      await page.goto(`${BASE_URL}/watchlist`, { waitUntil: 'networkidle2' });
      await page.waitForSelector('body', { timeout: 8000 });

      const text = await page.evaluate(() => document.body.innerText.toUpperCase());
      if (!text.includes('WATCHLIST') && !text.includes('PORTFOLIO') && !text.includes('TARGET PRICE')) {
        throw new Error('Watchlist page header not found');
      }
    });

    // 13. TECHNOLOGY NEWS (/news)
    await recordResult('Technology News', async () => {
      await page.goto(`${BASE_URL}/news`, { waitUntil: 'networkidle2' });
      await page.waitForSelector('h1, article, .news-card, a[href*="http"]', { timeout: 8000 });

      // Verify articles are rendered
      const articles = await page.$$('article, .liquid-glass-card, a[href*="http"]');
      if (articles.length === 0) throw new Error('No news articles rendered on News page');

      // Verify category pills
      const text = await page.evaluate(() => document.body.innerText);
      if (!text.includes('NVIDIA') && !text.includes('AMD') && !text.includes('Intel')) {
        throw new Error('Missing technology news topics filter');
      }
    });

    // 14. BRANDS DIRECTORY & DETAIL (/brands & /brands/nvidia)
    await recordResult('Brands Directory & Brand Details', async () => {
      await page.goto(`${BASE_URL}/brands`, { waitUntil: 'networkidle2' });
      await page.waitForSelector('a[href*="/brands/"]', { timeout: 8000 });

      // Brand cards
      const brandLinks = await page.$$('a[href*="/brands/"]');
      if (brandLinks.length === 0) throw new Error('No brand links found in Brands directory');

      // Navigate to NVIDIA brand page
      await page.goto(`${BASE_URL}/brands/nvidia`, { waitUntil: 'networkidle2' });
      await page.waitForSelector('h1', { timeout: 8000 });
      const nvidiaTitle = await page.$eval('h1', el => el.textContent);
      if (!nvidiaTitle.includes('NVIDIA')) throw new Error(`Expected NVIDIA brand title, got: ${nvidiaTitle}`);
    });

    // 15. HARDWARE GLOSSARY (/glossary)
    await recordResult('Hardware Glossary', async () => {
      await page.goto(`${BASE_URL}/glossary`, { waitUntil: 'networkidle2' });
      await page.waitForSelector('input[placeholder*="Search" i], dt, h3, .glossary-term', { timeout: 8000 });

      const text = await page.evaluate(() => document.body.innerText);
      if (!text.includes('IPC') && !text.includes('TGP') && !text.includes('VRAM')) {
        throw new Error('Glossary missing essential hardware terms (IPC, TGP, VRAM)');
      }
    });

    // 16. MODULES MEGA-DROPDOWN & NAVIGATION
    await recordResult('Modules Mega-Dropdown & Navigation', async () => {
      await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle2' });
      // Find Modules button
      const modulesBtn = await page.$('nav > div > button');
      if (!modulesBtn) throw new Error('Modules dropdown button not found in desktop navbar');
      await modulesBtn.click();
      await new Promise(r => setTimeout(r, 400));

      const moduleLinks = await page.$$eval('nav a[href]', els => els.map(a => a.getAttribute('href')));
      const expectedLinks = ['/compare/cpu', '/compare/gpu', '/compare/laptop', '/builder', '/watchlist', '/brands', '/glossary'];
      for (const link of expectedLinks) {
        if (!moduleLinks.includes(link)) {
          throw new Error(`Modules dropdown missing link: ${link}`);
        }
      }
    });

    // 17. MOBILE VIEWPORT & RESPONSIVE DRAWER (390x844 iPhone Viewport)
    await recordResult('Mobile Responsiveness & Drawer', async () => {
      await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
      await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle2' });

      // Hamburger button
      const hamburger = await page.$('header button[aria-label*="menu" i], header button:has(svg.lucide-menu)');
      if (!hamburger) throw new Error('Mobile hamburger menu button not visible on mobile viewport');

      await hamburger.click();
      await new Promise(r => setTimeout(r, 400));

      // Check drawer opened
      const drawerLinks = await page.$$('div[role="dialog"] a, header nav a, .mobile-drawer a');
      if (drawerLinks.length === 0) throw new Error('Mobile drawer did not reveal navigation links');

      // Reset viewport to desktop
      await page.setViewport({ width: 1440, height: 900 });
    });

    // 18. ADMIN CONSOLE & MONITORING HUD (/admin)
    await recordResult('Admin Console & API Monitoring HUD', async () => {
      await page.goto(`${BASE_URL}/admin`, { waitUntil: 'networkidle2' });
      await page.waitForSelector('input[type="password"]', { timeout: 8000 });

      // Enter Passkey
      await page.type('input[type="password"]', 'hw-admin-2026', { delay: 30 });
      const submitBtn = await page.$('button[type="submit"]');
      if (submitBtn) await submitBtn.click();
      else await page.keyboard.press('Enter');

      // Wait for authenticated HUD to load
      await page.waitForFunction(
        () => document.body.innerText.includes('OPERATIONAL') || document.body.innerText.includes('API Monitoring'),
        { timeout: 12000 }
      );

      const bodyText = await page.evaluate(() => document.body.innerText);
      if (!bodyText.includes('API Monitoring') && !bodyText.includes('OPERATIONAL')) {
        throw new Error('Admin Operator Console HUD failed to authenticate or render');
      }
    });

    // 19. AI ADVISOR CHAT (/advisor)
    await recordResult('AI Advisor Natural Language Conversation', async () => {
      await page.goto(`${BASE_URL}/advisor`, { waitUntil: 'networkidle2' });
      await page.waitForSelector('textarea, input[placeholder*="Ask" i], input[type="text"]', { timeout: 8000 });

      const chatInput = await page.$('textarea, input[placeholder*="Ask" i], input[type="text"]');
      if (!chatInput) throw new Error('AI Advisor chat input not found');

      await chatInput.type('Compare Ryzen 7 7800X3D vs Core i7 14700K for 1440p gaming', { delay: 20 });
      const submitBtn = await page.$('button[type="submit"], form button:not([disabled])');
      if (submitBtn) {
        await submitBtn.click();
        console.log(' (Submitted prompt, awaiting response chunks)...');
        await new Promise(r => setTimeout(r, 4000));
      }

      const conversationText = await page.evaluate(() => document.body.innerText);
      if (!conversationText.includes('7800X3D') && !conversationText.includes('14700K')) {
        throw new Error('AI Advisor failed to process query or render conversation message');
      }
    });

  } finally {
    await browser.close();
  }

  console.log('\n================================================================');
  console.log('AUDIT COMPLETE: MODULE BREAKDOWN');
  console.log('================================================================');

  let passCount = 0;
  let failCount = 0;
  for (const [mod, res] of Object.entries(moduleResults)) {
    console.log(`- ${mod.padEnd(42)} : [${res.status}] ${res.error || res.details}`);
    if (res.status === 'PASS') passCount++;
    else failCount++;
  }

  console.log(`\nTOTAL: ${passCount} PASSED, ${failCount} FAILED out of ${Object.keys(moduleResults).length} MODULES`);

  if (consoleErrors.length > 0) {
    console.log(`\nConsole Warnings / Errors Captured (${consoleErrors.length}):`);
    consoleErrors.slice(0, 10).forEach(e => console.log('  ⚠️', e));
  } else {
    console.log('\n✨ Zero unhandled browser console errors detected!');
  }

  if (failCount > 0) process.exit(1);
}

runModuleAudit().catch(err => {
  console.error('Fatal Module Audit Exception:', err);
  process.exit(1);
});
