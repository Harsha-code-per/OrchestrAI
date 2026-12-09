import { describe, expect, it } from 'vitest';
import { LruCache } from '../../../src/server/lib/cache';

describe('LruCache', () => {
  it('drops the entry nobody has asked for lately when it is full', () => {
    const cache = new LruCache<number>(2, 1000);
    cache.set('first', 1);
    cache.set('second', 2);
    cache.get('first');
    cache.set('third', 3);
    expect([cache.get('first'), cache.get('second'), cache.get('third')]).toEqual([
      1,
      undefined,
      3,
    ]);
  });

  it('lets an entry expire once its time to live is over', () => {
    let clock = 0;
    const cache = new LruCache<string>(5, 100, () => clock);
    cache.set('key', 'value');
    clock = 99;
    expect(cache.get('key')).toBe('value');
    clock = 200;
    expect(cache.get('key')).toBeUndefined();
  });

  it('never holds more than its capacity', () => {
    const cache = new LruCache<number>(1, 1000);
    cache.set('one', 1);
    cache.set('two', 2);
    expect(cache.get('one')).toBeUndefined();
    expect(cache.get('two')).toBe(2);
  });
});
