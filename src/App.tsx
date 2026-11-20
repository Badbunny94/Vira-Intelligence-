import React, { useState, useEffect, useMemo } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';
import AiAgentWidget from './components/AiAgentWidget';
import AIPartsAssistant from './components/AIPartsAssistant';
import TelemetryBackground from './components/TelemetryBackground';
import SplashIntro from './components/SplashIntro';
import { partsDatabase, Vehicle, VehiclePart } from './data/partsDatabase';
import { categorizePart } from './utils/smartPartsSearch';

export default function App() {
  const [query, setQuery] = useState('');
  const [filterBrand, setFilterBrand] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [fitment, setFitment] = useState<Vehicle | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const categories = ['All', 'Engine', 'Brakes', 'Suspension', 'Body & Lighting', 'Electrical', 'Cooling'];

  const filteredResults = useMemo(() => {
    let results = partsDatabase;

    // Fitment Lock
    if (fitment) {
      results = results.filter(v => v.id === fitment.id);
    } else if (filterBrand) {
      results = results.filter(v => v.brand === filterBrand);
    }

    if (query) {
      const q = query.toLowerCase();
      results = results.filter(v =>
        v.model.toLowerCase().includes(q) ||
        v.brand.toLowerCase().includes(q)
      );
    }

    return results;
  }, [query, filterBrand, fitment]);

  return (
    <div className="relative min-h-screen bg-[#050507] text-slate-100 font-sans selection:bg-rose-500/30">
      <SplashIntro />
      <TelemetryBackground />

      <main className="relative z-10 min-h-screen flex flex-col p-4 sm:p-6 md:p-8 space-y-8 max-w-7xl mx-auto">
        <header className="bg-zinc-900/90 border border-white/10 rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold uppercase tracking-tight text-white font-mono">Vira Intelligence</h1>
            <p className="text-xs text-zinc-400 font-mono mt-1 uppercase tracking-widest">Global Vehicles Telemetry Hub [2010 - 2026]</p>
          </div>
          {fitment ? (
            <div className="bg-rose-500/20 border border-rose-500/30 px-4 py-2 rounded-xl flex items-center gap-3">
              <span className="text-rose-400 font-mono text-xs font-bold uppercase">FITMENT LOCKED</span>
              <span className="text-white font-mono text-xs">{fitment.brand} {fitment.model} ({fitment.engine_cc})</span>
              <button onClick={() => setFitment(null)} className="text-zinc-400 hover:text-white">✕</button>
            </div>
          ) : (
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-mono font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>SYSTEM READY
            </span>
          )}
        </header>

        <section className="bg-zinc-900/90 border border-white/10 rounded-3xl p-6">
          <AIPartsAssistant onFitmentSelect={setFitment} />
          <input
            type="text"
            placeholder="Search parts, engines, OEM numbers..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 px-5 text-white font-mono text-sm placeholder-zinc-500 outline-none focus:border-rose-500 transition-all mt-6"
          />
        </section>

        <section className="space-y-4">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-xl font-mono text-xs uppercase transition-all ${activeCategory === cat ? 'bg-rose-600 text-white' : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800'}`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filteredResults.map((vehicle: Vehicle) => (
            <div key={vehicle.id} className="bg-zinc-900/90 border border-white/10 rounded-3xl overflow-hidden">
              <div className="p-6 flex items-center justify-between">
                <div onClick={() => setExpandedId(expandedId === vehicle.id ? null : vehicle.id)} className="cursor-pointer flex-1">
                  <h3 className="text-lg font-bold font-mono text-white uppercase">{vehicle.brand} {vehicle.model}</h3>
                  <p className="text-[10px] font-mono text-zinc-500">{vehicle.engine_cc} // {vehicle.fuel_type}</p>
                </div>
                <button onClick={() => setFitment(vehicle)} className="bg-white/10 text-xs px-4 py-2 rounded-xl font-mono hover:bg-rose-500/20">LOCK FITMENT</button>
              </div>
              {expandedId === vehicle.id && (
                <div className="p-6 border-t border-white/10 bg-black/30">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {vehicle.parts.filter(p => activeCategory === 'All' || categorizePart(p.part_name) === activeCategory).map((p: VehiclePart, i: number) => (
                      <div key={i} className="bg-zinc-950 p-4 rounded-xl border border-white/5 space-y-2">
                        <div className="flex justify-between">
                          <span className="text-xs font-mono">{p.part_name}</span>
                          <span className="text-rose-400 font-mono text-xs">₹{p.price_inr}</span>
                        </div>
                        <div className="flex justify-between items-center text-[10px] text-zinc-500 font-mono">
                          <span>OEM: {p.oem_part_number}</span>
                          <button onClick={() => navigator.clipboard.writeText(p.oem_part_number)} className="hover:text-white">COPY</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}