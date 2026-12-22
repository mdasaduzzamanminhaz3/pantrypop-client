'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { apiRequest } from '@/lib/api';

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

interface ChatApiResponse {
  data?: {
    reply?: string;
    products?: SuggestedProduct[];
  };
  reply?: string;
  products?: SuggestedProduct[];
  message?: string;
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

export function GroceryAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);

  // Draggable floating button: default position is bottom-right (CSS below).
  // The user can drag it anywhere; on release it snaps to the nearest side
  // edge and the spot is remembered in localStorage.
  const fabRef = useRef<HTMLButtonElement | null>(null);
  const [fabPos, setFabPos] = useState<{ x: number; y: number } | null>(null);
  const [fabSide, setFabSide] = useState<'left' | 'right'>('right');
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);
  const suppressClickRef = useRef(false);

  // Restore the remembered spot (side + vertical position) on load.
  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem('pantrypop-ai-fab-pos') || 'null'
      ) as { side?: string; y?: number } | null;
      if (!saved || typeof saved.y !== 'number') return;
      const btn = fabRef.current;
      const w = btn?.offsetWidth ?? 150;
      const h = btn?.offsetHeight ?? 48;
      const side = saved.side === 'left' ? 'left' : 'right';
      setFabSide(side);
      setFabPos({
        x: side === 'left' ? 12 : window.innerWidth - w - 12,
        y: Math.min(Math.max(8, saved.y), window.innerHeight - h - 8),
      });
    } catch {
      // ignore malformed saved position
    }
  }, []);

  // Keep the button on screen when the window is resized / rotated.
  useEffect(() => {
    const onResize = () => {
      setFabPos((pos) => {
        if (!pos) return pos;
        const btn = fabRef.current;
        const w = btn?.offsetWidth ?? 150;
        const h = btn?.offsetHeight ?? 48;
        return {
          x:
            fabSide === 'left'
              ? 12
              : Math.max(8, window.innerWidth - w - 12),
          y: Math.min(Math.max(8, pos.y), window.innerHeight - h - 8),
        };
      });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [fabSide]);

  const handleFabPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origX: rect.left,
      origY: rect.top,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleFabPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    drag.moved = true;
    setDragging(true);
    const w = e.currentTarget.offsetWidth;
    const h = e.currentTarget.offsetHeight;
    setFabPos({
      x: Math.min(Math.max(8, drag.origX + dx), window.innerWidth - w - 8),
      y: Math.min(Math.max(8, drag.origY + dy), window.innerHeight - h - 8),
    });
  };

  const handleFabPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    dragRef.current = null;
    setDragging(false);
    if (!drag || !drag.moved) return;
    // It was a drag, not a tap: do not toggle the chat open/closed.
    suppressClickRef.current = true;
    const w = e.currentTarget.offsetWidth;
    const rect = e.currentTarget.getBoundingClientRect();
    const side: 'left' | 'right' =
      rect.left + w / 2 < window.innerWidth / 2 ? 'left' : 'right';
    const snapped = {
      x: side === 'left' ? 12 : window.innerWidth - w - 12,
      y: rect.top,
    };
    setFabSide(side);
    setFabPos(snapped);
    try {
      localStorage.setItem(
        'pantrypop-ai-fab-pos',
        JSON.stringify({ side, y: snapped.y })
      );
    } catch {
      // storage unavailable; position just won't persist
    }
  };

  const handleFabClick = () => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    setOpen((prev) => !prev);
  };

  // Chat panel placement relative to the (possibly moved) button.
  const panelStyle: React.CSSProperties | undefined = fabPos
    ? (() => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const panelW = Math.min(390, vw - 32);
        const panelH = Math.min(520, vh - 112);
        const btnW = fabRef.current?.offsetWidth ?? 150;
        const btnH = fabRef.current?.offsetHeight ?? 48;
        const left =
          fabSide === 'left'
            ? Math.min(fabPos.x, vw - panelW - 8)
            : Math.max(8, fabPos.x + btnW - panelW);
        const top =
          fabPos.y > panelH + 20
            ? fabPos.y - panelH - 12
            : Math.min(fabPos.y + btnH + 12, vh - panelH - 8);
        return { left, top, height: panelH };
      })()
    : undefined;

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
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    const historyPayload = messages
      .filter((m) => m.id !== 'welcome' && !m.isError)
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await apiRequest<ChatApiResponse>('/chats', {
        method: 'POST',
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
        }),
      });

      const reply =
        res?.data?.reply ||
        res?.reply ||
        'Sorry, I could not generate a response right now.';
      const products = Array.isArray(res?.data?.products)
        ? res.data.products
        : Array.isArray(res?.products)
          ? res.products
          : [];

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        role: 'assistant',
        content: reply,
        products,
        timestamp: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err: unknown) {
      const msg =
        err instanceof Error && err.message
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
          timestamp: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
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
    <div className="contents">
      {/* Chat panel: anchored to the floating button wherever it sits */}
      {open && (
        <div
          style={panelStyle}
          className={`fixed z-50 flex h-[520px] max-h-[calc(100dvh-7rem)] w-[calc(100vw-2rem)] max-w-[390px] flex-col overflow-hidden rounded-3xl border border-green-100 bg-white shadow-2xl ${
            fabPos ? '' : 'bottom-[5.5rem] right-5'
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between bg-green-600 px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 3l1.9 5.8a2 2 0 001.3 1.3L21 12l-5.8 1.9a2 2 0 00-1.3 1.3L12 21l-1.9-5.8a2 2 0 00-1.3-1.3L3 12l5.8-1.9a2 2 0 001.3-1.3L12 3z"
                  />
                </svg>
              </div>
              <div>
                <h3 className="text-sm font-semibold leading-tight">
                  Pantrypop AI Assistant
                </h3>
                <p className="text-[11px] text-green-100">
                  Powered by Gemini · Ready to help
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={clearChat}
                title="Clear chat"
                className="rounded-full p-1.5 text-green-100 transition hover:bg-white/15 hover:text-white"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 6h18M8 6V4h8v2m-1 0v14a2 2 0 01-2 2H9a2 2 0 01-2-2V6"
                  />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Close"
                className="rounded-full p-1.5 text-green-100 transition hover:bg-white/15 hover:text-white"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/70 p-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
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

                  {msg.products && msg.products.length > 0 && (
                    <div className="mt-2.5 space-y-2 border-t border-slate-100 pt-2.5">
                      {msg.products.map((p) => (
                        <Link
                          key={p._id}
                          href={`/shop/${p._id}`}
                          className="flex items-center justify-between gap-2 rounded-xl border border-green-100 bg-green-50/50 px-3 py-2 text-xs transition hover:border-green-300"
                        >
                          <div>
                            <p className="font-semibold text-slate-900">
                              {p.name}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {p.category} · {p.unit}
                            </p>
                          </div>
                          <span className="font-bold text-green-700">
                            ৳{p.price}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
                <span className="mt-1 px-1 text-[10px] text-slate-400">
                  {msg.timestamp}
                </span>
              </div>
            ))}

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
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"
                />
              </svg>
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        ref={fabRef}
        type="button"
        onClick={handleFabClick}
        onPointerDown={handleFabPointerDown}
        onPointerMove={handleFabPointerMove}
        onPointerUp={handleFabPointerUp}
        onPointerCancel={handleFabPointerUp}
        style={
          fabPos
            ? {
                left: fabPos.x,
                top: fabPos.y,
                transition: dragging ? 'none' : 'left 0.25s ease, top 0.25s ease',
              }
            : undefined
        }
        className={`group fixed z-50 flex touch-none select-none items-center rounded-full border border-green-100 bg-white p-1.5 text-sm font-semibold text-slate-800 shadow-[0_10px_30px_rgba(22,163,74,0.25)] ring-1 ring-black/5 transition-shadow hover:shadow-[0_14px_36px_rgba(22,163,74,0.32)] active:scale-[0.98] ${
          fabSide === 'right' ? 'flex-row-reverse' : ''
        } ${fabPos ? '' : 'bottom-5 right-5'} ${
          dragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        aria-label="AI Assistant (drag to move)"
      >
        <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-green-500 to-emerald-700 text-white shadow-inner">
          {open ? (
            <svg
              className="h-4.5 w-4.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          ) : (
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="currentColor"
              stroke="none"
            >
              <path d="M12 3l1.9 5.8a2 2 0 001.3 1.3L21 12l-5.8 1.9a2 2 0 00-1.3 1.3L12 21l-1.9-5.8a2 2 0 00-1.3-1.3L3 12l5.8-1.9a2 2 0 001.3-1.3L12 3z" />
            </svg>
          )}
          {!open && (
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-green-400" />
          )}
        </span>
        {/* Short label: always visible on phones (no hover there),
            expands on hover/focus on larger screens. */}
        <span className="max-w-[160px] overflow-hidden whitespace-nowrap px-2 opacity-100 transition-all duration-300 ease-out sm:max-w-0 sm:px-0 sm:opacity-0 sm:group-hover:max-w-[160px] sm:group-hover:px-2 sm:group-hover:opacity-100 sm:group-focus-visible:max-w-[160px] sm:group-focus-visible:px-2 sm:group-focus-visible:opacity-100">
          {open ? 'বন্ধ করুন' : 'কিছু জানতে চান?'}
        </span>
      </button>
    </div>
  );
}