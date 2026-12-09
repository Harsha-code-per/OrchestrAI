import { describe, expect, it } from 'vitest';
import { buildLedger, findingKey } from '../../../src/server/features/agents/ledger';
import type { Finding } from '../../../src/shared/schemas/plan';

const finding = (over: Partial<Finding> = {}): Finding => ({
  code: 'budget_sum',
  area: 'budget',
  severity: 'blocking',
  message: 'Off by 500.',
  round: 0,
  source: 'rules',
  status: 'open',
  ...over,
});

describe('findingKey', () => {
  it('tells rule findings apart by code and message, and model findings by area and severity', () => {
    expect(findingKey(finding())).not.toBe(findingKey(finding({ message: 'Off by 900.' })));
    const a = finding({ source: 'ai', code: 'ai_review', message: 'one wording' });
    const b = finding({ source: 'ai', code: 'ai_review', message: 'another wording' });
    expect(findingKey(a)).toBe(findingKey(b));
  });
});

describe('buildLedger', () => {
  it('keeps the first sighting of each finding once, however many rounds repeat it', () => {
    const ledger = buildLedger([[finding()], [finding({ round: 1 })]], new Set(), new Set());
    expect(ledger).toHaveLength(1);
    expect(ledger[0]?.round).toBe(0);
  });

  it('marks what is gone as fixed, what the engine fixed as repaired, and what is still true as open', () => {
    const gone = finding({ message: 'gone' });
    const engine = finding({ message: 'engine' });
    const open = finding({ message: 'open', severity: 'advice' });
    const ledger = buildLedger(
      [[gone, engine, open]],
      new Set([findingKey(open)]),
      new Set([findingKey(engine)]),
    );
    expect(ledger.map((entry) => entry.status)).toEqual(['fixed', 'repaired', 'open']);
  });

  it('never calls an advice item repaired: the engine only repairs blocking problems', () => {
    const advice = finding({ severity: 'advice' });
    expect(buildLedger([[advice]], new Set(), new Set([findingKey(advice)]))[0]?.status).toBe(
      'fixed',
    );
  });
});
