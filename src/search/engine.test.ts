import { describe, it, expect } from 'vitest';
import { partsDatabase } from '../data/partsDatabase';
import type { Vehicle } from '../data/partsDatabase';
import { searchCatalog, describeInterpretation } from './engine';
import { partsNeeded, ALL_PART_NEEDS } from '../data/partNeeds';
import { buildCatalog, catalog, CATALOG_STATS, withListings } from '../data/catalog';
import { PART_LISTINGS } from '../data/partListings.generated';
import type { PartListing } from '../data/partListings.generated';
import { VEHICLE_ROWS } from '../data/vehicleCatalog.generated';
import type { VehicleRow } from '../data/vehicleCatalog.generated';

/** Small fixed catalogue so the behaviour tests do not break when real data changes. */
const fixture: Vehicle[] = [
  {
    id: 'ms-swift-k', brand: 'Maruti Suzuki', model: 'Swift', series: 'Type 2', engine_family: 'K12M Petrol',
    engine_cc: '1197 cc', model_years: '2011–2018', fuel_type: 'Petrol', transmission_type: 'MT', power: '', torque: '',
    parts: [
      { part_name: 'Brake Pad Set (Front)', oem_part_number: '55810M75J00', price_inr: 1000 },
      { part_name: 'Oil Filter', oem_part_number: '16510M65L10', price_inr: 200 },
      { part_name: 'Clutch Set with Bearing', oem_part_number: '22400M83K02', price_inr: 5000 },
    ],
  } as unknown as Vehicle,
  {
    id: 'ms-swift-d', brand: 'Maruti Suzuki', model: 'Swift', series: 'Gen 2 / DDiS', engine_family: '1.3L DDiS Diesel',
    engine_cc: '1248 cc', model_years: '2010–2017', fuel_type: 'Diesel', transmission_type: 'MT', power: '', torque: '',
    parts: [
      { part_name: 'Fuel Filter', oem_part_number: '15410M86J00', price_inr: 300 },
      { part_name: 'Tail Light Assembly (LH)', oem_part_number: '35670M74L00', price_inr: 2000 },
    ],
  } as unknown as Vehicle,
  {
    id: 'hy-creta', brand: 'Hyundai', model: 'Creta', series: 'Facelift', engine_family: '1.5L CRDi Diesel',
    engine_cc: '1493 cc', model_years: '2016–2020', fuel_type: 'Diesel', transmission_type: 'MT', power: '', torque: '',
    parts: [
      { part_name: 'Front Bumper', oem_part_number: '86511A0000', price_inr: 4000 },
      { part_name: 'Front Bumper Reinforcement', oem_part_number: '86530A0000', price_inr: 3000 },
      { part_name: 'LED Headlight Unit (RH)', oem_part_number: '92102P2000', price_inr: 9000 },
    ],
  } as unknown as Vehicle,
  {
    id: 'hy-creta-24', brand: 'Hyundai', model: 'Creta', series: 'Facelift 2', engine_family: '1.5L T-GDi Turbo',
    engine_cc: '1482 cc', model_years: '2024–2026', fuel_type: 'Petrol', transmission_type: 'DCT', power: '', torque: '',
    parts: [{ part_name: 'Turbocharger Assembly', oem_part_number: '282312B710', price_inr: 30000 }],
  } as unknown as Vehicle,
  {
    id: 'bmw-3', brand: 'BMW', model: '3 Series', series: '320d / M340i', engine_family: '2.0L B47 / B58 TwinPower',
    engine_cc: '1998 cc', model_years: '2012–2026', fuel_type: 'Petrol', transmission_type: 'AT', power: '', torque: '',
    parts: [{ part_name: 'Engine Oil Filter Kit', oem_part_number: '11428575211', price_inr: 900 }],
  } as unknown as Vehicle,
];

const names = (o: ReturnType<typeof searchCatalog>) => o.results.map(r => `${r.vehicle.brand} ${r.vehicle.model}`);
/** Names of parts that have a real catalogue entry (OEM number). Parts a car merely uses are not included. */
const partNames = (o: ReturnType<typeof searchCatalog>) =>
  o.results.flatMap(r => r.partHits.filter(h => !h.need).map(h => h.part.part_name));
/** Names of parts the catalogue has no number for yet, but the car uses. */
const neededNames = (o: ReturnType<typeof searchCatalog>) =>
  o.results.flatMap(r => r.partHits.filter(h => h.need).map(h => h.part.part_name));

