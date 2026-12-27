import { useEffect } from 'react';
import BrandLogo from './BrandLogo.jsx';
import { IconClose } from './Icons.jsx';

export default function AuthModal({
  open,
  authMode,
  setAuthMode,
  name,
  setName,
  email,
  setEmail,
  password,
  setPassword,
  authError,
  onSubmit,
  onClose,
}) {
  useEffect(() => {
    if (!open) return;
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Account authentication"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
    >
      <div className="animate-kb-pop w-full max-w-sm max-h-[90svh] overflow-y-auto bg-white border border-slate-200 shadow-2xl rounded-3xl p-5 sm:p-6 space-y-4 sm:space-y-5 relative my-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2.5 mb-1">
              <BrandLogo size="md" />
              <span className="font-display font-extrabold text-slate-900 text-base">
                Krikbuzz <span className="text-emerald-600">Live</span>
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {authMode === 'login'
                ? 'Sign in to predict overs & join live chat.'
                : 'Create your free fan account.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          >
            <IconClose className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 border border-slate-200/80">
          {[
            ['login', 'Sign In'],
            ['signup', 'Sign Up'],
          ].map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              onClick={() => setAuthMode(mode)}
              className={`rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
                authMode === mode
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <form onSubmit={onSubmit} className="space-y-3">
          {authMode === 'signup' && (
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-600 pl-1">
                Full Name
              </label>
              <input
                required
                placeholder="e.g. Virat Fan"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-emerald-500"
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600 pl-1">
              Email
            </label>
            <input
              required
              type="email"
              placeholder="fan@krikbuzz.live"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-emerald-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600 pl-1">
              Password
            </label>
            <input
              required
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-emerald-500"
            />
          </div>

          {authError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
            >
              {authError}
            </div>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-extrabold text-white hover:bg-emerald-700 transition shadow-sm shadow-emerald-600/25 cursor-pointer mt-1"
          >
            {authMode === 'signup' ? 'Create Fan Account' : 'Sign In'}
          </button>
        </form>

        {authMode === 'login' && (
          <p className="text-[10px] text-center text-slate-400">
            Demo Fan prefilled · Admin credentials available in README
          </p>
        )}
      </div>
    </div>
  );
}
