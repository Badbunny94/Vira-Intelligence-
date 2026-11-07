import React, { useState, useEffect } from 'react';
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './firebase';
import AiAgentWidget from './components/AiAgentWidget';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loadingUser, setLoadingUser] = useState(true);

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Inline Accordion State
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [expandedDetails, setExpandedDetails] = useState<Record<number, any>>({});
  const [loadingDetails, setLoadingDetails] = useState<Record<number, boolean>>({});

  // Live telemetry HUD metrics
  const [rpm, setRpm] = useState(5350);
  const [temp, setTemp] = useState(91.2);
  const [pressure, setPressure] = useState(2.5);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoadingUser(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setRpm(Math.floor(5200 + Math.random() * 350));
      setTemp(Number((91 + Math.random() * 1.5).toFixed(1)));
      setPressure(Number((2.5 + (Math.random() * 0.1 - 0.05)).toFixed(2)));
    }, 1200);
    return () => clearInterval(timer);
  }, []);

  // Auto-load catalog on mount
  useEffect(() => {
    let cancelled = false;
    const loadCatalog = async () => {
      try {
        const res = await fetch('/api/vehicles?limit=100');
        const data = await res.json();
        if (!cancelled) {
          const items = Array.isArray(data) ? data : (data.data || data.results || []);
          setResults(items);
        }
      } catch (err) {
        console.error('Catalog auto-load failed:', err);
      }
    };
    loadCatalog();
    return () => { cancelled = true; };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const endpoint = query ? `/api/vehicles?query=${encodeURIComponent(query)}` : '/api/vehicles?limit=100';
      const res = await fetch(endpoint);
      const data = await res.json();
      const items = Array.isArray(data) ? data : (data.data || data.results || []);
      setResults(items);
    } catch (err) {
      console.error('Search execution failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleAccordion = async (id: number) => {
    if (expandedId === id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(id);

    if (!expandedDetails[id]) {
      setLoadingDetails(prev => ({ ...prev, [id]: true }));
      try {
        const res = await fetch(`/api/vehicles/${id}`);
        const data = await res.json();
        setExpandedDetails(prev => ({ ...prev, [id]: data }));
      } catch (err) {
        console.error(`Failed to fetch details for vehicle ${id}:`, err);
      } finally {
        setLoadingDetails(prev => ({ ...prev, [id]: false }));
      }
    }
  };

  if (loadingUser) {
    return (
      <div className="min-h-screen bg-[#08080C] text-[#C5F432] flex flex-col items-center justify-center font-mono tracking-widest gap-4 px-4">
        <div className="w-12 h-12 border-2 border-zinc-800 border-t-[#C5F432] rounded-full animate-spin"></div>
        INITIALIZING VIRA TELEMETRY CORE...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#08080C] flex items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#C5F432]/5 rounded-full blur-[120px] pointer-events-none"></div>
        <form onSubmit={handleLogin} className="relative z-10 bg-zinc-950/80 backdrop-blur-md border border-zinc-800/80 border-t-4 border-t-[#C5F432] p-6 sm:p-8 rounded-2xl w-full max-w-md flex flex-col gap-5 shadow-2xl">
          <div>
            <div className="text-[10px] font-mono text-[#C5F432] tracking-[0.25em] mb-2">// SECURE GATEWAY //</div>
            <h2 className="text-white font-mono text-xl sm:text-2xl font-black tracking-wider">VIRA ACCESS</h2>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs font-mono text-zinc-400 tracking-wider">OPERATOR EMAIL</label>
            <input
              type="email"
              placeholder="operator@vira.telemetry"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="p-4 rounded-xl bg-zinc-900/90 border border-zinc-800 text-white font-mono text-sm outline-none focus:border-[#C5F432] transition-colors"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs font-mono text-zinc-400 tracking-wider">ACCESS KEY</label>
            <input
              type="password"
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="p-4 rounded-xl bg-zinc-900/90 border border-zinc-800 text-white font-mono text-sm outline-none focus:border-[#C5F432] transition-colors"
            />
          </div>
          <button type="submit" className="mt-2 p-4 bg-[#C5F432] text-[#08080C] border-none rounded-xl font-mono font-black tracking-widest text-xs cursor-pointer shadow-[0_0_25px_rgba(197,244,50,0.35)] hover:bg-[#d4f855] transition-all">
            AUTHENTICATE SYSTEM
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#08080C] text-zinc-100 font-sans px-4 sm:px-6 lg:px-8 py-6 flex flex-col box-border relative overflow-x-hidden">
      {/* Ambient Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-[#C5F432]/5 rounded-full blur-[140px] pointer-events-none hidden lg:block"></div>

      {/* Header */}
      <header className="relative z-10 bg-zinc-950/80 backdrop-blur-md border border-zinc-800/80 border-l-4 border-l-[#C5F432] rounded-2xl p-4 sm:p-6 mb-6 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 shadow-2xl max-w-5xl mx-auto w-full">
        <div className="flex items-center gap-3 sm:gap-5">
          <div className="w-3 h-3 rounded-full bg-[#C5F432] shadow-[0_0_15px_#C5F432] animate-pulse"></div>
          <div>
            <div className="flex items-center gap-2 sm:gap-3">
              <h1 className="m-0 text-xl sm:text-2xl font-black font-mono tracking-wider text-white">
                VIRA INTELLIGENCE
              </h1>
              <span className="text-[10px] px-2 py-0.5 bg-zinc-900 border border-zinc-800 text-[#C5F432] rounded font-mono font-semibold whitespace-nowrap">
                CORE v2.5
              </span>
            </div>
            <p className="m-0 text-xs font-mono text-zinc-400 tracking-widest mt-1 hidden sm:block">
              MIDNIGHT & LIME MOTORSPORT TELEMETRY DECK
            </p>
          </div>
        </div>

        {/* HUD Metrics & Disconnect */}
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-center sm:justify-end w-full">
          <div className="bg-zinc-900/80 border border-zinc-800/80 rounded-xl px-3 sm:px-4 py-2 text-center min-w-[70px] sm:min-w-[80px] flex-1 sm:flex-initial">
            <div className="text-[9px] sm:text-[10px] font-mono text-zinc-400">RPM</div>
            <div className="text-sm sm:text-base font-mono font-bold text-[#C5F432]">{rpm}</div>
          </div>
          <div className="bg-zinc-900/80 border border-zinc-800/80 rounded-xl px-3 sm:px-4 py-2 text-center min-w-[70px] sm:min-w-[80px] flex-1 sm:flex-initial">
            <div className="text-[9px] sm:text-[10px] font-mono text-zinc-400">OIL TEMP</div>
            <div className="text-sm sm:text-base font-mono font-bold text-[#C5F432]">{temp}°C</div>
          </div>
          <div className="bg-zinc-900/80 border border-zinc-800/80 rounded-xl px-3 sm:px-4 py-2 text-center min-w-[70px] sm:min-w-[80px] flex-1 sm:flex-initial">
            <div className="text-[9px] sm:text-[10px] font-mono text-zinc-400">PRESS</div>
            <div className="text-sm sm:text-base font-mono font-bold text-emerald-400">{pressure} BAR</div>
          </div>
          <button
            onClick={() => signOut(auth)}
            className="h-10 sm:h-11 px-3 sm:px-5 bg-zinc-900 border border-zinc-800 text-zinc-400 rounded-xl font-mono text-xs font-bold cursor-pointer hover:text-[#08080C] hover:bg-[#C5F432] hover:border-[#C5F432] transition-all whitespace-nowrap"
          >
            DISCONNECT
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="relative z-10 flex-1 bg-zinc-950/70 backdrop-blur-md border border-zinc-800/80 rounded-2xl p-4 sm:p-6 flex flex-col gap-5 sm:gap-7 shadow-2xl max-w-5xl mx-auto w-full">
        {/* Search Query Console */}
        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4 sm:p-6">
          <label className="block text-xs font-mono text-zinc-400 tracking-widest mb-3 uppercase">
            // Chassis & ECU Catalog Query Terminal
          </label>
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-stretch sm:items-center">
            <div className="relative flex-1 min-w-0">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-mono text-xs text-zinc-500">SEARCH://</span>
              <input
                type="text"
                placeholder="Enter model name, brand, or catalog keyword (e.g., Alto, Swift, Creta, Brezza)..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full bg-zinc-950/90 border border-zinc-800/80 rounded-xl py-3.5 pl-22 pr-4 text-white font-mono text-sm outline-none focus:border-[#C5F432] transition-colors box-border"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:min-w-[160px] h-12 bg-[#C5F432] text-[#08080C] border border-[#C5F432] rounded-xl px-4 sm:px-6 font-mono font-black text-xs cursor-pointer tracking-wider shadow-[0_0_20px_rgba(197,244,50,0.3)] hover:bg-[#d4f855] transition-all whitespace-nowrap"
            >
              {loading ? 'QUERYING...' : 'EXECUTE QUERY'}
            </button>
          </form>
        </div>

        {/* Results Stream with Inline Accordion */}
        {results.length === 0 ? (
          <div className="flex-1 border border-dashed border-zinc-800 rounded-xl flex flex-col items-center justify-center p-8 sm:p-16 bg-zinc-900/30 min-h-[350px] gap-4">
            <div className="w-11 h-11 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center font-mono text-sm text-zinc-500">00</div>
            <p className="text-zinc-500 font-mono text-xs tracking-widest uppercase m-0 text-center">
              No telemetry records initialized. Execute query above to load database stream.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3 sm:gap-4">
            {results.map((item) => {
              const isExpanded = expandedId === item.id;
              const details = expandedDetails[item.id];
              const isLoadingDetail = loadingDetails[item.id];

              return (
                <React.Fragment key={item.id}>
                  {/* Vehicle Card Header */}
                  <div
                    onClick={() => toggleAccordion(item.id)}
                    className={`bg-zinc-900/70 p-4 sm:p-5 cursor-pointer flex flex-col sm:flex-row sm:justify-between sm:items-center transition-all hover:bg-zinc-900/90 rounded-xl border border-zinc-800/80 ${isExpanded ? 'border-b-[#C5F432]/50 bg-zinc-900/90' : ''}`}
                  >
                    <div className="w-full mb-3 sm:mb-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="m-0 text-base sm:text-lg font-mono font-bold text-white tracking-wide truncate">
                          {item.name || `${item.manufacturer_name || ''} ${item.model_name || ''}`}
                        </h3>
                        <span className="text-[9px] px-2 py-0.5 bg-zinc-950 border border-zinc-800 text-[#C5F432] rounded font-mono whitespace-nowrap shrink-0">
                          ID: {item.id}
                        </span>
                        {item.manufacturer_name && (
                          <span className="text-[9px] px-2 py-0.5 bg-zinc-950 border border-zinc-800 text-cyan-400 rounded font-mono whitespace-nowrap shrink-0">
                            {item.manufacturer_name}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-3 sm:gap-6 text-xs font-mono text-zinc-400 mt-2">
                        <span>TRIM: <strong className="text-white">{item.trim_level || 'N/A'}</strong></span>
                        <span>YEAR RANGE: <strong className="text-white">{item.start_year} - {item.end_year || 'PRESENT'}</strong></span>
                        <span>FUEL/TRANS: <strong className="text-white">{item.fuel_type} / {item.transmission_type}</strong></span>
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto justify-end mt-3 sm:mt-0">
                      <span className={`text-xs font-mono px-3 sm:px-4 py-2 rounded-lg font-bold transition-all w-full sm:w-auto text-center ${isExpanded ? 'bg-[#C5F432] text-[#08080C]' : 'bg-[#C5F432]/10 text-[#C5F432] border border-[#C5F432]/30'}`}>
                        {isExpanded ? 'CLOSE TELEMETRY ▲' : 'INSPECT TELEMETRY ▼'}
                      </span>
                    </div>
                  </div>

                  {/* Inline Expanded Sub-Panel — rendered directly underneath the clicked vehicle card */}
                  {isExpanded && (
                    <div className="bg-zinc-950/90 p-4 sm:p-6 flex flex-col gap-5 sm:gap-6 animate-fadeIn rounded-xl border border-zinc-800/80">
                      {isLoadingDetail ? (
                        <div className="text-[#C5F432] font-mono text-xs animate-pulse py-8 text-center">
                          LOADING TELEMETRY DATA & PARTS CATALOG...
                        </div>
                      ) : details ? (
                        <div className="space-y-5 sm:space-y-6">
                          {/* Vehicle Specs Grid */}
                          <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4 sm:p-5">
                            <h4 className="text-[#C5F432] font-mono font-bold text-xs mb-3 tracking-wider">// VEHICLE SPECIFICATIONS</h4>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 text-xs sm:text-sm font-mono text-zinc-400">
                              <div>MANUFACTURER: <span className="text-white font-bold block mt-1">{details.manufacturer_name || 'Maruti Suzuki'}</span></div>
                              <div>MODEL YEARS: <span className="text-white font-bold block mt-1">{details.model_years || `${details.start_year}–Present`}</span></div>
                              <div>TRIM LEVEL: <span className="text-white font-bold block mt-1">{details.trim_level || 'Standard'}</span></div>
                              <div>FUEL / TRANS: <span className="text-white font-bold block mt-1">{details.fuel_type} / {details.transmission_type}</span></div>
                              <div>DISPLACEMENT: <span className="text-white font-bold block mt-1">{details.engine_cc || 1197} cc</span></div>
                              <div>MAX POWER: <span className="text-white font-bold block mt-1">{details.power || 88} PS</span></div>
                              <div>DRIVE TYPE: <span className="text-white font-bold block mt-1">{details.drive_type || 'FWD'}</span></div>
                              <div>GENERATION: <span className="text-white font-bold block mt-1">{details.generation_name || 'Current'}</span></div>
                            </div>
                          </div>

                          {/* Side-by-Side: Parts List & AI Diagnostic Agent */}
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
                            {/* Left Column: Compatible Part Numbers & Pricing */}
                            <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4 sm:p-5 flex flex-col">
                              <h4 className="text-[#C5F432] font-mono font-bold text-xs mb-3 tracking-wider">
                                // COMPATIBLE PART NUMBERS & PRICING ({details.parts?.length || 0} ITEMS)
                              </h4>
                              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-2">
                                {details.parts && details.parts.length > 0 ? (
                                  details.parts.map((part: any, pIdx: number) => (
                                    <div key={pIdx} className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 bg-zinc-950/80 p-3 rounded-lg border border-zinc-800/80 text-xs sm:text-sm font-mono">
                                      <div className="flex-1 min-w-0">
                                        <span className="text-zinc-200 font-semibold truncate block">{part.part_name}</span>
                                        <span className="text-zinc-500 ml-2">[{part.part_no}]</span>
                                      </div>
                                      <span className="text-[#C5F432] font-bold text-sm sm:text-base ml-4 shrink-0">₹{part.rate}</span>
                                    </div>
                                  ))
                                ) : (
                                  <div className="text-zinc-500 font-mono text-xs p-4">No matching catalog items found.</div>
                                )}
                              </div>
                            </div>

                            {/* Right Column: AI Assistant Terminal */}
                            <div className="flex flex-col min-h-[400px]">
                              <AiAgentWidget />
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="text-red-400 font-mono text-xs py-4">Failed to load vehicle details.</div>
                      )}
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
