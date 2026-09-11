const CLOUDINARY_UPLOAD_PATH = '/upload/';

/**
 * Requests a responsive, automatically formatted Cloudinary image without
 * changing the source asset or its crop.
 */
export function getOptimizedImageUrl(url: string, width: number) {
  if (!url.startsWith('https://res.cloudinary.com/') || !url.includes(CLOUDINARY_UPLOAD_PATH)) return url;

  return url.replace(CLOUDINARY_UPLOAD_PATH, `${CLOUDINARY_UPLOAD_PATH}f_auto,q_auto,w_${width},c_limit/`);
}
