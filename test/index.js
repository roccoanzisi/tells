import fs from 'node:fs';

// Explicit directory arguments resolve index.js on newer Node test runners.
for (const name of fs.readdirSync(new URL('.', import.meta.url)).sort()) {
  if (name.endsWith('.test.mjs')) await import(new URL(name, import.meta.url));
}
