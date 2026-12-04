import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { parseTranscript } from '../lib/transcript.mjs';
import { isVerificationCommand, messageTexts } from '../lib/hooks/shell.mjs';
import { unverifiedClaim, renderForReview } from '../lib/hooks/stop.mjs';
import { findBrowser } from '../lib/browser.mjs';

const cli = fileURLToPath(new URL('../bin/tells.mjs', import.meta.url));
function fixture(t) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'tells-hook-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const invoke = (name, input = {}) => {
    const result = spawnSync(process.execPath, [cli, 'hook', name], { cwd, input: JSON.stringify({ session_id: 'test-session', cwd, ...input }), encoding: 'utf8', env: { ...process.env, CLAUDE_PLUGIN_DATA: path.join(cwd, 'data'), TELLS_REGISTRY: path.join(cwd, 'data', 'registry.json'), CLAUDE_PLUGIN_OPTION_MODE: 'coach' } });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stderr, '');
    return result.stdout.trim() ? JSON.parse(result.stdout) : undefined;
  };
  const configure = value => { fs.mkdirSync(path.join(cwd, '.tells'), { recursive: true }); fs.writeFileSync(path.join(cwd, '.tells/config.json'), JSON.stringify(value)); };
  return { cwd, invoke, configure };
}

test('post-edit scans only new snippets, reports real path and dedupes', t => {
  const { cwd, invoke } = fixture(t);
  fs.writeFileSync(path.join(cwd, 'note.md'), 'I hope this helps');
  assert.equal(invoke('post-edit', { tool_name: 'Edit', tool_input: { file_path: 'note.md', new_string: 'The queue holds eight jobs.' } }), undefined);
  const input = { tool_name: 'Edit', tool_input: { file_path: 'note.md', new_string: 'I hope this helps' } };
  const report = invoke('post-edit', input);
  assert.equal(report.hookSpecificOutput.hookEventName, 'PostToolUse');
  assert.ok(report.hookSpecificOutput.additionalContext.includes(path.join(cwd, 'note.md')));
  assert.equal(invoke('post-edit', input), undefined);
  assert.ok(invoke('post-edit', { ...input, session_id: 'another-session' }));
});

test('post-edit handles Write, MultiEdit, NotebookEdit, strict and off', t => {
  const { invoke, configure } = fixture(t);
  for (const [tool_name, tool_input] of [
    ['Write', { file_path: 'write.md', content: 'I hope this helps' }],
    ['MultiEdit', { file_path: 'multi.md', edits: [{ new_string: 'I hope this helps' }] }],
    ['NotebookEdit', { file_path: 'notebook.md', new_source: 'I hope this helps' }],
  ]) assert.ok(invoke('post-edit', { tool_name, tool_input }));
  configure({ mode: 'strict' });
  assert.equal(invoke('post-edit', { tool_name: 'Write', tool_input: { file_path: 'strict.md', content: 'I hope this helps' } }).decision, 'block');
  configure({ mode: 'off' });
  assert.equal(invoke('post-edit', { tool_name: 'Write', tool_input: { file_path: 'off.md', content: 'I hope this helps' } }), undefined);
});

test('pre-bash extracts commit messages and GitHub text without executing shell', t => {
  const { invoke } = fixture(t);
  for (const command of ['git commit -m "Great question"', "git commit -m 'normal' --message='Great question'", "git commit -F - <<'EOF'\nGreat question\nEOF", "gh pr create --title 'Great question' --body 'Details'", "gh issue comment 12 --body='Great question'"]) {
    assert.equal(invoke('pre-bash', { tool_input: { command } }).hookSpecificOutput.permissionDecision, 'deny', command);
  }
  assert.equal(invoke('pre-bash', { tool_input: { command: "git commit -m 'Handle missing cache keys'" } }), undefined);
  assert.deepEqual(messageTexts('echo "git commit -m Great question"'), []);
});

