/**
 * Generate a random URL-safe share ID (12 characters).
 *
 * Uses the Web Crypto API (available in Node.js 19+ and all modern browsers)
 * to produce cryptographically random bytes, then encodes them in a
 * URL-safe alphabet.
 *
 * @example
 * generateShareId() // e.g. 'a3Bf9xK2mQ7p'
 */
export function generateShareId(): string {
  const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  const LENGTH = 12

  const bytes = crypto.getRandomValues(new Uint8Array(LENGTH))
  let result = ''

  for (let i = 0; i < LENGTH; i++) {
    result += ALPHABET[bytes[i] % ALPHABET.length]
  }

  return result
}
