export function formatPrice(value: string | number): string {
  return `€${Number(value).toFixed(2)}`
}