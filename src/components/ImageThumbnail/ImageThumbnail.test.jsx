import { render, screen, act } from '@testing-library/react';
import ImageThumbnail from './ImageThumbnail';

describe('ImageThumbnail', () => {
  test('should show dummy image when there is no src', () => {
    render(<ImageThumbnail alt="Test" />);
    const img = screen.getByAltText('Test');
    expect(img).toHaveAttribute('src', '/noimage.jpeg');
  });

  test('should show dummy image when src is not a valid URL', () => {
    render(<ImageThumbnail src="invalid-url" alt="Test" />);
    const img = screen.getByAltText('Test');
    expect(img).toHaveAttribute('src', '/noimage.jpeg');
  });

  test('should show S3 URL when valid', () => {
    const s3Url = 'https://bucket.s3.amazonaws.com/image.jpg';
    render(<ImageThumbnail src={s3Url} alt="Test" />);
    const img = screen.getByAltText('Test');
    expect(img).toHaveAttribute('src', s3Url);
  });

  test('should show dummy image when S3 URL fails to load', () => {
    const s3Url = 'https://bucket.s3.amazonaws.com/invalid-image.jpg';
    render(<ImageThumbnail src={s3Url} alt="Test" />);
    const img = screen.getByAltText('Test');
    
    act(() => {
      const errorEvent = new Event('error');
      img.dispatchEvent(errorEvent);
    });

    expect(img).toHaveAttribute('src', '/noimage.jpeg');
  });

  test('should accept S3 URLs without protocol', () => {
    const s3Url = 'bucket.s3.amazonaws.com/image.jpg';
    render(<ImageThumbnail src={s3Url} alt="Test" />);
    const img = screen.getByAltText('Test');
    expect(img).toHaveAttribute('src', 'https://bucket.s3.amazonaws.com/image.jpg');
  });
});
