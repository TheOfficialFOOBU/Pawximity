function quote(value: string) {
  return JSON.stringify(value);
}

export function getProviderAreaFilter(area?: string | null): string | null {
  if (!area || area === 'All Philippines') return null;
  if (area === 'Metro Manila') {
    return 'metro_manila_area.eq."Metro Manila",province_or_region.eq."Metro Manila",province_or_region.eq."National Capital Region",province_or_region.eq."NCR"';
  }

  const [city, ...region] = area.split(',').map((part) => part.trim());
  if (region.length) {
    return `and(city_municipality.eq.${quote(city)},province_or_region.eq.${quote(region.join(', '))})`;
  }
  const value = quote(city);
  return `city_municipality.eq.${value},province_or_region.eq.${value},barangay.eq.${value}`;
}
