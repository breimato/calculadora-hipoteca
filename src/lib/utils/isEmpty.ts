export function isEmpty(value: string | readonly unknown[] | null | undefined): boolean {
  if (value === null || value === undefined) {
    return true;
  }

  return value.length === 0;
}
