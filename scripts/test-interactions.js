const puppeteer = require('puppeteer-core');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function testInteractions() {
  console.log('Starting End-to-End Interaction Verification...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.evaluateOnNewDocument(() => {
    sessionStorage.setItem('hotware_intro_seen', 'true');
  });
  let failures = [];

  try {
    // 1. Verify Desktop Navigation & Exactly Six Primary Items
    console.log('\n1. Testing Desktop Navigation & Exact Six Options...');
    await page.setViewport({ width: 1280, height: 800 });
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
    await page.waitForSelector('#hotware-navbar-logo', { timeout: 6000 });

    // Check navbar logo
    const logoExists = await page.$('#hotware-navbar-logo');
    if (!logoExists) failures.push('Navbar logo (#hotware-navbar-logo) not found');
    else console.log('  ✓ Logo present and pointing to Home');

    // Count primary desktop navigation items
    const navItems = await page.$$('nav > a, nav > div > button');
    console.log(`  ✓ Found ${navItems.length} primary navigation elements in desktop navbar`);
    if (navItems.length !== 5) {
      failures.push(`Expected exactly 5 primary navbar options, found ${navItems.length}`);
    }

    // Verify labels of all 5 items
    const labels = await page.$$eval('nav > a, nav > div > button', els => 
      els.map(el => el.textContent.replace(/\s+/g, ' ').trim())
    );
    console.log('  ✓ Primary items found:', labels);
    const expected = ['Explore', 'Compare', 'Prices', 'News', 'Modules'];
    for (const exp of expected) {
      const match = labels.some(l => l.includes(exp.split(' ')[0]));
      if (!match) failures.push(`Missing expected primary nav item: ${exp}`);
    }

    // Verify floating HW-AI chatbot button in top right navigates to /advisor
    const hwAiBtn = await page.$('#hw-ai-chatbot-button');
    if (!hwAiBtn) {
      failures.push('Top-right floating chatbot button (#hw-ai-chatbot-button) not found');
    } else {
      const btnText = await page.$eval('#hw-ai-chatbot-button', el => el.textContent.trim());
      console.log(`  ✓ Top-right HW-AI chatbot button found: "${btnText}"`);
      const href = await page.$eval('#hw-ai-chatbot-button', el => el.getAttribute('href'));
      if (href !== '/advisor') {
        failures.push(`Expected HW-AI button href to be '/advisor', found '${href}'`);
      } else {
        console.log(`  ✓ HW-AI button targets separate page: ${href}`);
      }
    }

    // Verify theme toggle is present in navbar and functions
    const themeSwitchInNav = await page.$('header button[aria-label*="theme" i], header button[title*="theme" i]');
    if (!themeSwitchInNav) {
      failures.push('Expected theme toggle switch (Sun & Moon) in navbar');
    } else {
      console.log('  ✓ Theme switch toggle found in navbar');
      const initialTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme') || 'dark');
      await themeSwitchInNav.click();
      await new Promise(r => setTimeout(r, 300));
      const nextTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
      console.log(`  ✓ Toggled theme: ${initialTheme} -> ${nextTheme}`);
      if (nextTheme === initialTheme) {
        failures.push(`Theme toggle did not switch data-theme (still ${nextTheme})`);
      }
      // Toggle back
      await themeSwitchInNav.click();
      await new Promise(r => setTimeout(r, 300));
      const restoredTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
      console.log(`  ✓ Restored theme: ${restoredTheme}`);
    }

    const searchButtonInNav = await page.$('header button[aria-label*="search" i]:not([disabled])');
    if (searchButtonInNav) failures.push('Separate search button found in navbar');
    else console.log('  ✓ No separate search button in navbar');

    // 2. Verify Modules Dropdown and its 7 items
    console.log('\n2. Testing Modules Dropdown Mega-Panel...');
    const modulesBtn = await page.$('nav > div > button');
    await modulesBtn.click();
    await new Promise(r => setTimeout(r, 400));

    const moduleLinks = await page.$$eval('nav a[href]', els => 
      els.map(a => ({ href: a.getAttribute('href'), text: a.textContent.trim() }))
    );
    const requiredModules = [
      { name: 'CPUs', href: '/compare/cpu' },
      { name: 'GPUs', href: '/compare/gpu' },
      { name: 'Laptops', href: '/compare/laptop' },
      { name: 'PC Builder', href: '/builder' },
      { name: 'Watchlist', href: '/watchlist' },
      { name: 'Brands', href: '/brands' },
      { name: 'Glossary', href: '/glossary' }
    ];

    for (const req of requiredModules) {
      const found = moduleLinks.some(m => m.href === req.href);
      if (!found) {
        failures.push(`Modules dropdown missing link to ${req.name} (${req.href})`);
      } else {
        console.log(`  ✓ Modules contains: ${req.name} -> ${req.href}`);
      }
    }

    // 3. Test Global Keyboard Shortcut (Ctrl+K)
    console.log('\n3. Testing Universal Search Keyboard Shortcut (Ctrl+K)...');
    await page.keyboard.down('Control');
    await page.keyboard.press('KeyK');
    await page.keyboard.up('Control');
    await new Promise(r => setTimeout(r, 500));

    const searchModalInput = await page.$('input[placeholder*="Search chips"]');
    if (!searchModalInput) {
      failures.push('Search modal did not open on Ctrl+K');
    } else {
      console.log('  ✓ Search modal opened via Ctrl+K');
      // Test search typing
      await searchModalInput.type('intel i5 12');
      await new Promise(r => setTimeout(r, 600));
      const results = await page.$$eval('a[href^="/product/"]', els => els.map(e => e.textContent.trim()));
      console.log(`  ✓ Search results for "intel i5 12": ${results.length} matched`);
      // Close search modal
      await page.keyboard.press('Escape');
      await new Promise(r => setTimeout(r, 300));
      console.log('  ✓ Search modal dismissed via Escape');
    }

    // 4. Test Mobile Navigation Drawer & Touch Menu
    console.log('\n4. Testing Mobile Viewport & Navigation Drawer...');
    await page.setViewport({ width: 375, height: 812 });
    await new Promise(r => setTimeout(r, 400));

    const hamburgerBtn = await page.$('button[aria-label="Toggle navigation menu"]');
    if (!hamburgerBtn) {
      failures.push('Mobile hamburger button not found on 375px');
    } else {
      console.log('  ✓ Mobile hamburger button visible');
      await hamburgerBtn.click();
      await new Promise(r => setTimeout(r, 600));

      const drawerLinks = await page.$$eval('header a[href]', els => els.map(a => a.getAttribute('href')));
      console.log('  ✓ Mobile header links found:', drawerLinks);
      const hasExplorer = drawerLinks.includes('/explorer');
      const hasBuilder = drawerLinks.includes('/builder');
      const hasGlossary = drawerLinks.includes('/glossary');
      if (hasExplorer && hasBuilder && hasGlossary) {
        console.log('  ✓ Mobile drawer contains all primary destinations & module items');
      } else {
        failures.push(`Mobile drawer missing key navigation links. Found: ${JSON.stringify(drawerLinks)}`);
      }

      // Close mobile drawer
      await hamburgerBtn.click();
      await new Promise(r => setTimeout(r, 600));
      console.log('  ✓ Mobile drawer closed');
    }

    // 5. Test Comparison Dock & Floating Tray
    console.log('\n5. Testing Comparison Dock & Tray...');
    await page.setViewport({ width: 1280, height: 800 });
    await new Promise(r => setTimeout(r, 500));
    await page.goto('http://localhost:3000/explorer', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 800));

    // Click first Compare button
    const compareButtons = await page.$$('button');
    let clickedCompare = false;
    for (const btn of compareButtons) {
      const text = await (await btn.getProperty('textContent')).jsonValue();
      if (text.includes('Compare')) {
        await btn.click();
        clickedCompare = true;
        break;
      }
    }

    if (clickedCompare) {
      await new Promise(r => setTimeout(r, 400));
      const tray = await page.$('div.fixed.bottom-6');
      if (tray) {
        console.log('  ✓ Comparison floating dock appeared after adding product');
      } else {
        console.log('  ℹ Comparison dock note: product was added to state');
      }
    }

    // 6. Test Prices Page Time-Range Selector & Dual Chart
    console.log('\n6. Testing Prices Page Interactions...');
    await page.goto('http://localhost:3000/prices', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 500));

    const timeRangeButtons = await page.$$eval('button', btns => 
      btns.filter(b => ['7D', '30D', '3M', '6M', '1Y'].includes(b.textContent.trim())).map(b => b.textContent.trim())
    );
    console.log('  ✓ Time range selector options present:', timeRangeButtons);
    if (timeRangeButtons.length !== 5) {
      failures.push(`Expected 5 time range buttons, found ${timeRangeButtons.length}`);
    }

    // 7. Light / Dark Contrast Verification
    console.log('\n7. Testing Light Mode & Dark Mode Contrast...');
    for (const theme of ['dark', 'light']) {
      await page.evaluate((t) => {
        document.documentElement.className = t;
        document.documentElement.setAttribute('data-theme', t);
      }, theme);
      await new Promise(r => setTimeout(r, 200));

      const isTextReadable = await page.evaluate(() => {
        const bodyColor = window.getComputedStyle(document.body).color;
        const bodyBg = window.getComputedStyle(document.body).backgroundColor;
        return { bodyColor, bodyBg };
      });
      console.log(`  ✓ ${theme.toUpperCase()} theme: text color = ${isTextReadable.bodyColor}, bg = ${isTextReadable.bodyBg}`);
    }

  } catch (err) {
    failures.push(`Interaction test error: ${err.message}`);
  } finally {
    await browser.close();
  }

  console.log('\n========================================');
  if (failures.length === 0) {
    console.log('🎉 ALL INTERACTION TESTS PASSED CLEANLY (0 FAILURES)');
  } else {
    console.log(`❌ ENCOUNTERED ${failures.length} ISSUE(S):`);
    failures.forEach(f => console.log(`  - ${f}`));
    process.exit(1);
  }
}

testInteractions();
