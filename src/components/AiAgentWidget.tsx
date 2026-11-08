// src/components/AiAgentWidget.tsx
import React, { useState } from 'react';

export default function AiAgentWidget() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<any[]>([
    { sender: 'agent', text: 'VIRA AI // Workshop Diagnostic & Parts Agent online. Ask me for part numbers, rates, or vehicle compatibility.' }
  ]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userQuery = input;
    setInput('');
    setMessages((prev) => [...prev, { sender: 'user', text: userQuery }]);
    setLoading(true);

    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: userQuery })
      });
      const data = await res.json();
      
      setMessages((prev) => [
        ...prev,
        { sender: 'agent', text: data.reply, parts: data.parts }
      ]);
    } catch (err) {
      setMessages((prev) => [...prev, { sender: 'agent', text: 'Error connecting to Workshop AI database stream.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-zinc-950 border border-cyan-500/40 rounded-xl p-4 font-mono text-xs flex flex-col min-h-[320px] sm:h-96 shadow-2xl overflow-hidden">
      <div className="flex justify-between items-center border-b border-cyan-500/30 pb-2 mb-3 shrink-0">
        <span className="text-cyan-400 font-bold">// WORKSHOP AI AGENT</span>
        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pr-2 min-w-0">
        {messages.map((m, i) => (
          <div key={i} className={`p-2.5 rounded border break-words ${m.sender === 'user' ? 'bg-zinc-900 border-zinc-700 ml-0 sm:ml-6 text-zinc-200' : 'bg-black/70 border-cyan-500/30 mr-0 sm:mr-6 text-cyan-200'}`}>
            <p className="break-words">{m.text}</p>
            {m.parts && m.parts.length > 0 && (
              <div className="mt-2 space-y-1 pt-2 border-t border-zinc-800">
                {m.parts.map((p: any, idx: number) => (
                  <div key={idx} className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 text-[11px] text-zinc-300 bg-zinc-900/80 p-1.5 rounded">
                    <span className="min-w-0 break-words">{p.part_name} <span className="text-zinc-500">[{p.part_no}]</span></span>
                    <span className="text-cyan-400 font-bold shrink-0">₹{p.rate}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
        {loading && <div className="text-cyan-500 animate-pulse">// QUERYING PARTS DATABASE...</div>}
      </div>

      <form onSubmit={handleSubmit} className="mt-3 flex gap-2 pt-2 border-t border-zinc-800 shrink-0">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Query parts, e.g. 'oil filter for swift'..."
          className="flex-1 min-w-0 bg-zinc-900 border border-zinc-700 rounded px-3 py-1.5 text-white focus:border-cyan-400 outline-none"
        />
        <button type="submit" className="bg-cyan-600 hover:bg-cyan-500 text-black font-bold px-4 py-1.5 rounded transition-colors shrink-0">
          SEND
        </button>
      </form>
    </div>
  );
}
