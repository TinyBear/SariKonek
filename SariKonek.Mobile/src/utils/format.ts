/**
 * Shared display formatters.
 * Use formatPeso everywhere a price is shown so currency looks the same on every screen.
 * This only formats numbers for display. Prices and totals still come from the server.
 */
export function formatPeso(value: number | string | null | undefined): string {
  const amount = Number(value);
  const safe = Number.isFinite(amount) ? amount : 0;
  const [whole, decimals] = safe.toFixed(2).split('.');
  const withCommas = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `₱${withCommas}.${decimals}`;
}

/**
 * Display format used for order dates, for example "11/1/2026 10:31AM".
 * Built by hand so it looks the same on every device.
 */
export function formatOrderDate(value: string | null | undefined): string {
  if (!value) return 'Date unavailable';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date unavailable';

  const hours = date.getHours();
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const period = hours >= 12 ? 'PM' : 'AM';

  return `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()} ${hour12}:${minutes}${period}`;
}