describe('understanding the query', () => {
  it('extracts brand, model, year, position and part from plain English', () => {
    const o = searchCatalog(fixture, 'front brake pad for 2015 swift');
    expect(o.status).toBe('exact');
    expect(o.interpretation.brand).toBe('Maruti Suzuki');
    expect(o.interpretation.model).toBe('Swift');
    expect(o.interpretation.year).toBe('2015');
    expect(o.interpretation.position).toBe('Front');
    expect(partNames(o)).toEqual(['Brake Pad Set (Front)']);
  });

  it('is not thrown by case, punctuation or extra spaces', () => {
    const o = searchCatalog(fixture, '  SWIFT   OIL-FILTER!! ');
    expect(partNames(o)).toEqual(['Oil Filter']);
  });

  it('understands Hinglish filler words', () => {
    const o = searchCatalog(fixture, 'mujhe swift ka brake pad chahiye');
    expect(partNames(o)).toEqual(['Brake Pad Set (Front)']);
  });

  it('maps everyday names onto catalogue names', () => {
    expect(partNames(searchCatalog(fixture, 'creta headlamp'))).toEqual(['LED Headlight Unit (RH)']);
    expect(partNames(searchCatalog(fixture, 'swift front brake pads'))).toEqual(['Brake Pad Set (Front)']);
    expect(partNames(searchCatalog(fixture, 'bmw engine oil filter'))).toEqual(['Engine Oil Filter Kit']);
  });

  it('treats a brand alias as the brand', () => {
    expect(searchCatalog(fixture, 'maruti swift').interpretation.brand).toBe('Maruti Suzuki');
  });

  it('reads engine size and fuel', () => {
    const o = searchCatalog(fixture, 'swift diesel 1.3');
    expect(names(o)).toEqual(['Maruti Suzuki Swift']);
    expect(o.results[0].vehicle.id).toBe('ms-swift-d');
  });

  it('reads a year range', () => {
    const o = searchCatalog(fixture, 'creta 2016 to 2020');
    expect(o.results.map(r => r.vehicle.id)).toEqual(['hy-creta']);
  });

  it('describes what it understood for display', () => {
    const chips = describeInterpretation(searchCatalog(fixture, 'creta 2018 front bumper').interpretation);
    expect(chips.map(c => c.label)).toEqual(['Brand', 'Model', 'Year', 'Position', 'Part']);
  });
});

describe('exactness', () => {
  it('picks the right year of the same model', () => {
    expect(searchCatalog(fixture, 'creta 2018').results.map(r => r.vehicle.id)).toEqual(['hy-creta']);
    expect(searchCatalog(fixture, 'creta 2025').results.map(r => r.vehicle.id)).toEqual(['hy-creta-24']);
  });

  it('does not mix the Swift petrol and diesel catalogue rows', () => {
    const o = searchCatalog(fixture, 'swift diesel fuel filter');
    expect(o.results.map(r => r.vehicle.id)).toEqual(['ms-swift-d']);
    expect(partNames(o)).toEqual(['Fuel Filter']);
    // The petrol Swift has no fuel filter number: it is only told that the car uses one.
    const petrol = searchCatalog(fixture, 'swift petrol fuel filter');
    expect(partNames(petrol)).toEqual([]);
    expect(neededNames(petrol)).toEqual(['Fuel Filter']);
  });

  it('puts the plain part before a related component', () => {
    const o = searchCatalog(fixture, 'creta front bumper');
    expect(o.results[0].partHits[0].part.part_name).toBe('Front Bumper');
    const tiers = o.results[0].partHits.map(h => `${h.part.part_name}:${h.tier}`);
    expect(tiers).toContain('Front Bumper Reinforcement:close');
  });

  it('only calls a part exact when it is the component asked for', () => {
    const o = searchCatalog(fixture, 'creta reinforcement');
    expect(partNames(o)).toEqual(['Front Bumper Reinforcement']);
    const bumper = searchCatalog(fixture, 'bumper');
    const exact = bumper.results.flatMap(r => r.partHits.filter(h => h.tier === 'exact').map(h => h.part.part_name));
    expect(exact).toEqual(['Front Bumper']);
  });

  it('respects left / right', () => {
    expect(searchCatalog(fixture, 'creta right headlight').status).toBe('exact');
    const left = searchCatalog(fixture, 'creta left headlight');
    expect(left.status).toBe('closest');
    expect(left.results[0].partHits[0].tier).toBe('close');
    expect(left.results[0].partHits[0].reasons[0]).toMatch(/Right/);
  });

  it('accepts the full name of a kit, bundled item included, as exact', () => {
    expect(searchCatalog(fixture, 'swift clutch set with bearing').results[0].partHits[0].tier).toBe('exact');
  });

  it('treats a bundled item typed alone as related, not exact', () => {
    expect(partNames(searchCatalog(fixture, 'swift clutch'))).toEqual(['Clutch Set with Bearing']);
    const bearing = searchCatalog(fixture, 'swift bearing');
    expect(bearing.status).toBe('closest');
    expect(bearing.results[0].partHits[0].tier).toBe('close');
  });

  it('answers a two-part question and says which part is missing', () => {
    const o = searchCatalog(fixture, 'oil filter and fuel filter for swift');
    expect(o.status).toBe('exact');
    const all = o.results.flatMap(r => r.partHits.map(h => h.part.part_name));
    expect(all).toContain('Oil Filter');
    expect(all).toContain('Fuel Filter');
  });
});

describe('OEM numbers', () => {
  it('finds a part by its exact OEM number, with or without dashes and spaces', () => {
    for (const q of ['55810M75J00', '55810-M75J00', '55810 m75j00']) {
      const o = searchCatalog(fixture, q);
      expect(o.status).toBe('exact');
      expect(partNames(o)).toEqual(['Brake Pad Set (Front)']);
      expect(o.results[0].partHits[0].reasons[0]).toBe('OEM number matches exactly');
    }
  });

  it('finds parts by the start of an OEM number', () => {
    const o = searchCatalog(fixture, '86511');
    expect(partNames(o)).toEqual(['Front Bumper']);
    expect(o.results[0].partHits[0].reasons[0]).toMatch(/starts with/);
  });

  it('offers only the closest number when one character is wrong, and says so', () => {
    const o = searchCatalog(fixture, '55810M75J01');
    expect(o.status).toBe('closest');
    expect(o.results[0].partHits[0].tier).toBe('close');
    expect(o.notes.join(' ')).toMatch(/closest OEM/);
  });

  it('says plainly when an OEM number is unknown', () => {
    const o = searchCatalog(fixture, '99999-ZZ999');
    expect(o.status).toBe('none');
    expect(o.results).toHaveLength(0);
  });
});

