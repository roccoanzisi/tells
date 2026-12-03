export function slugify(title) {
  const normalized = title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

  // This URL is already in use, so keep its underscore for compatibility.
  if (normalized === 'about us') return 'about_us';

  return normalized.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
