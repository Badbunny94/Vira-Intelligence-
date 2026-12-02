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

/** Engine size in litres as the sources write it: 2494 cc is "2.5". */
const litresOf = (v: Vehicle) => {
  const cc = ccOf(v);
  return cc > 0 ? (Math.round(cc / 100) / 10).toFixed(1) : '';
};

/** True when a listing's stated years, engine size and fuel agree with this vehicle. No stated fit means the model only. */
function fits(l: PartListing, v: Vehicle): boolean {
  const [, , , , , , , yearFrom, yearTo, litres, fuel] = l;
  if (yearFrom > 0) {
    const [vs, ve] = years(v);
    const overlap = Math.min(ve, yearTo) - Math.max(vs, yearFrom) + 1;
    if (overlap < Math.min(2, ve - vs + 1)) return false;
  }
  if (litres && !litres.split('/').includes(litresOf(v))) return false;
  if (fuel && !fuel.split('/').includes(v.fuel_type)) return false;
  return true;
}

/**
 * Adds real, sourced part numbers (and prices, where the source gave one) to the vehicles they fit.
 *
 * A listing that states years, engine size or fuel only attaches to vehicles that agree with all of
 * them. A listing that names the model only attaches to every vehicle of that model, with a note
 * saying the year and engine are not stated. A part is skipped when the car does not use that kind
 * of part (no spark plug on a diesel) or when the vehicle already lists that same OEM number
 * (the curated entry wins).
 */
/**
 * Brands that sell the same cars under another brand name. A model-only listing for the main brand
 * also shows on the sister brand's cars of the same model, but only where the years overlap, and the
 * note says it comes from the main brand's list. (Suzuki cars sold outside India are the same models
 * as Maruti Suzuki's, and Maruti's price list is the only list we have for them.)
 */
const SISTER_BRANDS: Record<string, string> = { suzuki: 'Maruti Suzuki' };

export function withListings(vehicles: Vehicle[], listings: ReadonlyArray<PartListing>): Vehicle[] {
  const byModel = new Map<string, PartListing[]>();
  for (const l of listings) {
    const k = compact(l[0]) + '|' + compact(l[1]);
    (byModel.get(k) ?? byModel.set(k, []).get(k)!).push(l);
  }
  // Year ranges of the main brand's cars, per model, to decide where a sister brand may borrow a listing.
  const mainYears = new Map<string, Array<[number, number]>>();
  for (const v of vehicles) {
    const k = compact(v.brand) + '|' + compact(v.model);
    if (byModel.has(k)) (mainYears.get(k) ?? mainYears.set(k, []).get(k)!).push(years(v));
  }
  const overlaps = (a: [number, number], b: [number, number]) =>
    Math.min(a[1], b[1]) - Math.max(a[0], b[0]) + 1 >= Math.min(2, a[1] - a[0] + 1);

  return vehicles.map(v => {
    const own = byModel.get(compact(v.brand) + '|' + compact(v.model)) ?? [];
    const mainBrand = SISTER_BRANDS[compact(v.brand)];
    const mainKey = mainBrand ? compact(mainBrand) + '|' + compact(v.model) : '';
    const borrowed =
      mainKey && (mainYears.get(mainKey) ?? []).some(r => overlaps(years(v), r))
        ? (byModel.get(mainKey) ?? []).filter(l => l[7] === 0) // model-only listings, never year/engine-specific ones
        : [];
    if (!own.length && !borrowed.length) return v;
    const have = new Set(v.parts.map(p => compact(p.oem_part_number).toUpperCase()));
    const added: VehiclePart[] = [];
    for (const l of [...own, ...borrowed]) {
      const [, model, part, kind, oem, price, source, , , , , fit] = l;
      if (kind !== '-' && !needApplies(kind, v)) continue;
      if (have.has(oem.replace(/[^A-Z0-9]/gi, '').toUpperCase())) continue;
      if (!fits(l, v)) continue;
      have.add(oem.replace(/[^A-Z0-9]/gi, '').toUpperCase());
      const fromSister = !own.includes(l);
      added.push({
        part_name: part,
        oem_part_number: oem,
        price_inr: price,
        source,
        note: fit
          ? `Fit as the source states it: ${fit}. Confirm with the VIN.`
          : fromSister
            ? `Listed for the ${mainBrand} ${model} (India) only. This is the ${v.brand} ${v.model} sold in other markets, so the engine and fit may differ. Confirm with the VIN.`
            : `Listed for the ${model} only. The year and engine are not stated, so confirm the fit with the VIN.`,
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