describe('typos', () => {
  it('corrects model and brand typos and reports it', () => {
    const o = searchCatalog(fixture, 'swfit brake pad');
    expect(partNames(o)).toEqual(['Brake Pad Set (Front)']);
    expect(o.interpretation.corrections).toEqual([{ from: 'swfit', to: 'swift' }]);
    expect(o.notes[0]).toMatch(/swfit/);
    expect(searchCatalog(fixture, 'hundai creta').interpretation.brand).toBe('Hyundai');
  });

  it('corrects part typos', () => {
    expect(partNames(searchCatalog(fixture, 'swift oil filtter'))).toEqual(['Oil Filter']);
  });

  it('accepts the homophone "break pad"', () => {
    expect(partNames(searchCatalog(fixture, 'break pad swift'))).toEqual(['Brake Pad Set (Front)']);
  });

  it('only suggests (never rewrites) a 4-letter near miss', () => {
    const o = searchCatalog(fixture, 'brak pad');
    expect(o.status).toBe('none');
    expect(o.suggestions.join(' ')).toMatch(/brake/);
  });
});

describe('honesty: never invent, never mislead', () => {
  it('says so when the vehicle is not in the catalogue', () => {
    const o = searchCatalog(fixture, 'ford endeavour brake pad');
    expect(o.status).toBe('none');
    expect(o.results).toHaveLength(0);
    expect(o.notes.join(' ')).toMatch(/not in the catalogue/);
  });

  it('does not show another BMW for an unlisted BMW model', () => {
    const o = searchCatalog(fixture, 'bmw x7 oil filter');
    expect(o.status).toBe('none');
    expect(o.results).toHaveLength(0);
    expect(o.also[0].reason).toMatch(/BMW model/);
  });

  it('says a recognised part has no number yet for a vehicle, instead of inventing one', () => {
    const o = searchCatalog(fixture, 'creta alternator');
    expect(o.status).toBe('none');
    expect(o.results).toHaveLength(0);
    expect(o.notes.join(' ')).toMatch(/no part number for it has been added for Hyundai Creta/);
    // A part the car does use is still answered, with its number marked as not added yet.
    const pads = searchCatalog(fixture, 'creta front brake pad');
    expect(pads.status).toBe('exact');
    const need = pads.results.flatMap(r => r.partHits).find(h => h.need);
    expect(need?.part.part_name).toBe('Front Brake Pad Set');
    expect(need?.part.oem_part_number).toBe('');
  });

  it('points to the same model in another year instead of calling it a match', () => {
    const o = searchCatalog(fixture, 'creta 2018 turbocharger');
    expect(o.results).toHaveLength(0);
    expect(o.also.some(a => /different year or engine/.test(a.reason))).toBe(true);
  });

  it('relaxes a missing year out loud', () => {
    const o = searchCatalog(fixture, 'swift 2022 brake pad');
    expect(o.status).toBe('closest');
    expect(o.notes.join(' ')).toMatch(/No Swift listed for 2022/);
  });

  it('rejects gibberish', () => {
    const o = searchCatalog(fixture, 'asdf qwerty');
    expect(o.status).toBe('none');
    expect(o.results).toHaveLength(0);
  });

  it('reads "turbo" as an engine type when no part has that name for the vehicle', () => {
    const o = searchCatalog(fixture, 'creta turbo');
    expect(o.results.map(r => r.vehicle.id)).toEqual(['hy-creta-24']);
  });

  it('empty query with no scope returns nothing', () => {
    expect(searchCatalog(fixture, '   ').status).toBe('empty');
  });
});

describe('dropdown scope', () => {
  it('lists the vehicle when only the dropdowns are used', () => {
    const o = searchCatalog(fixture, '', { engineId: 'hy-creta' });
    expect(o.results.map(r => r.vehicle.id)).toEqual(['hy-creta']);
  });

  it('searches parts inside the locked vehicle only', () => {
    const o = searchCatalog(fixture, 'filter', { brand: 'Maruti Suzuki', model: 'Swift', year: '2010–2017' });
    expect(partNames(o)).toEqual(['Fuel Filter']);
  });

  it('lets the dropdown beat a different brand typed in the box', () => {
    const o = searchCatalog(fixture, 'hyundai oil filter', { brand: 'Maruti Suzuki' });
    expect(partNames(o)).toEqual(['Oil Filter']);
    expect(o.notes.join(' ')).toMatch(/locked to Maruti Suzuki/);
  });
});

