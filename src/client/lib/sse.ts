// Server-sent events arrive in arbitrary chunks. This splits a buffer into complete `data:` payloads and the unfinished rest.
export function takeEvents(buffer: string): { payloads: string[]; rest: string } {
  const blocks = buffer.replaceAll('\r\n', '\n').split('\n\n');
  const rest = blocks.pop() ?? '';
  const payloads = blocks
    .map((block) =>
      block
        .split('\n')
        .filter((line) => line.startsWith('data:'))
        .map((line) => line.slice(5).trimStart())
        .join('\n'),
    )
    .filter((payload) => payload.length > 0);
  return { payloads, rest };
}
