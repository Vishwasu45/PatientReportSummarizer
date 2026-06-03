import { useState, useRef, useEffect } from 'react';
import { chatWithPatient } from '../services/api';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function ChatBot({ patientId, onClose }: { patientId: number; onClose: () => void }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    const question = input.trim();
    if (!question || loading) return;

    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: question }]);
    setLoading(true);

    const answer = await chatWithPatient(patientId, question);
    setMessages((prev) => [...prev, { role: 'assistant', content: answer }]);
    setLoading(false);
  };

  return (
    <div className="fixed bottom-28 right-8 w-[400px] h-[520px] rounded-2xl shadow-2xl flex flex-col z-50 overflow-hidden border border-white/10 animate-slide-up"
      style={{ background: 'linear-gradient(180deg, rgba(15, 12, 41, 0.98) 0%, rgba(48, 43, 99, 0.98) 100%)' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-gradient-to-r from-primary-600/30 to-accent-500/20">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-sm">🤖</div>
          <div>
            <h3 className="text-white font-semibold text-sm">AI Assistant</h3>
            <p className="text-white/30 text-[10px]">Powered by Llama 3.1</p>
          </div>
        </div>
        <button onClick={onClose} className="text-white/40 hover:text-white cursor-pointer text-lg bg-transparent border-none transition">✕</button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
        {messages.length === 0 && (
          <div className="text-center mt-12">
            <div className="text-4xl mb-3 animate-float">💬</div>
            <p className="text-white/30 text-sm">Ask anything about this patient's reports.</p>
            <div className="mt-4 flex flex-wrap gap-2 justify-center">
              {['What diagnoses were found?', 'Summarize all reports', 'Any medications listed?'].map((q) => (
                <button
                  key={q}
                  onClick={() => { setInput(q); }}
                  className="text-xs bg-white/5 border border-white/10 text-white/50 px-3 py-1.5 rounded-full hover:bg-white/10 hover:text-white/70 cursor-pointer transition"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-slide-up`}>
            <div
              className={`max-w-[85%] px-4 py-2.5 text-sm whitespace-pre-wrap ${
                m.role === 'user'
                  ? 'chat-bubble-user text-white'
                  : 'chat-bubble-assistant text-white/80'
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="chat-bubble-assistant px-4 py-3">
              <div className="flex gap-1.5">
                <div className="w-2 h-2 rounded-full bg-primary-400 animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 rounded-full bg-primary-400 animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 rounded-full bg-primary-400 animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-white/10">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about reports..."
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/25 focus:outline-none focus:border-primary-500/50 focus:ring-1 focus:ring-primary-500/30 transition"
            disabled={loading}
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="btn-primary text-white px-4 py-2.5 rounded-xl disabled:opacity-30 text-sm cursor-pointer font-medium"
          >
            ↑
          </button>
        </div>
      </div>
    </div>
  );
}
