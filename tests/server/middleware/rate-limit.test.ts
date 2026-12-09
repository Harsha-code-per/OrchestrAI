import { describe, expect, it } from 'vitest';
import { clientAddress } from '../../../src/server/middleware/rate-limit';

describe('clientAddress', () => {
  it('trusts the last forwarded hop, which the platform proxy added, over the first, which a caller can forge', () => {
    expect(clientAddress('forged, proxy-appended')).toBe('proxy-appended');
  });

  it('falls back to one shared bucket when there is no usable header', () => {
    expect(clientAddress(undefined)).toBe('local');
    expect(clientAddress(' , ')).toBe('local');
  });
});
