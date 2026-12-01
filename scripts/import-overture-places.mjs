// Windows (3 steps): install DuckDB CLI or run `py -m pip install duckdb`; run `node scripts/import-overture-places.mjs`; review and execute `supabase/import_overture_places.sql` in Supabase SQL Editor.
// Data is public and free; no Overture, AWS, Supabase, or other API key/billing account is needed.
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outputPath = resolve(root, 'supabase/import_overture_places.sql');
const releaseArg = process.argv.find((arg) => arg.startsWith('--release='))?.slice('--release='.length);
const releaseIndex = process.argv.indexOf('--release');
const releaseOverride = releaseArg ?? (releaseIndex >= 0 ? process.argv[releaseIndex + 1] : null);
if (process.argv.includes('--help')) {
  console.log('Usage: node scripts/import-overture-places.mjs [--release YYYY-MM-DD.N]');
  process.exit(0);
}

const release = releaseOverride ?? (await (await fetch('https://stac.overturemaps.org/catalog.json')).json()).latest;
if (!/^\d{4}-\d{2}-\d{2}\.\d+$/.test(release)) throw new Error(`Invalid Overture release: ${release}`);
const temporaryDirectory = await mkdtemp(resolve(tmpdir(), 'pawximity-overture-'));
const jsonPath = resolve(temporaryDirectory, 'places.json');
const sqlPath = resolve(temporaryDirectory, 'query.sql');
const python = spawnSync('python', ['-c', 'import duckdb'], { encoding: 'utf8' }).status === 0
  ? 'python'
  : spawnSync('py', ['-3', '-c', 'import duckdb'], { encoding: 'utf8' }).status === 0 ? 'py' : null;
const cli = spawnSync('duckdb', ['--version'], { encoding: 'utf8' }).status === 0;
if (!cli && !python) throw new Error('Install DuckDB CLI or Python DuckDB (`py -m pip install duckdb`) and rerun.');

function sqlValue(value) {
  return value == null ? 'NULL' : `'${String(value).replaceAll("'", "''")}'`;
}

function slugify(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 52) || 'provider';
}

function category(row) {
  const type = String(row.primary_category ?? '').toLowerCase();
  const name = String(row.display_name ?? '').toLowerCase();
  if (type === 'veterinarian' || /\bvet\b|veterinary|animal clinic/.test(name)) return 'veterinary';
  if (type === 'pet_groomer' || /pet grooming|groomer/.test(name)) return 'grooming';
  if (type === 'pet_store' || /pet shop|pet store|pet pharmacy/.test(name)) return 'pet-pharmacy';
  if (type === 'pet_boarding' || /pet hotel|pet boarding|daycare/.test(name)) return 'pet-boarding';
  return null;
}

const parquetPath = `s3://overturemaps-us-west-2/release/${release}/theme=places/type=place/*`;
const outputSqlPath = jsonPath.replaceAll('\\', '/').replaceAll("'", "''");
const query = `INSTALL httpfs; LOAD httpfs; SET s3_region='us-west-2';\nCOPY (SELECT id, names.primary AS display_name, taxonomy.primary AS primary_category, addresses[1].freeform AS address_line, addresses[1].locality AS city_municipality, addresses[1].region AS province_or_region, phones[1] AS phone, bbox.ymin AS latitude, bbox.xmin AS longitude FROM read_parquet('${parquetPath}') WHERE bbox.xmin BETWEEN 116.5 AND 127.0 AND bbox.ymin BETWEEN 4.5 AND 21.5 AND (taxonomy.primary IN ('veterinarian','pet_store','pet_groomer','pet_boarding','animal_shelter','pet_service') OR regexp_matches(lower(coalesce(names.primary, '')), 'vet|veterinary|animal clinic|pet shop|pet grooming|pet hotel|pet boarding')) AND names.primary IS NOT NULL) TO '${outputSqlPath}' (FORMAT JSON, ARRAY TRUE);`;

try {
  await writeFile(sqlPath, query, 'utf8');
  const result = cli
    ? spawnSync('duckdb', [':memory:'], { input: query, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
    : spawnSync(python, python === 'py' ? ['-3', '-c', 'import sys, duckdb; duckdb.connect().execute(open(sys.argv[1], encoding="utf8").read())', sqlPath] : ['-c', 'import sys, duckdb; duckdb.connect().execute(open(sys.argv[1], encoding="utf8").read())', sqlPath], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (result.status !== 0) throw new Error(result.stderr || result.error?.message || 'DuckDB query failed.');
  const records = JSON.parse(await readFile(jsonPath, 'utf8'));
  const seen = new Set();
  const rows = records.flatMap((record) => {
    const providerCategory = category(record);
    const latitude = Number(record.latitude);
    const longitude = Number(record.longitude);
    const name = String(record.display_name ?? '').trim();
    if (!providerCategory || !name || !record.id || !Number.isFinite(latitude) || !Number.isFinite(longitude)) return [];
    if (latitude < 4.5 || latitude > 21.5 || longitude < 116.5 || longitude > 127) return [];
    const id = String(record.id);
    if (seen.has(id)) return [];
    seen.add(id);
    return [[`${slugify(name)}-${id.replaceAll('-', '')}`, name, providerCategory, record.address_line, record.city_municipality, record.province_or_region, latitude, longitude, record.phone, id]];
  });
  if (!rows.length) throw new Error('No named, categorized Philippine pet providers were found.');
  const columns = ['slug', 'name', 'category_id', 'address_line', 'city_municipality', 'province_or_region', 'latitude', 'longitude', 'phone', 'discovery_source', 'external_reference_id', 'verification_status', 'publication_status', 'imported_at'];
  const values = rows.map((row) => `  (${[...row.slice(0, 6).map(sqlValue), String(row[6]), String(row[7]), sqlValue(row[8]), sqlValue('overture'), sqlValue(row[9]), sqlValue('unverified'), sqlValue('published'), 'now()'].join(', ')})`).join(',\n');
  const output = `-- Overture Maps Places candidates from public release ${release}.\n-- Attribution: Overture Maps Foundation (https://overturemaps.org); source records carry source-specific licenses.\n-- Imported ${rows.length} records; records without a supported V1 category or valid coordinates were skipped.\nINSERT INTO public.providers (${columns.join(', ')})\nVALUES\n${values}\nON CONFLICT DO NOTHING;\n`;
  if (rows.some((row) => row.length !== 10) || (output.match(/\n  \(/g) ?? []).length !== rows.length || !output.endsWith('ON CONFLICT DO NOTHING;\n')) throw new Error('Generated SQL failed its row-count or idempotency self-check.');
  await writeFile(outputPath, output, 'utf8');
  console.log(`Wrote ${rows.length} providers to supabase/import_overture_places.sql from Overture ${release}.`);
} finally {
  await rm(temporaryDirectory, { recursive: true, force: true });
}
