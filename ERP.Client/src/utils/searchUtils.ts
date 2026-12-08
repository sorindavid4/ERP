import { APP_LOCALE } from "../constants/formatting";

export function matchesSearch(search: string, values: readonly (string | null | undefined)[]): boolean {
  const query = search.trim().toLocaleLowerCase(APP_LOCALE);
  return !query || values.some(value => value?.toLocaleLowerCase(APP_LOCALE).includes(query));
}
