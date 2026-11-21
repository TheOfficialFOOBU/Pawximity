export function appendUniqueById<T extends { id: string }>(
  current: T[],
  incoming: T[],
): T[] {
  const ids = new Set(current.map((item) => item.id));
  const appended = incoming.filter((item) => {
    if (ids.has(item.id)) return false;
    ids.add(item.id);
    return true;
  });
  return [...current, ...appended];
}

export function hasMorePages(pageLength: number, pageSize: number): boolean {
  return pageLength === pageSize;
}
