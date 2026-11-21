import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const inputPath = resolve(root, 'data/osm-providers.geojson');
const outputPath = resolve(root, 'supabase/import_osm_providers.sql');
const philippines = { minLon: 116, maxLon: 127, minLat: 4, maxLat: 22 };

function sql(value) {
  return value == null ? 'NULL' : `'${String(value).replaceAll("'", "''")}'`;
}

function polygonCentroid(ring) {
  let area2 = 0;
  let x = 0;
  let y = 0;
  for (let i = 0; i < ring.length - 1; i += 1) {
    const [x1, y1] = ring[i];
    const [x2, y2] = ring[i + 1];
    const cross = x1 * y2 - x2 * y1;
    area2 += cross;
    x += (x1 + x2) * cross;
    y += (y1 + y2) * cross;
  }
  if (Math.abs(area2) < Number.EPSILON) {
    const points = ring.slice(0, -1);
    return points.length
      ? [points.reduce((sum, point) => sum + point[0], 0) / points.length, points.reduce((sum, point) => sum + point[1], 0) / points.length]
      : null;
  }
  return [x / (3 * area2), y / (3 * area2)];
}

function coordinates(geometry) {
  if (geometry?.type === 'Point') return geometry.coordinates;
  const polygons = geometry?.type === 'Polygon'
    ? [geometry.coordinates]
    : geometry?.type === 'MultiPolygon' ? geometry.coordinates : [];
  const centroids = polygons.map((polygon) => polygonCentroid(polygon[0] ?? [])).filter(Boolean);
  if (!centroids.length) return null;
  return [
    centroids.reduce((sum, point) => sum + point[0], 0) / centroids.length,
    centroids.reduce((sum, point) => sum + point[1], 0) / centroids.length,
  ];
}

function category(tags) {
  if (tags.amenity === 'veterinary') return 'veterinary';
  if (tags.pet_grooming === 'yes' || tags['pet:grooming'] === 'yes' || tags.shop === 'pet_grooming' || tags.amenity === 'animal_grooming') return 'grooming';
  if (tags.shop === 'pet') return 'pet-pharmacy';
  return null;
}

function normalizeName(name) {
  return name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function slugify(name) {
  return name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 64) || 'provider';
}

const geojson = JSON.parse(await readFile(inputPath, 'utf8'));
if (!Array.isArray(geojson.features)) throw new Error('GeoJSON must contain a features array.');

const rows = [];
const seen = new Set();
let skipped = 0;
for (const feature of geojson.features) {
  const tags = feature.properties ?? {};
  const name = typeof tags.name === 'string' ? tags.name.trim() : '';
  const categoryId = category(tags);
  const point = coordinates(feature.geometry);
  if (!name || !categoryId || !point) { skipped += 1; continue; }

  const [longitude, latitude] = point;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)
    || latitude < philippines.minLat || latitude > philippines.maxLat
    || longitude < philippines.minLon || longitude > philippines.maxLon) { skipped += 1; continue; }

  const dedupeKey = `${normalizeName(name)}|${latitude.toFixed(5)}|${longitude.toFixed(5)}`;
  if (seen.has(dedupeKey)) { skipped += 1; continue; }
  seen.add(dedupeKey);

  const street = [tags['addr:housenumber'], tags['addr:street']].filter(Boolean).join(' ');
  const sourceId = tags['@id'] ?? feature.id ?? null;
  const osmPath = typeof sourceId === 'string' && /^(node|way|relation)\/\d+$/.test(sourceId) ? sourceId : null;
  const providerSlug = `${slugify(name)}-${latitude.toFixed(5)}-${longitude.toFixed(5)}`;
  const locationAccuracy = feature.geometry.type === 'Point' ? 'osm_point' : 'osm_way_centroid';
  rows.push([
    providerSlug,
    name,
    categoryId,
    tags['addr:full'] ?? (street || null),
    tags['addr:barangay'] ?? null,
    tags['addr:city'] ?? tags['addr:municipality'] ?? tags['addr:town'] ?? null,
    tags['addr:province'] ?? tags['addr:state'] ?? null,
    tags['addr:postcode'] ?? null,
    latitude,
    longitude,
    locationAccuracy,
    tags.phone ?? tags['contact:phone'] ?? tags.mobile ?? tags['contact:mobile'] ?? null,
    tags.website ?? tags['contact:website'] ?? tags['brand:website'] ?? null,
    sourceId,
    osmPath ? `https://www.openstreetmap.org/${osmPath}` : null,
  ]);
}

if (!rows.length) throw new Error('No named, categorized providers with valid Philippine coordinates were found.');

const columns = [
  'slug', 'name', 'category_id', 'address_line', 'barangay', 'city_municipality',
  'province_or_region', 'postal_code', 'latitude', 'longitude', 'location_accuracy',
  'phone', 'website', 'discovery_source', 'external_reference_id', 'source_url',
  'verification_status', 'publication_status', 'imported_at',
];
const values = rows.map((row) => `  (${[
  ...row.slice(0, 13).map(sql),
  sql('OpenStreetMap'),
  sql(row[13]),
  sql(row[14]),
  sql('unverified'),
  sql('published'),
  'now()',
].join(', ')})`).join(',\n');
const output = [
  '-- Candidate provider records imported from OpenStreetMap.',
  '-- © OpenStreetMap contributors; data available under the Open Database License (ODbL).',
  '-- OSM records remain unverified. Review source data before treating listings as confirmed.',
  `-- Imported ${rows.length} records; skipped ${skipped} unnamed, unsupported, invalid, or duplicate features.`,
  `INSERT INTO public.providers (${columns.join(', ')})`,
  'VALUES',
  `${values}`,
  'ON CONFLICT DO NOTHING;',
  '',
].join('\n');

if ((output.match(/\n  \(/g) ?? []).length !== rows.length || !output.endsWith('ON CONFLICT DO NOTHING;\n')) {
  throw new Error('Generated SQL failed its row-count or idempotency self-check.');
}
await writeFile(outputPath, output, 'utf8');
console.log(`Wrote ${rows.length} providers to supabase/import_osm_providers.sql (skipped ${skipped}).`);
