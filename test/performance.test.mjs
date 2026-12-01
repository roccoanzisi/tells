import test from 'node:test';
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { scan } from '../lib/engine.mjs';

test('2000-line TSX fixture scans all seed rules in under 400 ms', t => {
  const lines = ['export function Dashboard() {', '  return <main>'];
  for (let i = 0; i < 1996; i++) lines.push(`    <section className="rounded-2xl p-4"><h2>Queue ${i}</h2><p>Eight pending jobs in region ${i}.</p></section>`);
  lines.push('  </main>;', '}');
  const content = lines.join('\n');
  assert.equal(content.split('\n').length, 2000);
  const start = performance.now();
  const result = scan({ path: 'Dashboard.tsx', content, config: { all: true } });
  const elapsed = performance.now() - start;
  t.diagnostic(`2000-line TSX scan: ${elapsed.toFixed(2)} ms`);
  assert.ok(result.words > 1000);
  assert.ok(result.findings.filter(f => f.domain === 'ui').length > 1000, 'info-level UI hits are still reported with all: true');
  assert.ok(elapsed < 400, `${elapsed.toFixed(2)} ms exceeds CI limit`);
});
