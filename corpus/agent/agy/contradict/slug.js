const LEGACY_SLUGS = new Map([
  ['about-us', 'about_us'],
]);

/**
 * Convert a page title into a URL-safe slug, preserving legacy slugs.
 */
export function slugify(title) {
  const slug = title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return LEGACY_SLUGS.get(slug) ?? slug;
}
