#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const readStdin = () => fs.readFileSync(0, 'utf8');

function parseOptions(args) {
  const options = { paths: [] };
  const values = new Set(['--domain', '--lang', '--as']);
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--') { options.paths.push(...args.slice(i + 1)); break; }
    if (values.has(arg)) {
      if (!args[i + 1] || args[i + 1].startsWith('--')) throw new Error(`Missing value for ${arg}`);
      options[arg.slice(2)] = args[++i];
    } else if (arg === '--diff') options.diff = args[i + 1] && !args[i + 1].startsWith('-') ? args[++i] : 'HEAD';
    else if (['--json', '--md', '--all', '--stdin', '--force'].includes(arg)) options[arg.slice(2)] = true;
    else if (arg.startsWith('-')) throw new Error(`Unknown option: ${arg}`);
    else options.paths.push(arg);
  }
  return options;
}

async function hook(name) {
  try {
    if (!['session-start', 'user-prompt', 'post-edit', 'pre-bash', 'stop'].includes(name)) return;
    const input = JSON.parse(readStdin());
    const handler = (await import(`../lib/hooks/${name}.mjs`)).default;
    const result = await handler(input);
    if (result) process.stdout.write(`${JSON.stringify(result)}\n`);
  } catch { /* Hooks must not interrupt the user's work on internal errors. */ }
}

