/**
 * The static build turns React's output into each page's HTML (src/entry-server.tsx). React 18
 * can leave zero bytes in that output; these tests pin down that none reaches a page.
 * scripts/verify-prerender.mjs checks the built files for the same thing.
 */
import { createElement } from 'react';
import { renderToPipeableStream } from 'react-dom/server';
import { Writable } from 'node:stream';
import { describe, expect, it } from 'vitest';
import { streamText } from '@/lib/streamText';

const bytesOf = (s: string) => new TextEncoder().encode(s);

/** Renders short pieces of text the way the static build does and hands back the raw blocks. */
function renderBlocks(pieces: string[]): Promise<Buffer[]> {
  return new Promise((resolve, reject) => {
    const blocks: Buffer[] = [];
    const sink = new Writable({
      write(chunk: Buffer | string, _enc, done) { blocks.push(Buffer.from(chunk)); done(); },
    });
    sink.on('finish', () => resolve(blocks));
    const page = createElement('ul', null, pieces.map((text, i) => createElement('li', { key: i }, text)));
    const { pipe } = renderToPipeableStream(page, { onAllReady() { pipe(sink); }, onShellError: reject, onError: reject });
  });
}

describe('streamText', () => {
  it('removes the zero bytes React leaves when a character does not fit at the end of a block', () => {
    const SIZE = 2048;
    const before = '3 + 7 = 10 ';
    // Two bytes are left in the block and "→" needs three, so React sends them as zeros.
    const block = new Uint8Array(SIZE).fill(0x20, 0, SIZE - 2);
    block.set(bytesOf(before), SIZE - 2 - before.length);
    const text = streamText([block, bytesOf('→ 1 + 0 = 1')]);
    expect(text.trimStart()).toBe('3 + 7 = 10 → 1 + 0 = 1');
    expect(text).toHaveLength(SIZE - 2 + '→ 1 + 0 = 1'.length);
  });

  it('joins the blocks before decoding, so a character cut in two survives', () => {
    const bytes = bytesOf('ॐ नमः शिवाय');
    expect(streamText([bytes.subarray(0, 2), bytes.subarray(2, 7), bytes.subarray(7)])).toBe('ॐ नमः शिवाय');
  });

  it('gives an empty string for no output', () => {
    expect(streamText([])).toBe('');
  });

  it('gives clean HTML for text full of arrows, quotes, signs and Devanagari', async () => {
    // Three paddings, so the block boundaries fall on a different byte of a character each time.
    for (const pad of ['', 'a', 'ab']) {
      const pieces = Array.from({ length: 700 }, (_, i) => `${pad}→ ’ × ॐ ${i}`);
      const html = streamText(await renderBlocks(pieces));
      expect(html.includes('\u0000')).toBe(false);
      expect(html.includes('�')).toBe(false);
      expect(html.match(/<li>/g)).toHaveLength(pieces.length);
      for (const piece of pieces) expect(html).toContain(`<li>${piece}</li>`);
    }
  });
});
