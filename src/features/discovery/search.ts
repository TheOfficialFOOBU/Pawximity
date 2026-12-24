type SearchableProvider = {
  name: string;
  address_line: string | null;
  barangay: string | null;
  city_municipality: string | null;
  metro_manila_area: string | null;
  postal_code: string | null;
};

export function isNonPetGroomingFalsePositive(name: string, categoryId: string) {
  return categoryId === 'grooming'
    && /car\s*wash|auto\s*detailing|autostyle|motor\s*wash|vulcanizing|auto\s*repair|barbershop/i.test(name)
    && !/pet|vet|veterinary|dog|cat|animal|fur/i.test(name);
}

export function matchesProviderSearch(
  provider: SearchableProvider,
  category: string | undefined,
  services: string[],
  query: string,
) {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) return true;

  return [
    provider.name,
    category,
    ...services,
    provider.address_line,
    provider.barangay,
    provider.city_municipality,
    provider.metro_manila_area,
    provider.postal_code,
  ].some((field) => field?.toLowerCase().includes(normalizedQuery));
}
