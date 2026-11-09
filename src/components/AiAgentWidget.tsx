// src/components/AiAgentWidget.tsx
import React, { useState, useRef, useEffect } from 'react';

interface AiAgentWidgetProps {
  vehicleId?: number;
}

interface Part {
  id: number;
  part_name: string;
  oem_part_number: string;
  category: string;
  subcategory: string | null;
  brand: string;
  description: string;
  retail_price: number | null;
  unit: string;
  stock_quantity: number;
  fitment_note: string;
  fitment_confidence: string;
  vehicle: string | undefined;
}

interface Message {
  sender: 'user' | 'agent';
  text: string;
  parts?: Part[];
  suggestions?: string[];
  ts: string;
  loading?: boolean;
}

export default function AiAgentWidget({ vehicleId }: AiAgentWidgetProps) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'agent',
      text: vehicleId
        ? `// VIRA AI ONLINE — Vehicle context loaded (ID: ${vehicleId}). Query parts, symptoms, or compatibility.`
        : '// VIRA AI ONLINE — Query parts, symptoms, or vehicle compatibility.',
      ts: 'INIT'
    }
  ]);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const formatTime = () => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userQuery = input;
    const userTs = formatTime();
    setInput('');
    setMessages((prev) => [...prev, { sender: 'user', text: userQuery, ts: userTs }]);
    setLoading(true);

    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: userQuery, vehicleId })
      });
      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          sender: 'agent',
          text: data.reply,
          parts: data.parts,
          suggestions: data.suggestions,
          ts: formatTime()
        }
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { sender: 'agent', text: '// ERROR: Connection to VIRA AI database stream failed.', ts: formatTime() }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-terminal rounded-xl p-4 font-mono text-xs flex flex-col min-h-[420px] sm:h-[520px] overflow-hidden">
      {/* Terminal Header */}
      <div className="flex justify-between items-center border-b border-white/10 pb-3 mb-3 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-[#fb923c] font-bold tracking-wider">// WORKSHOP AI AGENT</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-gradient-to-r from-[#fb923c] to-[#f43f5e] animate-pulse shadow-[0_0_8px_rgba(251,146,60,0.8)]"></span>
          <span className="text-[9px] text-[#fb923c] font-mono tracking-widest">VIRA AI: SECURE LINK ACTIVE</span>
        </div>
      </div>

      {/* Chat Message Stream */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto space-y-3 pr-2 min-w-0 scroll-smooth"
      >
        {messages.map((m, i) => (
          <div
            key={i}
            className={`p-2.5 rounded break-words transition-all ${
              m.sender === 'user'
                ? 'bg-white/5 border-white/10 ml-0 sm:ml-8 text-white'
                : 'bg-zinc-950/80 border-white/5 mr-0 sm:mr-8 text-zinc-300'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-[9px] font-mono font-bold tracking-wider ${
                m.sender === 'user' ? 'text-[#fb923c]' : 'text-cyan-400'
              }`}>
                {m.sender === 'user' ? 'OP' : 'VIRA AI'}
              </span>
              <span className="text-[8px] font-mono text-zinc-500">{m.ts}</span>
            </div>

            {m.loading ? (
              <div className="text-[#fb923c] animate-pulse font-mono text-xs">// ANALYZING TELEMETRY DATA...</div>
            ) : (
              <>
                <p className="break-words text-[12px] leading-relaxed">{m.text}</p>
                {m.parts && m.parts.length > 0 && (
                  <div className="mt-2 space-y-1.5 pt-2 border-t border-white/10">
                    {m.parts.map((p: Part, idx: number) => (
                      <div key={idx} className="glass-card p-2.5 rounded-lg transition-all hover:border-[#fb923c]/40 hover:bg-zinc-900/80">
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1.5 text-[11px]">
                          <div className="min-w-0">
                            <div className="text-white font-semibold break-words">{p.part_name}</div>
                            <div className="text-zinc-500 font-mono text-[10px] break-words">
                              OEM: <span className="text-[#fb923c]">{p.oem_part_number}</span>
                              {p.brand && <span className="ml-2 text-zinc-600">{p.brand}</span>}
                              {p.fitment_note && <span className="ml-2 text-zinc-600">({p.fitment_note})</span>}
                            </div>
                          </div>
                          <div className="flex flex-col items-end shrink-0">
                            <span className="text-[#fb923c] font-black text-sm">₹{p.retail_price}</span>
                            {p.stock_quantity > 0 && (
                              <span className="text-[9px] text-zinc-500">Stock: {p.stock_quantity}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {m.suggestions && m.suggestions.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-white/10">
                    <div className="text-[9px] text-zinc-500 font-mono tracking-wider mb-1">SUGGESTIONS</div>
                    {m.suggestions.map((s: string, idx: number) => (
                      <div key={idx} className="text-[11px] text-zinc-400">» {s}</div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        ))}
        {loading && (
          <div className="text-[#fb923c] animate-pulse font-mono text-xs">// VIRA AI: ANALYZING TELEMETRY DATA...</div>
        )}
      </div>

      {/* Input Bar */}
      <form onSubmit={handleSubmit} className="mt-3 flex gap-2 pt-2 border-t border-white/10 shrink-0">
        <div className="relative flex-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-[#fb923c]">//</span>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Query parts, symptoms, or vehicle compatibility..."
            disabled={loading}
            className="w-full min-w-0 bg-zinc-950/90 border border-white/10 rounded-lg pl-7 pr-3 py-2 text-white text-xs font-mono outline-none focus:border-[#fb923c] focus:ring-1 focus:ring-[#fb923c]/50 transition-all disabled:opacity-50"
          />
        </div>
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="h-10 sm:min-w-[120px] btn-sunset text-white border-none rounded-lg px-4 font-mono font-black text-xs tracking-wider transition-all shrink-0 whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-gradient-to-r disabled:from-[#fb923c] disabled:to-[#f43f5e] disabled:hover:shadow-none disabled:hover:transform-none"
        >
          {loading ? 'ANALYZING...' : 'TRANSMIT'}
        </button>
      </form>
    </div>
  );
}