/** Firestore zaman damgasını ISO metne çevirir; tarih yoksa null döner. */
export function timestampToIso(value: unknown): string | null {
  if (value && typeof value === 'object' && 'toDate' in value) {
    const maybeTimestamp = value as { toDate?: unknown };
    if (typeof maybeTimestamp.toDate === 'function') {
      return (maybeTimestamp.toDate as () => Date)().toISOString();
    }
  }
  return typeof value === 'string' ? value : null;
}

/** ISO metni `gg.aa.yyyy` olarak yazar; geçersizse boş metin döner. */
export function formatDate(iso: string | null): string {
  if (!iso) {
    return '';
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}.${month}.${date.getFullYear()}`;
}

/** ISO metni `gg.aa.yyyy ss:dd` olarak yazar; geçersizse boş metin döner. */
export function formatDateTime(iso: string): string {
  const day = formatDate(iso);
  if (!day) {
    return '';
  }
  const date = new Date(iso);
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  return `${day} ${hour}:${minute}`;
}