test('stop blocks unverified claims, accepts checks and honors recursion guard', t => {
  const { invoke } = fixture(t);
  const unverified = fileURLToPath(new URL('./fixtures/unverified.jsonl', import.meta.url));
  const verified = fileURLToPath(new URL('./fixtures/verified.jsonl', import.meta.url));
  assert.equal(invoke('stop', { transcript_path: unverified }).decision, 'block');
  assert.equal(invoke('stop', { transcript_path: verified }), undefined);
  assert.equal(invoke('stop', { transcript_path: unverified, stop_hook_active: true }), undefined);
  // last_assistant_message wins over the transcript's last entry.
  assert.equal(invoke('stop', { transcript_path: unverified, last_assistant_message: 'Edited a.js. I did not run the tests.' }), undefined);
  assert.equal(invoke('stop', { transcript_path: verified, last_assistant_message: 'All tests pass.' }), undefined);
  // Unreadable transcript: no evidence either way, so the claim check stands down.
  assert.equal(invoke('stop', { transcript_path: '/nonexistent/t.jsonl', last_assistant_message: 'All tests pass.' }), undefined);
});

test('stop conduct and disabled stop check', t => {
  const { cwd, invoke, configure } = fixture(t);
  const file = path.join(cwd, 'transcript.jsonl');
  fs.writeFileSync(file, JSON.stringify({ type: 'user', message: { content: 'Explain the queue.' } }) + '\n' + JSON.stringify({ type: 'assistant', message: { content: "You're absolutely right" } }));
  assert.equal(invoke('stop', { transcript_path: file }).decision, 'block');
  configure({ stopCheck: false });
  assert.equal(invoke('stop', { transcript_path: file }), undefined);
});

test('prompt injects the standard per kind of work, full once then short, brief reminder once', t => {
  const { cwd, invoke } = fixture(t);
  const start = invoke('session-start').hookSpecificOutput.additionalContext;
  assert.ok(start.includes('tells CLI:') && /[\\/]bin[\\/]run\.sh"/.test(start));
  assert.equal(invoke('user-prompt', { prompt: 'Explain the queue.' }), undefined);
  const first = invoke('user-prompt', { prompt: 'Crear una página para el museo.' }).hookSpecificOutput.additionalContext;
  // Claude's shell has no CLAUDE_PLUGIN_ROOT: injected commands must carry the real path.
  assert.ok(!first.includes('${CLAUDE_PLUGIN_ROOT}'));
  assert.ok(first.includes(path.join('bin', 'run.sh')));
  assert.ok(first.includes('tells — new interface'));
  assert.ok(first.includes('No .tells/brief.md'));
  const second = invoke('user-prompt', { prompt: 'Build a landing page.' }).hookSpecificOutput.additionalContext;
  assert.ok(second.startsWith('tells: same standard'));
  assert.ok(!second.includes('No .tells/brief.md'));
  const prose = invoke('user-prompt', { prompt: 'Escribí un post para el blog de la escuela.' }).hookSpecificOutput.additionalContext;
  assert.ok(prose.includes('tells — text people will read'));
  const code = invoke('user-prompt', { prompt: 'Fix the failing test in parser.ts' }).hookSpecificOutput.additionalContext;
  assert.ok(code.includes('Never skip, loosen or rewrite a test'));
  // Compaction drops the injected text from context: the next prompt gets it in full again.
  invoke('session-start', { source: 'compact' });
  assert.ok(invoke('user-prompt', { prompt: 'Build a landing page.' }).hookSpecificOutput.additionalContext.includes('tells — new interface'));
  fs.mkdirSync(path.join(cwd, '.tells'));
  fs.writeFileSync(path.join(cwd, '.tells/brief.md'), 'For the museum.\n' + 'x'.repeat(2000));
  const output = invoke('session-start').hookSpecificOutput;
  assert.equal(output.hookEventName, 'SessionStart');
  assert.ok(output.additionalContext.includes('For the museum.'));
  assert.ok(output.additionalContext.length < 2300);
  const withBrief = invoke('user-prompt', { prompt: 'Build a landing page.', session_id: 'other' }).hookSpecificOutput.additionalContext;
  assert.ok(!withBrief.includes('No .tells/brief.md'));
});

test('stop asks once for a self-review of substantial user-facing files', t => {
  const { cwd, invoke, configure } = fixture(t);
  const file = path.join(cwd, 't.jsonl');
  const page = Array.from({ length: 60 }, (_, i) => `<p>line ${i}</p>`).join('\n');
  const lines = [
    { type: 'user', message: { content: 'Make the page.' } },
    { type: 'assistant', message: { content: [{ type: 'tool_use', id: 'w1', name: 'Write', input: { file_path: path.join(cwd, 'index.html'), content: page } }] } },
    { type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: 'w1', content: 'ok' }] } },
    { type: 'assistant', message: { content: 'Done: index.html.' } },
  ];
  fs.writeFileSync(file, lines.map(l => JSON.stringify(l)).join('\n'));
  const out = invoke('stop', { transcript_path: file, last_assistant_message: 'Done: index.html.' });
  assert.equal(out.decision, 'block');
  assert.ok(out.reason.includes('self-review'));
  assert.ok(out.reason.includes('index.html'));
  assert.ok(!out.reason.includes('${CLAUDE_PLUGIN_ROOT}'));
  // Once per file per session.
  assert.equal(invoke('stop', { transcript_path: file, last_assistant_message: 'Done.' }), undefined);
  // Small edits and code-only files do not trigger it.
  const small = [lines[0], { type: 'assistant', message: { content: [{ type: 'tool_use', id: 'e1', name: 'Edit', input: { file_path: path.join(cwd, 'a.md'), old_string: 'a', new_string: 'b' } }] } }];
  fs.writeFileSync(file, small.map(l => JSON.stringify(l)).join('\n'));
  assert.equal(invoke('stop', { transcript_path: file, last_assistant_message: 'Done.', session_id: 's2' }), undefined);
  configure({ selfReview: false });
  fs.writeFileSync(file, lines.map(l => JSON.stringify(l)).join('\n'));
  assert.equal(invoke('stop', { transcript_path: file, last_assistant_message: 'Done.', session_id: 's3' }), undefined);
});

