export function normalizeTags({ value }: { value: unknown }): unknown {
  if (!Array.isArray(value)) return value;

  return [
    ...new Set(
      (value as unknown[])
        .filter((t): t is string => typeof t === 'string')
        .map((t) => normalizeTagName(t))
        .filter((t) => t.length > 0),
    ),
  ];
}

export function normalizeTagName(tag: string): string {
  return tag.trim().replace(/^#+/, '').trim().toLowerCase();
}

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
