const strongCount = results => results.reduce((n, r) => n + r.findings.filter(f => f.severity === 'strong').length, 0);
const clean = text => String(text).replace(/[\r\n\t]+/g, ' ');
const rows = results => results.flatMap(r => [
  ...r.findings.filter(f => f.severity !== 'weak').map(f => ({ file: r.file, ...f })),
  ...r.clusters.map(c => ({ file: r.file, line: c.line, id: c.ids.join(', '), severity: 'weak', message: `${c.count} ${c.domain} signals (${c.lang})`, fix: c.findings?.[0]?.fix || 'Review these repeated patterns.' })),
]);

export function formatHook(results, config = {}) {
  const list = rows(results);
  const max = config.maxReport ?? 8;
  const clusters = results.reduce((n, r) => n + r.clusters.length, 0);
  const files = [...new Set(results.filter(r => r.findings.length || r.clusters.length).map(r => r.file))];
  const lines = [`tells: ${strongCount(results)} strong, ${clusters} clusters in ${files.join(', ')}`];
  for (const f of list.slice(0, max)) lines.push(`${clean(f.file)}:${f.line} [${f.id}] ${clean(f.message)} -> ${clean(f.fix)}`);
  if (list.length > max) lines.push(`(+${list.length - max} more: run \`tells scan ${clean(files[0] || '.') }\`)`);
  return lines.join('\n');
}

export function formatCli(results, { json = false, markdown = false } = {}) {
  if (json) return JSON.stringify(results, null, 2);
  const list = rows(results);
  if (markdown) {
    const escape = s => clean(s).replace(/\|/g, '\\|');
    return ['| File | Line | Severity | Rule | Message | Fix |', '| --- | ---: | --- | --- | --- | --- |', ...list.map(f => `| ${escape(f.file)} | ${f.line} | ${f.severity} | ${escape(f.id)} | ${escape(f.message)} | ${escape(f.fix)} |`)].join('\n');
  }
  const lines = list.map(f => `${clean(f.file)}:${f.line}\t${f.severity}\t${f.id}\t${clean(f.message)} -> ${clean(f.fix)}`);
  lines.push(`${results.length} files, ${strongCount(results)} strong, ${results.reduce((n, r) => n + r.clusters.length, 0)} clusters`);
  return lines.join('\n');
}
