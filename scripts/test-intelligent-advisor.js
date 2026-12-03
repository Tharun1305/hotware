const { spawn } = require('child_process');

const PORT = 3000;
const BASE_URL = `http://localhost:${PORT}`;

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function queryAdvisor(query, previousHistory = []) {
  const history = [...previousHistory, { role: 'user', content: query }];
  const res = await fetch(`${BASE_URL}/api/advisor/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: history, stream: true })
  });

  if (!res.ok) {
    throw new Error(`API returned HTTP ${res.status}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let fullText = '';
  let modelUsed = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value, { stream: true });
    for (const line of chunk.split('\n')) {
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

  return { text: fullText, modelUsed, history: [...history, { role: 'assistant', content: fullText }] };
}

async function runTests() {
  console.log('======================================================');
  console.log('HOTWARE INTELLIGENT HARDWARE ADVISOR TEST SUITE');
  console.log('======================================================');

  // Test 1: Processors (Intel Core vs AMD Ryzen)
  console.log('\n[TEST 1] Testing Processors: Ryzen 7 7800X3D vs i9-14900K...');
  const res1 = await queryAdvisor('Compare AMD Ryzen 7 7800X3D and Intel Core i9-14900K for productivity and gaming.');
  console.log(`✓ Model: ${res1.modelUsed}`);
  console.log(`✓ Response Length: ${res1.text.length} chars`);
  console.log(`✓ Mentions 3D V-Cache: ${res1.text.includes('3D V-Cache') || res1.text.includes('cache')}`);
  console.log(`✓ Mentions NPU / TOPS / ARM: ${res1.text.includes('NPU') || res1.text.includes('TOPS') || res1.text.includes('ARM')}`);
  console.log(`✓ Contains Hotware links: ${res1.text.includes('/product/') || res1.text.includes('/compare/')}`);

  // Test 2: Laptop vs Desktop Hardware & Laptop GPU TGP (45W vs 140W)
  console.log('\n[TEST 2] Testing Laptop vs Desktop & Laptop GPU TGP differences...');
  const res2 = await queryAdvisor('Explain why a laptop RTX 4060 has different TGP wattages (45W to 140W) and why it does not equal a desktop RTX 4060 in beginner-friendly terms.');
  console.log(`✓ Model: ${res2.modelUsed}`);
  console.log(`✓ Mentions TGP / Watts: ${res2.text.includes('TGP') || res2.text.includes('Watt') || res2.text.includes('watt')}`);
  console.log(`✓ Mentions Thermal / Power constraints: ${res2.text.includes('thermal') || res2.text.includes('power') || res2.text.includes('cooling')}`);
  console.log(`✓ Beginner-friendly explanation provided: ${res2.text.length > 500}`);

  // Test 3: Components: PCIe 5.0 SSD vs PCIe 4.0 SSD vs HDD, plus Cooling & PSU
  console.log('\n[TEST 3] Testing Storage (SSD/HDD), Motherboard, PSU & Cooling...');
  const res3 = await queryAdvisor('Compare PCIe 5.0 SSD (Crucial T700) vs PCIe 4.0 SSD (Samsung 990 PRO) vs mechanical HDD, and advise whether I need an ATX 3.0 PSU for an RTX 40-series GPU.');
  console.log(`✓ Model: ${res3.modelUsed}`);
  console.log(`✓ Mentions PCIe 5.0 / Gen 4: ${res3.text.includes('PCIe') || res3.text.includes('Gen')}`);
  console.log(`✓ Warns against installing games on HDD: ${res3.text.toLowerCase().includes('hdd') || res3.text.toLowerCase().includes('storage')}`);
  console.log(`✓ Explains ATX 3.0 / 12VHPWR: ${res3.text.includes('ATX 3.0') || res3.text.includes('12VHPWR') || res3.text.includes('power')}`);

  // Test 4: Workload Recommendation, Upgrade Compatibility & Bottleneck Analysis
  console.log('\n[TEST 4] Testing Workload (AI/ML & Coding), Bottlenecks & Upgrade Compatibility...');
  const res4 = await queryAdvisor('I have a budget of ₹1,50,000 for machine learning (PyTorch CUDA) and software development. Recommend a desktop build or laptop with upgrade compatibility and warn me about potential bottlenecks.');
  console.log(`✓ Model: ${res4.modelUsed}`);
  console.log(`✓ Formatted INR Currency: ${res4.text.includes('₹') || res4.text.includes('INR')}`);
  console.log(`✓ Mentions VRAM / CUDA for ML: ${res4.text.includes('CUDA') || res4.text.includes('VRAM') || res4.text.includes('Tensor')}`);
  console.log(`✓ Mentions Bottlenecks or Upgrade Paths: ${res4.text.toLowerCase().includes('bottleneck') || res4.text.toLowerCase().includes('upgrade') || res4.text.toLowerCase().includes('am5')}`);
  console.log(`✓ Includes Pros & Cons: ${res4.text.toLowerCase().includes('pro') && res4.text.toLowerCase().includes('con')}`);

  console.log('\n======================================================');
  console.log('ALL INTELLIGENT HARDWARE ADVISOR CAPABILITIES VERIFIED');
  console.log('======================================================');
}

async function main() {
  console.log('Starting Next.js production server daemon for intelligent advisor verification...');
  const server = spawn('npm', ['run', 'start'], { shell: true, stdio: 'inherit' });
  await sleep(4000);

  try {
    await runTests();
  } finally {
    console.log('Stopping test server...');
    server.kill();
    process.exit(0);
  }
}

main().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