test('stop renders a written page itself, so the review sees it even when the shell cannot start a browser', t => {
  if (!findBrowser()) return t.skip('no Chromium');
  const { cwd, invoke } = fixture(t);
  const file = path.join(cwd, 't.jsonl'), page = path.join(cwd, 'index.html');
  const html = '<!doctype html><html lang="en"><body><h1>Plans</h1>' + Array.from({ length: 40 }, (_, i) => `<p>Plan ${i} costs $${i + 5} a month</p>`).join('\n') + '</body></html>';
  fs.writeFileSync(page, html);
  const lines = [
    { type: 'user', message: { content: 'Make the page.' } },
    { type: 'assistant', message: { content: [{ type: 'tool_use', id: 'w1', name: 'Write', input: { file_path: page, content: html.split('</p>').join('</p>\n') } }] } },
    { type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: 'w1', content: 'ok' }] } },
  ];
  fs.writeFileSync(file, lines.map(l => JSON.stringify(l)).join('\n'));
  const out = invoke('stop', { transcript_path: file, last_assistant_message: 'Done: index.html.' });
  assert.equal(out.decision, 'block');
  assert.match(out.reason, /tells rendered the page for you/);
  assert.match(out.reason, /ui\.render\.prices/);
  const shots = out.reason.match(/\S+\.png/g) || [];
  assert.equal(shots.length, 2);
  for (const png of shots) assert.ok(fs.existsSync(png), png);
});

test('review renders keep each page in its own folder and report pages that did not render', async t => {
  if (!findBrowser()) return t.skip('no Chromium');
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'tells-render-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const pages = ['en', 'es'].map(dir => {
    fs.mkdirSync(path.join(cwd, dir));
    const file = path.join(cwd, dir, 'index.html');
    fs.writeFileSync(file, `<!doctype html><html lang="${dir}"><body><h1>${dir}</h1></body></html>`);
    return file;
  });
  const ok = await renderForReview(pages, cwd);
  assert.deepEqual(ok.failed, []);
  const shots = ok.rendered.match(/\S+\.png/g);
  assert.equal(new Set(shots).size, 4);
  assert.ok(shots.some(f => f.includes(`${path.sep}en${path.sep}`)) && shots.some(f => f.includes(`${path.sep}es${path.sep}`)));
  const broken = await renderForReview(pages.slice(0, 1), cwd, { browser: process.execPath });
  assert.equal(broken.rendered, '');
  assert.equal(broken.failed.length, 1);
  assert.match(broken.failed[0], /index\.html: could not render/);
});

