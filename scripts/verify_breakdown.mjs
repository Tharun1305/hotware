import fs from 'fs';

const gpus = JSON.parse(fs.readFileSync('d:/hotware.in/src/data/gpuDatabase.json', 'utf8'));

let rtx = 0;
let gtx = 0;
let radeon = 0;
let desktop = 0;
let laptop = 0;
let verified = 0;

gpus.forEach(g => {
  if (g.isVerified) verified++;
  if (g.category === 'desktop-gpus') desktop++;
  else if (g.category === 'laptop-gpus') laptop++;

  const name = g.name;
  if (name.includes('GeForce RTX')) rtx++;
  else if (name.includes('GeForce GTX')) gtx++;
  else if (name.includes('Radeon')) radeon++;
});

console.log(JSON.stringify({
  total: gpus.length,
  rtx,
  gtx,
  radeon,
  desktop,
  laptop,
  verified,
  unverified: gpus.length - verified
}, null, 2));

