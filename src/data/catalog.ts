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
import { partsDatabase, Vehicle, VehiclePart } from './partsDatabase';
import { VEHICLE_ROWS, VehicleRow } from './vehicleCatalog.generated';
import { PART_LISTINGS, PartListing } from './partListings.generated';
import { needApplies } from './partNeeds';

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

/**
 * Adds real, sourced part numbers and prices to every vehicle of the listed model.
 *
 * Source lists usually name the model only, not the year or engine, so each part carries a note
 * saying so. A part is skipped when the car does not use that kind of part (no spark plug on a
 * diesel) or when the vehicle already lists that same OEM number (the curated entry wins).
 */
export function withListings(vehicles: Vehicle[], listings: ReadonlyArray<PartListing>): Vehicle[] {
  const byModel = new Map<string, PartListing[]>();
  for (const l of listings) {
    const k = compact(l[0]) + '|' + compact(l[1]);
    (byModel.get(k) ?? byModel.set(k, []).get(k)!).push(l);
  }
  return vehicles.map(v => {
    const found = byModel.get(compact(v.brand) + '|' + compact(v.model));
    if (!found) return v;
    const have = new Set(v.parts.map(p => compact(p.oem_part_number).toUpperCase()));
    const added: VehiclePart[] = [];
    for (const [, model, part, kind, oem, price, source] of found) {
      if (kind !== '-' && !needApplies(kind, v)) continue;
      if (have.has(oem)) continue;
      have.add(oem);
      added.push({
        part_name: part,
        oem_part_number: oem,
        price_inr: price,
        source,
        note: `Listed for the ${model} only. The year and engine are not stated, so confirm the fit with the VIN.`,
      });
    }
    return added.length ? { ...v, parts: [...v.parts, ...added] } : v;
  });
}

export function buildCatalog(
  curated: readonly Vehicle[],
  rows: ReadonlyArray<VehicleRow>,
  listings: ReadonlyArray<PartListing> = [],
): Vehicle[] {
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
  return withListings([...curated, ...generated], listings);
}

export const catalog: Vehicle[] = buildCatalog(partsDatabase, VEHICLE_ROWS, PART_LISTINGS);

export const CATALOG_STATS = {
  vehicles: catalog.length,
  brands: new Set(catalog.map(v => v.brand)).size,
  models: new Set(catalog.map(v => `${v.brand}|${v.model}`)).size,
  withParts: catalog.filter(v => v.parts.length > 0).length,
  parts: catalog.reduce((n, v) => n + v.parts.length, 0),
};
