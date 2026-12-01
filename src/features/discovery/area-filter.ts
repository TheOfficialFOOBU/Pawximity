function quote(value: string) {
  return JSON.stringify(value);
}

function contains(column: string, value: string) {
  return `${column}.ilike.${quote(`*${value}*`)}`;
}

const locationColumns = ['city_municipality', 'province_or_region', 'address_line'];
const metroManilaAreas = [
  'Metro Manila', 'National Capital Region', 'NCR', 'Manila', 'Quezon City', 'Makati', 'Taguig',
  'Pasig', 'Mandaluyong', 'Parañaque', 'Paranaque', 'Caloocan', 'Las Piñas', 'Las Pinas',
  'Marikina', 'Muntinlupa', 'Valenzuela', 'San Juan', 'Pasay', 'Navotas', 'Malabon', 'Pateros',
];
const metroManilaBounds = 'and(latitude.gte.14.35,latitude.lte.14.80,longitude.gte.120.90,longitude.lte.121.15)';
const areaBounds: Record<string, string> = { 'Metro Manila': metroManilaBounds };

export function getProviderAreaFilter(area?: string | null): string | null {
  const selectedArea = area?.trim();
  if (!selectedArea || selectedArea === 'All Philippines') return null;
  if (selectedArea === 'Metro Manila') {
    return [
      'metro_manila_area.ilike."*Metro Manila*"',
      ...metroManilaAreas.flatMap((value) => locationColumns.map((column) => contains(column, value))),
      areaBounds[selectedArea],
    ].join(',');
  }

  const parts = selectedArea.split(',').map((part) => part.trim()).filter(Boolean);
  const matches = parts.length > 1
    ? `and(${parts.map((part) => `or(${locationColumns.map((column) => contains(column, part)).join(',')})`).join(',')})`
    : locationColumns.map((column) => contains(column, parts[0] ?? selectedArea)).join(',');
  const bounds = areaBounds[selectedArea];
  return bounds ? `or(${matches},${bounds})` : matches;
}
