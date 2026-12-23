import { useEffect, useRef, useState } from 'react';
import { MessageSquare, ScrollText, Send } from 'lucide-react';

export default function ActivityLog({ gameState, onSendChat }) {
  const [tab, setTab] = useState('events');
  const [chatText, setChatText] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [gameState.logs.length, gameState.chat.length, tab]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!chatText.trim()) return;
    onSendChat(chatText);
    setChatText('');
  };

  return (
    <div className="cute-card flex h-[420px] flex-col rounded-3xl p-4 lg:h-full lg:min-h-[500px]">
      <div className="flex items-center gap-1.5 rounded-full border-2 border-pink-100 bg-pink-50/70 p-1">
        <button
          type="button"
          onClick={() => setTab('events')}
          className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold transition ${
            tab === 'events'
              ? 'bg-white text-pink-600 shadow-xs'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <ScrollText className="h-3.5 w-3.5" />
          Activity ({gameState.logs.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('chat')}
          className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold transition ${
            tab === 'chat'
              ? 'bg-white text-pink-600 shadow-xs'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <MessageSquare className="h-3.5 w-3.5" />
          Chat ({gameState.chat.length})
        </button>
      </div>

      {tab === 'events' ? (
        <div className="thin-scrollbar mt-3 flex-1 space-y-2 overflow-y-auto pr-1">
          {gameState.logs.map((entry) => (
            <div
              key={entry.id}
              className="rounded-2xl border border-pink-100 bg-white/90 px-3.5 py-2 text-xs font-semibold text-slate-600 shadow-2xs"
            >
              {entry.text}
            </div>
          ))}
          <div ref={endRef} />
        </div>
      ) : (
        <>
          <div className="thin-scrollbar mt-3 flex-1 space-y-2 overflow-y-auto pr-1">
            {gameState.chat.length === 0 ? (
              <p className="py-8 text-center text-xs font-semibold text-slate-400">
                No messages yet. Say hi to your friends! 💬
              </p>
            ) : (
              gameState.chat.map((msg) => (
                <div
                  key={msg.id}
                  className="rounded-2xl border border-violet-100 bg-white/90 px-3.5 py-2 text-xs shadow-2xs"
                >
                  <span className="font-extrabold text-pink-600">
                    {msg.senderEmoji} {msg.senderName}:{' '}
                  </span>
                  <span className="font-semibold text-slate-700">{msg.text}</span>
                </div>
              ))
            )}
            <div ref={endRef} />
          </div>

          <form onSubmit={handleSend} className="mt-3 flex gap-2">
            <input
              type="text"
              maxLength={200}
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              placeholder="Write something cute..."
              className="flex-1 rounded-full border-2 border-pink-100 bg-white px-4 py-2 text-xs font-bold text-slate-700 placeholder-slate-400 focus:border-pink-400 focus:outline-none"
            />
            <button
              type="submit"
              className="cute-btn-pink inline-flex items-center justify-center rounded-full px-3.5 py-2 text-white transition"
              aria-label="Send message"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </>
      )}
    </div>
  );
}
