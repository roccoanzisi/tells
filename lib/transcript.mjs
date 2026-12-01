import fs from 'node:fs';

const EDIT_TOOLS = new Set(['Write', 'Edit', 'MultiEdit', 'NotebookEdit']);

export function textContent(content) {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  return content.filter(b => b.type === 'text' && typeof b.text === 'string').map(b => b.text).join('\n');
}

function parseLines(input) {
  const entries = [];
  for (const line of input.split(/\r?\n/)) {
    if (!line.trim()) continue;
    // The transcript can be mid-write at Stop time: skip a partial line instead of failing.
    try { entries.push(JSON.parse(line)); } catch { /* partial line */ }
  }
  return entries;
}

// Everything the assistant did since the last real user message (tool results do not count as one).
export function parseTranscript(input) {
  const entries = parseLines(input);
  let start = -1;
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const content = entry.message?.content ?? entry.content;
    if (entry.type === 'user' && (typeof content === 'string' || (Array.isArray(content) && content.some(b => b.type !== 'tool_result')))) start = i;
  }
  const assistants = entries.slice(start + 1).filter(e => e.type === 'assistant');
  const last = assistants.at(-1);
  const finalText = last ? textContent(last.message?.content ?? last.content) : '';
  const toolUses = assistants.flatMap(e => {
    const content = e.message?.content ?? e.content;
    return Array.isArray(content) ? content.filter(b => b.type === 'tool_use') : [];
  });
  const commands = toolUses.filter(b => b.name === 'Bash' && typeof b.input?.command === 'string').map(b => b.input.command);
  const edits = toolUses.filter(b => EDIT_TOOLS.has(b.name)).map(b => {
    const i = b.input || {};
    const text = i.content ?? i.new_string ?? i.new_source ?? (Array.isArray(i.edits) ? i.edits.map(e => e.new_string || '').join('\n') : '');
    return { tool: b.name, file: i.file_path || i.notebook_path || '', lines: String(text).split('\n').length };
  });
  const edited = edits.length > 0;
  // MCP tools (browsers, game engines, test runners) can be the verification step.
  const mcpTools = toolUses.filter(b => typeof b.name === 'string' && b.name.startsWith('mcp__')).map(b => b.name);
  return { finalText, commands, edited, edits, mcpTools, assistants };
}

export function readTranscript(file) {
  try { return parseTranscript(fs.readFileSync(file, 'utf8')); } catch { return null; }
}
