/**
 * VELOX — Hash de senha do mock.
 *
 * ATENÇÃO: apenas didático e NÃO seguro. No back-end real, use bcrypt/argon2.
 */

/** Hash determinístico apenas para o mock (cyrb53 com sal). Não use em produção. */
export function hashPassword(password: string): string {
  const salted = `velox::${password}`;
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;

  for (let index = 0; index < salted.length; index += 1) {
    const code = salted.charCodeAt(index);
    h1 = Math.imul(h1 ^ code, 2654435761);
    h2 = Math.imul(h2 ^ code, 1597334677);
  }

  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);

  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
}