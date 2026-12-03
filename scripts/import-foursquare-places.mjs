// Windows (3 steps): install DuckDB CLI or run `py -m pip install duckdb`; run `node scripts/import-foursquare-places.mjs`; review and execute `supabase/import_foursquare_places.sql` in Supabase SQL Editor.
// Foursquare Open Source Places is public and licensed under Apache 2.0; no API key is needed.
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outputPath = resolve(root, 'supabase/import_foursquare_places.sql');
const envLocal = await readFile(resolve(root, '.env.local'), 'utf8').catch(() => '');
const hfToken = process.env.HF_TOKEN || envLocal.match(/^\s*HF_TOKEN\s*=\s*(.*?)\s*$/m)?.[1].replace(/^(['"])(.*)\1$/, '$2');
const python = spawnSync('python', ['-c', 'import duckdb'], { encoding: 'utf8' }).status === 0
  ? 'python'
  : spawnSync('py', ['-3', '-c', 'import duckdb'], { encoding: 'utf8' }).status === 0 ? 'py' : null;
const cli = spawnSync('duckdb', ['--version'], { encoding: 'utf8' }).status === 0;
if (!cli && !python) throw new Error('Install DuckDB CLI or Python DuckDB (`py -m pip install duckdb`) and rerun.');
const releases = new Set();
let continuationToken;
do {
  const url = new URL('https://fsq-os-places-us-east-1.s3.amazonaws.com/');
  url.searchParams.set('list-type', '2');
  url.searchParams.set('prefix', 'release/');
  if (continuationToken) url.searchParams.set('continuation-token', continuationToken);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Foursquare release listing failed: ${response.status} ${response.statusText}`);
  const xml = await response.text();
  for (const [, key] of xml.matchAll(/<Key>(.*?)<\/Key>/g)) {
    const release = key.match(/^release\/dt=(\d{4}-\d{2}-\d{2})\/places\/parquet\/.*\.parquet$/)?.[1];
    if (release) releases.add(release);
  }
  continuationToken = xml.match(/<NextContinuationToken>(.*?)<\/NextContinuationToken>/)?.[1];
} while (continuationToken);
let source = 's3';
if (!releases.size) {
  if (!python) throw new Error('S3 lists no releases; Python DuckDB is required to discover Hugging Face releases.');
  const discovery = `import duckdb, json, os
c=duckdb.connect()
c.execute("INSTALL httpfs; LOAD httpfs")
token=os.environ.get("HF_TOKEN", "").replace("'", "''")
if token: c.execute("CREATE SECRET (TYPE HUGGINGFACE, TOKEN '" + token + "')")
print(json.dumps([row[0] for row in c.execute("SELECT * FROM glob('hf://datasets/foursquare/fsq-os-places/release/dt=*/places/parquet/*.parquet')").fetchall()]))`;
  const result = spawnSync(python, python === 'py' ? ['-3', '-c', discovery] : ['-c', discovery], { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024, env: { ...process.env, ...(hfToken ? { HF_TOKEN: hfToken } : {}) } });
  if (result.status !== 0) throw new Error((result.stderr || result.error?.message || 'DuckDB Hugging Face release discovery failed.').replaceAll(hfToken ?? '\0', '[redacted]'));
  source = 'hf';
  for (const path of JSON.parse(result.stdout.trim())) {
    const release = path.match(/\/dt=(\d{4}-\d{2}-\d{2})\/places\/parquet\//)?.[1];
    if (release) releases.add(release);
  }
}
const release = [...releases].sort().at(-1);
if (!release) throw new Error('No Foursquare Places Parquet release is available in S3 or Hugging Face.');
const temporaryDirectory = await mkdtemp(resolve(tmpdir(), 'pawximity-foursquare-'));
const jsonPath = resolve(temporaryDirectory, 'places.json');
const sqlPath = resolve(temporaryDirectory, 'query.sql');

function sqlValue(value) {
  return value == null ? 'NULL' : `'${String(value).replaceAll("'", "''")}'`;
}

function slugify(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 52) || 'provider';
}

function category(row) {
  const labels = (row.fsq_category_labels ?? []).join(' ').toLowerCase();
  const name = String(row.name ?? '').toLowerCase();
  if (/veterinarian/.test(labels) || /veterinary|vet clinic|animal clinic/.test(name)) return 'veterinary';
  if (/pet grooming/.test(labels) || /pet grooming/.test(name)) return 'grooming';
  if (/pet boarding/.test(labels) || /pet hotel|pet boarding|pet daycare/.test(name)) return 'pet-boarding';
  if (/pet store/.test(labels) || /pet shop|pet store|pet supplies/.test(name)) return 'pet-pharmacy';
  return null;
}

const parquetPath = source === 's3'
  ? `s3://fsq-os-places-us-east-1/release/dt=${release}/places/parquet/*.parquet`
  : `hf://datasets/foursquare/fsq-os-places/release/dt=${release}/places/parquet/*.parquet`;
const outputSqlPath = jsonPath.replaceAll('\\', '/').replaceAll("'", "''");
const query = `INSTALL httpfs; LOAD httpfs; SET s3_region='us-east-1';\nCOPY (SELECT fsq_place_id, name, fsq_category_labels, address, locality AS city_municipality, region AS province_or_region, tel AS phone, latitude, longitude FROM read_parquet('${parquetPath}') WHERE country = 'PH' AND date_closed IS NULL AND (list_filter(fsq_category_labels, lambda label: regexp_matches(lower(label), 'veterinarian|pet store|pet grooming|pet boarding|animal shelter')) <> [] OR regexp_matches(lower(coalesce(name, '')), 'veterinary|vet clinic|animal clinic|pet shop|pet store|pet supplies|pet grooming|pet hotel|pet boarding|pet daycare')) AND name IS NOT NULL) TO '${outputSqlPath}' (FORMAT JSON, ARRAY TRUE);`;
const pythonQuery = `import os, sys, duckdb
c=duckdb.connect()
c.execute("INSTALL httpfs; LOAD httpfs")
token=os.environ.get("HF_TOKEN", "").replace("'", "''")
if token: c.execute("CREATE SECRET (TYPE HUGGINGFACE, TOKEN '" + token + "')")
c.execute(open(sys.argv[1], encoding="utf8").read())`;
if (source === 'hf' && !python) throw new Error('Hugging Face imports require Python DuckDB so the token stays out of DuckDB CLI history.');

try {
  await writeFile(sqlPath, query, 'utf8');
  const result = cli && source === 's3'
    ? spawnSync('duckdb', [':memory:'], { input: query, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
    : spawnSync(python, python === 'py' ? ['-3', '-c', pythonQuery, sqlPath] : ['-c', pythonQuery, sqlPath], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env: { ...process.env, ...(source === 'hf' && hfToken ? { HF_TOKEN: hfToken } : {}) } });
  if (result.status !== 0) throw new Error((result.stderr || result.error?.message || 'DuckDB query failed.').replaceAll(hfToken ?? '\0', '[redacted]'));
  const records = JSON.parse(await readFile(jsonPath, 'utf8'));
  const seen = new Set();
  const rows = records.flatMap((record) => {
    const providerCategory = category(record);
    const latitude = Number(record.latitude);
    const longitude = Number(record.longitude);
    const name = String(record.name ?? '').trim();
    if (!providerCategory || !name || !record.fsq_place_id || !Number.isFinite(latitude) || !Number.isFinite(longitude)) return [];
    if (latitude < 4.5 || latitude > 21.5 || longitude < 116.5 || longitude > 127) return [];
    const id = String(record.fsq_place_id);
    if (seen.has(id)) return [];
    seen.add(id);
    return [[`${slugify(name)}-${id.replaceAll('-', '')}`, name, providerCategory, record.address, record.city_municipality, record.province_or_region, latitude, longitude, record.phone, id]];
  });
  if (!rows.length) throw new Error('No named, categorized Philippine pet providers were found.');
  const columns = ['slug', 'name', 'category_id', 'address_line', 'city_municipality', 'province_or_region', 'latitude', 'longitude', 'phone', 'discovery_source', 'external_reference_id', 'verification_status', 'publication_status', 'imported_at'];
  const values = rows.map((row) => `  (${[...row.slice(0, 6).map(sqlValue), String(row[6]), String(row[7]), sqlValue(row[8]), sqlValue('foursquare'), sqlValue(row[9]), sqlValue('unverified'), sqlValue('published'), 'now()'].join(', ')})`).join(',\n');
  const output = `-- Foursquare Open Source Places candidates from public release ${release}.\n-- Attribution: Foursquare Labs, Inc. (https://foursquare.com); Apache License 2.0.\n-- Imported ${rows.length} records; records without a supported V1 category or valid coordinates were skipped.\nINSERT INTO public.providers (${columns.join(', ')})\nVALUES\n${values}\nON CONFLICT DO NOTHING;\n`;
  if (rows.some((row) => row.length !== 10) || (output.match(/\n  \(/g) ?? []).length !== rows.length || !output.endsWith('ON CONFLICT DO NOTHING;\n')) throw new Error('Generated SQL failed its row-count or idempotency self-check.');
  await writeFile(outputPath, output, 'utf8');
  console.log(`Wrote ${rows.length} providers to supabase/import_foursquare_places.sql from Foursquare release ${release}.`);
} finally {
  await rm(temporaryDirectory, { recursive: true, force: true });
}
