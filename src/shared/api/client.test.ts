import { describe, expect, it } from 'vitest';
import { mediaUrl, queryString } from './client.ts';

describe('API utilities', () => {
  it('resolves relative media paths against the backend origin', () => {
    expect(mediaUrl('/media/cards/photo.webp')).toBe('http://127.0.0.1:8000/media/cards/photo.webp');
  });

  it('preserves remote media urls', () => {
    expect(mediaUrl('https://cdn.example.com/image.webp')).toBe('https://cdn.example.com/image.webp');
  });

  it('omits empty query parameters', () => {
    expect(queryString({ limit: 20, cursor: undefined, q: '', tag: 'интерьер' })).toBe(
      '?limit=20&tag=%D0%B8%D0%BD%D1%82%D0%B5%D1%80%D1%8C%D0%B5%D1%80',
    );
  });
});
