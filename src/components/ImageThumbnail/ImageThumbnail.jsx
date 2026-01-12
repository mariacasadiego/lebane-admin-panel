import { useMemo, memo } from 'react';
import { Box } from '@mui/material';
import './ImageThumbnail.scss';

const FALLBACK_IMAGE = '/noimage.jpeg';

const normalizeUrl = (url) => {
  if (!url || typeof url !== 'string') return null;
  
  const trimmed = url.trim();
  if (trimmed.length < 4) return null;
  
  const hasProtocol = trimmed.startsWith('http://') || trimmed.startsWith('https://');
  const hasInvalidPath = trimmed.includes('../') || trimmed.includes('..\\');
  
  if (hasProtocol) {
    if (hasInvalidPath) return null;
    const withoutProtocol = trimmed.replace(/^https?:\/\//, '');
    return (withoutProtocol.includes('.') || withoutProtocol.includes('/')) ? trimmed : null;
  }
  
  if (hasInvalidPath || trimmed.match(/^[^/]+\.(jpeg|jpg|png|gif)\/?$/)) return null;
  if (!trimmed.includes('.') && !trimmed.includes('/')) return null;
  
  return `https://${trimmed}`;
};

const ImageThumbnail = ({ src, alt }) => {
  const normalizedSrc = useMemo(() => normalizeUrl(src), [src]);
  const displaySrc = useMemo(() => {
    if (!src || !normalizedSrc) {
      return FALLBACK_IMAGE;
    }
    return normalizedSrc;
  }, [src, normalizedSrc]);

  const handleError = (e) => {
    if (e.target && e.target.src !== FALLBACK_IMAGE) {
      e.target.src = FALLBACK_IMAGE;
    }
  };

  return (
    <Box
      component="img"
      src={displaySrc}
      alt={alt || 'Imagen del departamento'}
      width={60}
      height={60}
      className="image-thumbnail"
      onError={handleError}
    />
  );
};

export default memo(ImageThumbnail);
