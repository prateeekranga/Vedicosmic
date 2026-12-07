/**
 * The server renderer's output as text.
 *
 * React 18 writes a page in 2,048-byte blocks. When a character of two or three bytes (→, ’, ×, any
 * Devanagari letter) does not fit in the last bytes of a block, it sends the block with those bytes
 * left as zeros, so the page carries stray NUL bytes in the middle of a sentence. Which pages are hit
 * changes with every edit to their text.
 *
 * A zero byte is never part of a UTF-8 character and is never valid in HTML, so removing them gives
 * back exactly what was meant. The blocks are joined before decoding, so no character is cut in two.
 */
export function streamText(blocks: readonly Uint8Array[]): string {
  return Buffer.concat(blocks).toString('utf8').split('\u0000').join('');
}
