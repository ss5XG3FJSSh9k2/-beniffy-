import { API_BASE } from './api';

export const resolveImageUrl = (url) => {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('http') || trimmed.startsWith('data:')) return trimmed;
  if (trimmed.startsWith('/api/')) {
    const base = API_BASE.replace(/\/api\/?$/, '');
    return `${base}${trimmed}`;
  }
  const sep = (API_BASE.endsWith('/') || trimmed.startsWith('/')) ? '' : '/';
  return `${API_BASE}${sep}${trimmed}`;
};

export function resizeImageToSquare(file, size = 512, quality = 0.85) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      const side = Math.min(img.width, img.height);      // largest centered square that fits
      const sx = (img.width - side) / 2;
      const sy = (img.height - side) / 2;
      const target = Math.min(size, side < size ? size : size); // never upscale beyond `size`; small imgs fill to size
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
      URL.revokeObjectURL(url);
      canvas.toBlob(
        blob => blob ? resolve({ blob, previewUrl: URL.createObjectURL(blob) }) : reject(new Error('resize-failed')),
        'image/jpeg',
        quality
      );
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('bad-image')); };
    img.src = url;
  });
}
