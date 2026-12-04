import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export function resolveLauncher(command, args, platform = process.platform) {
  if (platform !== 'win32' || !/\.(cmd|bat)$/i.test(command)) return { command, args };
  // npm's Windows shims require a shell; invoke their Node entry point directly instead.
  const shim = fs.readFileSync(command, 'utf8');
  for (const match of shim.matchAll(/%(?:~dp0|dp0%)[\\/]([^"\r\n]+?\.(?:mjs|cjs|js))"/gi)) {
    const entry = path.resolve(path.dirname(command), match[1].replaceAll('\\', path.sep));
    if (fs.existsSync(entry)) return { command: process.execPath, args: [entry, ...args] };
  }
  throw new Error(`Cannot run Windows launcher ${command} without a shell; install a native executable or Node CLI shim.`);
}

// Environment for a coding agent that runs with tools: without API keys, tokens and passwords,
// so text injected into its prompt cannot make it send them anywhere.
export function withoutSecrets(env = process.env) {
  return Object.fromEntries(Object.entries(env).filter(([name]) => !/(?:KEY|TOKEN|SECRET|PASSWORD|PASSWD|CREDENTIAL|COOKIE|SESSION|AUTH)/i.test(name)));
}

export function runProcess(command, args, { timeout, cwd = process.cwd(), env = process.env } = {}) {
  ({ command, args } = resolveLauncher(command, args));
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
    let stdout = '', stderr = '', timedOut = false;
    child.stdout.on('data', data => { stdout += data; });
    child.stderr.on('data', data => { stderr += data; });
    const timer = setTimeout(() => { timedOut = true; child.kill('SIGKILL'); }, timeout);
    child.once('error', error => { clearTimeout(timer); reject(error); });
    child.once('close', code => {
      clearTimeout(timer);
      if (timedOut) reject(new Error(`Timed out after ${timeout / 1000}s`));
      else if (code !== 0) reject(new Error(`${command} exited ${code}: ${stderr.trim() || 'no error output'}`));
      else resolve(stdout);
    });
  });
}
