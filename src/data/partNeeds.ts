/**
 * "Parts this car needs": the service and wear parts every car of a given type uses.
 *
 * This is generic by design. It says WHICH parts a petrol, diesel, manual or electric car
 * uses (an electric car has no oil filter, a diesel has no spark plugs). It does NOT say
 * which part number fits, because that needs real catalogue data. Part numbers and prices
 * only ever come from the catalogue (`Vehicle.parts`).
 */
import type { Vehicle } from './partsDatabase';

export type NeedCategory =
  | 'Engine'
  | 'Braking'
  | 'Suspension'
  | 'Body & Lighting'
  | 'Electrical'
  | 'Cooling & HVAC'
  | 'General';

export interface PartNeed {
  /** Stable id, e.g. "oil-filter". */
  key: string;
  /** Name used for display and matching, written the way the catalogue names parts. */
  label: string;
  category: NeedCategory;
  /** Short honest caveat shown to the user. */
  note?: string;
}

interface Rule {
  need: PartNeed;
  applies: (v: Vehicle) => boolean;
}

const isElectric = (v: Vehicle) => v.fuel_type === 'Electric';
const hasEngine = (v: Vehicle) => !isElectric(v);
const isDiesel = (v: Vehicle) => v.fuel_type === 'Diesel';
const usesSparkPlugs = (v: Vehicle) => hasEngine(v) && !isDiesel(v);
const hasClutch = (v: Vehicle) => /\b(MT|AMT)\b/.test(v.transmission_type.replace(/\//g, ' '));

/** Years are read from "2011–2018"; cabin filters are not fitted on most pre-2005 cars. */
const endYear = (v: Vehicle) => Number((v.model_years.match(/(\d{4})\D*$/) ?? ['', '0'])[1]);

const RULES: Rule[] = [
  { need: { key: 'oil-filter', label: 'Engine Oil Filter', category: 'Engine' }, applies: hasEngine },
  { need: { key: 'air-filter', label: 'Air Filter', category: 'Engine' }, applies: hasEngine },
  {
    need: { key: 'cabin-filter', label: 'Cabin Filter', category: 'Cooling & HVAC', note: 'Not fitted on some older cars' },
    applies: v => endYear(v) >= 2005,
  },
  {
    need: { key: 'fuel-filter', label: 'Fuel Filter', category: 'Engine', note: 'Position varies: inline or inside the tank' },
    applies: hasEngine,
  },
  { need: { key: 'spark-plug', label: 'Spark Plug Set', category: 'Electrical' }, applies: usesSparkPlugs },
  { need: { key: 'glow-plug', label: 'Glow Plug Set', category: 'Electrical' }, applies: isDiesel },
  { need: { key: 'brake-pad-front', label: 'Front Brake Pad Set', category: 'Braking' }, applies: () => true },
  {
    need: { key: 'brake-pad-rear', label: 'Rear Brake Pad Set', category: 'Braking', note: 'Cars with rear drum brakes use brake shoes instead' },
    applies: () => true,
  },
  { need: { key: 'brake-disc-front', label: 'Front Brake Disc', category: 'Braking' }, applies: () => true },
  {
    need: { key: 'brake-disc-rear', label: 'Rear Brake Disc', category: 'Braking', note: 'Cars with rear drum brakes have drums instead' },
    applies: () => true,
  },
  { need: { key: 'drive-belt', label: 'Drive Belt', category: 'Engine' }, applies: hasEngine },
  {
    need: { key: 'timing-belt', label: 'Timing Belt Kit', category: 'Engine', note: 'Some engines use a timing chain instead of a belt' },
    applies: hasEngine,
  },
  { need: { key: 'clutch-kit', label: 'Clutch Kit', category: 'Engine' }, applies: hasClutch },
  { need: { key: 'shock-front', label: 'Front Shock Absorber', category: 'Suspension' }, applies: () => true },
  { need: { key: 'shock-rear', label: 'Rear Shock Absorber', category: 'Suspension' }, applies: () => true },
  { need: { key: 'wiper', label: 'Wiper Blade Set', category: 'Body & Lighting' }, applies: () => true },
  { need: { key: 'battery', label: '12V Battery', category: 'Electrical' }, applies: () => true },
];

/** Every part type the rules above can produce. */
export const ALL_PART_NEEDS: PartNeed[] = RULES.map(r => r.need);

/**
 * Other part types the search should recognise by name even though the catalogue has no part
 * numbers for them yet. Vocabulary only: nothing here says a part fits any car.
 */
export const KNOWN_PART_TYPES: string[] = [
  'Alternator', 'Starter Motor', 'Radiator', 'Radiator Hose', 'Water Pump', 'Thermostat', 'Radiator Fan',
  'Headlight', 'Tail Light', 'Fog Light', 'Indicator Light', 'Front Bumper', 'Rear Bumper', 'Bonnet', 'Fender',
  'Door Mirror', 'Windshield', 'Door Handle', 'Wheel Bearing', 'Ball Joint', 'Control Arm', 'Tie Rod End',
  'Stabilizer Link', 'Steering Rack', 'Suspension Bush', 'Coil Spring', 'Engine Mount', 'Gearbox Mount',
  'CV Joint', 'Drive Shaft', 'Catalytic Converter', 'Exhaust Muffler', 'Oxygen Sensor', 'Throttle Body',
  'Fuel Pump', 'Fuel Injector', 'Ignition Coil', 'Turbocharger', 'Intercooler', 'EGR Valve', 'Clutch Master Cylinder',
  'Clutch Slave Cylinder', 'Flywheel', 'Brake Caliper', 'Brake Hose', 'Brake Master Cylinder', 'ABS Sensor',
  'Handbrake Cable', 'Horn', 'AC Compressor', 'AC Condenser', 'Blower Motor', 'Heater Core', 'Power Steering Pump',
  'Window Motor', 'Door Lock Actuator', 'Wiper Motor', 'Washer Pump', 'Timing Chain Kit', 'Oil Pump', 'Engine Gasket',
];

const cache = new WeakMap<Vehicle, PartNeed[]>();

/** The service and wear parts this kind of car uses. No part numbers. */
export function partsNeeded(v: Vehicle): PartNeed[] {
  let out = cache.get(v);
  if (!out) {
    out = RULES.filter(r => r.applies(v)).map(r => r.need);
    cache.set(v, out);
  }
  return out;
}

/** True when this kind of part (a need key such as "spark-plug") is used by this car. Unknown keys count as used. */
export function needApplies(key: string, v: Vehicle): boolean {
  const rule = RULES.find(r => r.need.key === key);
  return rule ? rule.applies(v) : true;
}

/**
 * Why a kind of part does not apply to this car, or null when it does (or when we cannot tell).
 * Lets the search say "an electric car has no oil filter" instead of "not found".
 */
export function whyNotNeeded(key: string, v: Vehicle): string | null {
  if (partsNeeded(v).some(n => n.key === key)) return null;
  if (isElectric(v) && ['oil-filter', 'air-filter', 'fuel-filter', 'spark-plug', 'glow-plug', 'drive-belt', 'timing-belt', 'clutch-kit'].includes(key)) {
    return 'it is an electric car, so it has no petrol or diesel engine';
  }
  if (key === 'spark-plug' && isDiesel(v)) return 'diesel engines use glow plugs, not spark plugs';
  if (key === 'glow-plug' && hasEngine(v)) return 'petrol engines use spark plugs, not glow plugs';
  if (key === 'clutch-kit') return 'it has an automatic gearbox, which has no ordinary clutch kit';
  return null;
}
