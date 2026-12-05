export function hex(value: string): number {
  return Number.parseInt(value.slice(1), 16);
}