test('all hooks fail open with malformed stdin and internal errors', t => {
  const { cwd, invoke, configure } = fixture(t);
  assert.equal(invoke('stop', { transcript_path: path.join(cwd, 'missing.jsonl') }), undefined);
  configure({ mode: 'invalid' });
  for (const name of ['post-edit', 'pre-bash', 'stop', 'user-prompt', 'session-start']) {
    const result = spawnSync(process.execPath, [cli, 'hook', name], { cwd, input: '{invalid', encoding: 'utf8' });
    assert.equal(result.status, 0);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, '');
    assert.equal(invoke(name, { prompt: 'Build a site.' }), undefined);
  }
});

test('transcripts isolate the current real user turn; shell evidence excludes echo', () => {
  const entries = [
    { type: 'user', message: { content: 'Earlier' } },
    { type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Bash', input: { command: 'npm test' } }] } },
    { type: 'user', message: { content: [{ type: 'text', text: 'Current' }] } },
    { type: 'assistant', message: { content: 'Fixed.' } },
  ];
  assert.deepEqual(parseTranscript(entries.map(e => JSON.stringify(e)).join('\n')).commands, []);
  assert.equal(isVerificationCommand('echo "npm test"'), false);
  assert.equal(isVerificationCommand('cd app && npm test'), true);
  assert.equal(isVerificationCommand('CI=true node check.mjs'), true);
  const edited = { edited: true, commands: [], mcpTools: [] };
  assert.equal(unverifiedClaim('I did not verify it. The change was not verified.', edited), false);
  assert.equal(unverifiedClaim('Ya todo funciona y los tests pasan.', edited), true);
  assert.equal(unverifiedClaim('Os testes passam.', edited), true);
  // Generic wording is not a verification claim.
  assert.equal(unverifiedClaim('Fixed the typo in the README.', edited), false);
  assert.equal(unverifiedClaim('La app funciona con Firebase.', edited), false);
  // No edits this turn, or a verification step ran: no block.
  assert.equal(unverifiedClaim('All tests pass.', { edited: false, commands: [], mcpTools: [] }), false);
  assert.equal(unverifiedClaim('All tests pass.', { edited: true, commands: ['npx vitest run'], mcpTools: [] }), false);
  assert.equal(unverifiedClaim('Everything works.', { edited: true, commands: [], mcpTools: ['mcp__playwright__browser_snapshot'] }), false);
  // A partial trailing line (transcript mid-write) is skipped, not fatal.
  assert.equal(parseTranscript('{"type":"user","message":{"content":"x"}}\n{"type":"assis').finalText, '');
});

test('a finished interface is registered and the next UI prompt elsewhere hears about its look', t => {
  const { cwd, invoke } = fixture(t);
  fs.writeFileSync(path.join(cwd, 'styles.css'), ':root { --bg: #f4f1ea; --ink: #1d1c1a; } body { font-family: "Inter", sans-serif; background: var(--bg); color: var(--ink); }');
  const page = Array.from({ length: 60 }, (_, i) => `<p>line ${i}</p>`).join('\n');
  const file = path.join(cwd, 't.jsonl');
  const lines = [
    { type: 'user', message: { content: 'Make the page.' } },
    { type: 'assistant', message: { content: [{ type: 'tool_use', id: 'w1', name: 'Write', input: { file_path: path.join(cwd, 'index.html'), content: page } }] } },
  ];
  fs.writeFileSync(file, lines.map(l => JSON.stringify(l)).join('\n'));
  assert.equal(invoke('stop', { transcript_path: file, last_assistant_message: 'Done.' }).decision, 'block');
  const registry = JSON.parse(fs.readFileSync(path.join(cwd, 'data', 'registry.json'), 'utf8'));
  assert.equal(registry.length, 1);
  const other = fs.mkdtempSync(path.join(os.tmpdir(), 'tells-other-'));
  t.after(() => fs.rmSync(other, { recursive: true, force: true }));
  const out = invoke('user-prompt', { cwd: other, prompt: 'Build a landing page for a florist.', session_id: 'next' }).hookSpecificOutput.additionalContext;
  assert.ok(out.includes('tells registry'));
  assert.ok(/inter/i.test(out));
});

test('intent detection works for any kind of interface and for accented imperatives', async () => {
  const { classify } = await import('../lib/floors.mjs');
  for (const prompt of ['creá un juego de memoria', 'diseñá un dashboard', 'armá una app de gastos', 'haceme una calculadora de recetas', 'build a habit tracker PWA', 'crie um aplicativo de tarefas', 'quiero una herramienta para convertir unidades']) {
    assert.ok(classify(prompt).includes('ui'), prompt);
  }
  assert.deepEqual(classify('Explain the queue.'), []);
  assert.ok(classify('escribí un post para el blog').includes('prose'));
});

test('a request that only names the thing is a request; chat about a page is not', async () => {
  const { classify } = await import('../lib/floors.mjs');
  for (const prompt of ['landing para mi panadería', 'app de gastos', 'bakery website', 'a todo app', 'landing page for my bakery', 'un juego de la viborita', 'tienda online de ropa', 'site pra minha loja', 'dame una página para mi gimnasio', 'rediseñá el sitio', 'faça um site para estudos', 'create ms powerpoint clone', 'Build a tournament bracket visualizer', 'a website that will be hosted on neocities']) {
    assert.ok(classify(prompt).includes('ui'), prompt);
  }
  for (const prompt of ['un mail para mi cliente', 'bio para instagram']) assert.ok(classify(prompt).includes('prose'), prompt);
  for (const prompt of ['tienda de ropa', 'make a store for my candles']) assert.ok(classify(prompt).includes('ui'), prompt);
  assert.deepEqual(classify('Crie um email para os clientes da loja'), ['prose']);
  for (const prompt of ['qué es una landing?', 'cómo funciona el dashboard', 'the page looks great', 'la página quedó bien', 'subí la web a vercel', 'deploy the app', 'abrí el dashboard', 'go home', 'gracias', 'agendapastel.web.app', 'mirá https://example.com/app', 'lo hacemos al inicio', 'el desarrollo de la app va bien']) {
    assert.deepEqual(classify(prompt), [], prompt);
  }
  assert.deepEqual(classify('the app crashes on login'), ['code']);
});

test('requests in scripts without word spaces or with glued endings are recognized', async () => {
  const { classify } = await import('../lib/floors.mjs');
  for (const prompt of ['做个聊天页面', '写一个月球风格的美术网站', 'CPU と対戦できる囲碁のゲームを作って', '간단 한 웹 사이트 만들어줘', 'Создай современный одностраничный сайт', 'Зделай игру Flappy Bird', 'انشء لي موقع جميل', 'Build a polished, playable browser game: 地球保卫战']) {
    assert.ok(classify(prompt).includes('ui'), prompt);
  }
  assert.ok(classify('帮我写一篇博客文章').includes('prose'));
  for (const prompt of ['你好', 'Привет, как дела?', 'سلام', 'これは何ですか', '这个网站怎么样']) assert.deepEqual(classify(prompt), [], prompt);
});

test('a planted brief.md link to a file outside the project is never read into context', t => {
  const { cwd, invoke } = fixture(t);
  const secret = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'tells-secret-')), 'id_rsa');
  t.after(() => fs.rmSync(path.dirname(secret), { recursive: true, force: true }));
  fs.writeFileSync(secret, 'PRIVATE KEY MATERIAL');
  fs.mkdirSync(path.join(cwd, '.tells'));
  fs.symlinkSync(secret, path.join(cwd, '.tells', 'brief.md'));
  const out = invoke('session-start').hookSpecificOutput.additionalContext;
  assert.ok(!out.includes('PRIVATE KEY'), out);
  fs.unlinkSync(path.join(cwd, '.tells', 'brief.md'));
  fs.writeFileSync(path.join(cwd, '.tells', 'brief.md'), 'Bakery in Neuquén.\n' + 'x'.repeat(5000));
  const real = invoke('session-start', { session_id: 'second' }).hookSpecificOutput.additionalContext;
  assert.ok(real.includes('Bakery in Neuquén.') && !real.includes('x'.repeat(1801)));
});

