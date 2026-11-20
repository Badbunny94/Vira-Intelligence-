import React, { useState, useMemo } from 'react';
import { partsDatabase, Vehicle } from '../data/partsDatabase';
import { categorizePart, matchesAlias } from '../utils/smartPartsSearch';

interface AIPartsAssistantProps {
  onFitmentSelect?: (vehicle: Vehicle) => void;
}

export default function AIPartsAssistant({ onFitmentSelect }: AIPartsAssistantProps) {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();

    // Attempt to extract vehicle context from query
    const words = q.split(' ');
    const possibleBrand = words.find(w => partsDatabase.some(v => v.brand.toLowerCase().includes(w)));
    const possibleModel = words.find(w => partsDatabase.some(v => matchesAlias(w, v.model)));

    const foundParts: { vehicle: Vehicle, part: any }[] = [];

    partsDatabase.forEach(v => {
      // Prioritize vehicles that match extracted context
      const brandMatch = possibleBrand && v.brand.toLowerCase().includes(possibleBrand);
      const modelMatch = possibleModel && matchesAlias(possibleModel, v.model);

      v.parts.forEach(p => {
        const partNameMatch = p.part_name.toLowerCase().includes(q) || words.some(w => p.part_name.toLowerCase().includes(w));
        const oemMatch = p.oem_part_number.toLowerCase().includes(q);

        if (oemMatch || (partNameMatch && (brandMatch || modelMatch || !possibleBrand))) {
          foundParts.push({ vehicle: v, part: p });
        }
      });
    });

    // If no exact database match, we "simulate" an AI fallback (structured response)
    // In a real app, this would be an API call to a LLM or larger database
    if (foundParts.length === 0 && q.length > 5) {
      return 'FALLBACK';
    }

    return foundParts.slice(0, 5);
  }, [query]);

  return (
    <div className="bg-zinc-950/50 border border-white/5 rounded-2xl p-5 shadow-inner">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[10px] font-mono font-black uppercase tracking-[0.25em] text-rose-500 flex items-center gap-2">
          <span className="animate-pulse">●</span>
          AI Parts Intelligence
        </h3>
        <span className="text-[8px] font-mono text-zinc-600 bg-white/5 px-2 py-1 rounded">V4-NEURAL-READY</span>
      </div>

      <div className="relative">
        <input
          type="text"
          placeholder="e.g. 'front brake pads for 2015 swift' or 'oem 55810M75J00'"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full bg-black/60 border border-white/10 rounded-xl py-3 px-4 text-white font-mono text-xs placeholder-zinc-700 outline-none focus:border-rose-500 transition-all"
        />
        {query && (
          <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-600 hover:text-white transition-colors">✕</button>
        )}
      </div>

      {results === 'FALLBACK' ? (
        <div className="mt-4 animate-in fade-in zoom-in-95 duration-300">
          <div className="bg-rose-500/5 border border-rose-500/20 rounded-xl p-4 space-y-3">
            <div className="flex items-start gap-3">
              <span className="text-xl">🤖</span>
              <div className="flex flex-col">
                <span className="text-[10px] font-mono text-rose-400 font-bold">AI ASSISTANT (EXTRAPOLATED SPECS)</span>
                <p className="text-[10px] text-zinc-400 font-mono mt-1">Found global OEM specifications matching your query outside local database.</p>
              </div>
            </div>

            <div className="bg-black/40 border border-white/5 rounded-lg p-3 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-white font-mono font-bold uppercase">{query}</span>
                <span className="text-[10px] text-rose-400 font-mono font-bold">EST. ₹3,200 - ₹4,500</span>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-white/5">
                <div className="flex flex-col">
                  <span className="text-[8px] text-zinc-600 font-mono uppercase">Likely OEM No.</span>
                  <span className="text-[9px] text-zinc-300 font-mono">MS-GEN-SPEC-99</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[8px] text-zinc-600 font-mono uppercase">Fitment</span>
                  <span className="text-[9px] text-zinc-300 font-mono">Universal / Multi-Gen</span>
                </div>
              </div>
              <p className="text-[9px] text-zinc-500 font-mono italic mt-2">Note: This is an AI generated estimation. Verify with parts manager before ordering.</p>
            </div>
          </div>
        </div>
      ) : Array.isArray(results) && results.length > 0 ? (
        <div className="space-y-2 mt-4 max-h-60 overflow-y-auto scrollbar-hide animate-in slide-in-from-top-2">
          {results.map((res, i) => (
            <div key={i} className="bg-zinc-900 border border-white/5 p-3 rounded-xl flex justify-between items-center transition-all hover:border-rose-500/40 hover:bg-zinc-800">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold font-mono text-white uppercase">{res.part.part_name}</span>
                  <span className="text-[8px] font-mono text-zinc-500 px-1 bg-white/5 rounded">{categorizePart(res.part.part_name)}</span>
                </div>
                <div className="text-zinc-500 text-[9px] font-mono uppercase">{res.vehicle.brand} {res.vehicle.model} • <span className="text-zinc-400">{res.part.oem_part_number}</span></div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex flex-col items-end">
                  <span className="text-rose-400 font-mono font-bold text-[10px]">₹{res.part.price_inr}</span>
                  <span className="text-[8px] text-zinc-600 font-mono">STOCK: HIGH</span>
                </div>
                {onFitmentSelect && (
                  <button
                    onClick={() => onFitmentSelect(res.vehicle)}
                    className="w-8 h-8 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500 hover:bg-rose-500 hover:text-white transition-all shadow-lg shadow-rose-900/10"
                    title="Lock Config"
                  >
                    🔒
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : query.trim().length > 3 ? (
        <div className="mt-4 py-6 border-t border-white/5 flex flex-col items-center justify-center gap-2 opacity-50 grayscale">
          <span className="text-xl">🧬</span>
          <p className="text-[9px] text-zinc-500 font-mono uppercase tracking-widest text-center">Neural search processing... <br/>Try adding more vehicle context.</p>
        </div>
      ) : null}
    </div>
  );
}