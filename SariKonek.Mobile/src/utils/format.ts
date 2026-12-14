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