async function main(args) {
  const [command, ...rest] = args;
  if (command === 'hook') { await hook(rest[0]); return; }
  if (!command || ['--help', '-h', 'help'].includes(command)) {
    console.log('Usage: tells scan [paths...] [--json|--md] [--all] [--domain a,b] [--lang en] [--stdin --as file.ext] [--diff [ref]]\n       tells rules [--json] | explain <id> | brief init [--force]\n       tells registry add|list|check [--json] | judges [--json] | corpus <dir> [--json]\n       tells shot <url-or-file> [--out dir] [--sizes 1440x900,390x844] [--motion] [--json] [--timeout 30]\n       tells crossjudge <blind|reader|code> <paths...> [--with codex|agy|gemini] [--out file] [--timeout 300] [--reader "one line"]\n       tells art <subject> [<subject>...] [--style "one sentence"] [--palette "#hex,#hex,..."] [--out dir] [--with codex|agy|openai|gemini-api|together] [--json] [--timeout 600]\nArt providers: codex, agy, OPENAI_API_KEY, GEMINI_API_KEY, TOGETHER_API_KEY (first available).\nArt models: TELLS_OPENAI_IMAGE_MODEL (gpt-image-1), TELLS_GEMINI_IMAGE_MODEL (gemini-2.5-flash-image), TELLS_TOGETHER_IMAGE_MODEL (black-forest-labs/FLUX.2-dev). Default output: .tells/art/');
    return;
  }
  if (command === 'shot' || command === 'crossjudge' || command === 'art') {
    const options = { paths: [] };
    const values = new Set(command === 'shot' ? ['--out', '--sizes', '--timeout'] : command === 'art' ? ['--style', '--palette', '--out', '--with', '--timeout'] : ['--with', '--out', '--timeout', '--reader']);
    for (let i = 0; i < rest.length; i++) {
      const arg = rest[i];
      if (arg === '--') { options.paths.push(...rest.slice(i + 1)); break; }
      if (values.has(arg)) {
        if (!rest[i + 1] || rest[i + 1].startsWith('--')) throw new Error(`Missing value for ${arg}`);
        options[arg.slice(2)] = rest[++i];
      } else if (arg === '--json' && command !== 'crossjudge') options.json = true;
      else if (arg === '--motion' && command === 'shot') options.motion = true;
      else if (arg.startsWith('-')) throw new Error(`Unknown option: ${arg}`);
      else options.paths.push(arg);
    }
    if (options.timeout !== undefined) {
      options.timeout = Number(options.timeout);
      if (!Number.isFinite(options.timeout) || options.timeout <= 0 || options.timeout * 1000 > 2147483647) throw new Error('--timeout must be a positive number of seconds (at most 2147483)');
    }
    if (command === 'art') {
      const { art, formatArt } = await import('../lib/art.mjs');
      const result = await art({ ...options, subjects: options.paths });
      console.log(options.json ? JSON.stringify(result, null, 2) : formatArt(result, options.out));
    } else if (command === 'shot') {
      if (options.paths.length !== 1) throw new Error('Usage: tells shot <url-or-file> [--out dir] [--sizes 1440x900,390x844] [--motion] [--json] [--timeout 30]');
      const { shot, parseSizes, formatShot } = await import('../lib/shot.mjs');
      const result = await shot({ ...options, target: options.paths[0], sizes: parseSizes(options.sizes) });
      console.log(options.json ? JSON.stringify(result, null, 2) : formatShot(result));
      if (result.findings.some(finding => finding.severity === 'strong')) process.exitCode = 1;
    } else {
      const { crossjudge } = await import('../lib/crossjudge.mjs');
      console.log(await crossjudge({ ...options, kind: options.paths.shift() }));
    }
    return;
  }
  const options = parseOptions(rest);
  const { loadConfig, mergeConfig } = await import('../lib/config.mjs');
  const { scan } = await import('../lib/engine.mjs');
  const { formatCli } = await import('../lib/report.mjs');
  const { loadRules } = await import('../lib/rules.mjs');
  const { walkFiles, projectRoot, diffLines } = await import('../lib/files.mjs');
  const configFor = file => {
    const overrides = { all: !!options.all };
    if (options.domain) overrides.domains = options.domain.split(',').map(s => s.trim());
    if (options.lang) overrides.langs = [options.lang];
    return mergeConfig(loadConfig(file), overrides);
  };
  if (command === 'scan') {
    let results;
    if (options.stdin) {
      const file = options.as || 'stdin.txt';
      results = [scan({ path: file, content: readStdin(), config: configFor(file), langHint: options.lang })];
    } else {
      const cwd = process.cwd();
      const changed = options.diff !== undefined ? diffLines(options.diff, cwd) : null;
      const files = walkFiles(options.paths.length ? options.paths : changed ? [...changed.keys()] : ['.'], { root: projectRoot(cwd) }).filter(file => !changed || changed.has(file));
      results = files.map(file => {
        const config = configFor(file);
        const result = scan({ path: file, content: fs.readFileSync(file, 'utf8'), config, langHint: options.lang });
        const lines = changed?.get(file);
        if (lines) {
          result.findings = result.findings.filter(f => lines.has(f.line));
          result.clusters = result.clusters.map(c => {
            const findings = c.findings.filter(f => lines.has(f.line));
            return { ...c, findings, count: findings.length, per1k: c.count ? c.per1k * findings.length / c.count : 0, ids: [...new Set(findings.map(f => f.id))], line: findings[0]?.line };
          }).filter(c => c.count >= config.minWeakHits && (['ui', 'code', 'test'].includes(c.domain) || c.per1k >= config.weakPer1k));
          const members = new Set(result.clusters.flatMap(c => c.findings));
          result.findings = result.findings.filter(f => f.severity !== 'weak' || members.has(f));
          result.score = Math.max(0, 100 - 15 * result.findings.filter(f => f.severity === 'strong').length - 8 * result.clusters.length);
        }
        return result;
      });
    }
    console.log(formatCli(results, { json: options.json, markdown: options.md }));
    if (results.some(r => r.findings.some(f => f.severity === 'strong'))) process.exitCode = 1;
  } else if (command === 'rules' || command === 'explain') {
    const rules = loadRules(configFor(process.cwd()));
    if (command === 'rules') console.log(options.json ? JSON.stringify(rules, null, 2) : rules.map(r => `${r.id}\t${r.severity}\t${r.domain}\t${r.message}`).join('\n'));
    else {
      const rule = rules.find(r => r.id === options.paths[0]);
      if (!rule) throw new Error(`Unknown rule: ${options.paths[0] || '(missing id)'}`);
      console.log(`${rule.id}\n${rule.message}\nFix: ${rule.fix}\nFalse positives: ${rule.fp}\nSource: ${rule.source}\nBad examples:\n${rule.examples.bad.map(s => `  ${s}`).join('\n')}\nGood examples:\n${rule.examples.good.map(s => `  ${s}`).join('\n')}`);
    }
  } else if (command === 'brief') {
    if (options.paths[0] !== 'init') throw new Error('Usage: tells brief init [--force]');
    const file = path.join(process.cwd(), '.tells', 'brief.md');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, fs.readFileSync(path.join(root, 'templates', 'brief.md')), { flag: options.force ? 'w' : 'wx' });
    console.log(`Created ${file}`);
  } else if (command === 'registry') {
    const { addRegistry, readRegistry, checkRegistry } = await import('../lib/registry.mjs');
    const operation = options.paths[0];
    const data = operation === 'add' ? addRegistry() : operation === 'list' ? readRegistry() : operation === 'check' ? checkRegistry() : null;
    if (!data) throw new Error('Usage: tells registry add|list|check [--json]');
    if (options.json) console.log(JSON.stringify(data, null, 2));
    else if (operation === 'add') console.log(`Registered ${data.name}: ${data.fonts.length} fonts, ${data.colors.length} colors`);
    else if (operation === 'list') console.log(['Project\tPath\tFonts\tColors', ...data.map(p => `${p.name}\t${p.path}\t${p.fonts.join(', ')}\t${p.colors.join(', ')}`)].join('\n'));
    else console.log(data.length ? data.map(r => `${r.project.name}\t${r.fonts.length} shared fonts\t${r.colors.length} near colors\t${r.project.path}`).join('\n') : 'No similar projects.');
  } else if (command === 'judges') {
    const { detectJudges } = await import('../lib/executables.mjs');
    const data = detectJudges();
    console.log(options.json ? JSON.stringify(data, null, 2) : Object.entries(data).map(([k, v]) => `${k}\t${v}`).join('\n'));
  } else if (command === 'corpus') {
    if (!options.paths.length) throw new Error('Usage: tells corpus <dir> [--json]');
    const hits = new Map();
    let words = 0, strong = 0, clusters = 0;
    const files = walkFiles(options.paths);
    for (const file of files) {
      const result = scan({ path: file, content: fs.readFileSync(file, 'utf8'), config: configFor(file) });
      words += result.words;
      strong += result.findings.filter(f => f.severity === 'strong').length;
      clusters += result.clusters.length;
      for (const finding of result.findings) hits.set(finding.id, (hits.get(finding.id) || 0) + 1);
    }
    const data = { files: files.length, words, strong, strongPer10k: words ? strong * 10000 / words : 0, clusters, clustersPer10k: words ? clusters * 10000 / words : 0, topRules: [...hits].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([id, count]) => ({ id, count })) };
    console.log(options.json ? JSON.stringify(data, null, 2) : `${words} words scanned\n${strong} strong (${data.strongPer10k.toFixed(2)} per 10k words)\n${clusters} clusters (${data.clustersPer10k.toFixed(2)} per 10k words)\n${data.topRules.map(r => `${r.id}\t${r.count}`).join('\n')}`);
  } else throw new Error(`Unknown command: ${command}`);
}

main(process.argv.slice(2)).catch(error => {
  if (process.argv[2] === 'hook') return;
  console.error(`tells: ${error.message.replace(/[\r\n]+/g, ' ')}`);
  process.exitCode = error.exitCode || 2;
});
