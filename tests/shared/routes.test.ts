import { describe, expect, it } from 'vitest';
import { PAGE_PATHS, pagePathOf } from '../../src/shared/routes';

describe('pagePathOf', () => {
  it('recognises every page, with or without one trailing slash', () => {
    for (const path of PAGE_PATHS) {
      expect(pagePathOf(path)).toBe(path);
      if (path !== '/') expect(pagePathOf(`${path}/`)).toBe(path);
    }
  });

  it('refuses anything that is not a page, including the API and assets', () => {
    for (const path of ['/nowhere', '/api/plan', '/assets/app.js', '/plan//', '']) {
      expect(pagePathOf(path)).toBeNull();
    }
  });
});
