import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { isInside, readInside, writeNoFollow, unlinkIfLink } from '../lib/files.mjs';
import { withoutSecrets } from '../lib/process.mjs';

function dirs(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'tells-files-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const project = path.join(root, 'project'), outside = path.join(root, 'outside');
  fs.mkdirSync(project); fs.mkdirSync(outside);
  return { project, outside };
}

test('writes replace a planted link instead of writing through it', t => {
  const { project, outside } = dirs(t);
  const notes = path.join(outside, 'notes.txt');
  fs.writeFileSync(notes, 'my notes');
  const shot = path.join(project, 'index-1440x900.png');
  fs.symlinkSync(notes, shot);
  writeNoFollow(shot, 'PNG');
  assert.equal(fs.readFileSync(notes, 'utf8'), 'my notes');
  assert.equal(fs.lstatSync(shot).isSymbolicLink(), false);
  assert.equal(fs.readFileSync(shot, 'utf8'), 'PNG');
  const other = path.join(project, 'other.png');
  fs.symlinkSync(notes, other);
  unlinkIfLink(other);
  assert.equal(fs.existsSync(other), false);
  assert.equal(fs.readFileSync(notes, 'utf8'), 'my notes');
});

test('inside checks follow links in the folders on the way', t => {
  const { project, outside } = dirs(t);
  fs.mkdirSync(path.join(project, '.tells'));
  fs.symlinkSync(outside, path.join(project, '.tells', 'shots'));
  assert.equal(isInside(project, path.join(project, '.tells', 'shots', 'page')), false);
  assert.equal(isInside(project, path.join(project, 'new', 'deep', 'file.png')), true);
  fs.writeFileSync(path.join(outside, 'secret'), 'secret');
  fs.symlinkSync(path.join(outside, 'secret'), path.join(project, 'brief.md'));
  assert.equal(readInside(project, path.join(project, 'brief.md'), 100), '');
  assert.equal(readInside(project, path.join(project, 'missing.md'), 100), '');
});

test('agents that approve their own tools get no secrets in their environment', () => {
  const env = withoutSecrets({ PATH: '/bin', HOME: '/home/a', OPENAI_API_KEY: 'k', GITHUB_TOKEN: 't', AWS_SECRET_ACCESS_KEY: 's', LANG: 'es_AR.UTF-8' });
  assert.deepEqual(Object.keys(env).sort(), ['HOME', 'LANG', 'PATH']);
});
