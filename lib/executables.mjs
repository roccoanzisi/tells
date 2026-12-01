import fs from 'node:fs';
import path from 'node:path';

export function executable(file, platform = process.platform) {
  try {
    fs.accessSync(file, platform === 'win32' ? fs.constants.F_OK : fs.constants.X_OK);
    return fs.statSync(file).isFile();
  } catch { return false; }
}

export function findExecutable(name, { env = process.env, platform = process.platform } = {}) {
  const suffixes = platform === 'win32' ? ['', ...(env.PATHEXT || '.EXE;.CMD;.BAT').split(';')] : [''];
  for (const dir of (env.PATH || '').split(platform === 'win32' ? ';' : path.delimiter).filter(Boolean)) {
    for (const suffix of suffixes) {
      const file = path.join(dir, name + suffix);
      if (executable(file, platform)) return file;
    }
  }
  return null;
}

export function detectJudges(options) {
  return Object.fromEntries(['codex', 'agy', 'gemini'].map(name => [name, !!findExecutable(name, options)]));
}
