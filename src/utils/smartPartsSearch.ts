import { Vehicle, VehiclePart } from '../data/partsDatabase';
import { DetailedVehiclePart, PartCategory, PositionTag } from '../types/parts';

export interface FitmentLock {
  brand: string;
  model: string;
  year: string;
  engineCc: string;
  fuelType: string;
}

// Extended Model alias map
const MODEL_ALIASES: Record<string, string[]> = {
  'scorpio': ['scorpio', 'scorpio n', 'scorpio classic', 'scorpion'],
  'swift': ['swift', 'dzire', 'swift dzire'],
  'baleno': ['baleno', 'glanza'],
  'creta': ['creta', 'seltos', 'venue', 'sonet', 'hyundai creta'],
  'fortuner': ['fortuner', 'hilux', 'innova', 'toyota fortuner'],
  'harrier': ['harrier', 'safari', 'tata harrier', 'tata safari'],
  'nexon': ['nexon', 'punch', 'tata nexon'],
  'celerio': ['celerio', 'wagon r', 'maruti celerio'],
  'city': ['honda city', 'honda amaze', 'honda jazz']
};

export function normalizeQuery(q: string): string {
  return q.toLowerCase().trim().replace(/[-–_]/g, ' ');
}

export function matchesAlias(query: string, target: string): boolean {
  const normQ = normalizeQuery(query);
  const normT = normalizeQuery(target);
  if (normT.includes(normQ) || normQ.includes(normT)) return true;

  for (const aliases of Object.values(MODEL_ALIASES)) {
    if (aliases.some(a => normQ.includes(a)) && aliases.some(a => normT.includes(a))) {
      return true;
    }
  }
  return false;
}

export function parseEngineCc(ccStr: string): number {
  const clean = ccStr.toLowerCase().replace(/[^0-9.]/g, '');
  const val = parseFloat(clean);
  if (isNaN(val)) return 0;
  if (val < 10) return Math.round(val * 1000);
  return Math.round(val);
}

export function categorizePart(partName: string): PartCategory {
  const name = partName.toLowerCase();
  if (name.includes('engine') || name.includes('belt') || name.includes('chain') || name.includes('filter') || name.includes('spark') || name.includes('gasket') || name.includes('valve') || name.includes('piston')) return 'Engine';
  if (name.includes('brake') || name.includes('pad') || name.includes('disc') || name.includes('rotor') || name.includes('caliper')) return 'Brakes';
  if (name.includes('suspension') || name.includes('shock') || name.includes('strut') || name.includes('arm') || name.includes('bush')) return 'Suspension';
  if (name.includes('bumper') || name.includes('light') || name.includes('grille') || name.includes('mirror') || name.includes('door') || name.includes('fender')) return 'Body & Lighting';
  if (name.includes('alternator') || name.includes('starter') || name.includes('battery') || name.includes('sensor') || name.includes('ecu') || name.includes('plug') || name.includes('switch')) return 'Electrical & Sensors';
  if (name.includes('radiator') || name.includes('coolant') || name.includes('pump') || name.includes('thermostat') || name.includes('fan')) return 'Cooling & HVAC';
  return 'General';
}

export function inferPosition(partName: string): PositionTag {
  const name = partName.toLowerCase();
  if (name.includes('front lh')) return 'Front LH';
  if (name.includes('front rh')) return 'Front RH';
  if (name.includes('rear lh')) return 'Rear LH';
  if (name.includes('rear rh')) return 'Rear RH';
  if (name.includes('front')) return 'Front';
  if (name.includes('rear')) return 'Rear';
  if (name.includes('lh')) return 'LH';
  if (name.includes('rh')) return 'RH';
  return 'Universal';
}
