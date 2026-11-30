/**
 * The full searchable catalogue.
 *
 *  - `partsDatabase`: hand-curated vehicles that carry real OEM part numbers and prices.
 *  - `VEHICLE_ROWS`: the large reference list of vehicles (brand, model, series, years, engine,
 *    capacity, fuel, gearbox). It carries NO part numbers.
 *
 * A reference row is dropped when a curated vehicle already covers the same car, so a
 * curated entry (with its parts) is never shown twice.
 */
import { partsDatabase, Vehicle } from './partsDatabase';
import { VEHICLE_ROWS, VehicleRow } from './vehicleCatalog.generated';

const slug = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const compact = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '');

function years(v: Vehicle): [number, number] {
  const m = v.model_years.match(/(\d{4})\D+(\d{4})/);
  if (m) return [Number(m[1]), Number(m[2])];
  const y = Number((v.model_years.match(/\d{4}/) ?? ['0'])[0]);
  return [y, y];
}
const ccOf = (v: Vehicle) => Number((v.engine_cc.match(/\d+/) ?? ['0'])[0]);

/** True when a curated vehicle already describes the same car as this reference row. */
function coveredBy(row: VehicleRow, curated: readonly Vehicle[]): boolean {
  const [brand, model, , start, end, , cc, fuel] = row;
  return curated.some(c => {
    if (compact(c.brand) !== compact(brand) || compact(c.model) !== compact(model)) return false;
    const [cs, ce] = years(c);
    // Same generation: the production years start or end within a year of each other.
    const sameSpan = Math.abs(start - cs) <= 1 || Math.abs(end - ce) <= 1;
    if (!sameSpan) return false;
    const sameFuel = c.fuel_type === fuel;
    const sameSize = Math.abs(ccOf(c) - cc) <= 25;
    return sameFuel && sameSize;
  });
}

export function buildCatalog(curated: readonly Vehicle[], rows: ReadonlyArray<VehicleRow>): Vehicle[] {
  const used = new Set(curated.map(c => c.id));
  const generated: Vehicle[] = [];
  for (const row of rows) {
    if (coveredBy(row, curated)) continue;
    const [brand, model, series, start, end, engine, cc, fuel, gearbox] = row;
    const base = `${slug(brand)}-${slug(model)}-${start}-${slug(engine)}`;
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    generated.push({
      id,
      brand,
      model,
      series,
      engine_family: engine,
      engine_cc: cc > 0 ? `${cc} cc` : 'Electric',
      model_years: `${start}–${end}`,
      fuel_type: fuel as Vehicle['fuel_type'],
      transmission_type: gearbox,
      power: '',
      torque: '',
      parts: [],
    });
  }
  return [...curated, ...generated];
}

export const catalog: Vehicle[] = buildCatalog(partsDatabase, VEHICLE_ROWS);

export const CATALOG_STATS = {
  vehicles: catalog.length,
  brands: new Set(catalog.map(v => v.brand)).size,
  models: new Set(catalog.map(v => `${v.brand}|${v.model}`)).size,
  withParts: catalog.filter(v => v.parts.length > 0).length,
  parts: catalog.reduce((n, v) => n + v.parts.length, 0),
};
