const INITIAL_NAME_RE = /(?:^|[\s—–-])(\p{Lu}\p{Ll}{1,20}\s+\p{Lu}\.)(?=$|[\s,.)])/gmu;
const QUOTE_NAME_ROLE_RE = /[“"«][^"”»\n]{12,240}["”»][\s\S]{0,60}?(?:^|[\s—–-])(\p{Lu}\p{Ll}{1,20}(?:\s+\p{Lu}\p{Ll}{1,20}|\s+\p{Lu}\.){1,2})\s*[,·|\n-]\s*(?:CEO|CTO|CFO|COO|CMO|VP|Founder|Co-?[Ff]ounder|Head of|Director|Product Manager|Lead|Engineer|Designer|Fundador|Fundadora|Gerente|Diretor|Diretora|Líder)\b/gmu;

export default function fakeTestimonials(segment, options = {}) {
  if (segment.scope !== 'uitext') return [];
  const minInitials = options.minInitials ?? 2;
  const minBlocks = options.minBlocks ?? 2;
  const initials = [...segment.text.matchAll(INITIAL_NAME_RE)].map(m => ({
    index: m.index + m[0].indexOf(m[1]),
    length: m[1].length,
  }));
  if (initials.length >= minInitials) return initials;

  const blocks = [...segment.text.matchAll(QUOTE_NAME_ROLE_RE)].map(m => ({
    index: m.index,
    length: Math.min(m[0].length, 80),
  }));
  return blocks.length >= minBlocks ? blocks : [];
}
