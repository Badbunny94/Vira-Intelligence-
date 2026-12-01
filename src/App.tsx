import React, { useState, useMemo, useEffect } from 'react';
import HeroSwoosh from './components/HeroSwoosh';
import type { Vehicle, VehiclePart } from './data/partsDatabase';
import { catalog, CATALOG_STATS } from './data/catalog';
import { categorizePart } from './utils/smartPartsSearch';
import { searchCatalog, describeInterpretation, unlistedNeeds, PartHit } from './search/engine';
import './landing.css';

/** Vehicles shown at once; "Show more" reveals the next page. Keeps a 1,000-car answer fast. */
const PAGE_SIZE = 20;

const byText = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
const hitKey = (h: PartHit) => (h.need ? `need-${h.need.key}` : h.part.oem_part_number);

/** One part with its OEM number and price. `hit` is set when it matched the search. */
function PartCard({ part, hit, elsewhere = false, note }: { part: VehiclePart; hit?: PartHit; elsewhere?: boolean; note?: string }) {
  // Parts shown under "Also in the catalogue" belong to another year / vehicle, so never call them an exact match.
  const exact = hit?.tier === 'exact' && !elsewhere;
  // A part the car uses but the catalogue has no number for yet: no number, no price, nothing to copy.
  const notAdded = Boolean(hit?.need) || part.oem_part_number === '';
  return (
    <div
      className={`p-4 rounded-xl border space-y-2 ${
        hit ? (exact ? 'bg-rose-500/5 border-rose-500/40' : 'bg-zinc-900/40 border-amber-400/30') : 'bg-zinc-900/40 border-white/5'
      }`}
    >
      {hit && (
        <span
          className={`inline-block text-[9px] font-mono font-bold uppercase tracking-widest ${
            exact ? 'text-rose-400' : 'text-amber-300'
          }`}
        >
          {hit.need ? (elsewhere ? 'Same part type' : 'This car uses it') : exact ? 'Exact match' : elsewhere && hit.tier === 'exact' ? 'Same part name' : 'Related'}
        </span>
      )}
      <div className="flex justify-between gap-3">
        <h4 className="text-xs font-bold text-white uppercase">{part.part_name}</h4>
        {!notAdded && part.price_inr > 0 && <span className="text-rose-500 font-mono text-xs shrink-0">₹{part.price_inr.toLocaleString()}</span>}
      </div>
      {notAdded ? (
        <p className="text-[10px] text-zinc-500 font-mono">Part number not added yet</p>
      ) : (
        <div className="flex justify-between items-center text-[10px] text-zinc-500 font-mono">
          <span className="break-all">OEM: {part.oem_part_number}</span>
          <button
            type="button"
            onClick={() => navigator.clipboard?.writeText(part.oem_part_number)}
            className="hover:text-white transition-colors ml-3 shrink-0"
          >
            COPY
          </button>
        </div>
      )}
      {!notAdded && part.price_inr === 0 && <p className="text-[10px] text-zinc-500 font-mono">Price not listed</p>}
      {!notAdded && part.note && <p className="text-[10px] text-amber-300/80 leading-snug">{part.note}</p>}
      {!notAdded && part.source && <p className="text-[10px] text-zinc-600 font-mono leading-snug">Source: {part.source}</p>}
      {hit && hit.reasons.length > 0 && <p className="text-[10px] text-zinc-400 leading-snug">{hit.reasons.join(' · ')}</p>}
      {!hit && note && <p className="text-[10px] text-zinc-500 leading-snug">{note}</p>}
    </div>
  );
}

interface VehicleCardProps {
  vehicle: Vehicle;
  hits: PartHit[];
  reason?: string;
  open: boolean;
  selected: boolean;
  onToggle: () => void;
  inCategory: (partName: string, category?: string) => boolean;
}

