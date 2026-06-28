const CLOUDINARY_HOST = 'res.cloudinary.com';

const normalizePath = (path) => String(path).replace(/\\/g, '/');

const joinUrl = (baseUrl, path) => {
  const cleanBase = String(baseUrl).replace(/\/$/, '');
  const cleanPath = normalizePath(path).replace(/^\//, '');
  return `${cleanBase}/${cleanPath}`;
};

export const getImageUrl = (path) => {
  if (!path) return '/image/Oikkora2.png';

  const normalizedPath = normalizePath(path);
  if (normalizedPath.startsWith('http')) return normalizedPath;

  const backendBaseUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';
  return joinUrl(backendBaseUrl, normalizedPath);
};

export const getOptimizedImageUrl = (path, options = {}) => {
  const source = getImageUrl(path);
  if (!source || !source.startsWith('http')) return source;

  try {
    const parsedUrl = new URL(source);
    if (!parsedUrl.hostname.includes(CLOUDINARY_HOST)) return source;

    const {
      width,
      height,
      crop = 'fill',
      quality = 'auto:good',
      format = 'auto'
    } = options;

    const transforms = [`f_${format}`, `q_${quality}`];

    if (width) transforms.push(`w_${width}`);
    if (height) transforms.push(`h_${height}`);
    if (width || height) transforms.push(`c_${crop}`);

    const marker = '/upload/';
    const idx = source.indexOf(marker);
    if (idx === -1) return source;

    return `${source.slice(0, idx + marker.length)}${transforms.join(',')}/${source.slice(idx + marker.length)}`;
  } catch {
    return source;
  }
};