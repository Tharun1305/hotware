const fs = require('fs');
const env = fs.readFileSync('.env.local', 'utf8');
const key = env.match(/GEMINI_API_KEY\s*=\s*(.*)/)[1].trim();

async function testStreamWithTools() {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:streamGenerateContent?alt=sse&key=${key}`;

  const contents = [
    {
      role: 'user',
      parts: [{ text: "Find laptops under 80000" }]
    },
    {
      role: 'model',
      parts: [{
        functionCall: {
          name: 'searchHardwareProducts',
          args: { query: 'laptop', maxPriceINR: 80000 },
          id: 'call_123'
        }
      }]
    },
    {
      role: 'user',
      parts: [{
        functionResponse: {
          name: 'searchHardwareProducts',
          id: 'call_123',
          response: {
            result: {
              products: [
                { name: "HP Victus 16", priceINR: 71990, gpu: "RTX 4050 (75W TGP)" }
              ]
            }
          }
        }
      }]
    }
  ];

  console.log('Sending streaming request with tool results...');
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: "You are Hotware AI Advisor. Summarize the recommendation in 2 sentences." }]
      },
      contents
    })
  });

  if (!res.ok) {
    console.log('Stream error HTTP', res.status, await res.text());
    return;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let chunkCount = 0;
  let text = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunkCount++;
    const chunk = decoder.decode(value, { stream: true });
    const lines = chunk.split('\n');
    for (const line of lines) {
      if (line.startsWith('data: ')) {
        try {
          const json = JSON.parse(line.slice(6));
          const t = json.candidates?.[0]?.content?.parts?.[0]?.text;
          if (t) text += t;
        } catch (e) {}
      }
    }
  }

  console.log(`Stream with tool history succeeded! Chunks: ${chunkCount}`);
  console.log('Streamed text:\n', text);
}

testStreamWithTools();
