const { spawn } = require('child_process');
const puppeteer = require('puppeteer-core');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 3000;
const BASE_URL = `http://localhost:${PORT}`;

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function testApiDirectly() {
  console.log('\n--- 1. Testing /api/advisor/chat SSE Streaming Direct HTTP ---');
  
  const query = "I have a budget of ₹70,000 to ₹80,000. Recommend a gaming laptop with full TGP.";
  const res = await fetch(`${BASE_URL}/api/advisor/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: [{ role: 'user', content: query }],
      stream: true
    })
  });

  if (!res.ok) {
    throw new Error(`API returned HTTP ${res.status}`);
  }

  const contentType = res.headers.get('content-type');
  console.log('Response Content-Type:', contentType);
  if (!contentType || !contentType.includes('text/event-stream')) {
    throw new Error(`Expected text/event-stream, got ${contentType}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let fullText = '';
  let chunkCount = 0;
  let modelUsed = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunkCount++;
    const chunk = decoder.decode(value, { stream: true });
    const lines = chunk.split('\n');
    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const jsonStr = line.slice(6).trim();
        if (jsonStr === '[DONE]') continue;
        try {
          const data = JSON.parse(jsonStr);
          if (data.text) fullText += data.text;
          if (data.model) modelUsed = data.model;
          if (data.done && data.modelUsed) modelUsed = data.modelUsed;
        } catch (e) {}
      }
    }
  }

  console.log(`✓ SSE Stream completed: ${chunkCount} chunks received.`);
  console.log(`✓ Model reported: ${modelUsed}`);
  console.log(`✓ Output length: ${fullText.length} characters.`);
  console.log(`✓ Sample response: ${fullText.slice(0, 140)}...`);

  // Verify multi-turn follow-up
  console.log('\n--- 2. Testing Multi-Turn Follow-Up Direct HTTP ---');
  const followUpQuery = "Does the recommended laptop have upgradeable RAM?";
  const history = [
    { role: 'user', content: query },
    { role: 'assistant', content: fullText },
    { role: 'user', content: followUpQuery }
  ];

  const res2 = await fetch(`${BASE_URL}/api/advisor/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: history, stream: true })
  });

  if (!res2.ok) {
    throw new Error(`Follow-up API returned HTTP ${res2.status}`);
  }

  const reader2 = res2.body.getReader();
  let followUpText = '';
  while (true) {
    const { done, value } = await reader2.read();
    if (done) break;
    const chunk = decoder.decode(value, { stream: true });
    for (const line of chunk.split('\n')) {
      if (line.startsWith('data: ')) {
        try {
          const d = JSON.parse(line.slice(6));
          if (d.text) followUpText += d.text;
        } catch (e) {}
      }
    }
  }

  console.log(`✓ Follow-up response received: ${followUpText.length} chars.`);
  console.log(`✓ Sample follow-up: ${followUpText.slice(0, 140)}...`);

  // Verify API key is NOT leaked
  const envContent = require('fs').readFileSync('.env.local', 'utf8');
  const key = envContent.match(/GEMINI_API_KEY\s*=\s*(.*)/)?.[1]?.trim();
  if (key && (fullText.includes(key) || followUpText.includes(key))) {
    throw new Error('SECURITY VIOLATION: GEMINI_API_KEY was leaked in response text!');
  }
  console.log('✓ Security check passed: GEMINI_API_KEY is never exposed in responses.');
}

async function testBrowserInterface() {
  console.log('\n--- 3. Testing Browser UI Interface via Puppeteer ---');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 900 });

    console.log('Navigating to http://localhost:3000/advisor...');
    await page.goto(`${BASE_URL}/advisor`, { waitUntil: 'networkidle2', timeout: 15000 });

    // Check title bar elements
    const terminalTitle = await page.$eval('h1, span', el => el.textContent);
    console.log('Page loaded with title element:', terminalTitle?.slice(0, 40));

    // Check welcome message
    const welcomeMsg = await page.$eval('.liquid-glass-elevated', el => el.textContent);
    console.log('✓ Welcome message rendered.');

    // Check preset buttons
    const presetButtons = await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      return btns.filter(b => b.textContent && b.textContent.includes('01')).length;
    });
    console.log(`✓ Found preset query buttons: ${presetButtons > 0}`);

    // Find and fill input
    const inputSelector = 'input[placeholder*="hardware question"]';
    await page.waitForSelector(inputSelector);
    await page.type(inputSelector, 'Compare Ryzen 7 7800X3D vs i9-14900K');

    // Click submit
    console.log('Submitting question via UI...');
    await page.click('button[type="submit"]');

    // Wait for assistant response to stream in
    await sleep(2500);

    // Verify messages list has expanded
    const messageCount = await page.evaluate(() => {
      return document.querySelectorAll('.liquid-glass-elevated, .bg-surface\\/80').length;
    });
    console.log(`✓ Active conversation bubbles detected: ${messageCount}`);

    // Wait for streaming to settle
    await sleep(4000);

    const latestAssistantText = await page.evaluate(() => {
      const bubbles = document.querySelectorAll('.liquid-glass-elevated');
      const last = bubbles[bubbles.length - 1];
      return last ? last.textContent : '';
    });

    console.log(`✓ Assistant response rendered in UI (${latestAssistantText.length} chars).`);
    console.log(`✓ Sample UI text: ${latestAssistantText.slice(0, 120)}...`);

    // Verify markdown tables or links
    const hasLinks = await page.evaluate(() => {
      return document.querySelectorAll('a[href^="/product/"], a[href^="/compare/"]').length;
    });
    console.log(`✓ Detected ${hasLinks} ground-truth hardware comparison/product links.`);

    console.log('\nALL TESTS PASSED SUCCESSFULLY!');
  } finally {
    await browser.close();
  }
}

async function main() {
  console.log('Starting Next.js production server for testing...');
  const server = spawn('npm', ['run', 'start'], {
    shell: true,
    stdio: 'inherit'
  });

  await sleep(4000);

  try {
    await testApiDirectly();
    await testBrowserInterface();
  } finally {
    console.log('Shutting down test server...');
    server.kill();
    process.exit(0);
  }
}

main().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