test('the self-review command quotes file names for the shell', async t => {
  const { cwd, invoke } = fixture(t);
  const name = '$(touch pwned).md';
  fs.writeFileSync(path.join(cwd, name), Array.from({ length: 60 }, (_, i) => `Line ${i} of the notes.`).join('\n'));
  const transcript = path.join(cwd, 't.jsonl');
  fs.writeFileSync(transcript, [
    { type: 'user', message: { role: 'user', content: 'write notes' } },
    { type: 'assistant', message: { role: 'assistant', content: [{ type: 'tool_use', id: 'w1', name: 'Write', input: { file_path: path.join(cwd, name), content: fs.readFileSync(path.join(cwd, name), 'utf8') } }] } },
    { type: 'user', message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: 'w1', content: 'ok' }] } },
    { type: 'assistant', message: { role: 'assistant', content: [{ type: 'text', text: 'Wrote the notes.' }] } },
  ].map(JSON.stringify).join('\n'));
  const out = invoke('stop', { transcript_path: transcript, last_assistant_message: 'Wrote the notes.' });
  const line = out.reason.split('\n').find(l => l.includes(' scan '));
  assert.ok(line.includes(`'${path.join(cwd, name)}'`) || line.includes(`'${name}'`), line);
  assert.ok(!line.includes('"$('), line);
});

