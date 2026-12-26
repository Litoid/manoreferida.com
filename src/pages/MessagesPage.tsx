import React, { useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useMarketplace } from '../store/useMarketplaceStore';

export const MessagesPage: React.FC = () => {
  const { threads, sendMessage, appendIncomingMessage } = useMarketplace();
  const [scope, setScope] = useState<'all' | 'hiring' | 'working' | 'direct'>('all');
  const [selectedId, setSelectedId] = useState(threads[0]?.id ?? '');
  const [draft, setDraft] = useState('');
  const [wsLive, setWsLive] = useState(false);

  const filtered = threads.filter((t) => scope === 'all' || t.scope === scope);
  const active = filtered.find((t) => t.id === selectedId) ?? filtered[0] ?? threads[0];

  useEffect(() => {
    if (!active?.id || typeof window === 'undefined' || typeof WebSocket === 'undefined') return;
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/api/chat/threads/${encodeURIComponent(active.id)}/ws`;

    let ws: WebSocket | null = null;
    try {
      ws = new WebSocket(wsUrl);
      ws.onopen = () => setWsLive(true);
      ws.onclose = () => setWsLive(false);
      ws.onerror = () => setWsLive(false);
      ws.onmessage = (event) => {
        try {
          const frame = JSON.parse(String(event.data)) as {
            type?: string;
            message?: { id: string; text: string; senderName?: string; createdAt?: string };
            messages?: Array<{ id: string; text: string; senderName?: string; createdAt?: string }>;
          };
          if (frame.type === 'message' && frame.message) {
            appendIncomingMessage(active.id, frame.message);
          } else if (frame.type === 'history' && Array.isArray(frame.messages)) {
            for (const m of frame.messages) {
              appendIncomingMessage(active.id, m);
            }
          }
        } catch {
          // Ignore malformed WS frames
        }
      };
    } catch {
      setWsLive(false);
    }

    return () => {
      setWsLive(false);
      if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
        ws.close();
      }
    };
  }, [active?.id, appendIncomingMessage]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!active || !draft.trim()) return;
    sendMessage(active.id, draft);
    setDraft('');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h1 className="text-[26px] sm:text-[32px] font-bold tracking-[-0.03em]">Mensajes</h1>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
              wsLive
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : 'mr-card-nested mr-text-muted'
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${wsLive ? 'bg-emerald-400' : 'bg-zinc-500'}`} />
            {wsLive ? 'En vivo' : 'Local'}
          </span>
        </div>
        <div className="inline-flex rounded-full mr-card p-1 gap-1">
          {(
            [
              { id: 'all', label: 'Todos' },
              { id: 'hiring', label: 'Familia' },
              { id: 'working', label: 'Trabajando' },
              { id: 'direct', label: 'Directos' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setScope(tab.id)}
              className={`rounded-full px-3 py-1 text-[12px] font-medium ${
                scope === tab.id ? 'bg-[var(--mr-surface-elevated)] text-white' : 'mr-text-muted'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 min-h-[460px]">
        {/* Thread list */}
        <aside className="mr-card rounded-2xl p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="p-6 text-center text-[13px] mr-text-muted">
              No hay conversaciones en esta vista.
            </div>
          ) : (
            filtered.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedId(t.id)}
                className={`w-full text-left rounded-xl p-3 flex items-start gap-3 transition-colors ${
                  active?.id === t.id ? 'mr-card-nested' : 'hover:bg-[var(--mr-surface-hover)]'
                }`}
              >
                <span
                  className="h-9 w-9 shrink-0 rounded-full flex items-center justify-center text-[12px] font-bold text-white"
                  style={{ backgroundColor: t.participantAccent }}
                >
                  {t.participantInitials}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13.5px] font-semibold truncate">{t.participantName}</span>
                    <span className="text-[11px] mr-text-muted shrink-0">{t.lastMessageAt}</span>
                  </div>
                  <div className="text-[12px] mr-text-muted truncate">{t.contextTitle}</div>
                </div>
              </button>
            ))
          )}
        </aside>

        {/* Active conversation */}
        <section className="md:col-span-2 mr-card rounded-2xl flex flex-col overflow-hidden">
          {active && (
            <>
              <div className="px-5 py-3.5 border-b mr-border flex items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-[15px]">{active.participantName}</div>
                  <div className="text-[12px] mr-text-muted">{active.contextTitle}</div>
                </div>
                {active.participantUsername && (
                  <Link
                    to={`/u/${active.participantUsername}`}
                    className="mr-btn-ghost rounded-full px-3.5 py-1.5 text-[12px] font-medium"
                  >
                    Ver perfil
                  </Link>
                )}
              </div>

              <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[340px]">
                {active.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col ${m.sender === 'me' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-[13.5px] leading-relaxed ${
                        m.sender === 'me'
                          ? 'bg-white text-[#0D0E11] font-medium'
                          : 'mr-card-nested text-[var(--mr-text-primary)]'
                      }`}
                    >
                      {m.text}
                    </div>
                    <span className="mt-1 text-[10.5px] mr-text-muted">{m.sentAtText}</span>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSend} className="p-3 border-t mr-border flex items-center gap-2">
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Escribe un mensaje directo..."
                  className="flex-1 rounded-full mr-card-nested px-4 py-2.5 text-[13.5px] outline-none"
                />
                <button
                  type="submit"
                  className="mr-btn-primary h-10 w-10 rounded-full flex items-center justify-center shrink-0"
                  aria-label="Enviar mensaje"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
};
