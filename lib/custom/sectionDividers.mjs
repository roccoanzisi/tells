export default function sectionDividers(segment, options = {}) {
  if (segment.scope !== 'prose') return [];
  const minRules = options.minRules ?? 3;
  const lines = segment.text.split('\n');
  let offset = 0;
  let headings = 0;
  const rules = [];
  for (const line of lines) {
    if (/^ {0,3}#{1,6}\s+\S/.test(line)) headings++;
    else if (/^ {0,3}(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line)) rules.push({ index: offset + line.search(/\S/), length: line.trim().length });
    offset += line.length + 1;
  }
  if (rules.length < minRules) return [];
  if (headings > 0 && rules.length < headings - 2) return [];
  return [rules[0]];
}
