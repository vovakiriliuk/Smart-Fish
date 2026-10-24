export function normalizeTags({ value }: { value: unknown }): unknown {
  if (!Array.isArray(value)) return value;

  return [
    ...new Set(
      (value as unknown[])
        .filter((t): t is string => typeof t === 'string')
        .map((t) => t.trim().toLowerCase())
        .filter((t) => t.length > 0),
    ),
  ];
}
