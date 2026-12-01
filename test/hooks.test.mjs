import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { parseTranscript } from '../lib/transcript.mjs';
import { isVerificationCommand, messageTexts } from '../lib/hooks/shell.mjs';
import { unverifiedClaim } from '../lib/hooks/stop.mjs';

const cli = fileURLToPath(new URL('../bin/tells.mjs', import.meta.url));
function fixture(t) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'tells-hook-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const invoke = (name, input = {}) => {
    const result = spawnSync(process.execPath, [cli, 'hook', name], { cwd, input: JSON.stringify({ session_id: 'test-session', cwd, ...input }), encoding: 'utf8', env: { ...process.env, CLAUDE_PLUGIN_DATA: path.join(cwd, 'data'), CLAUDE_PLUGIN_OPTION_MODE: 'coach' } });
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

test('prompt reminder is once per session and brief is injected on start', t => {
  const { cwd, invoke } = fixture(t);
  assert.equal(invoke('session-start'), undefined);
  assert.equal(invoke('user-prompt', { prompt: 'Explain the queue.' }), undefined);
  assert.ok(invoke('user-prompt', { prompt: 'Crear una página para el museo.' }).hookSpecificOutput.additionalContext.includes('no brief'));
  assert.equal(invoke('user-prompt', { prompt: 'Build a landing page.' }), undefined);
  fs.mkdirSync(path.join(cwd, '.tells'));
  fs.writeFileSync(path.join(cwd, '.tells/brief.md'), 'For the museum.\n' + 'x'.repeat(2000));
  const output = invoke('session-start').hookSpecificOutput;
  assert.equal(output.hookEventName, 'SessionStart');
  assert.equal(output.additionalContext.length, 'tells brief for this project:\n'.length + 1800);
  assert.equal(invoke('user-prompt', { prompt: 'Build a landing page.', session_id: 'other' }), undefined);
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
