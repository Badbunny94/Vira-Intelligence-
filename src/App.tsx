import React, { useState, useMemo } from 'react';
import AiAgentWidget from './components/AiAgentWidget';
import AIPartsAssistant from './components/AIPartsAssistant';
import TelemetryBackground from './components/TelemetryBackground';
import SplashIntro from './components/SplashIntro';
import { partsDatabase, Vehicle, VehiclePart } from './data/partsDatabase';
import { categorizePart, inferPosition } from './utils/smartPartsSearch';

export default function App() {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [fitment, setFitment] = useState<Vehicle | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Cascading selector state
  const [selBrand, setSelBrand] = useState('');
  const [selModel, setSelModel] = useState('');
  const [selYear, setSelYear] = useState('');
  const [selEngine, setSelEngine] = useState('');

  // Browse full catalog override flag
  const [browseAll, setBrowseAll] = useState(false);

  const categories: string[] = ['All', 'Engine', 'Brakes', 'Suspension', 'Body & Lighting', 'Electrical & Sensors', 'Cooling & HVAC', 'General'];

  // Check if user has engaged any search/filter or explicitly requested catalog browse
  const hasActiveQuery = Boolean(
    query.trim().length > 0 ||
    selBrand ||
    selModel ||
    selYear ||
    selEngine ||
    fitment !== null ||
    browseAll
  );

  // Available options derived from database and current selections
  const brands = useMemo(() => Array.from(new Set(partsDatabase.map(v => v.brand))), []);

  const models = useMemo(() => {
    if (!selBrand) return [];
    return Array.from(new Set(partsDatabase.filter(v => v.brand === selBrand).map(v => v.model)));
  }, [selBrand]);

  const years = useMemo(() => {
    if (!selBrand || !selModel) return [];
    return Array.from(new Set(partsDatabase.filter(v => v.brand === selBrand && v.model === selModel).map(v => v.model_years)));
  }, [selBrand, selModel]);

  const engines = useMemo(() => {
    if (!selBrand || !selModel || !selYear) return [];
    return partsDatabase.filter(v => v.brand === selBrand && v.model === selModel && v.model_years === selYear);
  }, [selBrand, selModel, selYear]);

  // Lock or switch to a specific vehicle
  const handleSelectVehicle = (vehicle: Vehicle) => {
    if (fitment?.id === vehicle.id) {
      unlockVehicle();
    } else {
      setFitment(vehicle);
      setExpandedId(vehicle.id);
      setSelBrand(vehicle.brand);
      setSelModel(vehicle.model);
      setSelYear(vehicle.model_years);
      setSelEngine(vehicle.id);
    }
  };

  // Completely reset vehicle selection & dropdowns
  const unlockVehicle = () => {
    setFitment(null);
    setSelBrand('');
    setSelModel('');
    setSelYear('');
    setSelEngine('');
    setQuery('');
    setBrowseAll(false);
    setExpandedId(null);
  };

  // Dropdown Handlers - cleanly update state and override prior lock
  const handleBrandChange = (brand: string) => {
    setSelBrand(brand);
    setSelModel('');
    setSelYear('');
    setSelEngine('');
    setFitment(null);
  };

  const handleModelChange = (model: string) => {
    setSelModel(model);
    setSelYear('');
    setSelEngine('');
    setFitment(null);
  };

  const handleYearChange = (year: string) => {
    setSelYear(year);
    setSelEngine('');
    setFitment(null);
  };

  const handleEngineChange = (engineId: string) => {
    setSelEngine(engineId);
    if (engineId) {
      const found = partsDatabase.find(v => v.id === engineId);
      if (found) {
        setFitment(found);
        setExpandedId(found.id);
      }
    } else {
      setFitment(null);
    }
  };

  // Filtered vehicles stream
  const filteredResults = useMemo(() => {
    if (!hasActiveQuery) return [];

    if (fitment && selEngine === fitment.id) {
      return [fitment];
    }

    let results = partsDatabase;

    if (selBrand) results = results.filter(v => v.brand === selBrand);
    if (selModel) results = results.filter(v => v.model === selModel);
    if (selYear) results = results.filter(v => v.model_years === selYear);
    if (selEngine) results = results.filter(v => v.id === selEngine);

    if (query.trim()) {
      const q = query.toLowerCase().trim();
      results = results.filter(v =>
        v.model.toLowerCase().includes(q) ||
        v.brand.toLowerCase().includes(q) ||
        v.series.toLowerCase().includes(q) ||
        v.engine_family.toLowerCase().includes(q) ||
        v.parts.some(p =>
          p.part_name.toLowerCase().includes(q) ||
          p.oem_part_number.toLowerCase().includes(q)
        )
      );
    }

    return results;
  }, [hasActiveQuery, query, fitment, selBrand, selModel, selYear, selEngine]);

  return (
    <div className="relative min-h-screen bg-[#050507] text-slate-100 font-sans selection:bg-rose-500/30">
      <SplashIntro />
      <TelemetryBackground />

      <main className="relative z-10 min-h-screen flex flex-col p-4 sm:p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
        {/* Top Header & Active Fitment Status */}
        <header className="bg-zinc-900/90 border border-white/10 rounded-3xl p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold uppercase tracking-tight text-white font-mono flex items-center gap-3">
              <span className="w-8 h-8 bg-rose-600 rounded-lg flex items-center justify-center text-sm shadow-lg shadow-rose-900/40">V</span>
              Vira Intelligence
            </h1>
            <p className="text-[10px] text-zinc-500 font-mono mt-1 uppercase tracking-widest">Global Vehicles Telemetry Hub [2010 - 2026]</p>
          </div>

          {fitment ? (
            <div className="bg-rose-500/10 border border-rose-500/40 px-4 py-2.5 rounded-2xl flex items-center gap-4 animate-in fade-in slide-in-from-right-4">
              <div className="flex flex-col">
                <span className="text-[10px] text-rose-400 font-mono font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
                  FITMENT LOCKED
                </span>
                <span className="text-xs text-white font-mono font-bold uppercase">{fitment.brand} {fitment.model}</span>
              </div>
              <div className="h-8 w-[1px] bg-white/10" />
              <div className="flex flex-col">
                <span className="text-[10px] text-zinc-500 font-mono uppercase">Engine</span>
                <span className="text-[10px] text-zinc-300 font-mono uppercase">{fitment.engine_cc} {fitment.fuel_type}</span>
              </div>
              <button
                onClick={unlockVehicle}
                className="ml-2 px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white font-mono text-[10px] font-bold uppercase transition-all border border-rose-500/30 flex items-center gap-1"
                title="Unlock / Reset Vehicle Selection"
              >
                <span>✕</span> UNLOCK
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3.5 py-2 rounded-full text-[10px] font-mono font-medium bg-emerald-500/5 text-emerald-400 border border-emerald-500/20">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                SYSTEM READY — SEARCH OR FILTER
              </div>
              {!browseAll && (
                <button
                  onClick={() => setBrowseAll(true)}
                  className="px-3.5 py-2 rounded-full text-[10px] font-mono font-bold bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 uppercase transition-all hover:border-white/20"
                >
                  Browse Full Catalog ({partsDatabase.length})
                </button>
              )}
            </div>
          )}
        </header>

        {/* Cascading Precision Vehicle Selector Dropdowns */}
        <section className="bg-zinc-900/90 border border-white/10 rounded-3xl p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-mono text-zinc-400 uppercase ml-1 font-bold">1. Brand</label>
            <select
              value={selBrand}
              onChange={(e) => handleBrandChange(e.target.value)}
              className="w-full bg-black/60 border border-white/10 rounded-xl p-3 text-xs font-mono text-white outline-none focus:border-rose-500 transition-colors cursor-pointer"
            >
              <option value="">ALL BRANDS</option>
              {brands.map(b => <option key={b} value={b}>{b.toUpperCase()}</option>)}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-mono text-zinc-400 uppercase ml-1 font-bold">2. Model</label>
            <select
              value={selModel}
              disabled={!selBrand}
              onChange={(e) => handleModelChange(e.target.value)}
              className="w-full bg-black/60 border border-white/10 rounded-xl p-3 text-xs font-mono text-white outline-none focus:border-rose-500 transition-colors disabled:opacity-40 cursor-pointer"
            >
              <option value="">ALL MODELS</option>
              {models.map(m => <option key={m} value={m}>{m.toUpperCase()}</option>)}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-mono text-zinc-400 uppercase ml-1 font-bold">3. Series / Year</label>
            <select
              value={selYear}
              disabled={!selModel}
              onChange={(e) => handleYearChange(e.target.value)}
              className="w-full bg-black/60 border border-white/10 rounded-xl p-3 text-xs font-mono text-white outline-none focus:border-rose-500 transition-colors disabled:opacity-40 cursor-pointer"
            >
              <option value="">ALL YEARS</option>
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-mono text-zinc-400 uppercase ml-1 font-bold">4. Engine / Fuel</label>
            <select
              value={selEngine}
              disabled={!selYear}
              onChange={(e) => handleEngineChange(e.target.value)}
              className="w-full bg-black/60 border border-white/10 rounded-xl p-3 text-xs font-mono text-white outline-none focus:border-rose-500 transition-colors disabled:opacity-40 cursor-pointer"
            >
              <option value="">ALL ENGINES</option>
              {engines.map(v => <option key={v.id} value={v.id}>{v.engine_cc} {v.fuel_type.toUpperCase()} ({v.engine_family})</option>)}
            </select>
          </div>
        </section>

        {/* AI Parts Assistant & Direct Search Input */}
        <section className="bg-zinc-900/90 border border-white/10 rounded-3xl p-6 space-y-6">
          <AIPartsAssistant onFitmentSelect={handleSelectVehicle} />
          <div className="relative">
            <input
              type="text"
              placeholder="Search parts by name, OEM number, or assembly..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-black/60 border border-white/10 rounded-2xl py-4 pl-12 pr-10 text-white font-mono text-sm placeholder-zinc-500 outline-none focus:border-rose-500 transition-all"
            />
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 text-sm">🔍</span>
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white font-mono text-xs"
              >
                ✕
              </button>
            )}
          </div>
        </section>

        {/* Interactive Workshop Services Section (Rendered when no active query/filter) */}
        {!hasActiveQuery ? (
          <section className="bg-zinc-900/90 border border-white/10 rounded-3xl p-6 space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h2 className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-rose-400 flex items-center gap-2">
                  <span>🛠️</span> INTERACTIVE WORKSHOP SERVICES
                </h2>
                <p className="text-[11px] text-zinc-400 font-mono mt-1">Select a vehicle above or search parts to view live OEM telemetry.</p>
              </div>
              <button
                onClick={() => setBrowseAll(true)}
                className="self-start sm:self-auto px-4 py-2 rounded-xl bg-white/5 hover:bg-rose-600/20 text-zinc-300 hover:text-rose-300 border border-white/10 hover:border-rose-500/40 text-[10px] font-mono font-bold uppercase transition-all flex items-center gap-2"
              >
                <span>🚗</span> Browse All Vehicles ({partsDatabase.length})
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-zinc-950 p-5 rounded-2xl border border-white/5 space-y-3 hover:border-rose-500/30 transition-all group">
                <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-lg group-hover:scale-110 transition-transform">
                  🛠️
                </div>
                <h3 className="text-xs font-mono font-bold text-white uppercase">Service Planner</h3>
                <p className="text-[10px] text-zinc-400 font-mono leading-relaxed">
                  Preventive OEM service interval schedule & fluid change specifications.
                </p>
                <div className="pt-2">
                  <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider bg-white/5 px-2 py-1 rounded border border-white/5">
                    MODULE READY
                  </span>
                </div>
              </div>

              <div className="bg-zinc-950 p-5 rounded-2xl border border-white/5 space-y-3 hover:border-rose-500/30 transition-all group">
                <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-lg group-hover:scale-110 transition-transform">
                  ⚡
                </div>
                <h3 className="text-xs font-mono font-bold text-white uppercase">ECU & CAN Scanner</h3>
                <p className="text-[10px] text-zinc-400 font-mono leading-relaxed">
                  Real-time OBD-II fault code reference & sensor telemetry analyzer.
                </p>
                <div className="pt-2">
                  <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider bg-white/5 px-2 py-1 rounded border border-white/5">
                    MODULE READY
                  </span>
                </div>
              </div>

              <div className="bg-zinc-950 p-5 rounded-2xl border border-white/5 space-y-3 hover:border-rose-500/30 transition-all group">
                <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-lg group-hover:scale-110 transition-transform">
                  🔍
                </div>
                <h3 className="text-xs font-mono font-bold text-white uppercase">VIN Fitment Decoder</h3>
                <p className="text-[10px] text-zinc-400 font-mono leading-relaxed">
                  Match 17-digit VIN numbers to exact OEM factory assembly numbers.
                </p>
                <div className="pt-2">
                  <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider bg-white/5 px-2 py-1 rounded border border-white/5">
                    MODULE READY
                  </span>
                </div>
              </div>

              <div className="bg-zinc-950 p-5 rounded-2xl border border-white/5 space-y-3 hover:border-rose-500/30 transition-all group">
                <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-lg group-hover:scale-110 transition-transform">
                  📋
                </div>
                <h3 className="text-xs font-mono font-bold text-white uppercase">Job Card System</h3>
                <p className="text-[10px] text-zinc-400 font-mono leading-relaxed">
                  Generate customer repair estimates, parts invoices, and service logs.
                </p>
                <div className="pt-2">
                  <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider bg-white/5 px-2 py-1 rounded border border-white/5">
                    MODULE READY
                  </span>
                </div>
              </div>
            </div>
          </section>
        ) : (
          /* Category Tabs & Vehicle Cards Grid (Rendered when active query/filter) */
          <section className="space-y-6 animate-in fade-in">
            <div className="flex items-center justify-between gap-4">
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide flex-1">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-5 py-2.5 rounded-xl font-mono text-[10px] font-bold uppercase whitespace-nowrap transition-all border ${activeCategory === cat ? 'bg-rose-600 border-rose-500 text-white shadow-lg shadow-rose-900/20' : 'bg-zinc-900 border-white/10 text-zinc-400 hover:border-white/20 hover:text-zinc-200'}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <button
                onClick={unlockVehicle}
                className="px-3.5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white border border-white/10 text-[10px] font-mono font-bold uppercase transition-all whitespace-nowrap"
                title="Clear all filters & return to workspace"
              >
                Reset Stream
              </button>
            </div>

            <div className="grid gap-4">
              {filteredResults.length > 0 ? filteredResults.map((vehicle: Vehicle) => {
                const isLocked = fitment?.id === vehicle.id;
                const isExpanded = expandedId === vehicle.id || isLocked;

                // Filter parts by category and query
                const matchingParts = vehicle.parts.filter(p => {
                  const matchesCat = activeCategory === 'All' || (categorizePart(p.part_name) as string) === activeCategory;
                  if (!matchesCat) return false;

                  if (query.trim()) {
                    const q = query.toLowerCase().trim();
                    return p.part_name.toLowerCase().includes(q) || p.oem_part_number.toLowerCase().includes(q);
                  }
                  return true;
                });

                return (
                  <div
                    key={vehicle.id}
                    className={`bg-zinc-900/90 border rounded-3xl overflow-hidden transition-all ${isLocked ? 'border-rose-500/60 ring-1 ring-rose-500/40 shadow-xl shadow-rose-950/20' : 'border-white/10 hover:border-white/20'}`}
                  >
                    <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div
                        onClick={() => {
                          if (isLocked) {
                            setExpandedId(expandedId === vehicle.id ? null : vehicle.id);
                          } else {
                            handleSelectVehicle(vehicle);
                          }
                        }}
                        className="cursor-pointer group flex-1"
                      >
                        <div className="flex items-center gap-3">
                          <h3 className="text-lg font-bold font-mono text-white uppercase group-hover:text-rose-400 transition-colors">
                            {vehicle.brand} {vehicle.model}
                          </h3>
                          <span className="text-[10px] bg-white/5 border border-white/10 px-2.5 py-0.5 rounded-md text-zinc-300 font-mono font-medium">
                            {vehicle.model_years}
                          </span>
                          {isLocked && (
                            <span className="text-[9px] bg-rose-500/20 text-rose-400 border border-rose-500/40 px-2 py-0.5 rounded font-mono font-bold uppercase">
                              ACTIVE FITMENT
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] font-mono text-zinc-400 mt-1 uppercase tracking-wider">
                          {vehicle.engine_cc} {vehicle.fuel_type} • {vehicle.engine_family} • {vehicle.transmission_type}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleSelectVehicle(vehicle)}
                          className={`text-[10px] px-5 py-2.5 rounded-xl font-mono font-bold uppercase transition-all border ${isLocked ? 'bg-rose-600 border-rose-500 text-white shadow-lg shadow-rose-900/30' : 'bg-white/5 border-white/10 text-zinc-300 hover:bg-rose-600 hover:border-rose-500 hover:text-white'}`}
                        >
                          {isLocked ? '✓ LOCKED' : 'SELECT VEHICLE'}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="px-6 pb-6 border-t border-white/10 bg-black/40">
                        <div className="pt-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                          {matchingParts.map((p: VehiclePart, i: number) => {
                            const position = inferPosition(p.part_name);
                            return (
                              <div key={i} className="bg-zinc-950 p-4 rounded-2xl border border-white/10 hover:border-rose-500/40 transition-colors group relative overflow-hidden flex flex-col justify-between">
                                <div>
                                  <div className="flex justify-between items-start mb-3">
                                    <div className="flex flex-col">
                                      <span className="text-[10px] font-mono text-rose-400/80 uppercase font-bold mb-1">
                                        {categorizePart(p.part_name)}
                                      </span>
                                      <h4 className="text-xs font-bold font-mono text-white leading-tight uppercase">
                                        {p.part_name}
                                      </h4>
                                    </div>
                                    <span className="text-rose-400 font-bold font-mono text-sm">
                                      ₹{p.price_inr.toLocaleString()}
                                    </span>
                                  </div>

                                  <div className="flex flex-wrap gap-2 mb-4">
                                    <span className={`text-[9px] font-mono px-2 py-0.5 rounded border ${position === 'Universal' ? 'bg-zinc-900 border-white/10 text-zinc-400' : 'bg-rose-500/10 border-rose-500/30 text-rose-300 font-bold'}`}>
                                      {position}
                                    </span>
                                    <span className="text-[9px] font-mono px-2 py-0.5 rounded border bg-white/5 border-white/10 text-zinc-300">
                                      {vehicle.transmission_type}
                                    </span>
                                  </div>
                                </div>

                                <div className="flex items-center justify-between bg-black/60 border border-white/10 rounded-xl p-2.5 mt-2">
                                  <div className="flex flex-col">
                                    <span className="text-[8px] text-zinc-500 font-mono uppercase">OEM PART NO.</span>
                                    <span className="text-[10px] text-zinc-200 font-mono font-bold tracking-wider">{p.oem_part_number}</span>
                                  </div>
                                  <button
                                    onClick={() => navigator.clipboard.writeText(p.oem_part_number)}
                                    className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-rose-600 border border-white/10 hover:border-rose-500 text-zinc-300 hover:text-white font-mono text-[9px] font-bold transition-all flex items-center gap-1"
                                    title="Copy OEM Part Number"
                                  >
                                    <span>📋</span> COPY
                                  </button>
                                </div>
                              </div>
                            );
                          })}

                          {matchingParts.length === 0 && (
                            <div className="col-span-full py-10 flex flex-col items-center justify-center text-zinc-500 font-mono border-2 border-dashed border-white/10 rounded-2xl">
                              <span className="text-xl mb-1">🚫</span>
                              <p className="text-xs uppercase tracking-widest">No parts found matching query/category filter</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              }) : (
                <div className="bg-zinc-900/90 border border-white/10 rounded-3xl p-16 flex flex-col items-center justify-center text-center">
                  <span className="text-4xl mb-4">🛸</span>
                  <h3 className="text-xl font-bold font-mono text-white mb-2 uppercase">NO MATCHING VEHICLES FOUND</h3>
                  <p className="text-zinc-400 font-mono text-xs max-w-sm">No vehicles match the selected brand/model/year filter combination.</p>
                  <button
                    onClick={unlockVehicle}
                    className="mt-6 px-6 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-mono text-[10px] font-bold uppercase rounded-xl transition-all shadow-lg shadow-rose-950/40"
                  >
                    Reset Vehicle Filters
                  </button>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Footer */}
        <footer className="mt-auto pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 text-zinc-500 font-mono text-[10px] uppercase tracking-widest">
          <div className="flex items-center gap-6">
            <span>© 2026 Vira Intelligence</span>
            <div className="h-4 w-[1px] bg-white/10" />
            <span>Database v4.2.0-OEM</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
            <span>SECURE ENCRYPTED STREAM</span>
          </div>
        </footer>
      </main>
    </div>
  );
}