import { describe, it, expect } from 'vitest';
import { partsDatabase } from '../data/partsDatabase';
import type { Vehicle } from '../data/partsDatabase';
import { searchCatalog, describeInterpretation } from './engine';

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
const partNames = (o: ReturnType<typeof searchCatalog>) => o.results.flatMap(r => r.partHits.map(h => h.part.part_name));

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
    expect(searchCatalog(fixture, 'swift petrol fuel filter').status).toBe('none');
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

  it('says a part is not listed for a vehicle and shows other vehicles only as labelled extras', () => {
    const o = searchCatalog(fixture, 'creta oil filter');
    expect(o.status).toBe('none');
    expect(o.results).toHaveLength(0);
    expect(o.notes.join(' ')).toMatch(/not listed for Hyundai Creta/);
    const elsewhere = o.also.filter(a => a.partHits.length > 0);
    expect(elsewhere.length).toBeGreaterThan(0);
    expect(elsewhere[0].reason).toMatch(/different vehicle/);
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
        for (const h of r.partHits) expect(real.has(h.part.oem_part_number)).toBe(true);
      }
    }
  });
});
