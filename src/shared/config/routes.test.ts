import { describe, expect, it } from 'vitest';
import { routes } from './routes.ts';

describe('public routes', () => {
  it('creates a unique URL for a tag and for a card', () => {
    expect(routes.tag('интерьер')).toBe('/tags/%D0%B8%D0%BD%D1%82%D0%B5%D1%80%D1%8C%D0%B5%D1%80');
    expect(routes.card('test-id')).toBe('/cards/test-id');
    expect(routes.collection('test-id')).toBe('/collections/test-id');
  });

  it('has separate URLs for mandatory catalog and personal pages', () => {
    expect(
      new Set([
        routes.home,
        routes.tags,
        routes.upload,
        routes.myCards,
        routes.collections,
        routes.login,
        routes.register,
      ]).size,
    ).toBe(7);
  });
});
