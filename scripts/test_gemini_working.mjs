import { readFileSync } from 'fs';

const env = readFileSync('.env.local', 'utf8');
const key = env.match(/GEMINI_API_KEY=(.+)/)?.[1]?.trim();

// Test specifically the available models with a longer timeout
const models = [
  'gemini-3.8-flash',
  'gemini-3.5-flash',
  'gemini-3.1-flash-lite',
  'gemini-flash-latest',
  'gemini-2.5-flash',
];

for (const model of models) {
  const start = Date.now();
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: 'Reply with just: OK' }] }] }),
        signal: AbortSignal.timeout(30000),
      }
    );
    const data = await res.json();
    const elapsed = Date.now() - start;
    if (data.error) {
      console.log(`❌ ${model} (${elapsed}ms): ${data.error.message?.slice(0, 100)}`);
    } else {
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      console.log(`✅ ${model} (${elapsed}ms): "${text?.trim()}"`);
    }
  } catch (e) {
    const elapsed = Date.now() - start;
    console.log(`💥 ${model} (${elapsed}ms): ${e.message?.slice(0, 60)}`);
  }
}

