/** Id local simples e suficientemente único para dados offline. */
export function createId(prefix = ''): string {
  const random = Math.random().toString(36).slice(2, 10);
  return `${prefix}${Date.now().toString(36)}${random}`;
}
