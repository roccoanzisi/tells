// Testimonials declared as data and rendered with .map(): at least two objects that
// each carry a quote-like field and a person-like field. In generated UI these are
// almost always invented; real ones come from the user and get waived with a reason.
const QUOTE = /\b(?:quote|testimonial|review|feedback|testimonio|opini[oó]n|depoimento)\s*:\s*(['"`])[^'"`]{30,}/giu;
const PERSON = /\b(?:name|author|nombre|autor|nome)\s*:\s*['"`]/giu;
const ROLE = /\b(?:role|title|position|company|cargo|puesto|empresa|fun[cç][aã]o)\s*:\s*['"`]/giu;

export default function testimonialData(segment, options = {}) {
  if (segment.scope !== 'code') return [];
  const quotes = [...segment.text.matchAll(QUOTE)];
  const min = options.min ?? 2;
  if (quotes.length < min) return [];
  if ([...segment.text.matchAll(PERSON)].length < min || [...segment.text.matchAll(ROLE)].length < min) return [];
  return [{ index: quotes[0].index, length: quotes[0][0].length }];
}
