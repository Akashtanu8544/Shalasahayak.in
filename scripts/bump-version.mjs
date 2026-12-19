import fs from 'fs';
import path from 'path';

const versionFile = path.resolve(process.cwd(), 'version.json');

let data = {
  version: '1.0.0.0.0',
  updatedAt: new Date().toISOString(),
};

if (fs.existsSync(versionFile)) {
  try {
    const parsed = JSON.parse(fs.readFileSync(versionFile, 'utf-8'));
    if (parsed && typeof parsed.version === 'string') {
      data.version = parsed.version.trim();
    }
  } catch {
    // Fallback to default base version
  }
}

const parts = data.version.split('.').map((n) => {
  const num = Number.parseInt(n, 10);
  return Number.isFinite(num) && num >= 0 ? num : 0;
});

while (parts.length < 5) parts.push(0);
parts.length = 5;

// Auto-increment the 5th (patch/build) segment on every build/update
parts[4] += 1;

const next = {
  version: parts.join('.'),
  updatedAt: new Date().toISOString(),
};

fs.writeFileSync(versionFile, `${JSON.stringify(next, null, 2)}\n`, 'utf-8');
console.log(`Version updated -> v${next.version} (${next.updatedAt})`);
