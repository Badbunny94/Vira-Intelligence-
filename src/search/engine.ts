/**
 * Vira catalogue search engine.
 *
 * Turns a natural query such as "front brake pad for 2015 swift" or "55810-M75J00"
 * into structured filters (brand, model, year, engine, position, part, OEM number),
 * then returns only what the catalogue really lists.
 *
 * Rules this engine follows:
 *   1. It never invents parts, prices or OEM numbers. No match means no match.
 *   2. "Exact" results satisfy every constraint the user gave.
 *   3. If nothing is exact, it relaxes constraints one group at a time and says
 *      which ones it dropped, so the user is never misled.
 *   4. Parts that exist only for a different vehicle are never mixed into the main
 *      results. They go in `also`, labelled with why they are shown.
 *   5. Typos are auto-corrected only when confident, and the correction is reported.
 *
 * Pure functions, no React, so it can be unit tested (see engine.test.ts).
 */
import type { Vehicle, VehiclePart } from '../data/partsDatabase';
import { ALL_PART_NEEDS, KNOWN_PART_TYPES, partsNeeded, whyNotNeeded } from '../data/partNeeds';
import type { PartNeed } from '../data/partNeeds';

/* ─────────────────────────────  public types  ───────────────────────────── */

export type MatchTier = 'exact' | 'close';

export interface PartHit {
  part: VehiclePart;
  tier: MatchTier;
  score: number;
  reasons: string[];
  /** The part words from the query that this hit answers. */
  matched: string;
  /**
   * Set when the catalogue has no entry for this part yet, but this kind of car uses it.
   * `part.oem_part_number` is empty and `part.price_inr` is 0 in that case: never show them.
   */
  need?: PartNeed;
}

export interface VehicleResult {
  vehicle: Vehicle;
  score: number;
  /** Parts that matched the query. Empty for vehicle-only searches. */
  partHits: PartHit[];
}

/** A vehicle shown outside the main results, with the reason it is shown. */
export interface AlsoResult extends VehicleResult {
  reason: string;
}

export interface Correction {
  from: string;
  to: string;
}

export interface Interpretation {
  brand?: string;
  model?: string;
  year?: string;
  engine: string[];
  fuel?: string;
  gearbox?: string;
  position?: string;
  parts: string[];
  oem?: string;
  corrections: Correction[];
}

export type SearchStatus = 'empty' | 'exact' | 'closest' | 'none';

export interface SearchOutcome {
  status: SearchStatus;
  interpretation: Interpretation;
  /** What the user asked for. Part hits are listed best first. */
  results: VehicleResult[];
  /** Related items and other-vehicle matches, each with a reason. Never exact for the asked vehicle. */
  also: AlsoResult[];
  /** True when the user asked for a part or an OEM number (not just a vehicle). */
  partSearch: boolean;
  notes: string[];
  suggestions: string[];
}

/** Optional fixed filters, e.g. from the Brand / Model / Year / Engine dropdowns. */
export interface SearchScope {
  brand?: string;
  model?: string;
  year?: string;
  engineId?: string;
}

/* ─────────────────────────────  text helpers  ───────────────────────────── */

function stripAccents(s: string): string {
  return s.normalize('NFKD').replace(/[̀-ͯ]/g, '');
}

