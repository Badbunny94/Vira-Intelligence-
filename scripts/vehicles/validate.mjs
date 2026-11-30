// Validates catalog-src/vehicles/*.txt. Usage: node scripts/vehicles/validate.mjs [files...]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const FUELS = ['Petrol', 'Diesel', 'Hybrid', 'PHEV', 'Electric', 'CNG', 'LPG'];
export const GEARS = ['MT', 'AT', 'AMT', 'DCT', 'CVT', 'EV'];
export const THIS_YEAR = 2026;

export function loadBrands() {
  return new Set(
    fs.readFileSync(path.join(root, 'catalog-src/brands.txt'), 'utf8').split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('#')),
  );
}

/** Parse + validate files. Returns { rows, errors }. */
export function parseFiles(files) {
  const brands = loadBrands();
  const rows = [];
  const errors = [];
  const seen = new Map();
  for (const file of files) {
    const lines = fs.readFileSync(file, 'utf8').split('\n');
    lines.forEach((raw, i) => {
      const line = raw.trim();
      if (!line || line.startsWith('#')) return;
      const where = `${path.relative(root, file)}:${i + 1}`;
      const err = msg => errors.push(`${where}  ${msg}  [${line.slice(0, 80)}]`);
      const f = line.split('|').map(s => s.trim());
      if (f.length !== 8) return err(`expected 8 fields, got ${f.length}`);
      const [brand, model, series, years, engine, cc, fuel, gearbox] = f;
      if (!brands.has(brand)) return err(`unknown brand "${brand}" (see catalog-src/brands.txt)`);
      if (!model || model.length > 40) return err('model empty or longer than 40 chars');
      if (model.toLowerCase().startsWith(brand.toLowerCase() + ' ')) return err('model must not start with the brand name');
      if (!series || series.length > 50) return err('series empty or longer than 50 chars');
      if (!engine || engine.length > 60) return err('engine empty or longer than 60 chars');
      const ym = years.match(/^(\d{4})-(\d{4}|now)$/);
      if (!ym) return err('years must look like 2018-2022 or 2018-now (plain hyphen)');
      const start = Number(ym[1]);
      const end = ym[2] === 'now' ? THIS_YEAR : Number(ym[2]);
      if (start < 1990 || end > THIS_YEAR || end < start) return err(`bad year range ${start}-${end}`);
      if (!/^\d+$/.test(cc)) return err('cc must be an integer');
      const ccn = Number(cc);
      if (!FUELS.includes(fuel)) return err(`fuel must be one of ${FUELS.join(', ')}`);
      const gears = gearbox.split('/');
      if (!gears.every(g => GEARS.includes(g))) return err(`gearbox must be ${GEARS.join(', ')} joined by "/"`);
      if (fuel === 'Electric') {
        if (ccn !== 0) return err('Electric must have cc 0');
        if (gearbox !== 'EV') return err('Electric gearbox must be EV');
      } else {
        if (ccn < 600 || ccn > 8500) return err('cc out of range 600 to 8500');
        if (gears.includes('EV')) return err('EV gearbox is for Electric only');
      }
      const key = [brand, model, series, years, engine, cc, fuel].join('|').toLowerCase();
      if (seen.has(key)) return err(`duplicate of ${seen.get(key)}`);
      seen.set(key, where);
      rows.push({ brand, model, series, start, end, engine, cc: ccn, fuel, gearbox });
    });
  }
  return { rows, errors };
}

export function sourceFiles() {
  const dir = path.join(root, 'catalog-src/vehicles');
  return fs.readdirSync(dir).filter(f => f.endsWith('.txt')).sort().map(f => path.join(dir, f));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2).map(f => path.resolve(f));
  const { rows, errors } = parseFiles(args.length ? args : sourceFiles());
  const byBrand = new Map();
  for (const r of rows) byBrand.set(r.brand, (byBrand.get(r.brand) ?? 0) + 1);
  console.log(`${rows.length} valid rows, ${byBrand.size} brands`);
  for (const [b, n] of [...byBrand].sort()) console.log(`  ${b}: ${n}`);
  if (errors.length) {
    console.log(`\n${errors.length} problem(s):`);
    errors.slice(0, 60).forEach(e => console.log('  ✗ ' + e));
    process.exit(1);
  }
  console.log('OK');
}
