import { useEffect, useState } from 'react';
import { TEAM_LIST, resolveTeam } from '../constants/teams.js';
import { TeamFlag } from './TeamFlag.jsx';
import { IconCheck, IconClose, IconLock } from './Icons.jsx';

export default function ProfileModal({ open, user, profile, onSave, onClose }) {
  const [name, setName] = useState(profile?.name ?? user?.name ?? '');
  const [age, setAge] = useState(profile?.age ?? '');
  const initialTeam = resolveTeam(profile?.favoriteTeam);
  const [favoriteTeam, setFavoriteTeam] = useState(
    initialTeam ? initialTeam.code : profile?.favoriteTeam ?? ''
  );
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    if (!open) return;
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || !user) return null;

  function handleSubmit(e) {
    e.preventDefault();
    onSave({
      name: name.trim() || user.name,
      age: String(age).trim(),
      favoriteTeam: favoriteTeam.trim(),
      bio: bio.trim(),
    });
    setSavedMsg('Profile saved successfully.');
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Edit profile"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
    >
      <div className="animate-kb-pop w-full max-w-md max-h-[90svh] overflow-y-auto bg-white border border-slate-200 shadow-2xl rounded-3xl p-5 sm:p-6 space-y-4 sm:space-y-5 relative my-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-extrabold text-slate-900">
              Edit Profile
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Personalize how you appear to fellow cricket fans.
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

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Name */}
          <div className="space-y-1">
            <label htmlFor="profile-name" className="text-xs font-semibold text-slate-700 pl-0.5">
              Name
            </label>
            <input
              id="profile-name"
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setSavedMsg('');
              }}
              placeholder="Your display name"
              className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-emerald-500 transition-colors"
            />
          </div>

          {/* Age */}
          <div className="space-y-1">
            <label htmlFor="profile-age" className="text-xs font-semibold text-slate-700 pl-0.5">
              Age
            </label>
            <input
              id="profile-age"
              type="number"
              min="1"
              max="120"
              value={age}
              onChange={(e) => {
                setAge(e.target.value);
                setSavedMsg('');
              }}
              placeholder="e.g. 24"
              className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-emerald-500 transition-colors tabular-nums"
            />
          </div>

          {/* Email Address (Locked / Read-only) */}
          <div className="space-y-1">
            <label
              htmlFor="profile-email"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 pl-0.5"
            >
              <span>Email Address</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 border border-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                <IconLock className="w-2.5 h-2.5" />
                Locked
              </span>
            </label>
            <div className="relative">
              <input
                id="profile-email"
                type="email"
                value={user.email || ''}
                readOnly
                disabled
                className="w-full rounded-xl bg-slate-100 border border-slate-200 px-3.5 py-2.5 pr-9 text-sm text-slate-500 cursor-not-allowed"
              />
              <IconLock className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Favorite team */}
          <div className="space-y-1">
            <label
              htmlFor="profile-favorite-team"
              className="text-xs font-semibold text-slate-700 pl-0.5"
            >
              Favorite team
            </label>
            <div className="flex items-center gap-2">
              {favoriteTeam && resolveTeam(favoriteTeam) && (
                <div className="h-[42px] px-2.5 rounded-xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-center shrink-0">
                  <TeamFlag code={favoriteTeam} size="md" />
                </div>
              )}
              <select
                id="profile-favorite-team"
                value={favoriteTeam}
                onChange={(e) => {
                  setFavoriteTeam(e.target.value);
                  setSavedMsg('');
                }}
                className="flex-1 rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-emerald-500 transition-colors cursor-pointer"
              >
                <option value="">Select a favorite team</option>
                {TEAM_LIST.map((team) => (
                  <option key={team.code} value={team.code}>
                    {team.country} ({team.code}) — {team.displayName}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-[11px] text-slate-500 pl-0.5 leading-snug">
              You will receive updates when these Teams you are entered plays everytime
            </p>
          </div>

          {/* Bio */}
          <div className="space-y-1">
            <label htmlFor="profile-bio" className="text-xs font-semibold text-slate-700 pl-0.5">
              Bio
            </label>
            <textarea
              id="profile-bio"
              rows={3}
              maxLength={240}
              value={bio}
              onChange={(e) => {
                setBio(e.target.value);
                setSavedMsg('');
              }}
              placeholder="Tell other cricket fans about your favourite players or match memories…"
              className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-emerald-500 transition-colors resize-none"
            />
            <p className="text-[11px] text-slate-500 pl-0.5 leading-snug">
              Visible to other users, when your profile clicked to view in the fan chat
            </p>
          </div>

          {savedMsg && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800"
            >
              <IconCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{savedMsg}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white py-3 text-sm font-extrabold transition shadow-sm shadow-emerald-600/25 cursor-pointer"
          >
            Submit
          </button>
        </form>
      </div>
    </div>
  );
}
