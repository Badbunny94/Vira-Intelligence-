import React, { useState, useMemo } from 'react';
import EngineDiagnosticVisual from './components/EngineDiagnosticVisual';
import AIPartsAssistant from './components/AIPartsAssistant';
import { partsDatabase, Vehicle } from './data/partsDatabase';
import { categorizePart } from './utils/smartPartsSearch';

export default function App() {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [fitment, setFitment] = useState<Vehicle | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [selBrand, setSelBrand] = useState('');
  const [selModel, setSelModel] = useState('');
  const [selYear, setSelYear] = useState('');
  const [selEngine, setSelEngine] = useState('');

  // Only active when there is an actual non-empty search / filter choice
  const hasActiveQuery = Boolean(
    query.trim().length > 0 ||
    selBrand ||
    selModel ||
    selYear ||
    selEngine ||
    fitment !== null
  );

  const categories = ['All', 'Engine', 'Braking', 'Suspension', 'Body & Lighting', 'Electrical', 'Cooling & HVAC'];
  const brands = useMemo(() => Array.from(new Set(partsDatabase.map(v => v.brand))), []);
  const models = useMemo(
    () => (selBrand ? Array.from(new Set(partsDatabase.filter(v => v.brand === selBrand).map(v => v.model))) : []),
    [selBrand],
  );
  const years = useMemo(
    () =>
      selBrand && selModel
        ? Array.from(new Set(partsDatabase.filter(v => v.brand === selBrand && v.model === selModel).map(v => v.model_years)))
        : [],
    [selBrand, selModel],
  );
  const engines = useMemo(
    () =>
      selBrand && selModel && selYear
        ? partsDatabase.filter(v => v.brand === selBrand && v.model === selModel && v.model_years === selYear)
        : [],
    [selBrand, selModel, selYear],
  );

  const handleSelectVehicle = (vehicle: Vehicle) => {
    if (fitment?.id === vehicle.id) unlockSearch();
    else {
      setFitment(vehicle);
      setExpandedId(vehicle.id);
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
    setExpandedId(null);
    setActiveCategory('All');
  };

  const filteredResults = useMemo(() => {
    if (!hasActiveQuery) return [];
    if (fitment && selEngine === fitment.id) return [fitment];
    let results = partsDatabase;
    if (selBrand) results = results.filter(v => v.brand === selBrand);
    if (selModel) results = results.filter(v => v.model === selModel);
    if (selYear) results = results.filter(v => v.model_years === selYear);
    if (selEngine) results = results.filter(v => v.id === selEngine);
    if (query.trim()) {
      const q = query.toLowerCase().trim();
      results = results.filter(
        v =>
          v.model.toLowerCase().includes(q) ||
          v.brand.toLowerCase().includes(q) ||
          v.parts.some(p => p.part_name.toLowerCase().includes(q) || p.oem_part_number.toLowerCase().includes(q)),
      );
    }
    return results;
  }, [hasActiveQuery, query, fitment, selBrand, selModel, selYear, selEngine]);

  // Build active query summary text for the results header
  const querySummary = (() => {
    const parts: string[] = [];
    if (selBrand) parts.push(selBrand);
    if (selModel) parts.push(selModel);
    if (selYear) parts.push(selYear);
    if (selEngine) parts.push('Engine');
    if (query.trim()) parts.push(`"${query.trim()}"`);
    return parts.join(' · ') || 'Search Results';
  })();

  return (
    <div className="min-h-screen bg-[#07090f] text-slate-100 font-sans selection:bg-blue-500/30 flex flex-col">

      {/* ═══════════════════════════════════════════════════════════
          TOP NAVBAR
      ═══════════════════════════════════════════════════════════ */}
      <nav className="w-full border-b border-white/10 bg-[#07090f]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
          {/* Left: Logo badge with shimmer + nav links */}
          <div className="flex items-center gap-8">
            {/* White pill logo badge */}
            <div className="bg-white text-black font-bold px-3.5 py-1.5 rounded-md flex items-center gap-2 shadow-lg">
              <span className="shimmer-text text-sm tracking-wide">VIRA INTELLIGENCE</span>
            </div>
            {/* Muted nav links */}
            <div className="hidden md:flex items-center gap-6 font-mono text-xs uppercase tracking-wider text-zinc-400">
              <a href="#" className="hover:text-white transition-colors duration-200">Parts Catalog</a>
              <a href="#" className="hover:text-white transition-colors duration-200">Diagnostics</a>
              <a href="#" className="hover:text-white transition-colors duration-200">Fitment Lock</a>
              <a href="#" className="hover:text-white transition-colors duration-200">Vira Auto</a>
            </div>
          </div>

          {/* Right: Workshop Login + Get Started */}
          <div className="flex items-center gap-6 font-mono text-xs uppercase text-zinc-400">
            <a href="#" className="text-zinc-300 hover:text-white transition-colors duration-200">Workshop Login</a>
            <button className="border border-white/25 bg-white/5 text-white hover:bg-white/10 px-4 py-1.5 rounded-full flex items-center gap-2 transition-all duration-200">
              Get Started
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </nav>

      {/* ═══════════════════════════════════════════════════════════
          HERO SECTION — editorial layout, always visible
      ═══════════════════════════════════════════════════════════ */}
      <main className="flex-1 max-w-7xl mx-auto px-8 w-full">
        <div className="grid md:grid-cols-2 gap-12 lg:gap-16 items-center py-16 min-h-[65vh]">

          {/* ─── LEFT COLUMN ─── */}
          <div className="max-w-xl space-y-0">
            {/* Clean white H1 */}
            <h1 className="text-5xl md:text-6xl font-semibold tracking-tight text-white leading-[1.08]">
              Precision OEM Parts.<br />
              Engine Diagnostics.<br />
              <span className="text-zinc-400">Guaranteed.</span>
            </h1>

            {/* Muted slate-gray paragraph */}
            <p className="text-zinc-400 text-base leading-relaxed mt-5 max-w-md">
              Instant vehicle fitment locking, OEM part numbers, and real-time diagnostic intelligence engineered for modern workshops.
            </p>

            {/* Single Unified Search Bar */}
            <div className="mt-8 flex items-center gap-2">
              <div className="relative flex-1">
                {/* Small AI badge on the left */}
                <div className="absolute left-3 top-1/2 -translate-y-1/2">
                  <span className="text-[9px] font-mono font-bold text-blue-400 bg-blue-500/10 border border-blue-500/30 px-1.5 py-0.5 rounded">AI</span>
                </div>
                <input
                  type="text"
                  placeholder="Enter car brand, model, year, CC or OEM part..."
                  className="w-full bg-[#0b0f19] border border-white/15 text-white placeholder-zinc-500 h-12 pl-14 pr-4 rounded-lg text-sm outline-none focus:border-blue-500/60 transition-colors font-mono"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                />
              </div>
              <button
                className="bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-medium h-12 px-5 rounded-lg flex items-center gap-2 transition-colors whitespace-nowrap"
                onClick={() => {}}
              >
                Search Parts
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            {/* Compact dark dropdown row underneath */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono uppercase text-zinc-500 tracking-widest shrink-0">Exact Fitment →</span>
              <select
                className="bg-[#0b0f19] border border-white/10 text-zinc-300 text-xs rounded-md px-3 py-2 outline-none focus:border-blue-500/50 cursor-pointer"
                value={selBrand}
                onChange={e => { setSelBrand(e.target.value); setSelModel(''); setSelYear(''); setSelEngine(''); }}
              >
                <option value="">Brand</option>
                {brands.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
              <select
                className="bg-[#0b0f19] border border-white/10 text-zinc-300 text-xs rounded-md px-3 py-2 outline-none focus:border-blue-500/50 cursor-pointer disabled:opacity-40"
                value={selModel}
                disabled={!selBrand}
                onChange={e => { setSelModel(e.target.value); setSelYear(''); setSelEngine(''); }}
              >
                <option value="">Model</option>
                {models.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
              <select
                className="bg-[#0b0f19] border border-white/10 text-zinc-300 text-xs rounded-md px-3 py-2 outline-none focus:border-blue-500/50 cursor-pointer disabled:opacity-40"
                value={selYear}
                disabled={!selModel}
                onChange={e => { setSelYear(e.target.value); setSelEngine(''); }}
              >
                <option value="">Year</option>
                {years.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
              <select
                className="bg-[#0b0f19] border border-white/10 text-zinc-300 text-xs rounded-md px-3 py-2 outline-none focus:border-blue-500/50 cursor-pointer disabled:opacity-40"
                value={selEngine}
                disabled={!selYear}
                onChange={e => setSelEngine(e.target.value)}
              >
                <option value="">Engine</option>
                {engines.map((eng) => (
                  <option key={eng.id} value={eng.id}>
                    {eng.engine_family}
                  </option>
                ))}
              </select>
              {(selBrand || selModel || selYear || selEngine) && (
                <button
                  onClick={() => { setSelBrand(''); setSelModel(''); setSelYear(''); setSelEngine(''); }}
                  className="ml-auto text-zinc-500 hover:text-zinc-300 text-xs font-mono underline transition-colors"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* ─── RIGHT COLUMN: Borderless engine sculpture ─── */}
          <div className="hidden md:flex items-center justify-center">
            <EngineDiagnosticVisual />
          </div>
        </div>

        {/* Mobile: engine visual below hero */}
        <div className="md:hidden my-8">
          <EngineDiagnosticVisual />
        </div>

        {/* ═══════════════════════════════════════════════════════════
            RESULTS SECTION — only when real query is active
            (NO duplicate search box, NO old AI PARTS panel replacing hero)
        ═══════════════════════════════════════════════════════════ */}
        {hasActiveQuery && (
          <section className="mt-8 space-y-6 pb-12">
            {/* Results header with active filters + Clear Search button */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-500 mb-1">Active Query</p>
                <p className="text-sm text-zinc-300 font-mono">{querySummary}</p>
              </div>
              <button
                onClick={unlockSearch}
                className="text-zinc-500 hover:text-white font-mono text-xs uppercase underline transition-colors"
              >
                Clear Search
              </button>
            </div>

            {/* Category strip */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-lg font-mono text-[10px] font-bold uppercase whitespace-nowrap transition-all border ${
                    activeCategory === cat
                      ? 'bg-rose-600 border-rose-500 text-white'
                      : 'bg-[#0b0f19] border-white/10 text-zinc-400 hover:border-white/20'
                  }`}
                >
                  {cat}
                </button>
              ))}
              {(selBrand || selModel || selYear || selEngine || query.trim()) && (
                <button
                  onClick={() => { setActiveCategory('All'); setSelBrand(''); setSelModel(''); setSelYear(''); setSelEngine(''); setQuery(''); setFitment(null); setExpandedId(null); }}
                  className="ml-auto text-zinc-500 hover:text-zinc-300 text-xs font-mono underline transition-colors shrink-0"
                >
                  Reset Filters
                </button>
              )}
            </div>

            {/* Matching vehicles & OEM parts — dark #0b101b cards, NO bordered box around them */}
            <div className="grid gap-4">
              {filteredResults.length === 0 ? (
                <div className="text-center py-16 bg-[#0b101b] border border-white/10 rounded-2xl text-zinc-500 font-mono text-sm">
                  No matching vehicles or parts found for your query.
                </div>
              ) : (
                filteredResults.map(vehicle => (
                  <div key={vehicle.id} className="bg-[#0b101b] border border-white/10 rounded-2xl p-6">
                    <div className="flex justify-between items-center mb-5">
                      <div>
                        <h3 className="text-lg font-bold text-white uppercase font-jakarta">{vehicle.brand} {vehicle.model}</h3>
                        <p className="text-[10px] font-mono text-zinc-500 mt-1">
                          {vehicle.engine_family} · {vehicle.engine_cc} · {vehicle.model_years}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        {fitment?.id === vehicle.id && (
                          <span className="text-[10px] font-mono text-blue-400 uppercase tracking-wider">Selected</span>
                        )}
                        <button
                          onClick={() => setExpandedId(expandedId === vehicle.id ? null : vehicle.id)}
                          className="text-rose-500 text-xs font-mono font-bold uppercase hover:text-rose-400 transition-colors"
                        >
                          View Parts ↗
                        </button>
                      </div>
                    </div>
                    {expandedId === vehicle.id && (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 border-t border-white/10 pt-5">
                        {vehicle.parts
                          .filter(p => activeCategory === 'All' || (categorizePart(p.part_name) as string) === activeCategory)
                          .map((p, i) => (
                            <div key={i} className="bg-zinc-900/40 p-4 rounded-xl border border-white/5 space-y-2">
                              <div className="flex justify-between">
                                <h4 className="text-xs font-bold text-white uppercase">{p.part_name}</h4>
                                <span className="text-rose-500 font-mono text-xs">₹{p.price_inr.toLocaleString()}</span>
                              </div>
                              <div className="flex justify-between items-center text-[10px] text-zinc-500 font-mono">
                                <span>OEM: {p.oem_part_number}</span>
                                <button
                                  onClick={() => navigator.clipboard.writeText(p.oem_part_number)}
                                  className="hover:text-white transition-colors"
                                >
                                  COPY
                                </button>
                              </div>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>
        )}
      </main>

      {/* ═══════════════════════════════════════════════════════════
          BOTTOM ANCHORED CHARCOAL SHOWCASE CARD
      ═══════════════════════════════════════════════════════════ */}
      <footer className="border-t border-white/10 mt-10" style={{ background: '#16171d' }}>
        <div className="max-w-7xl mx-auto px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Quote + attribution (5 cols) */}
          <div className="lg:col-span-5 space-y-3">
            <p className="text-2xl md:text-3xl font-medium text-white tracking-tight font-jakarta leading-tight">
              &ldquo;Precision OEM fitment and instant diagnostics.&rdquo;
            </p>
            <p className="text-sm text-zinc-400">
              Dhanesh Sheth — Founder &amp; Managing Director, Vira Auto, Vasai
            </p>
          </div>

          {/* Right: 3 sleek dark inner tiles (7 cols) */}
          <div className="lg:col-span-7 grid grid-cols-3 gap-3">
            {[
              { title: 'OEM FITMENT LOCK', icon: '🔒' },
              { title: 'OBD-II DIAGNOSTICS', icon: '⚡' },
              { title: 'THE EXACT SERVICE YOUR CAR NEEDS.', icon: '✓' },
            ].map((tile, i) => (
              <div
                key={i}
                className="bg-[#1e2028] border border-white/10 rounded-xl p-4 text-center hover:border-white/20 transition-colors"
              >
                <div className="text-xl mb-2">{tile.icon}</div>
                <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-300 leading-snug">
                  {tile.title}
                </p>
              </div>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