/** A vehicle with the parts that matched the search; "View all parts" reveals the rest. */
function VehicleCard({ vehicle, hits, reason, open, selected, onToggle, inCategory }: VehicleCardProps) {
  const hitByOem = new Map(hits.filter(h => !h.need).map(h => [h.part.oem_part_number, h]));
  const shownHits = hits.filter(h => inCategory(h.part.part_name, h.need?.category));
  const allParts = vehicle.parts
    .filter(p => inCategory(p.part_name))
    .sort((a, b) => Number(hitByOem.has(b.oem_part_number)) - Number(hitByOem.has(a.oem_part_number)));
  // Service and wear parts this kind of car uses that the catalogue has no number for yet.
  const needs = open
    ? unlistedNeeds(catalog, vehicle).filter(n => inCategory(n.label, n.category))
    : [];
  const needHits = new Map(hits.filter(h => h.need).map(h => [h.need!.key, h]));
  const listed = vehicle.parts.length;
  const toggleLabel = open
    ? 'Hide parts'
    : hits.length > 0
      ? listed > 0 ? `View all ${listed} parts ↗` : 'Parts this car needs ↗'
      : listed > 0 ? 'View Parts ↗' : 'Parts this car needs ↗';

  return (
    <div className="bg-[#0d121f] border border-white/10 rounded-2xl p-6">
      <div className="flex justify-between items-center gap-4">
        <div className="min-w-0">
          <h3 className="text-lg font-bold text-white uppercase">
            {vehicle.brand} {vehicle.model}
            {vehicle.series && <span className="ml-2 text-xs font-mono font-normal normal-case text-zinc-400">{vehicle.series}</span>}
          </h3>
          <p className="text-[10px] font-mono text-zinc-500 mt-1">
            {vehicle.engine_family} · {vehicle.engine_cc} · {vehicle.model_years} · {vehicle.fuel_type} {vehicle.transmission_type}
          </p>
          {reason && <p className="text-[10px] font-mono text-amber-300 mt-2">{reason}</p>}
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {selected && <span className="text-[10px] font-mono text-blue-400 uppercase tracking-wider">Selected</span>}
          <button
            type="button"
            onClick={onToggle}
            className="text-rose-500 text-xs font-mono font-bold uppercase hover:text-rose-400 transition-colors"
          >
            {toggleLabel}
          </button>
        </div>
      </div>

      {!open && shownHits.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 border-t border-white/10 pt-5 mt-5">
          {shownHits.map(h => <PartCard key={hitKey(h)} part={h.part} hit={h} elsewhere={Boolean(reason)} />)}
        </div>
      )}
      {open && (
        <div className="border-t border-white/10 pt-5 mt-5 space-y-5">
          {allParts.length > 0 && (
            <div className="space-y-3">
              <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-500">In the catalogue</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {allParts.map(p => <PartCard key={p.oem_part_number} part={p} hit={hitByOem.get(p.oem_part_number)} elsewhere={Boolean(reason)} />)}
              </div>
            </div>
          )}
          {needs.length > 0 && (
            <div className="space-y-3">
              <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-500">
                Parts this car needs <span className="normal-case tracking-normal text-zinc-600">· part numbers not added yet</span>
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {needs.map(n => (
                  <PartCard
                    key={n.key}
                    part={{ part_name: n.label, oem_part_number: '', price_inr: 0 }}
                    hit={needHits.get(n.key)}
                    note={n.note}
                    elsewhere={Boolean(reason)}
                  />
                ))}
              </div>
            </div>
          )}
          {allParts.length === 0 && needs.length === 0 && (
            <p className="text-xs font-mono text-zinc-500">No parts in this category for this vehicle.</p>
          )}
          {listed === 0 && (
            <p className="text-[10px] font-mono text-zinc-600 leading-relaxed">
              Vehicle details are reference data. Confirm the exact variant (VIN or registration) before ordering any part.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [fitment, setFitment] = useState<Vehicle | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const [selBrand, setSelBrand] = useState('');
  const [selModel, setSelModel] = useState('');
  const [selYear, setSelYear] = useState('');
  const [selEngine, setSelEngine] = useState('');
  const [limit, setLimit] = useState(PAGE_SIZE);

  const hasActiveQuery = Boolean(
    query.trim().length > 0 ||
    selBrand ||
    selModel ||
    selYear ||
    selEngine ||
    fitment !== null
  );

  const categories = ['All', 'Engine', 'Braking', 'Suspension', 'Body & Lighting', 'Electrical', 'Cooling & HVAC'];
  const brands = useMemo(() => Array.from(new Set(catalog.map(v => v.brand))).sort(byText), []);
  const models = useMemo(
    () => (selBrand ? Array.from(new Set(catalog.filter(v => v.brand === selBrand).map(v => v.model))).sort(byText) : []),
    [selBrand],
  );
  const years = useMemo(
    () =>
      selBrand && selModel
        ? Array.from(new Set(catalog.filter(v => v.brand === selBrand && v.model === selModel).map(v => v.model_years))).sort(byText)
        : [],
    [selBrand, selModel],
  );
  const engines = useMemo(
    () =>
      selBrand && selModel && selYear
        ? catalog.filter(v => v.brand === selBrand && v.model === selModel && v.model_years === selYear)
        : [],
    [selBrand, selModel, selYear],
  );

  const handleSelectVehicle = (vehicle: Vehicle) => {
    if (fitment?.id === vehicle.id) unlockSearch();
    else {
      setFitment(vehicle);
      setExpanded({ [vehicle.id]: true });
      setSelBrand(vehicle.brand);
      setSelModel(vehicle.model);
      setSelYear(vehicle.model_years);
      setSelEngine(vehicle.id);
    }
  };

  const unlockSearch = () => {
    setFitment(null);
    setSelBrand('');
    setSelModel('');
    setSelYear('');
    setSelEngine('');
    setQuery('');
    setExpanded({});
    setActiveCategory('All');
  };

  // The smart engine reads the typed text; the Exact Fitment dropdowns lock the vehicle.
  const outcome = useMemo(
    () =>
      hasActiveQuery
        ? searchCatalog(catalog, query, {
            brand: selBrand || undefined,
            model: selModel || undefined,
            year: selYear || undefined,
            engineId: selEngine || undefined,
          })
        : null,
    [hasActiveQuery, query, selBrand, selModel, selYear, selEngine],
  );

  // Parts the catalogue lists are sorted by name; "needed" parts carry their own category.
  // A new search or filter starts again from the first page.
  useEffect(() => setLimit(PAGE_SIZE), [outcome, activeCategory]);

  const inCategory = (partName: string, category?: string) =>
    activeCategory === 'All' || (category ?? (categorizePart(partName) as string)) === activeCategory;

  // For part searches, a vehicle only stays listed if some matched part is in the chosen category.
  const visibleResults = (outcome?.results ?? []).filter(
    r => !outcome?.partSearch || r.partHits.some(h => inCategory(h.part.part_name, h.need?.category)),
  );
  const visibleAlso = (outcome?.also ?? []).filter(
    r => r.partHits.length === 0 || r.partHits.some(h => inCategory(h.part.part_name, h.need?.category)),
  );
  const understood = outcome && query.trim() ? describeInterpretation(outcome.interpretation) : [];
  const exactCount = outcome
    ? outcome.partSearch
      ? outcome.results.reduce((n, r) => n + r.partHits.filter(h => h.tier === 'exact').length, 0)
      : outcome.results.length
    : 0;

  // Default: open the vehicle when it is the only result of a vehicle search.
  const isOpen = (r: { vehicle: Vehicle; partHits: PartHit[] }) =>
    expanded[r.vehicle.id] ?? (!outcome?.partSearch && visibleResults.length === 1 && r.partHits.length === 0);
  const toggle = (r: { vehicle: Vehicle; partHits: PartHit[] }) =>
    setExpanded(prev => ({ ...prev, [r.vehicle.id]: !isOpen(r) }));

  const handleAnalyze = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!hasActiveQuery) return;
    // Results already filter live as the user types; on submit just bring them into view.
    requestAnimationFrame(() => {
      document.getElementById('vira-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  return (
    <div className="vira-page selection:bg-blue-500/30">

      {/* ════════════════════════════════════════════════════════════
          TOP NAVBAR
      ════════════════════════════════════════════════════════════ */}
      <header className="vira-nav">
        <span className="vira-brand">Vira Intelligence</span>
        <nav className="vira-nav-actions" aria-label="Account">
          <a href="#" className="vira-nav-link">Login</a>
          <button type="button" className="vira-btn-outline">
            Get started
            <span className="vira-dot" aria-hidden="true" />
          </button>
        </nav>
      </header>

      {/* ════════════════════════════════════════════════════════════
          HERO — editorial text left, engine sculpture bleeding off the right
      ════════════════════════════════════════════════════════════ */}
      <main className="vira-main">
        <section className={`vira-hero${hasActiveQuery ? ' vira-hero--active' : ''}`}>
          <HeroSwoosh />

          {/* ── LEFT: Editorial copy ── */}
          <div className="vira-hero-copy">
            <h1 className="vira-h1">
              <span>Vira Intelligence</span>
              <span>Solutions. Advanced.</span>
              <span>Reliable.</span>
            </h1>

            <p className="vira-lede">
              Engineering the future with state-of-the-art mechanical systems. Our patented designs ensure efficiency and longevity in every component.
            </p>

            {/* Single search bar */}
            <form className="vira-search" onSubmit={handleAnalyze} autoComplete="off">
              <label className="vira-field">
                <span className="vira-field-icon" aria-hidden="true">
                  AI
                  <svg className="vira-field-spark" width="9" height="9" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2l2 7 7 3-7 3-2 7-2-7-7-3 7-3z" />
                  </svg>
                </span>
                <span className="vira-sr-only">Mechanical part ID or need</span>
                <input
                  type="text"
                  name="q"
                  placeholder="Enter your specific mech part ID or need..."
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                />
              </label>
              <button className="vira-btn-solid" type="submit">
                Analyze Mech Data
              </button>
            </form>

            {/* Compact fitment selector row */}
            <div className="vira-fitment">
              <span className="vira-fitment-label">Exact Fitment →</span>
              <select
                className="vira-select"
                aria-label="Brand"
                value={selBrand}
                onChange={e => { setSelBrand(e.target.value); setSelModel(''); setSelYear(''); setSelEngine(''); }}
              >
                <option value="">Brand</option>
                {brands.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
              <select
                className="vira-select"
                aria-label="Model"
                value={selModel}
                disabled={!selBrand}
                onChange={e => { setSelModel(e.target.value); setSelYear(''); setSelEngine(''); }}
              >
                <option value="">Model</option>
                {models.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
              <select
                className="vira-select"
                aria-label="Year"
                value={selYear}
                disabled={!selModel}
                onChange={e => { setSelYear(e.target.value); setSelEngine(''); }}
              >
                <option value="">Year</option>
                {years.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
              <select
                className="vira-select"
                aria-label="Engine"
                value={selEngine}
                disabled={!selYear}
                onChange={e => setSelEngine(e.target.value)}
              >
                <option value="">Engine</option>
                {engines.map((eng) => (
                  <option key={eng.id} value={eng.id}>
                    {eng.engine_family} · {eng.engine_cc} · {eng.fuel_type} {eng.transmission_type}
                  </option>
                ))}
              </select>
              {(selBrand || selModel || selYear || selEngine) && (
                <button
                  type="button"
                  onClick={() => { setSelBrand(''); setSelModel(''); setSelYear(''); setSelEngine(''); }}
                  className="vira-link-btn"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* ── RIGHT: engine render, bleeds off the edge and tucks behind the quote panel ── */}
          <div className="vira-hero-visual">
            <img
              className="vira-engine"
              src="/engine.webp"
              width={1017}
              height={955}
              alt="Illuminated engine on a display pedestal"
              draggable={false}
            />
          </div>
        </section>

        {/* ══ RESULTS — only when active query, no duplicate search bar ══ */}
        {hasActiveQuery && (
          <section id="vira-results" className="vira-results mt-10 space-y-6 pb-12">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div className="min-w-0">
                <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-500 mb-1">Active Query</p>
                <p className="text-sm text-zinc-300 font-mono break-words">
                  {query.trim() ? `"${query.trim()}"` : [selBrand, selModel, selYear].filter(Boolean).join(' · ') || 'Search Results'}
                </p>
              </div>
              <button onClick={unlockSearch} className="text-zinc-500 hover:text-white font-mono text-xs uppercase underline transition-colors shrink-0">
                Clear Search
              </button>
            </div>

            {outcome && (
              <div className="space-y-3" aria-live="polite">
                {understood.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-500">Understood as</span>
                    {understood.map(c => (
                      <span
                        key={c.label}
                        className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-[11px] font-mono text-zinc-200"
                      >
                        <span className="text-zinc-500">{c.label}</span> {c.value}
                      </span>
                    ))}
                  </div>
                )}

                <p
                  className={`text-xs font-mono font-bold uppercase tracking-wider ${
                    outcome.status === 'exact' ? 'text-emerald-400' : outcome.status === 'closest' ? 'text-amber-300' : 'text-zinc-400'
                  }`}
                >
                  {outcome.status === 'exact' &&
                    `${exactCount} exact ${outcome.partSearch ? (exactCount === 1 ? 'part match' : 'part matches') : exactCount === 1 ? 'vehicle' : 'vehicles'}`}
                  {outcome.status === 'closest' && 'Closest matches, not an exact fit'}
                  {outcome.status === 'none' && 'No match in the catalogue'}
                </p>

                {outcome.notes.length > 0 && (
                  <div
                    className={`rounded-xl border px-4 py-3 text-xs font-mono leading-relaxed space-y-1 ${
                      outcome.status === 'exact'
                        ? 'border-blue-400/20 bg-blue-400/5 text-blue-100'
                        : 'border-amber-400/20 bg-amber-400/5 text-amber-100'
                    }`}
                  >
                    {outcome.notes.map((n, i) => <p key={i}>{n}</p>)}
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-lg font-mono text-[10px] font-bold uppercase whitespace-nowrap transition-all border ${
                    activeCategory === cat
                      ? 'bg-rose-600 border-rose-500 text-white'
                      : 'bg-[#0d121f] border-white/10 text-zinc-400 hover:border-white/20'
                  }`}
                >
                  {cat}
                </button>
              ))}
              {(selBrand || selModel || selYear || selEngine || query.trim()) && (
                <button
                  onClick={() => { setActiveCategory('All'); setSelBrand(''); setSelModel(''); setSelYear(''); setSelEngine(''); setQuery(''); setFitment(null); setExpanded({}); }}
                  className="ml-auto text-zinc-500 hover:text-zinc-300 text-xs font-mono underline transition-colors shrink-0"
                >
                  Reset Filters
                </button>
              )}
            </div>

            <div className="grid gap-4">
              {visibleResults.length === 0 && visibleAlso.length === 0 ? (
                <div className="py-14 px-6 text-center bg-[#0d121f] border border-white/10 rounded-2xl text-zinc-400 font-mono text-sm space-y-2">
                  <p>
                    {outcome && outcome.results.length > 0
                      ? 'Nothing in this category. Try “All”.'
                      : 'We could not find that in the catalogue.'}
                  </p>
                  {outcome?.suggestions.map((s, i) => <p key={i} className="text-xs text-zinc-500">{s}</p>)}
                </div>
              ) : (
                visibleResults.slice(0, limit).map(r => (
                  <VehicleCard
                    key={r.vehicle.id}
                    vehicle={r.vehicle}
                    hits={r.partHits}
                    open={isOpen(r)}
                    selected={fitment?.id === r.vehicle.id}
                    onToggle={() => toggle(r)}
                    inCategory={inCategory}
                  />
                ))
              )}
            </div>

            {visibleResults.length > limit && (
              <button
                type="button"
                onClick={() => setLimit(n => n + PAGE_SIZE)}
                className="w-full py-3 rounded-xl border border-white/10 bg-[#0d121f] text-xs font-mono font-bold uppercase tracking-wider text-zinc-300 hover:border-white/20 transition-colors"
              >
                Show {Math.min(PAGE_SIZE, visibleResults.length - limit)} more · {visibleResults.length - limit} not shown
              </button>
            )}

            {visibleAlso.length > 0 && (
              <div className="space-y-4">
                <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-500">
                  {visibleResults.length > 0 ? 'Also in the catalogue' : 'You may be looking for'}
                </p>
                <div className="grid gap-4">
                  {visibleAlso.map(r => (
                    <VehicleCard
                      key={`also-${r.vehicle.id}`}
                      vehicle={r.vehicle}
                      hits={r.partHits}
                      reason={r.reason}
                      open={isOpen(r)}
                      selected={false}
                      onToggle={() => toggle(r)}
                      inCategory={inCategory}
                    />
                  ))}
                </div>
              </div>
            )}

            {outcome && outcome.status !== 'empty' && (
              <p className="text-[10px] font-mono text-zinc-600 leading-relaxed">
                Vira catalogue: {CATALOG_STATS.vehicles.toLocaleString()} vehicles from {CATALOG_STATS.brands} brands, with {CATALOG_STATS.parts} part
                numbers on {CATALOG_STATS.withParts} of them. Vehicle details are reference data; confirm the exact variant before
                ordering. Part numbers and prices appear only where they are stored in the catalogue. Anything marked “not added yet” is
                a part the car uses, with no number on file.
              </p>
            )}
          </section>
        )}
      </main>

      {/* ════════════════════════════════════════════════════════════
          BOTTOM QUOTE PANEL — wide dark rounded banner, matching the mockup
      ════════════════════════════════════════════════════════════ */}
      <footer className="vira-panel">
        <blockquote className="vira-quote">
          &ldquo;Precision OEM fitment and instant diagnostics&mdash;built for real workshop speed.&rdquo;
        </blockquote>
        <p className="vira-cite">
          &mdash; Dhanesh Sheth, Founder &amp; Managing Director, Vira Auto, Vasai
        </p>
        <h2 className="vira-tagline">
          <span className="vira-rule" aria-hidden="true" />
          <span className="vira-tagline-text">The exact service your car needs.</span>
          <span className="vira-rule" aria-hidden="true" />
        </h2>
      </footer>
    </div>
  );
}
