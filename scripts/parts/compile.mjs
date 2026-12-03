// Validates catalog-src/parts/*.txt and compiles them into src/data/partListings.generated.ts
// Usage: node scripts/parts/compile.mjs [--check]
//
// Every line is a REAL part number and price taken from a named source. Nothing here is guessed:
// a line without a source is rejected.
//   Format: Brand|Model|Part|Kind|PartNo|Price|Currency|Source[|Years|Litres|Fuel|FitNote]
//   Price and Currency may both be "-" when the source gives a number but no price.
//   The optional last four fields say which cars the number fits (all four, or none):
//   Years = 2018-2024, Litres = 2.5/3.5 or "-", Fuel = Petrol or Petrol/Hybrid or "-",
//   FitNote = the source's own fitment wording.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFiles, sourceFiles, loadBrands } from '../vehicles/validate.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const dir = path.join(root, 'catalog-src/parts');

export function parseListings() {
  const brands = loadBrands();
  const { rows: vehicles } = parseFiles(sourceFiles());
  const models = new Set(vehicles.map(v => `${v.brand}|${v.model}`));
  const errors = [];
  const rows = [];
  const seen = new Map();
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.txt')).sort() : [];
  for (const file of files) {
    fs.readFileSync(path.join(dir, file), 'utf8').split('\n').forEach((raw, i) => {
      const line = raw.trim();
      if (!line || line.startsWith('#')) return;
      const where = `catalog-src/parts/${file}:${i + 1}`;
      const err = msg => errors.push(`${where}  ${msg}  [${line.slice(0, 80)}]`);
      const f = line.split('|').map(s => s.trim());
      if (f.length !== 8 && f.length !== 12) return err(`expected 8 or 12 fields, got ${f.length}`);
      const [brand, model, part, kind, oem, price, currency, source, yearsF = '', litresF = '-', fuelF = '-', fitNote = ''] = f;
      if (!brands.has(brand)) return err(`unknown brand "${brand}"`);
      if (!models.has(`${brand}|${model}`)) return err(`"${brand} ${model}" is not in catalog-src/vehicles`);
      if (!part) return err('part name is empty');
      if (!/^[a-z]+(-[a-z]+)*$|^-$/.test(kind)) return err('kind must be a part-need key such as oil-filter, or "-"');
      if (!/^[A-Z0-9][A-Z0-9-]{5,23}$/.test(oem)) return err('part number must be 6 to 24 letters, digits or hyphens, no spaces');
      const noPrice = price === '-' && currency === '-';
      if (!noPrice) {
        if (!/^\d+$/.test(price) || Number(price) <= 0) return err('price must be a positive whole number, or "-" with currency "-"');
        if (currency !== 'INR') return err('only INR prices are supported for now');
      }
      if (source.length < 8) return err('source is required (say where the number and price came from)');
      let yearFrom = 0, yearTo = 0;
      if (f.length === 12) {
        const ym = yearsF.match(/^(\d{4})-(\d{4})$/);
        if (!ym) return err('Years must look like 2018-2024');
        yearFrom = Number(ym[1]); yearTo = Number(ym[2]);
        if (yearFrom < 1990 || yearTo > 2026 || yearTo < yearFrom) return err(`bad year range ${yearFrom}-${yearTo}`);
        if (litresF !== '-' && !litresF.split('/').every(x => /^\d\.\d$/.test(x))) return err('Litres must look like 2.5 or 2.5/3.5, or "-"');
        const FUELS = ['Petrol', 'Diesel', 'Hybrid', 'PHEV', 'Electric', 'CNG', 'LPG'];
        if (fuelF !== '-' && !fuelF.split('/').every(x => FUELS.includes(x))) return err('Fuel must be a fuel name, several joined by "/", or "-"');
        if (!fitNote || fitNote.length > 200) return err('FitNote is required and must be 200 characters or fewer');
      }
      const key = [brand, model, oem, yearsF, fuelF].join('|'); // the same number may be listed for different year ranges or fuels
      if (seen.has(key)) return err(`duplicate of ${seen.get(key)}`);
      seen.set(key, where);
      rows.push({
        brand, model, part, kind, oem, price: noPrice ? 0 : Number(price), source,
        yearFrom, yearTo, litres: litresF === '-' ? '' : litresF, fuel: fuelF === '-' ? '' : fuelF, fit: fitNote,
      });
    });
  }
  return { rows, errors };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { rows, errors } = parseListings();
  if (errors.length) {
    console.error(`${errors.length} problem(s), nothing written:`);
    errors.slice(0, 60).forEach(e => console.error('  ✗ ' + e));
    process.exit(1);
  }
  if (process.argv.includes('--check')) {
    console.log(`OK: ${rows.length} listings`);
    process.exit(0);
  }
  rows.sort((a, b) => a.brand.localeCompare(b.brand) || a.model.localeCompare(b.model) || a.part.localeCompare(b.part) || a.oem.localeCompare(b.oem));
  const q = s => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  const body = rows.map(r => `  [${q(r.brand)}, ${q(r.model)}, ${q(r.part)}, ${q(r.kind)}, ${q(r.oem)}, ${r.price}, ${q(r.source)}, ${r.yearFrom}, ${r.yearTo}, ${q(r.litres)}, ${q(r.fuel)}, ${q(r.fit)}],`).join('\n');
  const out = `// AUTO-GENERATED by scripts/parts/compile.mjs. Do not edit by hand.
// Edit catalog-src/parts/*.txt, then run: node scripts/parts/compile.mjs
// REAL part numbers (and INR prices where a source gives one), each from a named source.
// yearFrom/yearTo are 0 and litres/fuel/fit are '' when the source names the model only.

/**
 * [brand, model, part name, part-need kind or "-", OEM number, price in INR or 0 when not listed, source,
 *  yearFrom, yearTo, litres ("2.5/3.5" or ""), fuel ("Petrol/Hybrid" or ""), the source's own fitment wording]
 */
export type PartListing = readonly [string, string, string, string, string, number, string, number, number, string, string, string];

export const PART_LISTINGS: ReadonlyArray<PartListing> = [
${body}
];
`;
  fs.writeFileSync(path.join(root, 'src/data/partListings.generated.ts'), out);
  console.log(`wrote ${rows.length} part listings`);
}