/** Lower-case, punctuation to spaces; keeps digits and decimal points ("1.5"). */
export function normalize(s: string): string {
  return stripAccents(s)
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, ' ')
    .replace(/(^|\s)\.+/g, '$1')
    .replace(/\.+(?=\s|$)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(s: string): string[] {
  const n = normalize(s);
  return n ? n.split(' ') : [];
}

function compact(s: string): string {
  return normalize(s).replace(/[\s.]+/g, '');
}

/** Very light plural stemming: "pads" → "pad", "assemblies" → "assembly". */
function stem(w: string): string {
  if (w.length <= 3) return w;
  if (w.endsWith('ies') && w.length > 4) return w.slice(0, -3) + 'y';
  if (/(ss|us|is)$/.test(w)) return w;
  if (/(ch|sh|x|z)es$/.test(w)) return w.slice(0, -2);
  if (w.endsWith('s')) return w.slice(0, -1);
  return w;
}

/** Damerau-Levenshtein (optimal string alignment) with an early exit. */
function editDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const bl = b.length;
  let prev2: number[] = [];
  let prev: number[] = Array.from({ length: bl + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur: number[] = [i];
    let rowMin = i;
    for (let j = 1; j <= bl; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        v = Math.min(v, prev2[j - 2] + 1);
      }
      cur[j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    prev2 = prev;
    prev = cur;
  }
  return prev[bl];
}

const unique = <T,>(xs: T[]): T[] => Array.from(new Set(xs));

/* ─────────────────────────────  vocabulary  ───────────────────────────── */

/** Words dropped from a query (filler, Hinglish filler). */
const STOP = new Set([
  'for', 'of', 'the', 'a', 'an', 'my', 'me', 'i', 'need', 'want', 'buy', 'price', 'cost', 'rate',
  'part', 'parts', 'number', 'no', 'num', 'please', 'plz', 'pls', 'show', 'find', 'search', 'get',
  'give', 'spare', 'spares', 'item', 'items', 'car', 'cars', 'and', 'with', 'in', 'on', 'is', 'are',
  'it', 'do', 'you', 'have', 'any', 'oem', 'new', 'also', 'to', 'from', 'till', 'upto', 'model',
  'variant', 'year', 'best', 'cheap', 'cheapest', 'good', 'online', 'latest', 'top', 'india', 'inr',
  'rs', 'available', 'availability', 'details', 'detail', 'info', 'information', 'specs', 'spec',
  'list', 'all', 'details',
  'ka', 'ki', 'ke', 'ko', 'liye', 'chahiye', 'chahie', 'mujhe', 'hai', 'kya', 'kitna', 'kitne',
  'dikhao', 'batao', 'wala', 'wali', 'gaadi', 'gadi',
]);

/**
 * Words that describe a part but do not change what it is
 * ("Oil Filter Element" = "Oil Filter"). Never required, never penalised.
 */
const QUALIFIER = new Set([
  'set', 'kit', 'assembly', 'assy', 'unit', 'pair', 'genuine', 'original', 'heavy', 'duty',
  'element', 'cartridge', 'insert', 'quality', 'performance', 'ceramic', 'led', 'pcs',
  'diesel', 'petrol', 'hybrid',
]);

/**
 * Words that name a different component. When the catalogue part has one of these
 * and the query does not ("bumper" vs "Bumper Reinforcement"), it is a related
 * part, not an exact one.
 */
const DISTINCT = new Set([
  'reinforcement', 'hose', 'mount', 'motor', 'tank', 'cylinder', 'bezel', 'sensor', 'coil', 'pump',
  'strut', 'bracket', 'bolt', 'gasket', 'seal', 'cap', 'cover', 'housing', 'switch', 'relay',
  'harness', 'wire', 'clip', 'hinge', 'handle', 'filter',
]);

/** Everyday / workshop names mapped onto the catalogue's wording. */
const TOKEN_SYNONYMS: Record<string, string> = {
  grill: 'grille',
  rotor: 'disc',
  disk: 'disc',
  damper: 'shock',
  shocker: 'shock',
  bonnet: 'hood',
  lamp: 'light',
  silencer: 'muffler',
  sparkplug: 'spark plug',
  turbocharger: 'turbo',
  break: 'brake',
};

/** Multi-word equivalences, applied to queries and to catalogue part names alike. */
const PHRASE_RULES: Array<[RegExp, string]> = [
  [/\b(oil|air|fuel|cabin)filters?\b/g, '$1 filter'],
  [/\bbrakepads?\b/g, 'brake pad'],
  [/\bengine (oil|air)(?: intake)? filters?\b/g, '$1 filter'],
  [/\bair (?:intake|cleaner)(?: element| insert)? filters?\b/g, 'air filter'],
  [/\bair cleaners?\b/g, 'air filter'],
  [/\b(?:cabin|ac|a c|pollen|dust)(?: air)? filters?\b/g, 'cabin filter'],
  [/\b(?:fan|v|ribbed|alternator|auxiliary|accessory|serpentine|drive) belts?\b/g, 'drive belt'],
  [/\b(?:cam|timing) belts?\b/g, 'timing belt'],
  [/\bbrake (?:rotor|disc|disk)s?\b|\b(?:rotor|disc|disk)s? brake\b/g, 'brake disc'],
  [/\b(head|tail|fog|reverse|side|indicator|brake) ?(?:lamp|light)s?\b/g, '$1light'],
  [/\bspark ?plugs?\b/g, 'spark plug'],
  [/\bclutch (?:plate|disc|disk)s?\b/g, 'clutch disc'],
  [/\bradiator (?:cooling )?fan\b/g, 'radiator fan'],
  [/\bshock ?absorbers?\b/g, 'shock absorber'],
];

const POSITION_WORDS: Record<string, string> = {
  front: 'front', frnt: 'front', rear: 'rear', back: 'rear',
  lh: 'lh', left: 'lh', rh: 'rh', right: 'rh',
};
const POSITION_LABEL: Record<string, string> = { front: 'Front', rear: 'Rear', lh: 'Left (LH)', rh: 'Right (RH)' };

const FUEL_WORDS: Record<string, string> = {
  petrol: 'Petrol', gasoline: 'Petrol', diesel: 'Diesel', cng: 'CNG', hybrid: 'Hybrid', hev: 'Hybrid',
  electric: 'Electric', ev: 'Electric', phev: 'PHEV', lpg: 'LPG',
};
const GEARBOX_WORDS: Record<string, string[]> = {
  manual: ['MT'], mt: ['MT'], automatic: ['AT', 'AMT', 'DCT', 'CVT'], auto: ['AT', 'AMT', 'DCT', 'CVT'],
  amt: ['AMT'], dct: ['DCT'], cvt: ['CVT'],
};

/** Colloquial brand names → catalogue brand (only used if that brand exists). */
const BRAND_ALIASES: Record<string, string> = {
  maruti: 'Maruti Suzuki', suzuki: 'Maruti Suzuki', msil: 'Maruti Suzuki', ms: 'Maruti Suzuki',
  merc: 'Mercedes-Benz', mercedes: 'Mercedes-Benz', benz: 'Mercedes-Benz',
  vw: 'Volkswagen', volks: 'Volkswagen', rover: 'Land Rover', landrover: 'Land Rover',
  tata: 'Tata Motors', chevy: 'Chevrolet', vauxhall: 'Opel', kgm: 'SsangYong', rolls: 'Rolls-Royce',
};

/** Trim / marketing words the catalogue does not track. Ignored (with a note) instead of searched. */
const TRIM_WORDS = new Set([
  'base', 'top', 'premium', 'luxury', 'titanium', 'ambiente', 'trendline', 'comfortline', 'highline',
  'sportline', 'elegance', 'style', 'altis', 'signature', 'prestige', 'exclusive', 'executive',
]);

/** Older or colloquial model names → the catalogue's model name (both compacted). */
const MODEL_ALIASES: Record<string, string> = {
  swiftdzire: 'dzire',
  vitarabrezza: 'brezza',
  swiftdesire: 'dzire',
  grandi10nios: 'grandi10nios',
};

/** Model words too generic to identify a model on their own. */
const GENERIC_MODEL_WORDS = new Set(['class', 'series', 'motors', 'suzuki', 'benz']);

/** Canonical part tokens for any text (query side or catalogue side). */
function canonTokens(text: string): string[] {
  let s = normalize(text);
  for (const [re, rep] of PHRASE_RULES) s = s.replace(re, rep);
  const out: string[] = [];
  for (const raw of s.split(' ')) {
    if (!raw) continue;
    const st = stem(raw);
    const syn = TOKEN_SYNONYMS[st] ?? TOKEN_SYNONYMS[raw] ?? st;
    for (const t of syn.split(' ')) if (t) out.push(t);
  }
  return out;
}

const POSITION_TOKENS = new Set(['front', 'rear', 'lh', 'rh']);

/* ─────────────────────────────  catalogue index  ───────────────────────────── */

interface PartIdx {
  part: VehiclePart;
  /** Words of the main part name (before "with …" / "& …"). */
  required: string[];
  /** Words after "with" / "&": components bundled in a kit. */
  bundled: string[];
  qualifiers: Set<string>;
  positions: Set<string>;
  oem: string;
  need?: PartNeed;
}

interface VehicleIdx {
  v: Vehicle;
  order: number;
  modelId: string;
  start: number;
  end: number;
  litres: number[];
  cc: number;
  variant: Set<string>;
  fuelText: string;
  parts: PartIdx[];
  /** Parts this kind of car uses (no part numbers). */
  needs: PartIdx[];
}

interface Index {
  vehicles: VehicleIdx[];
  brands: string[];
  brandKeys: Map<string, string>;
  modelFull: Map<string, string[]>;
  modelPrefix: Map<string, string[]>;
  modelWord: Map<string, string[]>;
  partVocab: Set<string>;
  variantVocab: Set<string>;
  fuzzy: Map<string, number>;
  oems: string[];
  /** Every kind of part a car can need, indexed once (no part numbers). */
  allNeeds: PartIdx[];
}

const indexCache = new WeakMap<readonly Vehicle[], Index>();

function pushMap(m: Map<string, string[]>, k: string, v: string) {
  const arr = m.get(k);
  if (!arr) m.set(k, [v]);
  else if (!arr.includes(v)) arr.push(v);
}

function parseYears(s: string): [number, number] {
  const m = s.match(/(\d{4})\D+(\d{4})/);
  if (m) return [Number(m[1]), Number(m[2])];
  const one = s.match(/\d{4}/);
  const y = one ? Number(one[0]) : 0;
  return [y, y];
}

function buildIndex(catalog: readonly Vehicle[]): Index {
  const brandKeys = new Map<string, string>();
  const modelFull = new Map<string, string[]>();
  const modelPrefix = new Map<string, string[]>();
  const modelWord = new Map<string, string[]>();
  const partVocab = new Set<string>();
  const variantVocab = new Set<string>();
  const fuzzy = new Map<string, number>();
  const oems: string[] = [];

  const addFuzzy = (w: string, priority: number) => {
    if (w.length < 4 || !/^[a-z]+$/.test(w)) return;
    const cur = fuzzy.get(w);
    if (cur === undefined || priority < cur) fuzzy.set(w, priority);
  };

  const brands = unique(catalog.map(v => v.brand));
  for (const b of brands) {
    brandKeys.set(compact(b), b);
    const words = tokenize(b);
    if (words[0] && words[0].length >= 3) brandKeys.set(words[0], b);
    words.forEach(w => addFuzzy(w, 0));
  }
  for (const [alias, target] of Object.entries(BRAND_ALIASES)) {
    if (brands.includes(target) && !brandKeys.has(alias)) {
      brandKeys.set(alias, target);
      addFuzzy(alias, 0);
    }
  }

  /** Split a part name into the words that identify it. Used for real parts and for "needed" parts alike. */
  const indexPart = (part: VehiclePart, need?: PartNeed): PartIdx => {
    // "Clutch Set with Bearing" / "Clutch Set & Pressure Plate": the main part, then what is bundled.
    const [mainText, ...rest] = part.part_name.split(/\s+with\s+|\s+and\s+|\s*&\s*/i);
    const bundledText = rest.join(' ');
    const wholeTokens = canonTokens(part.part_name);
    const positions = new Set(wholeTokens.filter(t => POSITION_TOKENS.has(t)));
    const qualifiers = new Set<string>();
    const sortWords = (text: string): string[] => {
      const req: string[] = [];
      for (const t of canonTokens(text)) {
        if (POSITION_TOKENS.has(t) || STOP.has(t)) continue;
        if (QUALIFIER.has(t)) qualifiers.add(t);
        else req.push(t);
      }
      return req;
    };
    const required = sortWords(mainText);
    const bundled = sortWords(bundledText);
    required.concat(bundled).forEach(t => partVocab.add(t));
    tokenize(part.part_name).forEach(w => {
      addFuzzy(w, 1);
      addFuzzy(stem(w), 1);
    });
    const oem = compact(part.oem_part_number).toUpperCase();
    if (!need) oems.push(oem);
    return { part, required, bundled, qualifiers, positions, oem, need };
  };

  // Parts a car of each kind uses, indexed once. They have no part number or price.
  const needIdx = new Map<string, PartIdx>();
  for (const n of ALL_PART_NEEDS) {
    needIdx.set(n.key, indexPart({ part_name: n.label, oem_part_number: '', price_inr: 0 }, n));
  }
  // Known part types the catalogue has no numbers for yet: recognised as parts, never as unknown words.
  for (const name of KNOWN_PART_TYPES) indexPart({ part_name: name, oem_part_number: '', price_inr: 0 }, { key: name, label: name, category: 'General' });

  const vehicles: VehicleIdx[] = catalog.map((v, order) => {
    const modelId = `${v.brand}|${v.model}`;
    const mWords = tokenize(v.model);
    pushMap(modelFull, compact(v.model), modelId);
    for (const [alias, target] of Object.entries(MODEL_ALIASES)) {
      if (compact(v.model) === target) pushMap(modelFull, alias, modelId);
    }
    for (let k = 1; k < mWords.length; k++) {
      const key = mWords.slice(0, k).join('');
      if (key.length >= 2) pushMap(modelPrefix, key, modelId);
    }
    for (const w of mWords) {
      if (w.length >= 3 && !/^\d+$/.test(w) && !GENERIC_MODEL_WORDS.has(w)) pushMap(modelWord, w, modelId);
    }
    mWords.forEach(w => addFuzzy(w, 0));

    const [start, end] = parseYears(v.model_years);
    const labelled = Array.from(v.engine_family.matchAll(/(\d\.\d)\s*l\b/gi)).map(m => Number(m[1]));
    const cc = Number((v.engine_cc.match(/\d+/) ?? ['0'])[0]);
    const litres = labelled.length ? labelled : [Math.round(cc / 100) / 10];

    const variant = new Set<string>();
    for (const t of tokenize(`${v.series} ${v.engine_family}`)) {
      if (t.length < 2 || !/[a-z]/.test(t)) continue;
      variant.add(t);
      variant.add(stem(t));
      addFuzzy(t, 2);
      variantVocab.add(t);
      variantVocab.add(stem(t));
    }

    const parts: PartIdx[] = v.parts.map(part => indexPart(part));
    const needs = partsNeeded(v).map(n => needIdx.get(n.key) as PartIdx);

    return { v, order, modelId, start, end, litres, cc, variant, fuelText: normalize(v.engine_family), parts, needs };
  });

  // Words the user may type that map onto vocabulary: keep them "known" for typo checks.
  const misc = [
    ...Object.keys(TOKEN_SYNONYMS), ...Object.values(TOKEN_SYNONYMS).flatMap(s => s.split(' ')),
    ...Object.keys(POSITION_WORDS), ...Object.keys(FUEL_WORDS), ...Object.keys(GEARBOX_WORDS),
    ...Array.from(QUALIFIER), ...Array.from(STOP),
    'cabin', 'timing', 'serpentine', 'radiator', 'brake', 'spark', 'litre', 'liter',
  ];
  misc.forEach(w => addFuzzy(w, 3));
  partVocab.forEach(w => addFuzzy(w, 1));

  return { vehicles, brands, brandKeys, modelFull, modelPrefix, modelWord, partVocab, variantVocab, fuzzy, oems, allNeeds: Array.from(needIdx.values()) };
}

function getIndex(catalog: readonly Vehicle[]): Index {
  let idx = indexCache.get(catalog);
  if (!idx) {
    idx = buildIndex(catalog);
    indexCache.set(catalog, idx);
  }
  return idx;
}

/* ─────────────────────────────  query parsing  ───────────────────────────── */

interface Group {
  display: string;
  required: string[];
  qualifiers: string[];
}

interface OemMatch {
  oems: string[];
  kind: 'exact' | 'partial' | 'fuzzy';
  typed: string;
}

interface Parsed {
  brand?: string;
  modelIds?: string[];
  modelText?: string;
  year?: [number, number];
  litres?: number;
  cc?: number;
  fuels: string[];
  gearboxes: string[];
  positions: string[];
  engineTerms: string[];
  groups: Group[];
  oems: OemMatch[];
  corrections: Correction[];
  /** Words that are in no vocabulary. Long ones also become part words; short ones are ignorable. */
  unknown: string[];
  unknownShort: string[];
  /** Words that are both a part word and an engine word ("turbo"). */
  ambiguous: Set<string>;
  didYouMean: string[];
}

interface Tok {
  text: string;
  seg: number;
  used: boolean;
}

function correctToken(t: string, idx: Index): { word: string; corrected: boolean; hint?: string } {
  if (/\d/.test(t)) return { word: t, corrected: false };
  const known = (w: string) =>
    idx.fuzzy.has(w) || idx.partVocab.has(w) || idx.variantVocab.has(w) || STOP.has(w) || QUALIFIER.has(w);
  if (known(t) || known(stem(t)) || t in TOKEN_SYNONYMS) return { word: t, corrected: false };

  const max = t.length >= 8 ? 2 : t.length >= 4 ? 1 : 0;
  if (max === 0) return { word: t, corrected: false };

  let best: { w: string; d: number; p: number } | null = null;
  let tie = false;
  for (const [w, p] of idx.fuzzy) {
    const d = editDistance(t, w, max);
    if (d > max) continue;
    if (!best || d < best.d || (d === best.d && p < best.p)) {
      best = { w, d, p };
      tie = false;
    } else if (d === best.d && p === best.p && w !== best.w) {
      tie = true;
    }
  }
  if (!best || tie) return { word: t, corrected: false };
  // Four-letter words are too ambiguous to rewrite silently ("bolt" vs "belt"): only suggest.
  if (t.length === 4) return { word: t, corrected: false, hint: TOKEN_SYNONYMS[best.w] ?? best.w };
  return { word: best.w, corrected: true };
}

function findOem(key: string, idx: Index): OemMatch | null {
  const K = key.toUpperCase();
  if (K.length < 5 || !/\d/.test(K)) return null;
  if (idx.oems.includes(K)) return { oems: [K], kind: 'exact', typed: K };
  const partial = idx.oems.filter(o => o.startsWith(K) || (K.length >= 7 && o.includes(K)));
  if (partial.length) return { oems: partial, kind: 'partial', typed: K };
  if (K.length >= 9) {
    const near = idx.oems.filter(o => editDistance(K, o, 1) <= 1);
    if (near.length) return { oems: near, kind: 'fuzzy', typed: K };
  }
  return null;
}

function parseQuery(rawQuery: string, idx: Index, forceEngine: ReadonlySet<string>): Parsed {
  const parsed: Parsed = {
    fuels: [], gearboxes: [], positions: [], engineTerms: [], groups: [], oems: [],
    corrections: [], unknown: [], unknownShort: [], ambiguous: new Set(), didYouMean: [],
  };

  // "brake pad and oil filter" → two part groups; everything else is shared context.
  const segments = rawQuery.split(/\s*(?:,|;|\+|&|\band\b|\bplus\b)\s*/i);
  const toks: Tok[] = [];
  segments.forEach((seg, i) => {
    for (const raw of tokenize(seg)) {
      const fixed = correctToken(raw, idx);
      if (fixed.corrected) parsed.corrections.push({ from: raw, to: fixed.word });
      else if (fixed.hint) parsed.didYouMean.push(fixed.hint);
      toks.push({ text: fixed.word, seg: i, used: false });
    }
  });

  // Badges are written together but typed apart: "e 220 d" → "e220d", "gle 450" → "gle450".
  // Only joined when the result is a real badge in the catalogue, so ordinary words are untouched.
  for (let i = 0; i < toks.length; i++) {
    for (let len = 3; len >= 2; len--) {
      const w = toks.slice(i, i + len);
      if (w.length < len || w.some(t => t.seg !== w[0].seg || t.text.length > 6)) continue;
      const joined = w.map(t => t.text).join('');
      if (!idx.variantVocab.has(joined)) continue;
      toks.splice(i, len, { text: joined, seg: w[0].seg, used: false });
      break;
    }
  }

  const window = (i: number, len: number): Tok[] | null => {
    const w = toks.slice(i, i + len);
    if (w.length < len || w.some(t => t.used) || w.some(t => t.seg !== w[0].seg)) return null;
    return w;
  };
  const take = (w: Tok[]) => w.forEach(t => (t.used = true));

  // 1. OEM numbers (up to five tokens, e.g. "04E 115 561 H")
  for (let i = 0; i < toks.length; i++) {
    for (let len = 5; len >= 1; len--) {
      const w = window(i, len);
      if (!w) continue;
      const hit = findOem(w.map(t => t.text).join(''), idx);
      if (hit) {
        parsed.oems.push(hit);
        take(w);
        break;
      }
    }
  }

  // 2. Brand, then model
  let brandTyped = '';
  for (let i = 0; i < toks.length && !parsed.brand; i++) {
    for (let len = 2; len >= 1; len--) {
      const w = window(i, len);
      let brand = w && idx.brandKeys.get(compact(w.map(t => t.text).join(' ')));
      // "range rover sport": here "rover" belongs to the model name, not to the brand Land Rover.
      if (w && brand && len === 1 && w[0].text === 'rover' && i > 0 && toks[i - 1].text === 'range') brand = undefined;
      if (w && brand) {
        parsed.brand = brand;
        brandTyped = compact(w.map(t => t.text).join(' '));
        take(w);
        break;
      }
    }
  }
  for (let i = 0; i < toks.length && !parsed.modelIds; i++) {
    for (let len = 3; len >= 1; len--) {
      const w = window(i, len);
      if (!w) continue;
      const key = compact(w.map(t => t.text).join(' '));
      // Some models carry the brand in their name: "mazda 3" is the model "Mazda3".
      const joined = brandTyped && len <= 2 && key.length <= 3 ? idx.modelFull.get(brandTyped + key) : undefined;
      const ids = joined ?? idx.modelFull.get(key) ?? idx.modelPrefix.get(key) ?? (len === 1 ? idx.modelWord.get(key) : undefined);
      // "spark plug": Chevrolet has a model called Spark. When the word is also a part word and the
      // query has other part words, read it as the part.
      const partish =
        len === 1 &&
        idx.partVocab.has(stem(w[0].text)) &&
        toks.some(o => o !== w[0] && !o.used && idx.partVocab.has(stem(o.text)));
      if (ids && !partish) {
        parsed.modelIds = ids;
        parsed.modelText = w.map(t => t.text).join(' ');
        take(w);
        break;
      }
    }
  }

  // 3. Numbers: engine size, year(s)
  const YEAR = /^(19[89]\d|20[0-3]\d)$/;
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (t.used) continue;
    const next = toks[i + 1];
    const nextIs = (...words: string[]) => !!next && !next.used && next.seg === t.seg && words.includes(next.text);

    let m = t.text.match(/^(\d{3,4})cc$/);
    if (m) { parsed.cc = Number(m[1]); t.used = true; continue; }
    if (/^\d{3,4}$/.test(t.text) && nextIs('cc')) {
      parsed.cc = Number(t.text); t.used = true; next!.used = true; continue;
    }
    m = t.text.match(/^(\d\.\d{1,2})(l|ltr)?$/);
    if (m) {
      parsed.litres = Number(m[1]); t.used = true;
      if (nextIs('l', 'ltr', 'litre', 'liter', 'litres', 'liters')) next!.used = true;
      continue;
    }
    if (YEAR.test(t.text)) {
      const a = Number(t.text);
      const third = toks[i + 2];
      if (nextIs('to') && third && !third.used && YEAR.test(third.text)) {
        parsed.year = [Math.min(a, Number(third.text)), Math.max(a, Number(third.text))];
        t.used = true; next!.used = true; third.used = true;
      } else if (next && !next.used && next.seg === t.seg && YEAR.test(next.text)) {
        const b = Number(next.text);
        parsed.year = [Math.min(a, b), Math.max(a, b)];
        t.used = true; next.used = true;
      } else {
        parsed.year = [a, a];
        t.used = true;
      }
    }
  }

  // 4. Fuel, gearbox, position
  for (const t of toks) {
    if (t.used) continue;
    if (FUEL_WORDS[t.text]) { parsed.fuels.push(FUEL_WORDS[t.text]); t.used = true; }
    else if (GEARBOX_WORDS[t.text]) { parsed.gearboxes.push(...GEARBOX_WORDS[t.text]); t.used = true; }
    // "fortuner 2.8 diesel at": a last "at" means automatic, not the word "at".
    else if (t.text === 'at' && toks.length > 1 && !toks.some(o => o.seg === t.seg && toks.indexOf(o) > toks.indexOf(t))) {
      parsed.gearboxes.push(...GEARBOX_WORDS.automatic);
      t.used = true;
    }
    else if (POSITION_WORDS[t.text]) {
      const p = POSITION_WORDS[t.text];
      if (!parsed.positions.includes(p)) parsed.positions.push(p);
      t.used = true;
    }
  }

  // 5. Whatever is left describes the part (or an engine code / trim)
  segments.forEach((_, seg) => {
    const rest = toks.filter(t => t.seg === seg && !t.used && !STOP.has(t.text) && !/^\d{1,3}$/.test(t.text));
    if (!rest.length) return;
    const canon = canonTokens(rest.map(t => t.text).join(' '));
    const required: string[] = [];
    const qualifiers: string[] = [];
    for (const c of canon) {
      if (STOP.has(c)) continue;
      if (QUALIFIER.has(c)) qualifiers.push(c);
      else if (forceEngine.has(c) && idx.variantVocab.has(c)) parsed.engineTerms.push(c);
      else if (idx.partVocab.has(c)) {
        required.push(c);
        if (idx.variantVocab.has(c) && rest.some(t => t.text === c)) parsed.ambiguous.add(c);
      } else if (idx.variantVocab.has(c)) parsed.engineTerms.push(c);
      else if (TRIM_WORDS.has(c)) {
        parsed.unknown.push(c);
        parsed.unknownShort.push(c);
      } else {
        parsed.unknown.push(c);
        // A long plain word is probably a part we do not list ("gearbox"); a short or
        // numeric one is probably a trim code ("vxi").
        if (/^[a-z]{5,}$/.test(c)) required.push(c);
        else parsed.unknownShort.push(c);
      }
    }
    if (required.length) {
      parsed.groups.push({ display: required.join(' '), required, qualifiers });
    }
  });

  return parsed;
}

/* ─────────────────────────────  matching  ───────────────────────────── */

function yearsOverlap(v: VehicleIdx, range: [number, number]): boolean {
  return range[0] <= v.end && range[1] >= v.start;
}

type Constraint = 'year' | 'engine' | 'brand' | 'model';

/** "Suzuki" also covers the Maruti Suzuki cars sold in India. */
function sameBrand(vehicleBrand: string, wanted: string): boolean {
  return vehicleBrand === wanted || (wanted === 'Suzuki' && vehicleBrand === 'Maruti Suzuki');
}

function vehicleMatches(v: VehicleIdx, p: Parsed, skip: Set<Constraint>): boolean {
  if (!skip.has('brand') && p.brand && !sameBrand(v.v.brand, p.brand)) return false;
  if (!skip.has('model') && p.modelIds && !p.modelIds.includes(v.modelId)) return false;
  if (!skip.has('year') && p.year && !yearsOverlap(v, p.year)) return false;
  if (!skip.has('engine')) {
    if (p.litres !== undefined && !v.litres.some(l => Math.abs(l - p.litres!) < 0.05)) return false;
    if (p.cc !== undefined && Math.abs(v.cc - p.cc) > 25) return false;
    if (p.fuels.length) {
      const ok = p.fuels.every(
        f => v.v.fuel_type === f || (f === 'Hybrid' && v.v.fuel_type === 'PHEV') || v.fuelText.includes(f.toLowerCase()),
      );
      if (!ok) return false;
    }
    if (p.gearboxes.length && !v.v.transmission_type.split('/').some(g => p.gearboxes.includes(g))) return false;
    if (p.engineTerms.length && !p.engineTerms.every(t => v.variant.has(t))) return false;
  }
  return true;
}

function tokenPresent(tokens: string[], r: string): boolean {
  return tokens.some(u => u === r || (r.length >= 5 && u.length > r.length && u.endsWith(r)));
}

function positionConflict(wanted: string[], have: Set<string>): string | null {
  const axes: string[][] = [['front', 'rear'], ['lh', 'rh']];
  for (const axis of axes) {
    const w = wanted.filter(x => axis.includes(x));
    const h = axis.filter(x => have.has(x));
    if (w.length && h.length && !w.some(x => h.includes(x))) return h.map(x => POSITION_LABEL[x]).join(' / ');
  }
  return null;
}

const positionText = (ps: string[]) => ps.map(x => POSITION_LABEL[x]).join(' / ');

function scorePart(pi: PartIdx, groups: Group[], positions: string[]): PartHit | null {
  let best: PartHit | null = null;
  const consider = (h: PartHit) => {
    if (!best || h.score > best.score) best = h;
  };

  for (const g of groups) {
    const inMain = g.required.every(r => tokenPresent(pi.required, r));
    const inKit = !inMain && g.required.every(r => tokenPresent(pi.required, r) || tokenPresent(pi.bundled, r));
    if (!inMain && !inKit) continue;

    const isRequested = (t: string) => g.required.some(r => t === r || (r.length >= 5 && t.endsWith(r)));
    const extras = pi.required.filter(t => !isRequested(t));
    const distinct = extras.filter(t => DISTINCT.has(t));
    const base = 100 - 3 * extras.length + 2 * g.qualifiers.filter(q => pi.qualifiers.has(q)).length;

    // "Clutch Set with Bearing": typing the whole name, bundled item included, is an exact match.
    const namesWholeKit = inKit && pi.required.every(isRequested) && pi.bundled.every(b => g.required.some(r => r === b));
    if (inKit && !namesWholeKit) {
      consider({
        part: pi.part, tier: 'close', score: 45, matched: g.display,
        reasons: [`“${g.display}” is bundled inside this kit`],
      });
      continue;
    }
    const conflict = positionConflict(positions, pi.positions);
    if (conflict) {
      consider({
        part: pi.part, tier: 'close', score: base - 40, matched: g.display,
        reasons: [`Listed for ${conflict}, you asked for ${positionText(positions)}`],
      });
      continue;
    }
    if (distinct.length) {
      consider({
        part: pi.part, tier: 'close', score: base - 30, matched: g.display,
        reasons: [`A different component that also involves “${g.display}” (${distinct.join(', ')})`],
      });
      continue;
    }

    const reasons = ['Part name matches'];
    let score = base;
    if (positions.length) {
      if (positions.every(x => pi.positions.has(x))) {
        score += 5;
        reasons.push(`Position: ${positionText(positions)}`);
      } else {
        reasons.push('Position is not stated in the catalogue');
      }
    }
    consider({ part: pi.part, tier: 'exact', score, reasons, matched: g.display });
  }
  return best;
}

/* ─────────────────────────────  public API  ───────────────────────────── */

function emptyInterpretation(): Interpretation {
  return { engine: [], parts: [], corrections: [] };
}

/** Up to this many vehicles, a part question also lists the parts those cars use. */
const NEEDS_POOL_MAX = 30;

/** True when a real catalogue part is the same part as this "needed" one (so we do not list it twice). */
function coversNeed(real: PartIdx, need: PartIdx): boolean {
  if (!need.required.every(t => tokenPresent(real.required, t))) return false;
  const extras = real.required.filter(t => !need.required.some(r => t === r || (r.length >= 5 && t.endsWith(r))));
  if (extras.some(t => DISTINCT.has(t))) return false;
  for (const pos of need.positions) if (real.positions.size > 0 && !real.positions.has(pos)) return false;
  return true;
}

/**
 * The service and wear parts this vehicle uses that have no part number in the catalogue yet.
 * Parts the catalogue already lists for the vehicle are left out, so nothing appears twice.
 */
export function unlistedNeeds(catalog: readonly Vehicle[], vehicle: Vehicle): PartNeed[] {
  const vi = getIndex(catalog).vehicles.find(x => x.v === vehicle);
  if (!vi) return [];
  return vi.needs
    .filter(ni => !vi.parts.some(real => coversNeed(real, ni)))
    .map(ni => ni.need as PartNeed);
}

const quote = (xs: string[]) => xs.map(x => `“${x}”`).join(', ');
const vehicleName = (v: Vehicle) => `${v.brand} ${v.model}`;

export function searchCatalog(
  catalog: readonly Vehicle[],
  rawQuery: string,
  scope: SearchScope = {},
): SearchOutcome {
  return run(catalog, rawQuery, scope, new Set());
}

function run(
  catalog: readonly Vehicle[],
  rawQuery: string,
  scope: SearchScope,
  forceEngine: ReadonlySet<string>,
): SearchOutcome {
  const idx = getIndex(catalog);
  const query = rawQuery.trim();
  const hasScope = Boolean(scope.brand || scope.model || scope.year || scope.engineId);

  const scoped = idx.vehicles.filter(
    v =>
      (!scope.brand || v.v.brand === scope.brand) &&
      (!scope.model || v.v.model === scope.model) &&
      (!scope.year || v.v.model_years === scope.year) &&
      (!scope.engineId || v.v.id === scope.engineId),
  );

  const interp = emptyInterpretation();
  if (scope.brand) interp.brand = scope.brand;
  if (scope.model) interp.model = scope.model;
  if (scope.year) interp.year = scope.year;

  const notes: string[] = [];
  const suggestions: string[] = [];
  let also: AlsoResult[] = [];

  const make = (status: SearchStatus, results: VehicleResult[], partSearch: boolean): SearchOutcome => ({
    status, interpretation: interp, results, also, partSearch, notes, suggestions: suggestions.slice(0, 3),
  });

  if (!query) {
    if (!hasScope) return make('empty', [], false);
    return make('exact', scoped.map(v => ({ vehicle: v.v, score: 0, partHits: [] })), false);
  }

  const p = parseQuery(query, idx, forceEngine);

  for (const c of p.corrections) notes.push(`Showing results for “${c.to}” (you typed “${c.from}”).`);
  interp.corrections = p.corrections;

  // The dropdowns win over anything typed for the same field.
  if (scope.brand && p.brand && p.brand !== scope.brand) {
    notes.push(`Ignored “${p.brand}”: fitment is locked to ${scope.brand}.`);
  }
  if (scope.brand) p.brand = undefined;
  if (scope.model) p.modelIds = undefined;
  if (scope.year) p.year = undefined;
  if (scope.engineId) {
    p.litres = undefined; p.cc = undefined; p.fuels = []; p.gearboxes = []; p.engineTerms = [];
  }

  const hintSuggestion = () => {
    if (p.didYouMean.length) suggestions.push(`Did you mean ${quote(unique(p.didYouMean))}?`);
  };
  const modelContext = Boolean(p.modelIds || scope.model || scope.engineId);
  const brandContext = scope.brand ?? p.brand;

  // Words the catalogue has never heard of, and no model to hang them on: most likely a
  // vehicle or part that is not in the catalogue. Say so instead of guessing.
  if (p.unknown.length && !modelContext) {
    interp.brand = brandContext;
    if (p.positions.length) interp.position = positionText(p.positions);
    notes.push(`${quote(unique(p.unknown))} ${unique(p.unknown).length > 1 ? 'are' : 'is'} not in the catalogue.`);
    hintSuggestion();
    if (brandContext) {
      const sameBrand = idx.vehicles.filter(v => v.v.brand === brandContext);
      also = sameBrand.slice(0, 6).map(v => ({
        vehicle: v.v, score: 0, partHits: [], reason: `${brandContext} model in the catalogue`,
      }));
      suggestions.push(`${brandContext} models listed: ${unique(sameBrand.map(v => v.v.model)).join(', ')}.`);
    } else {
      suggestions.push(`Brands in the catalogue: ${idx.brands.join(', ')}.`);
    }
    return make('none', [], p.groups.length > 0 || p.oems.length > 0);
  }

  const ignored = modelContext ? unique(p.unknownShort) : [];
  if (ignored.length) {
    notes.push(`Ignored ${quote(ignored)}: the catalogue does not use it to tell vehicles or parts apart.`);
  }
  const softened = ignored.length > 0;

  const oemSearch = p.oems.length > 0;
  const partSearch = oemSearch || p.groups.length > 0;
  const hasEntities = Boolean(
    p.brand || p.modelIds || p.year || p.litres || p.cc || p.fuels.length || p.gearboxes.length || p.engineTerms.length,
  );

  if (!partSearch && !hasEntities && !hasScope) {
    if (p.positions.length) interp.position = positionText(p.positions);
    notes.push(`Nothing in the catalogue matches “${query}”.`);
    suggestions.push('Try a car (e.g. “Swift 2015”), a part (e.g. “oil filter”) or an OEM number.');
    return make('none', [], false);
  }

  // Which vehicles fit what was typed? Relax constraint groups one by one if nothing does.
  const skip = new Set<Constraint>();
  let pool = scoped.filter(v => vehicleMatches(v, p, skip));
  const order: Constraint[] = ['year', 'engine', 'brand', 'model'];
  const subjectOf = () =>
    p.modelIds ? unique(p.modelIds.map(id => id.split('|')[1])).join(' / ') : p.brand ?? 'vehicle';
  const yearText = p.year ? (p.year[0] === p.year[1] ? `${p.year[0]}` : `${p.year[0]}–${p.year[1]}`) : '';

  for (const c of order) {
    if (pool.length) break;
    skip.add(c);
    const next = scoped.filter(v => vehicleMatches(v, p, skip));
    if (!next.length) continue;
    pool = next;
    if (c === 'year') {
      const ranges = unique(pool.map(v => v.v.model_years)).slice(0, 3).join(', ');
      notes.push(`No ${subjectOf()} listed for ${yearText}. Showing other years (${ranges}).`);
    } else if (c === 'engine') {
      notes.push(`No ${subjectOf()} matches that engine / fuel / gearbox. Showing all variants.`);
    } else if (c === 'brand') {
      const owners = unique(pool.map(v => v.v.brand)).join(' / ');
      notes.push(`No ${p.brand} ${subjectOf()} in the catalogue. Showing ${subjectOf()} (${owners}).`);
    } else {
      notes.push(`No “${p.modelText}” found for ${p.brand}. Showing all ${p.brand} vehicles.`);
    }
  }
  const relaxed = skip.size > 0 || softened;

  // Fill in what we understood.
  const modelNames = unique((p.modelIds ?? []).map(id => id.split('|')[1]));
  if (!skip.has('brand') && p.brand) interp.brand = p.brand;
  if (!skip.has('model') && modelNames.length) interp.model = modelNames.join(' / ');
  if (!interp.brand && !skip.has('model') && p.modelIds) {
    const owners = unique(p.modelIds.map(id => id.split('|')[0]));
    if (owners.length === 1) interp.brand = owners[0];
  }
  if (!skip.has('year') && p.year) interp.year = yearText;
  if (!skip.has('engine')) {
    if (p.litres !== undefined) interp.engine.push(`${p.litres.toFixed(1)}L`);
    if (p.cc !== undefined) interp.engine.push(`${p.cc} cc`);
    interp.engine.push(...p.engineTerms.map(t => t.toUpperCase()));
    if (p.fuels.length) interp.fuel = unique(p.fuels).join(' / ');
    if (p.gearboxes.length) interp.gearbox = unique(p.gearboxes).join(' / ');
  }
  if (p.positions.length) interp.position = positionText(p.positions);
  interp.parts = p.groups.map(g => g.display);
  if (oemSearch) interp.oem = unique(p.oems.flatMap(o => (o.kind === 'partial' ? [o.typed] : o.oems))).join(', ');

  const finish = (status: SearchStatus, results: VehicleResult[]): SearchOutcome => {
    if (status !== 'exact') hintSuggestion();
    return make(status, results, partSearch);
  };

  // Vehicle-only search ("maruti swift diesel").
  if (!partSearch) {
    const sorted = [...pool].sort(
      (a, b) => a.v.brand.localeCompare(b.v.brand) || a.v.model.localeCompare(b.v.model) || b.end - a.end || a.cc - b.cc || a.order - b.order,
    );
    const results = sorted.map((v, i) => ({ vehicle: v.v, score: 50 - i / 10000, partHits: [] as PartHit[] }));
    if (!results.length) {
      notes.push(`No vehicle in the catalogue matches “${query}”.`);
      return finish('none', []);
    }
    return finish(relaxed ? 'closest' : 'exact', results);
  }

  // OEM number search
  if (oemSearch) {
    const wanted = new Map<string, OemMatch>();
    for (const m of p.oems) for (const o of m.oems) if (!wanted.has(o) || m.kind === 'exact') wanted.set(o, m);

    const collect = (vs: VehicleIdx[]): VehicleResult[] => {
      const out: VehicleResult[] = [];
      for (const v of vs) {
        const hits: PartHit[] = [];
        for (const pi of v.parts) {
          const m = wanted.get(pi.oem);
          if (!m) continue;
          const reason =
            m.kind === 'exact' ? 'OEM number matches exactly'
            : m.kind === 'partial' ? `OEM number starts with / contains “${m.typed}”`
            : `Closest OEM number to “${m.typed}”`;
          hits.push({
            part: pi.part,
            tier: m.kind === 'fuzzy' ? 'close' : 'exact',
            score: m.kind === 'exact' ? 1000 : m.kind === 'partial' ? 800 : 400,
            reasons: [reason],
            matched: m.typed,
          });
        }
        if (hits.length) out.push({ vehicle: v.v, score: Math.max(...hits.map(h => h.score)), partHits: hits });
      }
      return out.sort((a, b) => b.score - a.score);
    };

    let results = collect(pool);
    if (!results.length) {
      results = collect(scoped);
      if (results.length && (p.brand || p.modelIds || p.year)) {
        notes.push('That OEM number belongs to a different vehicle than the one you typed.');
      }
    }
    if (!results.length && hasScope) {
      also = collect(idx.vehicles).slice(0, 6).map(r => ({ ...r, reason: 'This OEM number is listed for a different vehicle' }));
    }
    if (!results.length) {
      notes.push(`OEM number “${p.oems[0].typed}” is not in the catalogue.`);
      return finish('none', []);
    }
    const onlyFuzzy = results.every(r => r.partHits.every(h => h.tier === 'close'));
    if (onlyFuzzy) notes.push(`No exact match for ${p.oems[0].typed}. This is the closest OEM number.`);
    const partialCount = results.reduce((n, r) => n + r.partHits.length, 0);
    if (p.oems.some(o => o.kind === 'partial') && partialCount > 1) {
      notes.push(`${partialCount} parts have an OEM number matching “${p.oems[0].typed}”.`);
    }
    return finish(onlyFuzzy || relaxed ? 'closest' : 'exact', results);
  }

  // Part-name search
  // When the question is about specific cars, also say which matching parts those cars use even if
  // the catalogue has no part number for them yet. Not for broad questions ("toyota oil filter").
  const vehicleContext = Boolean(
    p.brand || p.modelIds || p.year || p.litres || p.cc || p.fuels.length || p.gearboxes.length || p.engineTerms.length || hasScope,
  );
  const needsMode = vehicleContext && pool.length <= NEEDS_POOL_MAX;

  const hitsFor = (vs: VehicleIdx[], withNeeds = false): VehicleResult[] => {
    const out: VehicleResult[] = [];
    for (const v of vs) {
      const hits = v.parts
        .map(pi => scorePart(pi, p.groups, p.positions))
        .filter((h): h is PartHit => h !== null);
      if (withNeeds) {
        for (const ni of v.needs) {
          if (v.parts.some(real => coversNeed(real, ni))) continue;
          const h = scorePart(ni, p.groups, p.positions);
          // Only a clean match counts: a "Rear" pad is not offered to someone asking for a "Front" one.
          if (!h || h.tier !== 'exact') continue;
          hits.push({
            ...h,
            score: h.score - 1,
            need: ni.need,
            reasons: ['This car uses this part. No part number has been added yet.', ...(ni.need?.note ? [ni.need.note] : [])],
          });
        }
      }
      hits.sort((a, b) => b.score - a.score);
      if (hits.length) {
        out.push({ vehicle: v.v, score: hits[0].score + (p.modelIds ? 10 : 0) - v.order / 1000, partHits: hits });
      }
    }
    return out.sort((a, b) => b.score - a.score);
  };

  const inPool = hitsFor(pool, needsMode);
  const withExact = inPool.filter(r => r.partHits.some(h => h.tier === 'exact'));
  const relatedOnly = inPool.filter(r => !r.partHits.some(h => h.tier === 'exact'));
  const partText = p.groups.map(g => g.display).join(', ');

  if (withExact.length) {
    const exactHits = withExact.flatMap(r => r.partHits.filter(h => h.tier === 'exact'));
    if (exactHits.some(h => h.need)) {
      notes.push(
        exactHits.every(h => h.need)
          ? 'No part number has been added to the catalogue yet for this part. These cars do use it.'
          : 'Some parts below have no part number in the catalogue yet. These cars do use them.',
      );
    }
    also = relatedOnly.slice(0, 6).map(r => ({ ...r, reason: 'Related part (not the same component)' }));
    if (p.groups.length > 1) {
      const covered = new Set(withExact.flatMap(r => r.partHits.filter(h => h.tier === 'exact').map(h => h.matched)));
      const who = unique(withExact.map(r => vehicleName(r.vehicle))).slice(0, 3).join(' / ');
      for (const g of p.groups) {
        if (!covered.has(g.display)) notes.push(`No “${g.display}” is listed for ${who}.`);
      }
    }
    return finish(relaxed ? 'closest' : 'exact', withExact);
  }

  if (relatedOnly.length) {
    notes.push(`No exact match for “${partText}”. These are the closest listed parts:`);
    return finish('closest', relatedOnly.slice(0, 8));
  }

  // "turbo" can be a part or an engine type. If it matched no part, read it as an engine type.
  const ambiguousGroup = p.groups.some(g => g.required.every(r => p.ambiguous.has(r)));
  if (ambiguousGroup && forceEngine.size === 0) {
    const forced = new Set(p.groups.filter(g => g.required.every(r => p.ambiguous.has(r))).flatMap(g => g.required));
    const retry = run(catalog, rawQuery, scope, forced);
    if (retry.status === 'exact' && retry.results.length) {
      retry.notes.unshift(`${quote(Array.from(forced))} matched no part, so it was read as an engine type.`);
      return retry;
    }
  }

  // Nothing matched. Be specific about what the catalogue does list.
  const askedFor = [interp.brand, interp.model].filter(Boolean).join(' ');
  const poolNames = unique(pool.map(v => vehicleName(v.v)));
  const knownPart = p.groups.every(g => g.required.every(r => idx.partVocab.has(r)));
  const listedNames = unique(pool.flatMap(v => v.v.parts.map(pt => pt.part_name))).slice(0, 8).join(', ');
  // Some part types simply do not exist on some cars (oil filter on an EV, spark plug on a diesel).
  const notFitted: string[] = [];
  if (askedFor && pool.length > 0 && pool.length <= NEEDS_POOL_MAX) {
    for (const g of p.groups) {
      const need = idx.allNeeds.find(ni => ni.need && scorePart(ni, [g], p.positions)?.tier === 'exact');
      if (!need?.need) continue;
      const reasons = pool.map(v => whyNotNeeded(need.need!.key, v.v));
      if (reasons.every(r => r !== null)) {
        const why = unique(reasons as string[]);
        notFitted.push(
          pool.length === 1
            ? `${vehicleName(pool[0].v)} has no ${need.need.label.toLowerCase()}: ${why[0]}.`
            : `These ${askedFor} cars have no ${need.need.label.toLowerCase()}: ${why.join('; ')}.`,
        );
      }
    }
  }
  if (notFitted.length) {
    notes.push(...notFitted);
  } else if (askedFor && knownPart && pool.length > 0) {
    notes.push(`“${partText}” is a part type we recognise, but no part number for it has been added for ${askedFor} yet.`);
  } else if (askedFor && pool.length > 0 && pool.length <= 4 && listedNames) {
    notes.push(`“${partText}” is not listed for ${poolNames.join(' / ')}. Listed parts include: ${listedNames}.`);
  } else {
    notes.push(`No part matching “${partText}” was found${askedFor ? ` for ${askedFor}` : ''} in the catalogue.`);
  }

  // Same part on other vehicles — clearly labelled as not the vehicle asked for.
  const poolSet = new Set(pool.map(v => v.modelId + v.v.id));
  const elsewhere = hitsFor(scoped.filter(v => !poolSet.has(v.modelId + v.v.id)))
    .map(r => ({ ...r, partHits: r.partHits.filter(h => h.tier === 'exact') }))
    .filter(r => r.partHits.length > 0);
  const sameModel = new Set(pool.map(v => v.modelId));
  elsewhere.sort((a, b) => Number(sameModel.has(`${b.vehicle.brand}|${b.vehicle.model}`)) - Number(sameModel.has(`${a.vehicle.brand}|${a.vehicle.model}`)));

  const poolCards: AlsoResult[] = askedFor && pool.length <= 4
    ? pool.map(v => ({ vehicle: v.v, score: 0, partHits: [], reason: 'Open to see every part listed for this vehicle' }))
    : [];
  const elsewhereCards: AlsoResult[] = (notFitted.length ? [] : elsewhere).slice(0, 6).map(r => ({
    ...r,
    reason: sameModel.has(`${r.vehicle.brand}|${r.vehicle.model}`)
      ? `Same model, different year or engine (${r.vehicle.model_years})`
      : `Listed for a different vehicle: not confirmed for the one you asked about`,
  }));
  also = [...poolCards, ...elsewhereCards];
  if (!also.length && !notFitted.length) {
    suggestions.push('Try the part name only (e.g. “oil filter”), or pick your car under Exact Fitment.');
  }
  return finish('none', []);
}

/** Small label/value list for showing "Understood as: …" chips. */
export function describeInterpretation(i: Interpretation): Array<{ label: string; value: string }> {
  const out: Array<{ label: string; value: string }> = [];
  if (i.brand) out.push({ label: 'Brand', value: i.brand });
  if (i.model) out.push({ label: 'Model', value: i.model });
  if (i.year) out.push({ label: 'Year', value: i.year });
  if (i.engine.length) out.push({ label: 'Engine', value: i.engine.join(' · ') });
  if (i.fuel) out.push({ label: 'Fuel', value: i.fuel });
  if (i.gearbox) out.push({ label: 'Gearbox', value: i.gearbox });
  if (i.position) out.push({ label: 'Position', value: i.position });
  if (i.parts.length) out.push({ label: 'Part', value: i.parts.join(' · ') });
  if (i.oem) out.push({ label: 'OEM no.', value: i.oem });
  return out;
}
