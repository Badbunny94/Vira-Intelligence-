// src/components/AiAgentWidget.tsx
import React, { useState, useRef, useEffect } from 'react';

interface AiAgentWidgetProps {
  vehicleId?: number;
}

export default function AiAgentWidget({ vehicleId }: AiAgentWidgetProps) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<any[]>([
    {
      sender: 'agent',
      text: vehicleId
        ? `VIRA AI // Workshop Diagnostic & Parts Agent online. Vehicle context loaded (ID: ${vehicleId}). Ask me for part numbers, rates, symptoms, or compatibility.`
        : 'VIRA AI // Workshop Diagnostic & Parts Agent online. Ask me for part numbers, rates, symptoms, or vehicle compatibility.',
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
        { sender: 'agent', text: data.reply, parts: data.parts, ts: formatTime() }
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { sender: 'agent', text: 'Error connecting to Workshop AI database stream.', ts: formatTime() }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-zinc-950/90 backdrop-blur-md border border-[#C5F432]/40 rounded-xl p-4 font-mono text-xs flex flex-col min-h-[420px] sm:h-[520px] shadow-[0_0_30px_rgba(197,244,50,0.15)] overflow-hidden">
      {/* Terminal Header */}
      <div className="flex justify-between items-center border-b border-[#C5F432]/40 pb-3 mb-3 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-[#C5F432] font-bold tracking-wider">// WORKSHOP AI AGENT</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#C5F432] animate-pulse shadow-[0_0_8px_#C5F432]"></span>
          <span className="text-[9px] text-[#C5F432] font-mono tracking-widest">VIRA AI: ONLINE</span>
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
            className={`p-2.5 rounded border break-words transition-all ${
              m.sender === 'user'
                ? 'bg-[#C5F432]/10 border-[#C5F432]/30 ml-0 sm:ml-8 text-zinc-200'
                : 'bg-black/60 border-[#C5F432]/20 mr-0 sm:mr-8 text-zinc-300'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-[9px] font-mono font-bold tracking-wider ${
                m.sender === 'user' ? 'text-[#C5F432]' : 'text-cyan-400'
              }`}>
                {m.sender === 'user' ? 'OP' : 'VIRA AI'}
              </span>
              <span className="text-[8px] font-mono text-zinc-500">{m.ts}</span>
            </div>
            <p className="break-words text-[12px] leading-relaxed">{m.text}</p>
            {m.parts && m.parts.length > 0 && (
              <div className="mt-2 space-y-1.5 pt-2 border-t border-zinc-800">
                {m.parts.map((p: any, idx: number) => (
                  <div key={idx} className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1.5 text-[11px] bg-zinc-900/80 p-2 rounded border border-[#C5F432]/30 hover:border-[#C5F432]/60 transition-colors">
                    <div className="min-w-0">
                      <div className="text-zinc-200 font-semibold break-words">{p.part_name}</div>
                      <div className="text-zinc-500 font-mono text-[10px] break-words">
                        OEM: {p.oem_part_number}
                        {p.brand && <span className="ml-2 text-zinc-600">{p.brand}</span>}
                        {p.vehicle && <span className="ml-2 text-zinc-600">({p.vehicle})</span>}
                      </div>
                    </div>
                    <div className="flex flex-col items-end shrink-0">
                      <span className="text-[#C5F432] font-black text-sm">₹{p.retail_price}</span>
                      {p.stock_quantity > 0 && (
                        <span className="text-[9px] text-zinc-500">Stock: {p.stock_quantity}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
            {m.suggestions && m.suggestions.length > 0 && (
              <div className="mt-2 pt-2 border-t border-zinc-800">
                <div className="text-[9px] text-zinc-500 font-mono tracking-wider mb-1">SUGGESTIONS</div>
                {m.suggestions.map((s: string, idx: number) => (
                  <div key={idx} className="text-[11px] text-zinc-400">» {s}</div>
                ))}
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="text-[#C5F432] animate-pulse font-mono text-xs">// QUERYING PARTS DATABASE...</div>
        )}
      </div>

      {/* Input Bar */}
      <form onSubmit={handleSubmit} className="mt-3 flex gap-2 pt-2 border-t border-zinc-800 shrink-0">
        <div className="relative flex-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-[#C5F432]">»</span>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Query parts, symptoms, or vehicle compatibility..."
            className="w-full min-w-0 bg-zinc-900/90 border border-zinc-700 rounded-lg pl-7 pr-3 py-2 text-white text-xs font-mono outline-none focus:border-[#C5F432] focus:shadow-[0_0_15px_rgba(197,244,50,0.3)] transition-all"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="bg-[#C5F432] hover:bg-[#d4f855] disabled:bg-zinc-700 text-black font-black px-4 py-2 rounded-lg text-xs font-mono tracking-wider transition-all shrink-0 shadow-[0_0_15px_rgba(197,244,50,0.3)]"
        >
          TRANSMIT
        </button>
      </form>
    </div>
  );
}