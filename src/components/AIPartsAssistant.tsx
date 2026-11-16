// src/components/AIPartsAssistant.tsx
import React, { useState, useMemo } from 'react';
import { partsDatabase, Vehicle } from '../data/partsDatabase';

export default function AIPartsAssistant() {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    const foundParts: { vehicle: string, part: any }[] = [];

    partsDatabase.forEach(v => {
      v.parts.forEach(p => {
        if (
          p.part_name.toLowerCase().includes(q) ||
          v.model.toLowerCase().includes(q) ||
          v.brand.toLowerCase().includes(q)
        ) {
          foundParts.push({ vehicle: `${v.brand} ${v.model}`, part: p });
        }
      });
    });
    return foundParts.slice(0, 5);
  }, [query]);

  return (
    <div className="bg-white/[0.03] backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-xl">
      <h3 className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-rose-400 mb-4">// AI PARTS ASSISTANT</h3>
      <input
        type="text"
        placeholder="e.g. front bumper for 2022 scorpio n"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 text-white font-mono text-sm placeholder-zinc-500 outline-none focus:border-rose-500/50 transition-all mb-4"
      />

      {results.length > 0 && (
        <div className="space-y-2 mt-4">
          {results.map((res, i) => (
            <div key={i} className="bg-white/[0.05] p-3 rounded-lg flex justify-between items-center text-xs font-mono">
              <div>
                <div className="text-white font-bold">{res.part.part_name}</div>
                <div className="text-zinc-400 text-[10px]">{res.vehicle} • OEM: {res.part.oem_part_number}</div>
              </div>
              <div className="text-rose-400 font-bold">₹{res.part.price_inr}</div>
            </div>
          ))}
        </div>
      )}
      {query.trim() && results.length === 0 && (
        <div className="text-zinc-500 font-mono text-xs italic mt-2">// No parts found matching your query.</div>
      )}
    </div>
  );
}
