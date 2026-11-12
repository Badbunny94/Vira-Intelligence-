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
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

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

  // Google-like debounced universal search
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      const q = query.trim();
      if (q.length < 2) {
        setSearchResults([]);
        setSearchQuery('');
        return;
      }
      setSearchLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}&limit=20`);
        const data = await res.json();
        if (!cancelled) {
          setSearchResults(data.data || []);
          setSearchQuery(q);
        }
      } catch (err) {
        console.error('Universal search failed:', err);
      } finally {
        if (!cancelled) setSearchLoading(false);
      }
    }, 250);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [query]);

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
      <div className="min-h-screen bg-[#09090b] text-[#fb923c] flex flex-col items-center justify-center font-mono tracking-widest gap-4 px-4">
        <div className="w-12 h-12 border-2 border-zinc-800 border-t-[#fb923c] rounded-full animate-spin"></div>
        INITIALIZING VIRA TELEMETRY CORE...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center p-4 relative overflow-hidden">
        <div className="ambient-aura"></div>
        <form onSubmit={handleLogin} className="relative z-10 glass-deep border-t-4 border-t-[#fb923c] p-6 sm:p-8 rounded-2xl w-full max-w-md flex flex-col gap-5 shadow-2xl">
          <div>
            <div className="text-[10px] font-mono text-[#fb923c] tracking-[0.25em] mb-2">// SECURE GATEWAY //</div>
            <h2 className="text-white font-mono text-xl sm:text-2xl font-black tracking-wider">VIRA ACCESS</h2>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs font-mono text-zinc-400 tracking-wider">OPERATOR EMAIL</label>
            <input
              type="email"
              placeholder="operator@vira.telemetry"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="p-4 rounded-xl bg-zinc-900/90 border border-white/10 text-white font-mono text-sm outline-none focus:border-[#fb923c] focus:ring-1 focus:ring-[#fb923c]/50 transition-colors"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs font-mono text-zinc-400 tracking-wider">ACCESS KEY</label>
            <input
              type="password"
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="p-4 rounded-xl bg-zinc-900/90 border border-white/10 text-white font-mono text-sm outline-none focus:border-[#fb923c] focus:ring-1 focus:ring-[#fb923c]/50 transition-colors"
            />
          </div>
          <button type="submit" className="mt-2 p-4 btn-sunset text-white border-none rounded-xl font-mono font-black tracking-widest text-xs cursor-pointer transition-all">
            AUTHENTICATE SYSTEM
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-zinc-100 font-sans px-3 sm:px-6 py-6 flex flex-col box-border relative overflow-x-hidden w-full max-w-7xl mx-auto">
      <div className="ambient-aura"></div>

      {/* Header */}
      <header className="relative z-10 glass-deep rounded-2xl p-4 sm:p-6 mb-6 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 shadow-2xl mx-auto w-full box-border">
        {/* Mechanical Engine Animation Background */}
        <div className="engine-bg absolute inset-0 rounded-2xl pointer-events-none z-0">
          <svg viewBox="0 0 400 120" preserveAspectRatio="none" className="w-full h-full">
            <defs>
              <linearGradient id="gearGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fb923c" stopOpacity="0.7"/>
                <stop offset="50%" stopColor="#f43f5e" stopOpacity="0.6"/>
                <stop offset="100%" stopColor="#fb923c" stopOpacity="0.7"/>
              </linearGradient>
              <linearGradient id="pistonGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#fb923c" stopOpacity="0.6"/>
                <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.4"/>
              </linearGradient>
            </defs>

            {/* Large gear - left */}
            <g className="gear" transform="translate(60, 60)">
              <circle r="28" fill="url(#gearGradient)" stroke="#fb923c" strokeWidth="0.5" strokeOpacity="0.5"/>
              <circle r="18" fill="#09090b" stroke="#fb923c" strokeWidth="0.3" strokeOpacity="0.3"/>
              <circle r="8" fill="#fb923c" strokeOpacity="0"/>
              <g stroke="#fb923c" strokeWidth="0.8" strokeOpacity="0.4">
                <line x1="28" y1="0" x2="36" y2="0"/>
                <line x1="-28" y1="0" x2="-36" y2="0"/>
                <line x1="0" y1="28" x2="0" y2="36"/>
                <line x1="0" y1="-28" x2="0" y2="-36"/>
                <line x1="19.8" y1="19.8" x2="25.5" y2="25.5"/>
                <line x1="-19.8" y1="-19.8" x2="-25.5" y2="-25.5"/>
                <line x1="19.8" y1="-19.8" x2="25.5" y2="-25.5"/>
                <line x1="-19.8" y1="19.8" x2="-25.5" y2="25.5"/>
              </g>
            </g>

            {/* Medium gear - center (meshed with large) */}
            <g className="gear-fast" transform="translate(116, 60)">
              <circle r="18" fill="url(#gearGradient)" stroke="#f43f5e" strokeWidth="0.5" strokeOpacity="0.5"/>
              <circle r="10" fill="#09090b" stroke="#f43f5e" strokeWidth="0.3" strokeOpacity="0.3"/>
              <circle r="4" fill="#f43f5e" strokeOpacity="0"/>
              <g stroke="#f43f5e" strokeWidth="0.6" strokeOpacity="0.4">
                <line x1="18" y1="0" x2="24" y2="0"/>
                <line x1="-18" y1="0" x2="-24" y2="0"/>
                <line x1="0" y1="18" x2="0" y2="24"/>
                <line x1="0" y1="-18" x2="0" y2="-24"/>
              </g>
            </g>

            {/* Small gear - right */}
            <g className="gear-slow" transform="translate(156, 60)">
              <circle r="14" fill="url(#gearGradient)" stroke="#fb923c" strokeWidth="0.5" strokeOpacity="0.5"/>
              <circle r="7" fill="#09090b" stroke="#fb923c" strokeWidth="0.3" strokeOpacity="0.3"/>
              <circle r="3" fill="#fb923c" strokeOpacity="0"/>
              <g stroke="#fb923c" strokeWidth="0.5" strokeOpacity="0.3">
                <line x1="14" y1="0" x2="19" y2="0"/>
                <line x1="-14" y1="0" x2="-19" y2="0"/>
                <line x1="0" y1="14" x2="0" y2="19"/>
                <line x1="0" y1="-14" x2="0" y2="-19"/>
              </g>
            </g>

            {/* Second gear train - top right */}
            <g className="gear-slow" transform="translate(240, 35)">
              <circle r="16" fill="url(#gearGradient)" stroke="#f43f5e" strokeWidth="0.5" strokeOpacity="0.5"/>
              <circle r="9" fill="#09090b" stroke="#f43f5e" strokeWidth="0.3" strokeOpacity="0.3"/>
              <circle r="4" fill="#f43f5e" strokeOpacity="0"/>
              <g stroke="#f43f5e" strokeWidth="0.5" strokeOpacity="0.3">
                <line x1="16" y1="0" x2="21" y2="0"/>
                <line x1="-16" y1="0" x2="-21" y2="0"/>
                <line x1="0" y1="16" x2="0" y2="21"/>
                <line x1="0" y1="-16" x2="0" y2="-21"/>
              </g>
            </g>

            <g className="gear-fast" transform="translate(280, 35)">
              <circle r="12" fill="url(#gearGradient)" stroke="#fb923c" strokeWidth="0.5" strokeOpacity="0.5"/>
              <circle r="6" fill="#09090b" stroke="#fb923c" strokeWidth="0.3" strokeOpacity="0.3"/>
              <circle r="2" fill="#fb923c" strokeOpacity="0"/>
            </g>

            {/* Piston cylinders - bottom right */}
            <g transform="translate(330, 70)">
              <rect x="-10" y="-30" width="20" height="50" fill="none" stroke="#fb923c" strokeWidth="0.8" strokeOpacity="0.3" rx="1"/>
              <rect x="-8" y="-28" className="piston" width="16" height="10" rx="1" fill="url(#pistonGradient)"/>
              <line x1="0" y1="20" x2="0" y2="30" stroke="#fb923c" strokeWidth="0.5" strokeOpacity="0.3"/>
              <ellipse cx="0" cy="30" rx="6" ry="3" fill="#fb923c" fillOpacity="0.2"/>
            </g>

            <g transform="translate(360, 70)">
              <rect x="-10" y="-30" width="20" height="50" fill="none" stroke="#f43f5e" strokeWidth="0.8" strokeOpacity="0.3" rx="1"/>
              <rect x="-8" y="-28" className="piston-r" width="16" height="10" rx="1" fill="url(#pistonGradient)"/>
              <line x1="0" y1="20" x2="0" y2="30" stroke="#f43f5e" strokeWidth="0.5" strokeOpacity="0.3"/>
              <ellipse cx="0" cy="30" rx="6" ry="3" fill="#f43f5e" fillOpacity="0.2"/>
            </g>

            <g transform="translate(390, 70)">
              <rect x="-10" y="-30" width="20" height="50" fill="none" stroke="#fb923c" strokeWidth="0.8" strokeOpacity="0.3" rx="1"/>
              <rect x="-8" y="-28" className="piston-l" width="16" height="10" rx="1" fill="url(#pistonGradient)"/>
              <line x1="0" y1="20" x2="0" y2="30" stroke="#fb923c" strokeWidth="0.5" strokeOpacity="0.3"/>
              <ellipse cx="0" cy="30" rx="6" ry="3" fill="#fb923c" fillOpacity="0.2"/>
            </g>

            {/* Connecting rods between pistons */}
            <g stroke="#fb923c" strokeWidth="0.4" strokeOpacity="0.2" strokeDasharray="4,2">
              <line x1="340" y1="65" x2="350" y2="55"/>
              <line x1="370" y1="65" x2="380" y2="55"/>
              <line x1="400" y1="65" x2="410" y2="55"/>
            </g>

            {/* Subtle accent lines */}
            <g stroke="#fb923c" strokeWidth="0.3" strokeOpacity="0.15">
              <line x1="45" y1="95" x2="100" y2="95"/>
              <line x1="130" y1="95" x2="170" y2="95"/>
              <line x1="220" y1="95" x2="280" y2="95"/>
            </g>
          </svg>
        </div>

        <div className="flex items-center gap-3 sm:gap-5 relative z-10">
          <div className="w-3 h-3 rounded-full bg-gradient-to-r from-[#fb923c] to-[#f43f5e] shadow-[0_0_15px_rgba(251,146,60,0.6)] animate-pulse"></div>
          <div>
            <div className="flex items-center gap-2 sm:gap-3">
              <h1 className="m-0 text-xl sm:text-2xl font-black font-mono tracking-wider text-white">
                VIRA INTELLIGENCE
              </h1>
              <span className="text-[10px] px-2 py-0.5 glass-card text-[#fb923c] rounded font-mono font-semibold whitespace-nowrap">
                CORE v2.5
              </span>
            </div>
            <p className="m-0 text-xs font-mono text-zinc-400 tracking-widest mt-1 hidden sm:block">
              SUNSET TELEMETRY DECK
            </p>
          </div>
        </div>

        {/* HUD Metrics & Disconnect */}
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-center sm:justify-end w-full">
          <div className="glass-card rounded-xl px-3 sm:px-4 py-2 text-center flex-1 sm:flex-initial min-w-0">
            <div className="text-[9px] sm:text-[10px] font-mono text-zinc-400">RPM</div>
            <div className="text-sm sm:text-base font-mono font-bold text-[#fb923c]">{rpm}</div>
          </div>
          <div className="glass-card rounded-xl px-3 sm:px-4 py-2 text-center flex-1 sm:flex-initial min-w-0">
            <div className="text-[9px] sm:text-[10px] font-mono text-zinc-400">OIL TEMP</div>
            <div className="text-sm sm:text-base font-mono font-bold text-[#fb923c]">{temp}°C</div>
          </div>
          <div className="glass-card rounded-xl px-3 sm:px-4 py-2 text-center flex-1 sm:flex-initial min-w-0">
            <div className="text-[9px] sm:text-[10px] font-mono text-zinc-400">PRESS</div>
            <div className="text-sm sm:text-base font-mono font-bold text-emerald-400">{pressure} BAR</div>
          </div>
          <button
            onClick={() => signOut(auth)}
            className="h-10 sm:h-11 px-3 sm:px-5 glass-card text-zinc-400 rounded-xl font-mono text-xs font-bold cursor-pointer hover:text-[#09090b] hover:bg-gradient-to-r hover:from-[#fb923c] hover:to-[#f43f5e] hover:border-transparent transition-all whitespace-nowrap"
          >
            DISCONNECT
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="relative z-10 flex-1 glass-deep rounded-2xl p-4 sm:p-6 flex flex-col gap-5 sm:gap-7 shadow-2xl mx-auto w-full box-border">
        {/* Google-Like Universal Search Bar */}
        <div className="relative">
          <div className="search-bar-glow glass-deep rounded-2xl p-1 border border-white/10">
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-stretch sm:items-center">
              <div className="relative flex-1 min-w-0">
                <span className="absolute left-5 top-1/2 -translate-y-1/2 font-mono text-xs text-zinc-500">SEARCH UNIVERSAL</span>
                <input
                  type="text"
                  placeholder="Search vehicles, engines, parts... (e.g., Swift, K12N, 1197cc, oil filter, 16510M68K00)"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full bg-transparent border-none py-4 pl-18 pr-4 text-white font-mono text-base outline-none focus:ring-0"
                  autoComplete="off"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full sm:min-w-[180px] h-14 btn-sunset text-white border-none rounded-xl px-4 sm:px-8 font-mono font-black text-xs cursor-pointer tracking-wider transition-all whitespace-nowrap"
              >
                {loading ? 'QUERYING...' : 'EXECUTE QUERY'}
              </button>
            </form>
          </div>

          {/* Live Search Results Dropdown */}
          {(searchResults.length > 0 || (searchQuery && !searchLoading)) && (
            <div className="mt-3 glass-deep rounded-2xl border border-white/10 overflow-hidden shadow-2xl max-h-[60vh] overflow-y-auto animate-fadeIn">
              {searchLoading && (
                <div className="p-6 text-center text-zinc-400 font-mono text-xs animate-pulse">
                  // SCANNING TELEMETRY DATABASE...
                </div>
              )}
              {searchResults.map((result: any, idx: number) => (
                <div key={idx} className="search-result-card p-4 sm:p-5 border-t border-white/5 hover:bg-zinc-900/50 transition-all cursor-pointer">
                  {result.result_type === 'vehicle' && (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-white font-mono font-bold text-base sm:text-lg">{result.manufacturer_name} {result.model_name}</h4>
                        <span className="text-[10px] px-2 py-0.5 glass-card text-[#fb923c] rounded font-mono whitespace-nowrap">
                          {result.generation_name}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 glass-card text-cyan-400 rounded font-mono whitespace-nowrap">
                          {result.variant_name}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-4 sm:gap-6 text-xs font-mono text-zinc-400">
                        <span>TRIM: <strong className="text-white">{result.trim_level}</strong></span>
                        <span>YEARS: <strong className="text-white">{result.model_years}</strong></span>
                        <span>FUEL: <strong className="text-white">{result.fuel_type}</strong></span>
                        <span>TRANS: <strong className="text-white">{result.transmission_type}</strong></span>
                        {result.engine_capacity_cc && (
                          <span>ENGINE: <strong className="text-white">{result.engine_capacity_cc} cc ({result.engine_capacity_l}L)</strong></span>
                        )}
                        {result.max_power_ps && (
                          <span>POWER: <strong className="text-white">{result.max_power_ps} PS</strong></span>
                        )}
                      </div>
                      {result.parts && result.parts.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-white/10 space-y-2">
                          <div className="text-[10px] font-mono text-[#fb923c] tracking-wider">COMPATIBLE PARTS</div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {result.parts.map((p: any, pi: number) => (
                              <div key={pi} className="glass-card p-2.5 rounded-lg text-xs font-mono flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1">
                                <div className="flex-1 min-w-0">
                                  <span className="text-zinc-200 font-medium truncate block">{p.part_name}</span>
                                  <span className="text-zinc-500 font-[10px]">OEM: {p.oem_part_number}</span>
                                </div>
                                <span className="text-[#fb923c] font-bold shrink-0">₹{p.retail_price}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  {result.result_type === 'part' && (
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                      <div>
                        <h4 className="text-white font-mono font-bold text-base">{result.part_name}</h4>
                        <div className="text-zinc-500 font-mono text-xs mt-0.5">
                          OEM: {result.oem_part_number} • {result.category} • {result.brand}
                        </div>
                        {result.fits && result.fits.length > 0 && (
                          <div className="text-xs text-cyan-400 font-mono mt-1">
                            Fits: {result.fits.map((f: any) => `${f.manufacturer_name} ${f.model_name} ${f.variant_name}`).join(', ')}
                          </div>
                        )}
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-[#fb923c] font-black text-lg">₹{result.retail_price}</span>
                        <div className="text-zinc-500 text-[10px]">Stock: {result.stock_quantity}</div>
                      </div>
                    </div>
                  )}
                  {result.result_type === 'engine' && (
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                      <div>
                        <h4 className="text-white font-mono font-bold text-base">{result.code} ({result.family})</h4>
                        <div className="text-zinc-500 font-mono text-xs mt-0.5">
                          {result.manufacturer} • {result.engine_capacity_l}L • {result.aspiration} • {result.fuel_system}
                        </div>
                        {result.fits && result.fits.length > 0 && (
                          <div className="text-xs text-cyan-400 font-mono mt-1">
                            Used in: {result.fits.map((f: any) => `${f.manufacturer_name} ${f.model_name} ${f.variant_name}`).join(', ')}
                          </div>
                        )}
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-[#fb923c] font-bold text-sm">{result.max_power_ps} PS</span>
                        <div className="text-zinc-500 text-[10px]">{result.displacement_cc} cc</div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Results Stream with Inline Accordion */}
        {results.length === 0 ? (
          <div className="flex-1 glass-card rounded-xl flex flex-col items-center justify-center p-8 sm:p-16 min-h-[350px] gap-4">
            <div className="w-11 h-11 rounded-xl glass-card flex items-center justify-center font-mono text-sm text-zinc-500">00</div>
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
                    className={`glass-card p-4 sm:p-5 cursor-pointer flex flex-col items-stretch box-border transition-all hover:bg-zinc-900/90 rounded-xl ${isExpanded ? 'border-b-[#fb923c]/50' : ''}`}
                  >
                    <div className="w-full mb-3 sm:mb-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="m-0 text-base sm:text-lg font-mono font-bold text-white tracking-wide truncate">
                          {item.name || `${item.manufacturer_name || ''} ${item.model_name || ''}`}
                        </h3>
                        <span className="text-[9px] px-2 py-0.5 glass-card text-[#fb923c] rounded font-mono whitespace-nowrap shrink-0">
                          ID: {item.id}
                        </span>
                        {item.manufacturer_name && (
                          <span className="text-[9px] px-2 py-0.5 glass-card text-cyan-400 rounded font-mono whitespace-nowrap shrink-0">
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
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto justify-end mt-3 sm:mt-0 box-border">
                      <span className={`text-xs font-mono px-3 sm:px-4 py-2 rounded-lg font-bold transition-all w-full sm:w-auto text-center box-border ${isExpanded ? 'bg-gradient-to-r from-[#fb923c] to-[#f43f5e] text-white' : 'glass-card text-[#fb923c] border border-white/10'}`}>
                        {isExpanded ? 'CLOSE TELEMETRY ▲' : 'INSPECT TELEMETRY ▼'}
                      </span>
                    </div>
                  </div>

                  {/* Inline Expanded Sub-Panel — rendered directly underneath the clicked vehicle card */}
                  {isExpanded && (
                    <div className="glass-deep p-4 sm:p-6 flex flex-col gap-5 sm:gap-6 fade-in rounded-xl w-full box-border">
                      {isLoadingDetail ? (
                        <div className="text-[#fb923c] font-mono text-xs animate-pulse py-8 text-center">
                          LOADING TELEMETRY DATA & PARTS CATALOG...
                        </div>
                      ) : details ? (
                        <div className="space-y-5 sm:space-y-6">
                          {/* Vehicle Specs Grid */}
                          <div className="glass-card rounded-xl p-4 sm:p-5">
                            <h4 className="text-[#fb923c] font-mono font-bold text-xs mb-3 tracking-wider">// VEHICLE SPECIFICATIONS</h4>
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
                            <div className="glass-card rounded-xl p-4 sm:p-5 flex flex-col">
                              <h4 className="text-[#fb923c] font-mono font-bold text-xs mb-3 tracking-wider">
                                // COMPATIBLE PART NUMBERS & PRICING ({details.parts?.length || 0} ITEMS)
                              </h4>
                              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-2">
                                {details.parts && details.parts.length > 0 ? (
                                  details.parts.map((part: any, pIdx: number) => (
                                    <div key={pIdx} className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 glass-card p-3 rounded-lg text-xs sm:text-sm font-mono">
                                      <div className="flex-1 min-w-0">
                                        <span className="text-zinc-200 font-semibold truncate block">{part.part_name}</span>
                                        <span className="text-zinc-500 ml-2">[{part.part_no}]</span>
                                      </div>
                                      <span className="text-[#fb923c] font-bold text-sm sm:text-base ml-4 shrink-0">₹{part.rate}</span>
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