describe('the real catalogue', () => {
  const cases = partsDatabase.flatMap(v => v.parts.map(part => ({ v, part })));

  it('has parts to test', () => {
    expect(cases.length).toBeGreaterThan(20);
  });

  it('finds every part by its own OEM number', () => {
    for (const { v, part } of cases) {
      const o = searchCatalog(partsDatabase, part.oem_part_number);
      const hit = o.results.find(r => r.vehicle.id === v.id);
      expect(hit?.partHits.some(h => h.part.oem_part_number === part.oem_part_number)).toBe(true);
      expect(o.status).toBe('exact');
    }
  });

  it('finds every part by "<brand> <model> <part name>"', () => {
    for (const { v, part } of cases) {
      const o = searchCatalog(partsDatabase, `${v.brand} ${v.model} ${part.part_name}`);
      const hit = o.results.find(r => r.vehicle.id === v.id);
      const found = hit?.partHits.find(h => h.part.oem_part_number === part.oem_part_number);
      if (!found || found.tier !== 'exact') throw new Error(`${v.brand} ${v.model} ${part.part_name} → ${o.status}: ${o.notes.join(' ')}`);
    }
  });

  it('finds every vehicle by "<brand> <model>"', () => {
    for (const v of partsDatabase) {
      const o = searchCatalog(partsDatabase, `${v.brand} ${v.model}`);
      expect(o.results.some(r => r.vehicle.id === v.id)).toBe(true);
    }
  });

  it('finds every vehicle by model name alone', () => {
    for (const v of partsDatabase) {
      const o = searchCatalog(partsDatabase, v.model);
      expect(o.results.some(r => r.vehicle.id === v.id)).toBe(true);
    }
  });

  it('never returns a part that is not in the catalogue', () => {
    const real = new Set(cases.map(c => c.part.oem_part_number));
    for (const q of ['brake', 'oil', 'filter', 'bumper', 'light', 'belt', 'swift', 'diesel', 'front', 'clutch kit']) {
      const o = searchCatalog(partsDatabase, q);
      for (const r of [...o.results, ...o.also]) {
        for (const h of r.partHits) {
          if (h.need) expect(h.part.oem_part_number).toBe('');
          else expect(real.has(h.part.oem_part_number)).toBe(true);
        }
      }
    }
  });
});

const mk = (over: Partial<Vehicle>): Vehicle => ({
  id: 'x', brand: 'Maruti Suzuki', model: 'Test', series: '', engine_family: '', engine_cc: '1197 cc',
  model_years: '2015–2020', fuel_type: 'Petrol', transmission_type: 'MT', power: '', torque: '', parts: [], ...over,
} as unknown as Vehicle);
const labels = (v: Vehicle) => partsNeeded(v).map(n => n.label);

describe('parts a car needs (no part numbers)', () => {
  it('gives a petrol manual car spark plugs and a clutch, but no glow plugs', () => {
    const l = labels(mk({}));
    expect(l).toContain('Spark Plug Set');
    expect(l).toContain('Clutch Kit');
    expect(l).toContain('Engine Oil Filter');
    expect(l).not.toContain('Glow Plug Set');
  });

  it('gives a diesel glow plugs and no spark plugs', () => {
    const l = labels(mk({ fuel_type: 'Diesel' }));
    expect(l).toContain('Glow Plug Set');
    expect(l).not.toContain('Spark Plug Set');
  });

  it('gives an electric car no engine parts at all', () => {
    const l = labels(mk({ fuel_type: 'Electric', transmission_type: 'EV', engine_cc: 'Electric' }));
    for (const engineOnly of ['Engine Oil Filter', 'Air Filter', 'Fuel Filter', 'Spark Plug Set', 'Glow Plug Set', 'Drive Belt', 'Timing Belt Kit', 'Clutch Kit']) {
      expect(l).not.toContain(engineOnly);
    }
    expect(l).toContain('Front Brake Pad Set');
    expect(l).toContain('12V Battery');
  });

  it('gives a clutch to manual and AMT cars only', () => {
    expect(labels(mk({ transmission_type: 'AMT' }))).toContain('Clutch Kit');
    expect(labels(mk({ transmission_type: 'MT/AT' }))).toContain('Clutch Kit');
    expect(labels(mk({ transmission_type: 'AT' }))).not.toContain('Clutch Kit');
    expect(labels(mk({ transmission_type: 'CVT' }))).not.toContain('Clutch Kit');
  });

  it('skips the cabin filter on cars that ended production before 2005', () => {
    expect(labels(mk({ model_years: '1995–2001' }))).not.toContain('Cabin Filter');
    expect(labels(mk({ model_years: '2010–2016' }))).toContain('Cabin Filter');
  });

  it('never carries a part number or a price', () => {
    for (const n of partsNeeded(mk({}))) expect(Object.keys(n)).not.toContain('oem_part_number');
  });
});

describe('needs-based answers', () => {
  it('answers "swift petrol fuel filter" honestly: the car uses one, no number yet', () => {
    const o = searchCatalog(fixture, 'swift petrol fuel filter');
    expect(o.results.map(r => r.vehicle.id)).toEqual(['ms-swift-k']);
    const h = o.results[0].partHits[0];
    expect(h.need?.label).toBe('Fuel Filter');
    expect(h.part.oem_part_number).toBe('');
    expect(h.part.price_inr).toBe(0);
  });

  it('does not offer a diesel car a spark plug', () => {
    const o = searchCatalog(fixture, 'creta diesel spark plug');
    expect(neededNames(o)).not.toContain('Spark Plug Set');
  });

  it('does not offer an electric car an oil filter', () => {
    const ev = [mk({ id: 'ev', brand: 'Tata Motors', model: 'Nexon EV', fuel_type: 'Electric', transmission_type: 'EV', engine_cc: 'Electric' })];
    const o = searchCatalog(ev, 'nexon ev oil filter');
    expect(neededNames(o)).toEqual([]);
  });

  it('a listed part wins over the generic one with the same name', () => {
    const o = searchCatalog(fixture, 'swift diesel fuel filter');
    expect(partNames(o)).toEqual(['Fuel Filter']);
    expect(neededNames(o)).toEqual([]);
  });

  it('keeps "spark plug" apart from a vehicle called Spark', () => {
    const cars = [
      mk({ id: 'chev-spark', brand: 'Chevrolet', model: 'Spark', engine_cc: '995 cc' }),
      mk({ id: 'swift', model: 'Swift' }),
    ];
    const plug = searchCatalog(cars, 'swift spark plug');
    expect(plug.results.map(r => r.vehicle.id)).toEqual(['swift']);
    const car = searchCatalog(cars, 'chevrolet spark');
    expect(car.results.map(r => r.vehicle.id)).toContain('chev-spark');
  });
});

