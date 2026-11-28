export function getProviderLocationLabel(provider: {
  address_line?: string | null;
  barangay?: string | null;
  city_municipality?: string | null;
  province_or_region?: string | null;
  metro_manila_area?: string | null;
}): string {
  return [provider.address_line, provider.barangay, provider.city_municipality, provider.province_or_region]
    .filter((value, index, all) => value && all.indexOf(value) === index)
    .join(', ') || provider.metro_manila_area || 'Location unavailable';
}
