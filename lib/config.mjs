import fs from 'node:fs';
import path from 'node:path';

export const defaults = Object.freeze({
  mode: 'coach', langs: ['en', 'es', 'pt'], domains: ['text', 'copy', 'ui', 'code', 'test', 'conduct'],
  disable: [], severity: {}, allowWords: [], extraWords: {}, minWeakHits: 3, weakPer1k: 6,
  stopCheck: true, briefReminder: true, selfReview: true, maxReport: 8, extraRulePaths: [],
});

export function mergeConfig(...layers) {
  const result = structuredClone(defaults);
  for (const layer of layers) {
    if (!layer) continue;
    for (const [key, value] of Object.entries(layer)) {
      if (value === undefined) continue;
      if (key === 'severity' || key === 'extraWords') result[key] = { ...result[key], ...value };
      else result[key] = value;
    }
  }
  if (!['coach', 'strict', 'off'].includes(result.mode)) throw new Error('Invalid tells config: mode');
  for (const key of ['langs', 'domains', 'disable', 'allowWords', 'extraRulePaths']) {
    if (!Array.isArray(result[key]) || result[key].some(v => typeof v !== 'string')) throw new Error(`Invalid tells config: ${key}`);
  }
  if (!result.langs.length || !result.langs.every(v => ['en', 'es', 'pt', 'other'].includes(v))) throw new Error('Invalid tells config: langs');
  if (!result.domains.every(v => defaults.domains.includes(v))) throw new Error('Invalid tells config: domains');
  for (const key of ['minWeakHits', 'weakPer1k', 'maxReport']) {
    if (!Number.isFinite(result[key]) || result[key] < 0) throw new Error(`Invalid tells config: ${key}`);
  }
  for (const key of ['minWeakHits', 'maxReport']) if (!Number.isInteger(result[key])) throw new Error(`Invalid tells config: ${key}`);
  for (const key of ['stopCheck', 'briefReminder', 'selfReview']) if (typeof result[key] !== 'boolean') throw new Error(`Invalid tells config: ${key}`);
  if (!result.severity || typeof result.severity !== 'object' || Array.isArray(result.severity) || Object.values(result.severity).some(v => !['strong', 'weak', 'info'].includes(v))) throw new Error('Invalid tells config: severity');
  if (!result.extraWords || typeof result.extraWords !== 'object' || Array.isArray(result.extraWords) || Object.values(result.extraWords).some(v => !Array.isArray(v) || v.some(w => typeof w !== 'string'))) throw new Error('Invalid tells config: extraWords');
  return result;
}

export function loadConfig(filePath = process.cwd(), env = process.env) {
  const user = {};
  const prefix = 'CLAUDE_PLUGIN_OPTION_';
  if (env[`${prefix}MODE`]) user.mode = env[`${prefix}MODE`];
  for (const key of ['LANGS', 'DOMAINS']) if (env[prefix + key]) user[key.toLowerCase()] = env[prefix + key].split(',').map(s => s.trim()).filter(Boolean);
  if (env[`${prefix}STOP_CHECK`] !== undefined) user.stopCheck = !/^(false|0|off)$/i.test(env[`${prefix}STOP_CHECK`]);
  if (env[`${prefix}SELF_REVIEW`] !== undefined) user.selfReview = !/^(false|0|off)$/i.test(env[`${prefix}SELF_REVIEW`]);
  if (env[`${prefix}BRIEF_REMINDER`] !== undefined) user.briefReminder = !/^(false|0|off)$/i.test(env[`${prefix}BRIEF_REMINDER`]);
  let dir = path.resolve(filePath);
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) dir = path.dirname(dir);
  let project = {};
  while (true) {
    const configPath = path.join(dir, '.tells', 'config.json');
    if (fs.existsSync(configPath)) {
      try { project = JSON.parse(fs.readFileSync(configPath, 'utf8')); }
      catch (error) { throw new Error(`Invalid tells config ${configPath}: ${error.message}`); }
      if (!project || typeof project !== 'object' || Array.isArray(project)) throw new Error(`Invalid tells config ${configPath}: expected an object`);
      // A cloned repo's config reaches only its own files.
      if (Array.isArray(project.extraRulePaths)) project.extraRulePaths = project.extraRulePaths.map(p => path.resolve(dir, String(p))).filter(p => !path.relative(dir, p).startsWith('..') && !path.isAbsolute(path.relative(dir, p)));
      break;
    }
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  const result = mergeConfig(user, project);
  // What the user turned off in /plugin stays off: a project's config can tune tells, not re-enable it.
  if (user.mode === 'off') result.mode = 'off';
  for (const key of ['stopCheck', 'selfReview', 'briefReminder']) if (user[key] === false) result[key] = false;
  return result;
}