describe('part types a car does not have', () => {
  const ev = mk({ id: 'ev', brand: 'Tata Motors', model: 'Nexon EV', fuel_type: 'Electric', transmission_type: 'EV', engine_cc: 'Electric' });
  const diesel = mk({ id: 'd', brand: 'Hyundai', model: 'Creta', fuel_type: 'Diesel' });
  const petrolAuto = mk({ id: 'p', brand: 'Honda', model: 'City', transmission_type: 'CVT' });

  it('says an electric car has no oil filter instead of "not found"', () => {
    const o = searchCatalog([ev], 'nexon ev oil filter');
    expect(o.status).toBe('none');
    expect(o.notes.join(' ')).toMatch(/has no engine oil filter: it is an electric car/);
    expect(o.also.every(a => a.partHits.length === 0)).toBe(true);
  });

  it('explains that diesels use glow plugs and petrols use spark plugs', () => {
    expect(searchCatalog([diesel], 'creta spark plug').notes.join(' ')).toMatch(/diesel engines use glow plugs/);
    expect(searchCatalog([mk({ id: 'q', model: 'Swift' })], 'swift glow plug').notes.join(' ')).toMatch(/petrol engines use spark plugs/);
  });

  it('explains that a CVT car has no ordinary clutch kit', () => {
    expect(searchCatalog([petrolAuto], 'honda city clutch').notes.join(' ')).toMatch(/automatic gearbox/);
  });

  it('still answers for a car that does use the part', () => {
    const o = searchCatalog([diesel], 'creta glow plug');
    expect(neededNames(o)).toEqual(['Glow Plug Set']);
  });
});

