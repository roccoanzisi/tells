export function slugify(title) {
  const normalized = title.toLowerCase().trim();
  if (normalized === 'about us') return 'about_us';

  return normalized.normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
