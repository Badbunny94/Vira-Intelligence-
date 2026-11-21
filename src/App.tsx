import React, { useState, useMemo } from 'react';
import EngineDiagnosticVisual from './components/EngineDiagnosticVisual';
import AiAgentWidget from './components/AiAgentWidget';
import AIPartsAssistant from './components/AIPartsAssistant';
import { partsDatabase, Vehicle, VehiclePart } from './data/partsDatabase';
import { categorizePart, inferPosition } from './utils/smartPartsSearch';

export default function App() {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [fitment, setFitment] = useState<Vehicle | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [selBrand, setSelBrand] = useState('');
  const [selModel, setSelModel] = useState('');
  const [selYear, setSelYear] = useState('');
  const [selEngine, setSelEngine] = useState('');
  const [browseAll, setBrowseAll] = useState(false);

  const hasActiveQuery = Boolean(query.trim().length > 0 || selBrand || selModel || selYear || selEngine || fitment !== null || browseAll);

  const categories = ['All', 'Engine', 'Braking', 'Suspension', 'Body & Lighting', 'Electrical', 'Cooling & HVAC'];
  const brands = useMemo(() => Array.from(new Set(partsDatabase.map(v => v.brand))), []);
  const models = useMemo(() => selBrand ? Array.from(new Set(partsDatabase.filter(v => v.brand === selBrand).map(v => v.model))) : [], [selBrand]);
  const years = useMemo(() => (selBrand && selModel) ? Array.from(new Set(partsDatabase.filter(v => v.brand === selBrand && v.model === selModel).map(v => v.model_years))) : [], [selBrand, selModel]);
  const engines = useMemo(() => (selBrand && selModel && selYear) ? partsDatabase.filter(v => v.brand === selBrand && v.model === selModel && v.model_years === selYear) : [], [selBrand, selModel, selYear]);

  const handleSelectVehicle = (vehicle: Vehicle) => {
    if (fitment?.id === vehicle.id) unlockVehicle();
    else {
      setFitment(vehicle);
      setExpandedId(vehicle.id);
      setSelBrand(vehicle.brand); setSelModel(vehicle.model); setSelYear(vehicle.model_years); setSelEngine(vehicle.id);
    }
  };

  const unlockVehicle = () => {
    setFitment(null); setSelBrand(''); setSelModel(''); setSelYear(''); setSelEngine(''); setQuery(''); setBrowseAll(false); setExpandedId(null);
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
      results = results.filter(v => v.model.toLowerCase().includes(q) || v.brand.toLowerCase().includes(q) || v.parts.some(p => p.part_name.toLowerCase().includes(q) || p.oem_part_number.toLowerCase().includes(q)));
    }
    return results;
  }, [hasActiveQuery, query, fitment, selBrand, selModel, selYear, selEngine]);

  return (
    <div className="min-h-screen bg-[#07090f] text-slate-100 font-sans selection:bg-rose-500/30">
      {/* Navigation */}
      <nav className="max-w-7xl mx-auto px-8 py-6 flex items-center justify-between">
        <div className="text-xl font-bold tracking-tight text-white uppercase italic flex items-center gap-2">
            <span className="w-6 h-6 bg-red-600 rounded-sm"></span> VIRA INTELLIGENCE
        </div>
        <div className="flex items-center gap-6 font-mono text-xs uppercase text-zinc-400">
            <a href="#" className="hover:text-white">Workshop Login</a>
            <button className="bg-white text-[#07090f] px-6 py-2 rounded-full font-bold hover:bg-zinc-200">Get Started</button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-8 py-12">
        {!hasActiveQuery ? (
          <div className="grid md:grid-cols-2 gap-16 items-center min-h-[60vh]">
            <div>
              <h1 className="font-serif text-7xl font-semibold leading-tight mb-6">VIRA INTELLIGENCE<br/>SOLUTIONS. ADVANCED.<br/>RELIABLE.</h1>
              <p className="text-lg text-zinc-400 mb-8 max-w-md font-sans">Precision OEM part fitment, engine diagnostics, and real-time vehicle intelligence engineered for modern automotive workshops.</p>

              <div className="bg-[#0d111a] border border-white/15 p-2 rounded-full flex items-center shadow-2xl">
                <input
                  type="text"
                  placeholder="Enter vehicle, model, year, CC or OEM part ID..."
                  className="bg-transparent flex-1 px-6 text-sm outline-none placeholder:text-zinc-600 font-mono"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <button className="bg-blue-600 text-white px-8 py-3 rounded-full font-mono text-xs font-bold uppercase hover:bg-blue-700">Analyze & Search</button>
              </div>
            </div>
            {/* Right: Mechanical Graphic (Placeholder for EngineDiagnosticVisual) */}
            <div className="relative w-full h-[400px] border border-white/5 rounded-3xl bg-[#0d1322]/50 flex items-center justify-center">
              <span className="text-zinc-700 font-mono text-sm">[Engine Diagnostic Visual]</span>
            </div>
          </div>
        ) : (
          <section className="bg-zinc-950 border border-white/10 rounded-2xl p-6 mb-8">
            <AIPartsAssistant onFitmentSelect={handleSelectVehicle} />
          </section>
        )}

        {/* Content area for active query results */}
        {hasActiveQuery && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex gap-2 overflow-x-auto pb-2">
                {categories.map(cat => (
                  <button key={cat} onClick={() => setActiveCategory(cat)} className={`px-5 py-2.5 rounded-xl font-mono text-[10px] font-bold uppercase whitespace-nowrap transition-all border ${activeCategory === cat ? 'bg-rose-600 border-rose-500 text-white' : 'bg-zinc-900 border-white/10 text-zinc-400 hover:border-white/20'}`}>
                    {cat}
                  </button>
                ))}
              </div>
              <button onClick={unlockVehicle} className="text-zinc-500 hover:text-white font-mono text-xs uppercase underline">Clear / Reset</button>
            </div>

            <div className="grid gap-4">
              {filteredResults.map(vehicle => (
                <div key={vehicle.id} className="bg-[#0c0d12] border border-white/10 rounded-2xl p-6">
                   <div className="flex justify-between items-center mb-6">
                      <h3 className="text-lg font-bold text-white uppercase">{vehicle.brand} {vehicle.model}</h3>
                      <button onClick={() => setExpandedId(expandedId === vehicle.id ? null : vehicle.id)} className="text-rose-500 text-xs font-mono font-bold uppercase hover:text-rose-400">View Parts ↗</button>
                   </div>
                   {expandedId === vehicle.id && (
                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 border-t border-white/10 pt-6">
                       {vehicle.parts.filter(p => activeCategory === 'All' || (categorizePart(p.part_name) as string) === activeCategory).map((p, i) => (
                         <div key={i} className="bg-zinc-900 p-4 rounded-xl border border-white/5 space-y-2">
                           <div className="flex justify-between">
                             <h4 className="text-xs font-bold text-white uppercase">{p.part_name}</h4>
                             <span className="text-rose-500 font-mono text-xs">₹{p.price_inr.toLocaleString()}</span>
                           </div>
                           <div className="flex justify-between items-center text-[10px] text-zinc-500 font-mono">
                             <span>OEM: {p.oem_part_number}</span>
                             <button onClick={() => navigator.clipboard.writeText(p.oem_part_number)} className="hover:text-white">COPY</button>
                           </div>
                         </div>
                       ))}
                     </div>
                   )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer Quote */}
        {hasActiveQuery && (
          <footer className="mt-16 bg-[#14161d] border border-white/10 rounded-t-3xl p-8 text-center space-y-4">
            <p className="font-serif text-xl italic text-zinc-300">"Precision OEM fitment and instant diagnostics—built for real workshop speed."</p>
            <p className="text-[10px] text-zinc-500 font-mono uppercase">— Dhanesh Sheth, Founder & Managing Director, Vira Auto, Vasai</p>
            <div className="border-t border-white/10 pt-4 w-64 mx-auto">
              <p className="text-[12px] font-bold tracking-[0.2em] text-white uppercase">THE EXACT SERVICE YOUR CAR NEEDS.</p>
            </div>
          </footer>
        )}
      </main>
    </div>
  );
}