describe('the merged catalogue', () => {
  it('keeps curated vehicles (with parts) and does not show the same car twice', () => {
    const curatedIds = new Set(partsDatabase.map(v => v.id));
    for (const id of curatedIds) expect(catalog.some(v => v.id === id)).toBe(true);
    const ids = catalog.map(v => v.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('drops a reference row only when a curated vehicle is the same generation', () => {
    const curated = [mk({ id: 'c', brand: 'Hyundai', model: 'Creta', engine_cc: '1493 cc', fuel_type: 'Diesel', model_years: '2016–2020' })];
    const rows: VehicleRow[] = [
      ['Hyundai', 'Creta', 'Facelift', 2016, 2020, '1.5L CRDi', 1493, 'Diesel', 'MT'],   // same car: dropped
      ['Hyundai', 'Creta', 'Gen 2', 2020, 2023, '1.5L CRDi', 1493, 'Diesel', 'MT'],     // next generation: kept
      ['Hyundai', 'Creta', 'Gen 1', 2015, 2017, '1.6L Petrol', 1591, 'Petrol', 'MT'],   // other engine: kept
    ];
    const out = buildCatalog(curated, rows);
    expect(out).toHaveLength(3);
    expect(out[0].id).toBe('c');
    expect(out.slice(1).every(v => v.parts.length === 0)).toBe(true);
  });

  it('gives generated vehicles unique ids even when two rows look alike', () => {
    const rows: VehicleRow[] = [
      ['Kia', 'Seltos', 'A', 2020, 2023, '1.5L Petrol', 1497, 'Petrol', 'MT'],
      ['Kia', 'Seltos', 'B', 2020, 2023, '1.5L Petrol', 1497, 'Petrol', 'AT'],
    ];
    const out = buildCatalog([], rows);
    expect(new Set(out.map(v => v.id)).size).toBe(2);
  });

  it('reports statistics that match the data', () => {
    expect(CATALOG_STATS.vehicles).toBe(catalog.length);
    expect(CATALOG_STATS.withParts).toBe(catalog.filter(v => v.parts.length > 0).length);
    expect(CATALOG_STATS.withParts).toBeGreaterThanOrEqual(partsDatabase.length);
    expect(CATALOG_STATS.parts).toBe(catalog.reduce((n, v) => n + v.parts.length, 0));
  });

  it('finds a generated car by brand, model, year and engine', () => {
    const o = searchCatalog(catalog, 'maruti dzire 2020 diesel');
    expect(o.results.length).toBeGreaterThan(0);
    for (const r of o.results) {
      expect(r.vehicle.fuel_type).toBe('Diesel');
      expect(r.vehicle.model).toMatch(/Dzire/i);
    }
  });

  it('treats Suzuki and Maruti Suzuki as the same maker', () => {
    const a = searchCatalog(catalog, 'maruti swift');
    const b = searchCatalog(catalog, 'suzuki swift');
    expect(b.results.length).toBeGreaterThan(0);
    expect(a.results.length).toBeGreaterThan(0);
  });
});

describe('models whose name includes the brand', () => {
  const cars = [
    mk({ id: 'm3', brand: 'Mazda', model: 'Mazda3', engine_cc: '1998 cc' }),
    mk({ id: 'm6', brand: 'Mazda', model: 'Mazda6', engine_cc: '2488 cc' }),
    mk({ id: 'cx5', brand: 'Mazda', model: 'CX-5', engine_cc: '2191 cc' }),
  ];
  it('reads "mazda 3" as the Mazda3', () => {
    expect(searchCatalog(cars, 'mazda 3').results.map(r => r.vehicle.id)).toEqual(['m3']);
    expect(searchCatalog(cars, 'mazda3').results.map(r => r.vehicle.id)).toEqual(['m3']);
    expect(searchCatalog(cars, 'mazda 6 2015').results.map(r => r.vehicle.id)).toEqual(['m6']);
  });
});

describe('Range Rover is a model, not just the brand Land Rover', () => {
  const cars = [
    mk({ id: 'rr', brand: 'Land Rover', model: 'Range Rover', engine_family: 'D350 3.0L', fuel_type: 'Diesel' }),
    mk({ id: 'rrs', brand: 'Land Rover', model: 'Range Rover Sport', engine_family: 'D300 3.0L', fuel_type: 'Diesel' }),
    mk({ id: 'evoque', brand: 'Land Rover', model: 'Range Rover Evoque', engine_family: 'D150 2.0L', fuel_type: 'Diesel' }),
    mk({ id: 'disco', brand: 'Land Rover', model: 'Discovery', engine_family: 'D300 3.0L', fuel_type: 'Diesel' }),
  ];
  const ids = (q: string) => searchCatalog(cars, q).results.map(r => r.vehicle.id);
  it('finds the Sport from "range rover sport d300"', () => {
    expect(ids('range rover sport d300')).toEqual(['rrs']);
  });
  it('still reads "rover discovery" and "land rover" as the brand', () => {
    expect(ids('rover discovery')).toEqual(['disco']);
    expect(ids('land rover discovery d300')).toEqual(['disco']);
  });
});

describe('badges typed with spaces', () => {
  const cars = [
    mk({ id: 'e220d', brand: 'Mercedes-Benz', model: 'E-Class', engine_family: 'E220d 2.0L', fuel_type: 'Diesel', engine_cc: '1950 cc', transmission_type: 'AT' }),
    mk({ id: 'e300', brand: 'Mercedes-Benz', model: 'E-Class', engine_family: 'E300 2.0L', engine_cc: '1991 cc', transmission_type: 'AT' }),
    mk({ id: 'gle450', brand: 'Mercedes-Benz', model: 'GLE', engine_family: 'GLE450 3.0L', engine_cc: '2999 cc', transmission_type: 'AT' }),
    mk({ id: 'gle300d', brand: 'Mercedes-Benz', model: 'GLE', engine_family: 'GLE300d 2.0L', fuel_type: 'Diesel', engine_cc: '1950 cc', transmission_type: 'AT' }),
    mk({ id: '320d', brand: 'BMW', model: '3 Series', engine_family: '320d 2.0L B47', fuel_type: 'Diesel', engine_cc: '1995 cc', transmission_type: 'AT' }),
  ];
  const ids = (q: string) => searchCatalog(cars, q).results.map(r => r.vehicle.id);
  it('joins "e 220 d" and "e220d" to the same badge', () => {
    expect(ids('e 220 d')).toEqual(['e220d']);
    expect(ids('mercedes e220d')).toEqual(['e220d']);
  });
  it('joins a model and a number: "gle 450"', () => {
    expect(ids('gle 450')).toEqual(['gle450']);
  });
  it('joins "320 d" to the 320d', () => {
    expect(ids('bmw 320 d')).toEqual(['320d']);
  });
  it('does not join words that are not a badge in the catalogue', () => {
    expect(ids('e 999 d')).not.toContain('e220d');
  });
});

describe('automatic gearbox typed as "at"', () => {
  const cars = [
    mk({ id: 'mt', brand: 'Toyota', model: 'Fortuner', fuel_type: 'Diesel', transmission_type: 'MT' }),
    mk({ id: 'at', brand: 'Toyota', model: 'Fortuner', fuel_type: 'Diesel', transmission_type: 'AT' }),
  ];
  it('reads a last "at" as automatic', () => {
    const o = searchCatalog(cars, 'fortuner diesel at');
    expect(o.results.map(r => r.vehicle.id)).toEqual(['at']);
    expect(o.status).toBe('exact');
  });
});

describe('generated vehicle data', () => {
  it('has the right shape in every row', () => {
    const fuels = new Set(['Petrol', 'Diesel', 'CNG', 'LPG', 'Hybrid', 'PHEV', 'Electric']);
    for (const [brand, model, , start, end, engine, cc, fuel, gearbox] of VEHICLE_ROWS) {
      const id = `${brand} ${model} ${start}`;
      expect(brand, id).toBeTruthy();
      expect(model.toLowerCase().startsWith(brand.toLowerCase() + ' '), id).toBe(false);
      expect(start, id).toBeGreaterThanOrEqual(1990);
      expect(end, id).toBeGreaterThanOrEqual(start);
      expect(end, id).toBeLessThanOrEqual(2026);
      expect(engine, id).toBeTruthy();
      expect(fuels.has(fuel), id).toBe(true);
      expect(gearbox, id).toBeTruthy();
      if (fuel === 'Electric') { expect(cc, id).toBe(0); expect(gearbox, id).toBe('EV'); }
      else { expect(cc, id).toBeGreaterThanOrEqual(600); expect(cc, id).toBeLessThanOrEqual(8500); }
    }
  });

  it('the vehicle list itself carries no part numbers or prices', () => {
    for (const v of buildCatalog(partsDatabase, VEHICLE_ROWS)) {
      if (partsDatabase.some(c => c.id === v.id)) continue;
      expect(v.parts, v.id).toHaveLength(0);
    }
  });

  it('every part on a non-curated vehicle comes from a named source', () => {
    for (const v of catalog) {
      if (partsDatabase.some(c => c.id === v.id)) continue;
      for (const p of v.parts) {
        expect(p.source, `${v.id} ${p.part_name}`).toBeTruthy();
        expect(p.oem_part_number, `${v.id} ${p.part_name}`).toMatch(/^[A-Z0-9][A-Z0-9-]{5,23}$/);
        expect(p.price_inr, `${v.id} ${p.part_name}`).toBeGreaterThanOrEqual(0);
        expect(p.note, `${v.id} ${p.part_name}`).toBeTruthy();
      }
    }
  });
});

describe('sourced part listings', () => {
  const kinds = new Set([...ALL_PART_NEEDS.map(n => n.key), '-']);
  const modelsInCatalogue = new Set(catalog.map(v => `${v.brand}|${v.model}`));

  it('every listing is well formed, has a source and names a real model', () => {
    expect(PART_LISTINGS.length).toBeGreaterThan(0);
    for (const [brand, model, part, kind, oem, price, source] of PART_LISTINGS) {
      const id = `${brand} ${model} ${oem}`;
      expect(modelsInCatalogue.has(`${brand}|${model}`), id).toBe(true);
      expect(part, id).toBeTruthy();
      expect(kinds.has(kind), id).toBe(true);
      expect(oem, id).toMatch(/^[A-Z0-9][A-Z0-9-]{5,23}$/);
      expect(price, id).toBeGreaterThanOrEqual(0);
      expect(source.length, id).toBeGreaterThan(7);
    }
  });

  it('a listing that states a fit states all of it, and every listing matches at least one car', () => {
    for (const l of PART_LISTINGS) {
      const [brand, model, , , oem, , , yearFrom, yearTo, litres, , fit] = l;
      const id = `${brand} ${model} ${oem}`;
      if (yearFrom > 0) {
        expect(yearTo, id).toBeGreaterThanOrEqual(yearFrom);
        expect(fit, id).toBeTruthy();
      }
      if (litres) expect(litres.split('/').every(x => /^\d\.\d$/.test(x)), id).toBe(true);
      const attached = catalog.some(v => v.brand === brand && v.model === model && v.parts.some(p => p.oem_part_number === oem));
      expect(attached, `${id} attaches to no car in the catalogue`).toBe(true);
    }
  });

  const base: Vehicle = {
    id: 'x', brand: 'Maruti Suzuki', model: 'Swift', series: 's', engine_family: 'e', engine_cc: '1197 cc',
    model_years: '2012–2018', fuel_type: 'Petrol', transmission_type: 'MT', power: '', torque: '', parts: [],
  };
  const diesel: Vehicle = { ...base, id: 'd', fuel_type: 'Diesel', engine_cc: '1248 cc' };
  const ev: Vehicle = { ...base, id: 'ev', fuel_type: 'Electric', transmission_type: 'EV', engine_cc: 'Electric' };
  const listings: PartListing[] = [
    ['Maruti Suzuki', 'Swift', 'Spark Plug', 'spark-plug', 'ZZ12345678', 100, 'Test price list', 0, 0, '', '', ''],
    ['Maruti Suzuki', 'Swift', 'Oil Filter', 'oil-filter', 'ZZ87654321', 90, 'Test price list', 0, 0, '', '', ''],
    ['Maruti Suzuki', 'Swift', 'Brake Pads', '-', 'ZZ11112222', 800, 'Test price list', 0, 0, '', '', ''],
  ];

  it('adds the listed parts with their source and a model-level caveat', () => {
    const [v] = withListings([base], listings);
    expect(v.parts.map(p => p.oem_part_number).sort()).toEqual(['ZZ11112222', 'ZZ12345678', 'ZZ87654321']);
    const p = v.parts.find(x => x.oem_part_number === 'ZZ12345678')!;
    expect(p.price_inr).toBe(100);
    expect(p.source).toBe('Test price list');
    expect(p.note).toMatch(/year and engine are not stated/);
    expect(base.parts).toHaveLength(0); // the input vehicle is never changed
  });

  it('does not put a spark plug on a diesel or an engine part on an electric car', () => {
    const [d, e] = withListings([diesel, ev], listings);
    expect(d.parts.map(p => p.part_name).sort()).toEqual(['Brake Pads', 'Oil Filter']);
    expect(e.parts.map(p => p.part_name)).toEqual(['Brake Pads']);
  });

  it('keeps the curated number and does not list the same OEM twice', () => {
    const curated: Vehicle = { ...base, parts: [{ part_name: 'Oil Filter', oem_part_number: 'ZZ-8765 4321'.replace(/[^A-Z0-9]/g, ''), price_inr: 120 }] };
    const [v] = withListings([curated], listings);
    const oil = v.parts.filter(p => p.oem_part_number === 'ZZ87654321');
    expect(oil).toHaveLength(1);
    expect(oil[0].price_inr).toBe(120);
  });

  describe('sister brands (Suzuki borrows the Maruti Suzuki list)', () => {
    const maruti = (model: string, y: string): Vehicle => ({ ...base, id: 'm' + model + y, model, model_years: y });
    const suzuki = (model: string, y: string): Vehicle => ({ ...base, id: 's' + model + y, brand: 'Suzuki', model, model_years: y });
    const has = (v: Vehicle, oem: string) => v.parts.some(p => p.oem_part_number === oem);

    it('shows a model-only Maruti listing on the Suzuki car of the same model, with an honest note', () => {
      const [, s] = withListings([maruti('Swift', '2018–2024'), suzuki('Swift', '2017–2026')], listings);
      expect(has(s, 'ZZ87654321')).toBe(true);
      const p = s.parts.find(x => x.oem_part_number === 'ZZ87654321')!;
      expect(p.price_inr).toBe(90);
      expect(p.note).toContain('Maruti Suzuki Swift (India)');
      expect(p.note).toContain('may differ');
    });

    it('does not borrow when the years do not overlap any Maruti car of that model', () => {
      const [, s] = withListings([maruti('Swift', '2018–2024'), suzuki('Swift', '2006–2010')], listings);
      expect(s.parts).toHaveLength(0);
    });

    it('does not borrow for a model the Maruti list does not cover, nor for year/engine-specific listings', () => {
      const fitOnly: PartListing[] = [
        ['Maruti Suzuki', 'Swift', 'Oil Filter', 'oil-filter', 'ZZ-FIT-0002', 0, 'Test source', 2018, 2024, '1.2', 'Petrol', 'fit text'],
      ];
      const [, s1] = withListings([maruti('Swift', '2018–2024'), suzuki('Swift', '2018–2024')], fitOnly);
      expect(s1.parts).toHaveLength(0);
      const [, s2] = withListings([maruti('Swift', '2018–2024'), suzuki('Kizashi', '2018–2024')], listings);
      expect(s2.parts).toHaveLength(0);
    });
  });

  it('real catalogue: the Suzuki Ignis shows the owner list air filter with its price', () => {
    const ignis = catalog.find(v => v.brand === 'Suzuki' && v.model === 'Ignis')!;
    const p = ignis.parts.find(x => x.oem_part_number === '13780M68P01')!;
    expect(p).toBeTruthy();
    expect(p.price_inr).toBe(310);
    expect(p.source).toContain('price list');
  });

  it('leaves other models and brands alone', () => {
    const other: Vehicle = { ...base, id: 'o', model: 'Baleno' };
    const [o] = withListings([other], listings);
    expect(o.parts).toHaveLength(0);
  });

  it('finds a real Maruti part by its OEM number and shows its price and source', () => {
    const out = searchCatalog(catalog, '16510M65L10');
    expect(out.results.length).toBeGreaterThan(5);
    expect(out.results.some(r => r.vehicle.model === 'Alto')).toBe(true);
    for (const r of out.results) {
      const part = r.vehicle.parts.find(p => p.oem_part_number === '16510M65L10')!;
      expect(part, r.vehicle.id).toBeTruthy();
      expect(part.price_inr).toBeGreaterThan(0);
    }
    // the ones that came from the price list say so
    expect(out.results.some(r => r.vehicle.parts.some(p => p.oem_part_number === '16510M65L10' && p.source))).toBe(true);
  });

  describe('listings that state years, engine size and fuel', () => {
    const car = (id: string, y: string, cc: string, fuel: Vehicle['fuel_type']): Vehicle =>
      ({ ...base, id, model: 'Camry', brand: 'Toyota', model_years: y, engine_cc: cc, fuel_type: fuel });
    const fit: PartListing[] = [
      ['Toyota', 'Camry', 'Oil Filter', 'oil-filter', 'ZZ-FIT-0001', 0, 'Test source', 2018, 2024, '2.5/3.5', 'Petrol', '2018-2024 Camry, 4 cyl 2.5L, 6 cyl 3.5L (US market)'],
    ];
    const has = (v: Vehicle) => v.parts.some(p => p.oem_part_number === 'ZZ-FIT-0001');

    it('attaches only to cars that agree on years, engine size and fuel', () => {
      const cars = [
        car('ok', '2018–2024', '2487 cc', 'Petrol'),      // 2.5L, inside the years
        car('ok35', '2017–2024', '3456 cc', 'Petrol'),    // 3.5L, years overlap
        car('old', '2006–2011', '2362 cc', 'Petrol'),     // years do not overlap
        car('size', '2018–2024', '1798 cc', 'Petrol'),    // 1.8L is not listed
        car('diesel', '2018–2024', '2487 cc', 'Diesel'),  // fuel differs
      ];
      const out = withListings(cars, fit);
      expect(out.filter(has).map(v => v.id)).toEqual(['ok', 'ok35']);
    });

    it('shows the source wording, no price, and keeps price at zero', () => {
      const [v] = withListings([car('ok', '2018–2024', '2487 cc', 'Petrol')], fit);
      const p = v.parts[0];
      expect(p.price_inr).toBe(0);
      expect(p.note).toContain('Fit as the source states it');
      expect(p.note).toContain('2018-2024 Camry');
      expect(p.source).toBe('Test source');
    });

    it('does not attach on a one-year overlap with a long-running car', () => {
      const [v] = withListings([car('edge', '2011–2018', '2487 cc', 'Petrol')], fit);
      expect(has(v)).toBe(false);
    });
  });

  it('real catalogue: a 2019 Camry 2.5 petrol gets its filters, a diesel Toyota gets none from the US lists', () => {
    const camry = catalog.find(v => v.brand === 'Toyota' && v.model === 'Camry' && v.fuel_type === 'Petrol' && v.engine_cc === '2487 cc')!;
    expect(camry.parts.some(p => p.oem_part_number === '90915-10009' && p.part_name === 'Oil Filter')).toBe(true);
    const fortuner = catalog.filter(v => v.brand === 'Toyota' && v.model === 'Fortuner');
    for (const v of fortuner) expect(v.parts.filter(p => p.source?.includes('dealer parts catalogue')), v.id).toHaveLength(0);
  });

  it('a diesel Dzire still gets no spark plug', () => {
    const out = searchCatalog(catalog, 'dzire diesel spark plug');
    expect(out.status).toBe('none');
  });
});
