export const normalizeImageUrl = (image?: string) => {
  if (!image) {
    return '';
  }

  const normalized = image.replace(/\\/g, '/');

  if (
    normalized.startsWith('http://') ||
    normalized.startsWith('https://') ||
    normalized.startsWith('data:')
  ) {
    return normalized;
  }

  return normalized.startsWith('/') ? normalized : `/${normalized}`;
};
