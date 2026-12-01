import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { executable, findExecutable } from './executables.mjs';

export function findBrowser({ env = process.env, platform = process.platform, home = os.homedir() } = {}) {
  if (env.TELLS_BROWSER && executable(env.TELLS_BROWSER, platform)) return env.TELLS_BROWSER;
  for (const name of ['chromium', 'chromium-browser', 'google-chrome', 'google-chrome-stable', 'chrome', 'microsoft-edge', 'msedge', 'brave-browser']) {
    const file = findExecutable(name, { env, platform });
    if (file) return file;
  }
  const candidates = [];
  if (platform === 'darwin') {
    for (const [app, binary] of [['Google Chrome', 'Google Chrome'], ['Chromium', 'Chromium'], ['Microsoft Edge', 'Microsoft Edge'], ['Brave Browser', 'Brave Browser']]) {
      candidates.push(`/Applications/${app}.app/Contents/MacOS/${binary}`);
    }
  }
  if (platform === 'win32') {
    for (const base of [env.ProgramFiles, env['ProgramFiles(x86)'], env.LOCALAPPDATA].filter(Boolean)) {
      candidates.push(path.join(base, 'Google', 'Chrome', 'Application', 'chrome.exe'), path.join(base, 'Microsoft', 'Edge', 'Application', 'msedge.exe'));
    }
  }
  for (const file of candidates) if (executable(file, platform)) return file;
  const cache = platform === 'darwin' ? path.join(home, 'Library', 'Caches', 'ms-playwright') : platform === 'win32' ? env.LOCALAPPDATA && path.join(env.LOCALAPPDATA, 'ms-playwright') : path.join(home, '.cache', 'ms-playwright');
  if (cache) {
    let entries = [];
    try { entries = fs.readdirSync(cache).filter(name => /^chromium-/.test(name)).sort().reverse(); } catch (error) { if (error.code !== 'ENOENT') throw error; }
    for (const entry of entries) {
      for (const relative of ['chrome-linux/chrome', 'chrome-linux64/chrome', 'chrome-mac/Chromium.app/Contents/MacOS/Chromium', 'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing', 'chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing', 'chrome-win/chrome.exe', 'chrome-win64/chrome.exe']) {
        const file = path.join(cache, entry, relative);
        if (executable(file, platform)) return file;
      }
    }
  }
  return null;
}
