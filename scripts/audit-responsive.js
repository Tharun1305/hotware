const puppeteer = require('puppeteer-core');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const VIEWPORTS = [
  { name: 'Foldable Cover (280x653)', width: 280, height: 653 },
  { name: 'Compact Mobile (320x568)', width: 320, height: 568 },
  { name: 'Standard Mobile (360x740)', width: 360, height: 740 },
  { name: 'Large Mobile (390x844)', width: 390, height: 844 },
  { name: 'Max Mobile (430x932)', width: 430, height: 932 },
  { name: 'Foldable Inner (540x720)', width: 540, height: 720 },
  { name: 'Tablet Portrait (768x1024)', width: 768, height: 1024 },
  { name: 'Tablet Landscape (1024x768)', width: 1024, height: 768 },
  { name: 'Small Laptop (1280x800)', width: 1280, height: 800 },
  { name: 'Standard Desktop (1440x900)', width: 1440, height: 900 },
  { name: 'Full HD Desktop (1920x1080)', width: 1920, height: 1080 },
  { name: 'QHD / 2K (2560x1440)', width: 2560, height: 1440 },
  { name: 'Ultrawide (3440x1440)', width: 3440, height: 1440 },
];

const ROUTES = [
  '/',
  '/advisor',
  '/explorer',
  '/prices',
  '/compare',
  '/compare/cpu',
  '/compare/gpu',
  '/compare/laptop',
  '/builder',
  '/watchlist',
  '/news',
  '/brands',
  '/glossary',
  '/product/intel-core-i5-12400f',
  '/product/nvidia-geforce-rtx-4070',
];

async function runAudit() {
  console.log('Starting Responsive & Interaction Automated Audit...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });

  const page = await browser.newPage();
  const issues = [];

  for (const vp of VIEWPORTS) {
    await page.setViewport({ width: vp.width, height: vp.height });
    console.log(`\nTesting Viewport: ${vp.name}...`);

    for (const route of ROUTES) {
      const url = `http://localhost:3000${route}`;
      try {
        await page.goto(url, { waitUntil: 'networkidle2', timeout: 15000 });
        await new Promise(r => setTimeout(r, 600));

        // Evaluate layout metrics
        const metrics = await page.evaluate(() => {
          const docEl = document.documentElement;
          const body = document.body;
          const scrollWidth = Math.max(docEl.scrollWidth, body.scrollWidth);
          const innerWidth = window.innerWidth;
          const hasHorizontalOverflow = scrollWidth > innerWidth;

          // Find elements extending beyond innerWidth
          const overflowingElements = [];
          if (hasHorizontalOverflow) {
            const allElements = document.querySelectorAll('*');
            for (const el of allElements) {
              const rect = el.getBoundingClientRect();
              if (rect.right > innerWidth + 2) {
                const tag = el.tagName.toLowerCase();
                const cls = (el.className && typeof el.className === 'string') ? el.className.split(' ').slice(0, 3).join('.') : '';
                const id = el.id ? `#${el.id}` : '';
                overflowingElements.push({
                  selector: `${tag}${id}${cls ? '.' + cls : ''}`,
                  right: Math.round(rect.right),
                  width: Math.round(rect.width)
                });
                if (overflowingElements.length >= 5) break;
              }
            }
          }

          // Check interactive touch target sizes (< 36px)
          const smallTouchTargets = [];
          const interactives = document.querySelectorAll('button, a, input, select');
          for (const el of interactives) {
            // Check visibility
            const style = window.getComputedStyle(el);
            if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') continue;
            // Native range sliders are dragged along the horizontal axis, not clicked as buttons
            if (el.tagName.toLowerCase() === 'input' && el.type === 'range') continue;
            const rect = el.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0 && (rect.width < 32 || rect.height < 32)) {
              const text = (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 25);
              const tag = el.tagName.toLowerCase();
              smallTouchTargets.push({
                selector: `${tag} "${text}"`,
                width: Math.round(rect.width),
                height: Math.round(rect.height),
              });
              if (smallTouchTargets.length >= 4) break;
            }
          }

          return {
            scrollWidth,
            innerWidth,
            hasHorizontalOverflow,
            overflowDelta: scrollWidth - innerWidth,
            overflowingElements,
            smallTouchTargets,
          };
        });

        if (metrics.hasHorizontalOverflow) {
          issues.push({
            viewport: vp.name,
            route,
            type: 'HORIZONTAL_OVERFLOW',
            delta: metrics.overflowDelta,
            elements: metrics.overflowingElements,
          });
          console.log(`  ❌ [${vp.name}] ${route}: Overflow by ${metrics.overflowDelta}px`);
        } else {
          console.log(`  ✓ [${vp.name}] ${route}: OK (scrollWidth: ${metrics.scrollWidth}px)`);
        }

        if (metrics.smallTouchTargets.length > 0 && vp.width < 768) {
          issues.push({
            viewport: vp.name,
            route,
            type: 'SMALL_TOUCH_TARGETS',
            targets: metrics.smallTouchTargets,
          });
        }
      } catch (err) {
        issues.push({
          viewport: vp.name,
          route,
          type: 'LOAD_ERROR',
          error: err.message,
        });
        console.log(`  ⚠️ [${vp.name}] ${route}: Error loading: ${err.message}`);
      }
    }
  }

  await browser.close();
  console.log('\n--- AUDIT SUMMARY ---');
  console.log(`Total issues detected: ${issues.length}`);
  console.log(JSON.stringify(issues, null, 2));
}

runAudit();
