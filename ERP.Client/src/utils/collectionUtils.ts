export function sumBy<T>(items: readonly T[], select: (item: T) => number | null | undefined): number {
  return items.reduce((total, item) => total + (select(item) ?? 0), 0);
}
