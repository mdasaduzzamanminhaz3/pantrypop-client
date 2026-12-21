'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

interface SuggestedProduct {
  _id: string;
  name: string;
  price: number;
  unit: string;
  category: string;
  image?: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  products?: SuggestedProduct[];
  timestamp: string;
  isError?: boolean;
}

const QUICK_PROMPTS = [
  'Suggest a weekly grocery list',
  'Ingredients for chicken biryani',
  'Alternative if dragon fruit is out of stock',
  'Explain rice & oil units (kg vs L)',
];

const INITIAL_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Assalamu Alaikum! Ami Pantrypop AI Assistant. Grocery list, meal-based ingredients, product alternatives ba unit/quantity niye ja jante chao jiggesh koro.',
  timestamp: 'Just now',
};

const getMockReply = (text: string): { reply: string; products?: SuggestedProduct[] } => {
  const q = text.toLowerCase();

  if (q.includes('weekly') || q.includes('list')) {
    return {
      reply:
        'Here is a starter weekly grocery list for 2–3 people:\n• Fresh vegetables (Potato 2kg, Onion 1kg, Tomato 1kg)\n• Protein (Eggs 1 dozen, Chicken 1kg)\n• Staples (Miniket Rice 5kg, Soybean Oil 2L, Lentils 1kg)\n• Fruits (Bananas 1 dozen, Seasonal fruit 1kg)',
      products: [
        { _id: 'sample-1', name: 'White Dragon Fruit', price: 1500, unit: '1 kg', category: 'Fruits & Vegetables' },
        { _id: 'sample-2', name: 'Fresh Farm Eggs', price: 160, unit: '12 pcs', category: 'Dairy & Eggs' },
      ],
    };
  }

  if (q.includes('biryani') || q.includes('meal')) {
    return {
      reply:
        'Chicken biryani-r jonno lagbe:\n• Chinigura/Basmati Rice (1 kg)\n• Chicken (1 kg)\n• Onion, Ginger, Garlic, Green Chili\n• Plain Yogurt (250g), Ghee, Biryani Masala\n• Potato (500g) & Kewra water (optional)',
    };
  }

  if (q.includes('alternative') || q.includes('out of stock')) {
    return {
      reply:
        'Dragon fruit out of stock thakle fresh kiwi, red grapes, ba sweet papaya nite paro—texture ar vitamin/antioxidant benefit pray similar thake.',
    };
  }

  if (q.includes('unit') || q.includes('kg') || q.includes('quantity')) {
    return {
      reply:
        'Quick unit guide:\n• kg / g (Weight): চাল, ডাল, সবজি, ফল, মাংস\n• L / ml (Volume): তেল, দুধ, জুস\n• pcs / dozen: ডিম, কলা, লেবু\nNote: 1 kg = 1000 g, 1 L = 1000 ml.',
    };
  }

  return {
    reply:
      'Ami tomar proshno-ta peyechi! Backend Gemini API connect korle ei jaygay catalog theke real-time smart recommendation ar alternative product dekhano hobe.',
  };
};

