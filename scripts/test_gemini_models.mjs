import { readFileSync } from 'fs';

const env = readFileSync('.env.local', 'utf8');
const key = env.match(/GEMINI_API_KEY=(.+)/)?.[1]?.trim();

if (!key) { console.log('No GEMINI_API_KEY found'); process.exit(1); }
console.log(`Key found: ${key.slice(0,8)}...`);

const models = [
  'gemini-2.0-flash',
  'gemini-1.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.0-flash-lite',
  'gemini-1.5-flash-8b',
  'gemini-2.5-flash',
  'gemini-flash-latest',
  'gemini-3.5-flash',
  'gemini-3.8-flash',
];

for (const model of models) {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: 'Say OK in one word' }] }] }),
        signal: AbortSignal.timeout(10000),
      }
    );
    const data = await res.json();
    if (data.error) {
      console.log(`❌ ${model}: ${data.error.message?.slice(0, 100)}`);
    } else {
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      console.log(`✅ ${model}: ${text?.trim()}`);
    }
  } catch (e) {
    console.log(`💥 ${model}: ${e.message?.slice(0, 60)}`);
  }
}