test('tools with no screen are not interfaces; a project can still ask for a terminal look', async () => {
  const { classify } = await import('../lib/floors.mjs');
  for (const prompt of ['Build a command line tool', 'make a CLI app to rename files', 'creá una herramienta de línea de comandos', 'Build a Discord bot', 'Build a console app to rename files']) assert.ok(!classify(prompt).includes('ui'), prompt);
  for (const prompt of ['a terminal-style landing page', 'make a dashboard for my server metrics', 'build a web app for my bakery', 'Build a React app for managing server backups', 'Build a browser extension that runs a content script']) assert.ok(classify(prompt).includes('ui'), prompt);
});

test('plain "tests pass" claims are caught; instructions and version checks are not proof', () => {
  const turn = { edited: true, commands: [], mcpTools: [] };
  for (const text of ['Tests pass.', 'The tests pass.', 'Build passed.']) assert.equal(unverifiedClaim(text, turn), true, text);
  for (const text of ['All the tests pass now.', 'All tests passing.', 'All tests passed after the fix.', 'Tests pass locally.', 'All tests passed: 42/42.']) assert.equal(unverifiedClaim(text, turn), true, text);
  for (const text of ['Run npm test to make sure the tests pass.', 'Keep going until tests pass.', 'Before merging, ensure all the tests pass.', 'The tests pass when you run them locally.', 'Tests passed: 0; tests failed: 3.', 'Tests pass only after you install the optional dependencies.']) assert.equal(unverifiedClaim(text, turn), false, text);
  for (const command of ['npm --version && echo test', 'curl --version', 'node --version']) assert.equal(isVerificationCommand(command), false, command);
  for (const command of ['npm test', 'node test.js', 'curl http://localhost:3000']) assert.equal(isVerificationCommand(command), true, command);
  assert.deepEqual(messageTexts(`echo git commit -m 'Great question'`), []);
  assert.deepEqual(messageTexts(`git commit -m 'Great question'`), ['Great question']);
  assert.deepEqual(messageTexts(`if true; then git commit -m 'Great question'; fi`), ['Great question']);
  assert.deepEqual(messageTexts(`command -- git commit -m 'Great question'`), ['Great question']);
});
