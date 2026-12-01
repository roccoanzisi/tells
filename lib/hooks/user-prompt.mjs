import fs from 'node:fs';
import path from 'node:path';
import { context, hookConfig, sessionState } from './common.mjs';

const intent = /\b(?:build|create|make|design|write|generate|crear|hacer|armar|diseñar|escribir|generar|criar|fazer|escrever|gerar)\b[\s\S]{0,160}?\b(?:landing|site|website|app|page|component|README|post|article|email|deck|logo|p[aá]gina|sitio|componente|art[ií]culo|correo|artigo|aplicaci[oó]n)\b/iu;
export default function userPrompt(input) {
  const config = hookConfig(input);
  if (config.mode === 'off' || !config.briefReminder || fs.existsSync(path.join(input.cwd || process.cwd(), '.tells', 'brief.md')) || !intent.test(input.prompt || '')) return;
  const state = sessionState(input);
  if (state.data.reminded) return;
  state.data.reminded = true;
  state.save();
  return context('UserPromptSubmit', 'tells: no brief for this project. Before writing, pin the specifics: who it is for, what real material exists (names, numbers, photos, quotes — never invent them), what real-world thing it resembles, and what it must not look or sound like. `/tells:brief` writes .tells/brief.md.');
}