export function GroceryAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, open]);

  const sendMessage = async (textToSend?: string) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || loading) return;

    setErrorMsg('');
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      // TODO: Backend connect korar somoy mock block-ta bad diye eta enable korbe:
      // const res = await apiRequest<{ data: { reply: string; products?: SuggestedProduct[] } }>('/ai/chat', {
      //   method: 'POST',
      //   body: JSON.stringify({ message: trimmed }),
      // });
      // const { reply, products } = res.data;

      await new Promise((r) => setTimeout(r, 800));
      const { reply, products } = getMockReply(trimmed);

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        role: 'assistant',
        content: reply,
        products,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'AI service is temporarily busy. Please try again in a moment.';
      setErrorMsg(msg);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: msg,
          isError: true,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage();
  };

  const clearChat = () => {
    setMessages([INITIAL_MESSAGE]);
    setErrorMsg('');
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {/* Chat Window */}
      {open && (
        <div className="mb-3 flex h-[520px] w-[calc(100vw-2.5rem)] max-w-[390px] flex-col overflow-hidden rounded-3xl border border-green-100 bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between bg-green-600 px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l1.9 5.8a2 2 0 001.3 1.3L21 12l-5.8 1.9a2 2 0 00-1.3 1.3L12 21l-1.9-5.8a2 2 0 00-1.3-1.3L3 12l5.8-1.9a2 2 0 001.3-1.3L12 3z" />
                </svg>
              </div>
              <div>
                <h3 className="text-sm font-semibold leading-tight">Pantrypop AI Assistant</h3>
                <p className="text-[11px] text-green-100">Powered by Gemini · Ready to help</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={clearChat}
                title="Clear chat"
                className="rounded-full p-1.5 text-green-100 transition hover:bg-white/15 hover:text-white"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 6h18M8 6V4h8v2m-1 0v14a2 2 0 01-2 2H9a2 2 0 01-2-2V6" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Close"
                className="rounded-full p-1.5 text-green-100 transition hover:bg-white/15 hover:text-white"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/70 p-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'rounded-br-sm bg-green-600 text-white'
                      : msg.isError
                        ? 'rounded-bl-sm border border-red-200 bg-red-50 text-red-700'
                        : 'rounded-bl-sm border border-green-100 bg-white text-slate-800 shadow-xs'
                  }`}
                >
                  {msg.content}

                  {/* Suggested Product Cards */}
                  {msg.products && msg.products.length > 0 && (
                    <div className="mt-2.5 space-y-2 border-t border-slate-100 pt-2.5">
                      {msg.products.map((p) => (
                        <Link
                          key={p._id}
                          href={`/shop/${p._id}`}
                          className="flex items-center justify-between gap-2 rounded-xl border border-green-100 bg-green-50/50 px-3 py-2 text-xs transition hover:border-green-300"
                        >
                          <div>
                            <p className="font-semibold text-slate-900">{p.name}</p>
                            <p className="text-[11px] text-slate-500">
                              {p.category} · {p.unit}
                            </p>
                          </div>
                          <span className="font-bold text-green-700">৳{p.price}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
                <span className="mt-1 px-1 text-[10px] text-slate-400">{msg.timestamp}</span>
              </div>
            ))}

            {/* Loading Indicator */}
            {loading && (
              <div className="flex items-start">
                <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-green-100 bg-white px-4 py-3 shadow-xs">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-green-500 [animation-delay:-0.2s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-green-500 [animation-delay:-0.1s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-green-500" />
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Quick Prompts */}
          {messages.length <= 1 && (
            <div className="flex flex-wrap gap-1.5 border-t border-slate-100 bg-white px-3 pt-2.5">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="rounded-full border border-green-200 bg-green-50 px-2.5 py-1 text-[11px] font-medium text-green-800 transition hover:bg-green-100"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          {/* Error Banner */}
          {errorMsg && (
            <div className="border-t border-red-100 bg-red-50 px-3 py-1.5 text-[11px] text-red-600">
              {errorMsg}
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-slate-100 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              placeholder="Ask about groceries, meals, units..."
              className="flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-900 outline-none focus:border-green-500 focus:bg-white disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-600 text-white transition hover:bg-green-700 disabled:opacity-50"
              aria-label="Send message"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
              </svg>
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2 rounded-full bg-green-600 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-green-700 active:scale-95"
      >
        {open ? (
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l1.9 5.8a2 2 0 001.3 1.3L21 12l-5.8 1.9a2 2 0 00-1.3 1.3L12 21l-1.9-5.8a2 2 0 00-1.3-1.3L3 12l5.8-1.9a2 2 0 001.3-1.3L12 3z" />
          </svg>
        )}
        <span>{open ? 'Close AI' : 'AI Assistant'}</span>
      </button>
    </div>
  );
}