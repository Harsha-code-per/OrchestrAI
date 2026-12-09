import { afterEach, describe, expect, it, vi } from 'vitest';
import { PlanRequestError, streamPlan } from '../../src/client/lib/api';
import type { AgentEvent } from '../../src/shared/schemas/agents';
import { REQUEST, asSse, runEvents } from '../support/fixtures';

const streamOf = (text: string, size: number): ReadableStream<Uint8Array> => {
  const bytes = new TextEncoder().encode(text);
  return new ReadableStream({
    start(controller) {
      for (let i = 0; i < bytes.length; i += size) controller.enqueue(bytes.slice(i, i + size));
      controller.close();
    },
  });
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('streamPlan', () => {
  it('posts the request and delivers every event in order, even when chunks split an event', async () => {
    const events = await runEvents();
    const fetchMock = vi.fn().mockResolvedValue(new Response(streamOf(asSse(events), 37)));
    vi.stubGlobal('fetch', fetchMock);
    const seen: AgentEvent[] = [];
    await streamPlan(REQUEST, (event) => seen.push(event), new AbortController().signal);
    expect(seen).toEqual(events);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/plan');
    expect(JSON.parse(init.body as string)).toEqual(REQUEST);
  });

  it("shows the server's own message when the request is refused", async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: { code: 'rate_limited', message: 'Slow down.' } }), {
          status: 429,
        }),
      ),
    );
    await expect(
      streamPlan(REQUEST, () => undefined, new AbortController().signal),
    ).rejects.toThrow('Slow down.');
  });

  it('falls back to a plain message when the refusal has no usable body', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response('<html>bad gateway</html>', { status: 502 })),
    );
    const failure = streamPlan(REQUEST, () => undefined, new AbortController().signal);
    await expect(failure).rejects.toBeInstanceOf(PlanRequestError);
    await expect(failure).rejects.toThrow('could not be reached');
  });

  it('rejects an event that breaks the contract instead of passing it on', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(streamOf('data: {"type":"nonsense"}\n\n', 10))),
    );
    await expect(
      streamPlan(REQUEST, () => undefined, new AbortController().signal),
    ).rejects.toThrow();
  });
});
