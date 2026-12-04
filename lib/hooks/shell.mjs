// Tokenize shell syntax without evaluating substitutions or executing commands.
export function shellTokens(command) {
  const tokens = [];
  let value = '', started = false, quote = '';
  const flush = () => { if (started) tokens.push(value); value = ''; started = false; };
  for (let i = 0; i < command.length; i++) {
    const c = command[i];
    if (quote) {
      if (c === quote) { quote = ''; continue; }
      if (c === '\\' && quote !== "'" && /["\\$`\n]/.test(command[i + 1] || '')) { value += command[++i]; continue; }
      value += c;
    } else if (c === '"' || c === "'") { quote = c; started = true; }
    else if (c === '\\') { started = true; value += command[++i] || ''; }
    else if (/\s/.test(c)) { flush(); if (c === '\n') tokens.push(';'); }
    else if (/[;&|<>]/.test(c)) {
      flush();
      let op = c;
      if (command[i + 1] === c) op += command[++i];
      tokens.push(op);
    } else { started = true; value += c; }
  }
  flush();
  return tokens;
}

export function messageTexts(command) {
  const heredocs = new Map();
  const stripped = command.replace(/<<-?\s*(['"]?)([\w]+)\1[^\n]*\n([\s\S]*?)\n\2(?=\r?\n|$)/g, (all, quote, tag, body) => {
    heredocs.set(tag, body);
    return `<< ${tag}`;
  });
  const tokens = shellTokens(stripped);
  const messages = [];
  // Only a token in command position runs git or gh: "echo git commit -m …" prints text.
  const atCommand = new Set();
  for (let i = 0, expect = true; i < tokens.length; i++) {
    if ([';', '&&', '||', '|', '&', '(', ')'].includes(tokens[i])) { expect = true; continue; }
    if (!expect) continue;
    if (/^[A-Za-z_][\w]*=/.test(tokens[i]) || ['env', 'command', 'exec', 'sudo', 'time', 'nohup', '--', 'then', 'do', 'else', 'elif', 'if', 'while', 'until', '!', '{'].includes(tokens[i])) continue;
    atCommand.add(i); expect = false;
  }
  for (let i = 0; i < tokens.length; i++) {
    if (!atCommand.has(i)) continue;
    const executable = tokens[i].replaceAll('\\', '/').split('/').at(-1).replace(/\.exe$/i, '');
    let start = i + 1;
    let kind;
    if (executable === 'git') {
      while (tokens[start] === '-C' || tokens[start] === '-c' || tokens[start] === '--git-dir' || tokens[start] === '--work-tree') start += 2;
      if (tokens[start] === 'commit') { kind = 'git'; start++; }
    }
    if (executable === 'gh' && ((tokens[start] === 'pr' && ['create', 'edit'].includes(tokens[start + 1])) || (tokens[start] === 'issue' && ['create', 'comment'].includes(tokens[start + 1])))) { kind = 'gh'; start += 2; }
    if (!kind) continue;
    const parts = [];
    for (let j = start; j < tokens.length && ![';', '&&', '||', '|', '&'].includes(tokens[j]); j++) {
      const token = tokens[j];
      if (kind === 'git' && (token === '-m' || token === '--message')) { if (tokens[j + 1] !== undefined) parts.push(tokens[++j]); }
      else if (kind === 'git' && /^(?:--message=|-m.).*/.test(token)) parts.push(token.startsWith('--message=') ? token.slice(10) : token.slice(2));
      else if (kind === 'gh' && ['--title', '--body', '-t', '-b'].includes(token)) { if (tokens[j + 1] !== undefined) parts.push(tokens[++j]); }
      else if (kind === 'gh' && /^--(?:title|body)=/.test(token)) parts.push(token.slice(token.indexOf('=') + 1));
      else if (kind === 'git' && ['-F', '--file', '--file=-', '-F-'].includes(token)) {
        if (token === '-F' || token === '--file') j++;
        const tag = tokens.slice(j + 1).find((t, k, rest) => rest[k - 1] === '<<');
        if (tag && heredocs.has(tag)) parts.push(heredocs.get(tag));
      }
    }
    if (parts.length) messages.push(parts.join('\n\n'));
  }
  return messages;
}

export function isVerificationCommand(command) {
  const tokens = shellTokens(command);
  let atCommand = true;
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if ([';', '&&', '||', '|', '&'].includes(token)) { atCommand = true; continue; }
    if (!atCommand) continue;
    if (/^[A-Za-z_][\w]*=/.test(token) || ['env', 'command', 'npx', 'exec', 'sudo'].includes(token)) continue;
    atCommand = false;
    const exe = token.replaceAll('\\', '/').split('/').at(-1).replace(/\.exe$/i, '');
    let end = tokens.findIndex((t, j) => j > i && [';', '&&', '||', '|', '&'].includes(t));
    if (end < 0) end = tokens.length;
    const args = tokens.slice(i + 1, Math.min(end, i + 5));
    // "node --version" or "curl --help" checks nothing about the work.
    if (args.length && args.every(a => /^(?:--?v(?:ersion)?|--?h(?:elp)?|-V)$/.test(a))) continue;
    if (['npm', 'pnpm', 'yarn', 'bun'].includes(exe) && args.some(a => ['test', 'run', 'build', 'exec', 'vitest', 'jest', 'playwright'].includes(a))) return true;
    if (['go', 'cargo'].includes(exe) && args.some(a => ['test', 'build', 'run', 'check'].includes(a))) return true;
    if (['vitest', 'jest', 'pytest', 'make', 'tsc', 'node', 'nodejs', 'python', 'python3', 'deno', 'gradle', 'gradlew', 'mvn', 'playwright', 'curl'].includes(exe)) return true;
    if (exe === 'godot' && args.includes('--headless')) return true;
  }
  return false;
}
