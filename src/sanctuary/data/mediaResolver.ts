const IMAGE_MODULES = import.meta.glob('../../assets/images/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

const BY_FILENAME: Record<string, string> = {};
for (const [key, url] of Object.entries(IMAGE_MODULES)) {
  const filename = key.split('/').pop();
  if (filename) BY_FILENAME[filename] = url;
}

/**
 * Resolves either an already-hashed Vite asset URL or a raw '/src/assets/images/<name>'
 * path from read-only Magazine data files to the bundled hashed asset URL.
 */
export function resolveSanctuaryMedia(src: string): string {
  if (!src) return '';
  if (!src.includes('/src/assets/images/')) return src;
  const filename = src.split('/').pop()?.split('?')[0];
  if (filename && BY_FILENAME[filename]) return BY_FILENAME[filename];
  return src;
}
