import React, { useState, useEffect, useMemo } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';
import AiAgentWidget from './components/AiAgentWidget';
import AIPartsAssistant from './components/AIPartsAssistant';
import TelemetryBackground from './components/TelemetryBackground';
import SplashIntro from './components/SplashIntro';
import { partsDatabase, Vehicle, VehiclePart } from './data/partsDatabase';
import { categorizePart, inferPosition } from './utils/smartPartsSearch';
import { PartCategory } from './types/parts';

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

  const categories: string[] = ['All', 'Engine', 'Brakes', 'Suspension', 'Body & Lighting', 'Electrical & Sensors', 'Cooling & HVAC', 'General'];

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

  const handleFitmentLock = (vehicle: Vehicle) => {
    setFitment(vehicle);
    setExpandedId(vehicle.id);
    // Sync selectors
    setSelBrand(vehicle.brand);
    setSelModel(vehicle.model);
    setSelYear(vehicle.model_years);
    setSelEngine(vehicle.id);
  };

  const filteredResults = useMemo(() => {
    if (fitment) return [fitment];

    let results = partsDatabase;
    if (selBrand) results = results.filter(v => v.brand === selBrand);
    if (selModel) results = results.filter(v => v.model === selModel);
    if (selYear) results = results.filter(v => v.model_years === selYear);
    if (selEngine) results = results.filter(v => v.id === selEngine);

    if (query) {
      const q = query.toLowerCase();
      results = results.filter(v =>
        v.model.toLowerCase().includes(q) ||
        v.brand.toLowerCase().includes(q) ||
        v.parts.some(p => p.part_name.toLowerCase().includes(q) || p.oem_part_number.toLowerCase().includes(q))
      );
    }

    return results;
  }, [query, fitment, selBrand, selModel, selYear, selEngine]);

  return (
    <div className="relative min-h-screen bg-[#050507] text-slate-100 font-sans selection:bg-rose-500/30">
      <SplashIntro />
      <TelemetryBackground />

      <main className="relative z-10 min-h-screen flex flex-col p-4 sm:p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
        <header className="bg-zinc-900/90 border border-white/10 rounded-3xl p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold uppercase tracking-tight text-white font-mono flex items-center gap-3">
              <span className="w-8 h-8 bg-rose-600 rounded-lg flex items-center justify-center text-sm">V</span>
              Vira Intelligence
            </h1>
            <p className="text-[10px] text-zinc-500 font-mono mt-1 uppercase tracking-widest">OEM Parts Browsing & Fitment System</p>
          </div>

          {fitment ? (
            <div className="bg-rose-500/10 border border-rose-500/30 px-4 py-2 rounded-2xl flex items-center gap-4 animate-in fade-in slide-in-from-right-4">
              <div className="flex flex-col">
                <span className="text-[10px] text-rose-400 font-mono font-bold uppercase">FITMENT LOCKED</span>
                <span className="text-xs text-white font-mono font-bold uppercase">{fitment.brand} {fitment.model}</span>
              </div>
              <div className="h-8 w-[1px] bg-white/10" />
              <div className="flex flex-col">
                <span className="text-[10px] text-zinc-500 font-mono uppercase">Engine</span>
                <span className="text-[10px] text-zinc-300 font-mono uppercase">{fitment.engine_cc} {fitment.fuel_type}</span>
              </div>
              <button onClick={() => setFitment(null)} className="ml-2 w-6 h-6 rounded-full bg-white/5 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 transition-colors">✕</button>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-mono font-medium bg-emerald-500/5 text-emerald-400/80 border border-emerald-500/10">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              CORE TELEMETRY STREAM ONLINE
            </div>
          )}
        </header>

        {/* Precision Vehicle Selector */}
        {!fitment && (
          <section className="bg-zinc-900/90 border border-white/10 rounded-3xl p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-zinc-500 uppercase ml-1">Brand</label>
              <select value={selBrand} onChange={(e) => {setSelBrand(e.target.value); setSelModel(''); setSelYear(''); setSelEngine('');}} className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-xs font-mono outline-none focus:border-rose-500 transition-colors">
                <option value="">SELECT BRAND</option>
                {brands.map(b => <option key={b} value={b}>{b.toUpperCase()}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-zinc-500 uppercase ml-1">Model</label>
              <select value={selModel} disabled={!selBrand} onChange={(e) => {setSelModel(e.target.value); setSelYear(''); setSelEngine('');}} className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-xs font-mono outline-none focus:border-rose-500 transition-colors disabled:opacity-50">
                <option value="">SELECT MODEL</option>
                {models.map(m => <option key={m} value={m}>{m.toUpperCase()}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-zinc-500 uppercase ml-1">Series / Year</label>
              <select value={selYear} disabled={!selModel} onChange={(e) => {setSelYear(e.target.value); setSelEngine('');}} className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-xs font-mono outline-none focus:border-rose-500 transition-colors disabled:opacity-50">
                <option value="">SELECT YEAR</option>
                {years.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-zinc-500 uppercase ml-1">Engine / Fuel</label>
              <select value={selEngine} disabled={!selYear} onChange={(e) => setSelEngine(e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-xs font-mono outline-none focus:border-rose-500 transition-colors disabled:opacity-50">
                <option value="">SELECT ENGINE</option>
                {engines.map(v => <option key={v.id} value={v.id}>{v.engine_cc} {v.fuel_type.toUpperCase()} ({v.engine_family})</option>)}
              </select>
            </div>
          </section>
        )}

        <section className="bg-zinc-900/90 border border-white/10 rounded-3xl p-6 space-y-6">
          <AIPartsAssistant onFitmentSelect={handleFitmentLock} />
          <div className="relative">
            <input
              type="text"
              placeholder="Search by part name, OEM number, or assembly..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 pl-12 pr-5 text-white font-mono text-sm placeholder-zinc-600 outline-none focus:border-rose-500 transition-all"
            />
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600">🔍</span>
          </div>
        </section>

        <section className="space-y-6">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-5 py-2.5 rounded-xl font-mono text-[10px] font-bold uppercase whitespace-nowrap transition-all border ${activeCategory === cat ? 'bg-rose-600 border-rose-500 text-white shadow-lg shadow-rose-900/20' : 'bg-zinc-900 border-white/5 text-zinc-500 hover:border-white/10 hover:text-zinc-300'}`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid gap-4">
            {filteredResults.length > 0 ? filteredResults.map((vehicle: Vehicle) => (
              <div key={vehicle.id} className="bg-zinc-900/90 border border-white/10 rounded-3xl overflow-hidden transition-all hover:border-white/20">
                <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div onClick={() => setExpandedId(expandedId === vehicle.id ? null : vehicle.id)} className="cursor-pointer group">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-bold font-mono text-white uppercase group-hover:text-rose-400 transition-colors">{vehicle.brand} {vehicle.model}</h3>
                      <span className="text-[10px] bg-white/5 border border-white/10 px-2 py-0.5 rounded text-zinc-400 font-mono">{vehicle.model_years}</span>
                    </div>
                    <p className="text-[10px] font-mono text-zinc-500 mt-1 uppercase tracking-wider">
                      {vehicle.engine_cc} {vehicle.fuel_type} • {vehicle.engine_family} • {vehicle.transmission_type}
                    </p>
                  </div>
                  {!fitment && (
                    <button onClick={() => handleFitmentLock(vehicle)} className="bg-white/5 border border-white/10 text-zinc-400 text-[10px] px-6 py-2.5 rounded-xl font-mono font-bold uppercase hover:bg-rose-600 hover:border-rose-500 hover:text-white transition-all">LOCK CONFIG</button>
                  )}
                </div>

                {(expandedId === vehicle.id || fitment?.id === vehicle.id) && (
                  <div className="px-6 pb-6 border-t border-white/5 bg-black/20">
                    <div className="pt-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                      {vehicle.parts.filter(p => activeCategory === 'All' || (categorizePart(p.part_name) as string) === activeCategory).map((p: VehiclePart, i: number) => {
                        const position = inferPosition(p.part_name);
                        return (
                          <div key={i} className="bg-zinc-950 p-4 rounded-2xl border border-white/5 hover:border-rose-500/30 transition-colors group relative overflow-hidden">
                            <div className="flex justify-between items-start mb-3">
                              <div className="flex flex-col">
                                <span className="text-[10px] font-mono text-zinc-500 uppercase mb-1">{categorizePart(p.part_name)}</span>
                                <h4 className="text-xs font-bold font-mono text-white leading-tight uppercase">{p.part_name}</h4>
                              </div>
                              <span className="text-rose-400 font-bold font-mono text-sm">₹{p.price_inr.toLocaleString()}</span>
                            </div>

                            <div className="flex flex-wrap gap-2 mb-4">
                              <span className={`text-[9px] font-mono px-2 py-0.5 rounded border ${position === 'Universal' ? 'bg-zinc-900 border-white/5 text-zinc-500' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'}`}>
                                {position}
                              </span>
                              <span className="text-[9px] font-mono px-2 py-0.5 rounded border bg-white/5 border-white/5 text-zinc-400">
                                {vehicle.transmission_type}
                              </span>
                            </div>

                            <div className="flex items-center justify-between bg-black/40 border border-white/5 rounded-xl p-2.5">
                              <div className="flex flex-col">
                                <span className="text-[8px] text-zinc-600 font-mono uppercase">OEM PART NO.</span>
                                <span className="text-[10px] text-zinc-300 font-mono tracking-wider">{p.oem_part_number}</span>
                              </div>
                              <button
                                onClick={() => navigator.clipboard.writeText(p.oem_part_number)}
                                className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-zinc-500 hover:text-white hover:bg-rose-600 transition-all"
                                title="Copy OEM Number"
                              >
                                📋
                              </button>
                            </div>

                            {/* Fitment Note Placeholder */}
                            {i % 3 === 0 && (
                              <div className="mt-3 flex items-start gap-2 bg-rose-500/5 border border-rose-500/10 rounded-lg p-2">
                                <span className="text-[10px]">⚠️</span>
                                <span className="text-[9px] text-rose-400/80 font-mono leading-tight">Verify chassis number for exact 2022+ compatibility.</span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                      {vehicle.parts.filter(p => activeCategory === 'All' || (categorizePart(p.part_name) as string) === activeCategory).length === 0 && (
                        <div className="col-span-full py-12 flex flex-col items-center justify-center text-zinc-600 font-mono border-2 border-dashed border-white/5 rounded-3xl">
                          <span className="text-2xl mb-2">🚫</span>
                          <p className="text-xs uppercase tracking-widest">No parts found in {activeCategory} category</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )) : (
              <div className="bg-zinc-900/90 border border-white/10 rounded-3xl p-20 flex flex-col items-center justify-center text-center">
                <span className="text-4xl mb-4">🛸</span>
                <h3 className="text-xl font-bold font-mono text-white mb-2">TELEMETRY LOST</h3>
                <p className="text-zinc-500 font-mono text-xs max-w-xs">No matching vehicle configurations found. Try adjusting filters or use the AI Assistant for fallback lookups.</p>
                <button onClick={() => {setSelBrand(''); setSelModel(''); setSelYear(''); setSelEngine(''); setQuery('');}} className="mt-6 text-rose-400 font-mono text-[10px] font-bold uppercase border-b border-rose-500/30 pb-0.5 hover:text-rose-300 transition-colors">Reset Stream</button>
              </div>
            )}
          </div>
        </section>

        <section className="mt-auto pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4 text-zinc-600 font-mono text-[10px] uppercase tracking-widest">
          <div className="flex items-center gap-6">
            <span>© 2026 Vira Intelligence</span>
            <div className="h-4 w-[1px] bg-white/5" />
            <span>Database v4.2.0-OEM</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-pulse" />
            <span>SECURE ENCRYPTED STREAM</span>
          </div>
        </section>
      </main>
    </div>
  );
}