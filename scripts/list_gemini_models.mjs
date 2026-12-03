import { readFileSync } from 'fs';

const env = readFileSync('.env.local', 'utf8');
const key = env.match(/GEMINI_API_KEY=(.+)/)?.[1]?.trim();

if (!key) { console.log('No GEMINI_API_KEY found'); process.exit(1); }

// List available models from the API
const res = await fetch(
  `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`,
  { signal: AbortSignal.timeout(15000) }
);

const data = await res.json();
if (data.error) {
  console.log('Error:', data.error.message);
  process.exit(1);
}

const models = data.models || [];
console.log(`Total models available: ${models.length}\n`);

// Filter for generateContent capable flash/pro models
const relevant = models.filter(m => 
  m.supportedGenerationMethods?.includes('generateContent') &&
  (m.name.includes('flash') || m.name.includes('pro') || m.name.includes('gemini'))
);

relevant.forEach(m => {
  console.log(`${m.name} | ${m.displayName} | v${m.version || '?'}`);
});

