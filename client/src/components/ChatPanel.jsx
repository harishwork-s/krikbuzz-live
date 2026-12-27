import { useEffect, useState } from 'react';
import { resolveTeam } from '../constants/teams.js';
import { TeamFlag } from './TeamFlag.jsx';
import { avatarColor, formatTime } from '../utils/cricket.js';
import { lookupChatUserProfile } from '../utils/profiles.js';
import { IconClose, IconSend, IconShield } from './Icons.jsx';

export default function ChatPanel({
  messages,
  chatText,
  setChatText,
  chatError,
  token,
  user,
  onSendChat,
  onOpenAuth,
  chatEndRef,
}) {
  const [selectedProfile, setSelectedProfile] = useState(null);

  useEffect(() => {
    if (!selectedProfile) return;
    function onKey(e) {
      if (e.key === 'Escape') setSelectedProfile(null);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedProfile]);

  function openFanProfile(message) {
    setSelectedProfile(lookupChatUserProfile(message, user));
  }

  return (
    <section className="relative kb-card rounded-3xl flex flex-col h-[460px] sm:h-[520px] lg:h-[580px] overflow-hidden">
      {/* Header */}
      <div className="shrink-0 px-4 sm:px-5 py-3 sm:py-3.5 border-b border-slate-200/80 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-kb-ring absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-70" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
          </span>
          <div>
            <h2 className="font-display text-sm font-extrabold text-slate-900 leading-none">
              Live Stadium Chat
            </h2>
            <p className="text-[10px] text-slate-500 mt-1">
              Click any fan name or avatar to view their profile
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-bold">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-emerald-700">
            <IconShield className="w-3 h-3" />
            AI Moderated
          </span>
          <span className="rounded-full bg-white border border-slate-200 px-2 py-0.5 text-slate-600">
            5 msg / 10s
          </span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-3 bg-slate-50/35">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-xs text-slate-500 space-y-1">
            <p className="font-bold text-slate-700">No messages yet</p>
            <p>Start the stadium buzz by sending the first reaction!</p>
          </div>
        ) : (
          messages.map((m) => {
            const isMine = user && m.user_id === user.id;
            const displayName = isMine ? user.name || m.user_name : m.user_name;
            return (
              <div
                key={m.id}
                className={`animate-kb-in flex items-start gap-2.5 ${
                  isMine ? 'flex-row-reverse' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => openFanProfile(m)}
                  title={`View ${displayName}'s profile`}
                  aria-label={`View ${displayName}'s profile`}
                  className={`h-7 w-7 shrink-0 rounded-full border text-[11px] font-bold flex items-center justify-center mt-0.5 cursor-pointer hover:ring-2 hover:ring-emerald-400/50 transition ${avatarColor(
                    displayName
                  )}`}
                >
                  {displayName?.charAt(0)?.toUpperCase() || '?'}
                </button>
                <div className={`max-w-[80%] flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                  <div className="flex items-center gap-2 mb-1 px-1">
                    <button
                      type="button"
                      onClick={() => openFanProfile(m)}
                      className="text-[11px] font-semibold text-slate-700 hover:text-emerald-700 hover:underline transition cursor-pointer"
                    >
                      {isMine ? `${displayName} (You)` : displayName}
                    </button>
                    {m.created_at && (
                      <span className="text-[10px] text-slate-400 tabular-nums">
                        {formatTime(m.created_at)}
                      </span>
                    )}
                  </div>
                  <div
                    className={`rounded-2xl px-3.5 py-2 text-[13px] leading-relaxed border shadow-xs ${
                      isMine
                        ? 'bg-emerald-600 border-emerald-600 text-white rounded-tr-sm'
                        : 'bg-white border-slate-200 text-slate-800 rounded-tl-sm'
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Error */}
      {chatError && (
        <div
          role="alert"
          className="mx-4 mb-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700"
        >
          {chatError}
        </div>
      )}

      {/* Composer */}
      <div className="shrink-0 p-3 sm:p-3.5 border-t border-slate-200/80 bg-white">
        {token ? (
          <form onSubmit={onSendChat} className="flex items-center gap-2 min-w-0">
            <input
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              placeholder="React to the match…"
              className="flex-1 min-w-0 min-h-[44px] rounded-xl bg-slate-50 border border-slate-200 px-3.5 sm:px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-emerald-500 transition-colors"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] rounded-xl bg-emerald-600 px-3.5 sm:px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition cursor-pointer shrink-0 shadow-sm shadow-emerald-600/20"
            >
              <IconSend className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={onOpenAuth}
            className="w-full min-h-[44px] rounded-xl border border-emerald-300 bg-emerald-50 py-2.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 transition cursor-pointer"
          >
            Sign in to join the live stadium chat
          </button>
        )}
      </div>

      {/* Read-only Fan Profile Popover / Modal */}
      {selectedProfile && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Fan profile"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedProfile(null);
          }}
          className="absolute inset-0 z-30 bg-slate-900/35 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div className="animate-kb-pop w-full max-w-xs rounded-3xl bg-white border border-slate-200 shadow-2xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`h-11 w-11 shrink-0 rounded-full border text-base font-extrabold flex items-center justify-center ${avatarColor(
                    selectedProfile.name
                  )}`}
                >
                  {selectedProfile.name?.charAt(0)?.toUpperCase() || '?'}
                </span>
                <div className="min-w-0">
                  <div className="font-display text-base font-extrabold text-slate-900 truncate">
                    {selectedProfile.name}
                  </div>
                  <div className="text-[11px] font-semibold text-emerald-700">
                    Krikbuzz Fan Profile
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProfile(null)}
                aria-label="Close fan profile"
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                <IconClose className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-2.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Age
                  </div>
                  <div className="font-semibold text-slate-800 mt-0.5 tabular-nums">
                    {selectedProfile.age || 'Not shared'}
                  </div>
                </div>
                <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/70 p-2.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                    Favorite team
                  </div>
                  {(() => {
                    const fav = resolveTeam(selectedProfile.favoriteTeam);
                    if (fav) {
                      return (
                        <div className="flex items-center gap-1.5 font-semibold text-[#064e3b] mt-0.5 truncate">
                          <TeamFlag code={fav.code} size="xs" />
                          <span className="truncate">{fav.country}</span>
                        </div>
                      );
                    }
                    return (
                      <div className="font-semibold text-[#064e3b] mt-0.5 truncate">
                        {selectedProfile.favoriteTeam || 'Not set'}
                      </div>
                    );
                  })()}
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Bio
                </div>
                <p className="text-slate-700 mt-1 leading-relaxed">
                  {selectedProfile.bio || 'No bio added yet.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
