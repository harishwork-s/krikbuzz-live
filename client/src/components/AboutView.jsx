import BrandLogo from './BrandLogo.jsx';
import {
  IconArrowRight,
  IconChat,
  IconMail,
  IconRadio,
  IconShield,
  IconSparkles,
  IconTrophy,
} from './Icons.jsx';

const CAPABILITIES = [
  {
    title: 'Real-Time WebSocket Match Centre',
    desc: 'Every delivery is persisted with a monotonic sequence number and fanned out in under a second. Reconnecting fans catch up on missed balls in exact order before switching back to live updates.',
    Icon: IconRadio,
    tint: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    title: 'Grounded AI Commentary & Q&A',
    desc: 'One-line commentary generates asynchronously after every ball so AI latency never slows down live scores. Ask the Match answers strictly from recorded match data and refuses unrecorded facts.',
    Icon: IconSparkles,
    tint: 'bg-violet-50 text-violet-700 border-violet-200',
  },
  {
    title: 'Live Over Predictions & Ranks',
    desc: 'Lock run-bucket calls (0–5, 6–10, or 11+) before an over begins. One prediction per fan per over, scored automatically after the over finishes (+10 pts exact, +3 pts adjacent) on a live leaderboard.',
    Icon: IconTrophy,
    tint: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  {
    title: 'AI-Moderated Fan Chat',
    desc: 'Share live reactions with fellow cricket fans in real time, protected by a 5 messages per 10 seconds rate limit and toxicity/profanity filtering (HTTP 422).',
    Icon: IconChat,
    tint: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  {
    title: 'Role-Based Fan & Admin Controls',
    desc: 'JWT-authenticated sessions enforce fan and admin permissions on the server. Admins control the live simulator (`start`, `stop`, `step`) while fans predict, chat, and explore stats safely.',
    Icon: IconShield,
    tint: 'bg-slate-100 text-slate-700 border-slate-200',
  },
];

export default function AboutView({ onOpenMatch }) {
  return (
    <div className="space-y-7">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#ecfdf5] via-[#e2fbf0] to-[#d1fae5] shadow-[0_14px_38px_-14px_rgba(5,150,105,0.2),0_2px_8px_rgba(6,78,59,0.05)] p-5 sm:p-9">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_12%_0%,rgba(255,255,255,0.7),transparent_60%)]"
        />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-3">
              <BrandLogo size="lg" />
              <div>
                <div className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#064e3b]">
                  About Krikbuzz <span className="text-emerald-600">Live</span>
                </div>
                <div className="text-xs font-bold uppercase tracking-widest text-[#047857]">
                  Real-Time Cricket Match Centre with Grounded AI
                </div>
              </div>
            </div>
            <p className="text-sm sm:text-[15px] text-[#047857] leading-relaxed">
              Krikbuzz Live is a cricket-first web match centre designed for fans watching ball by ball on mobile and desktop — combining sub-second WebSocket score updates, sequence-based reconnect replay, interactive over predictions, moderated fan chat, and grounded AI insights.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenMatch('feed')}
            className="w-full md:w-auto shrink-0 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-2xl bg-[#065f46] px-6 py-3 text-sm font-bold text-white hover:bg-[#064e3b] transition shadow-md shadow-emerald-900/20 cursor-pointer"
          >
            <span>Open Live Match</span>
            <IconArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Platform Pillars */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-xl font-extrabold text-slate-900">
            How Krikbuzz Live Works
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Every feature is engineered around accuracy, speed, and cricket fan trust.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {CAPABILITIES.map(({ title, desc, Icon, tint }) => (
            <article key={title} className="kb-card rounded-3xl p-5 space-y-3">
              <span
                className={`h-10 w-10 rounded-2xl border flex items-center justify-center ${tint}`}
              >
                <Icon className="w-5 h-5" />
              </span>
              <h3 className="font-display text-base font-extrabold text-slate-900">
                {title}
              </h3>
              <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                {desc}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Contact / Support Section */}
      <section className="kb-card rounded-3xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-start gap-4">
          <span className="h-11 w-11 shrink-0 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
            <IconMail className="w-5 h-5" />
          </span>
          <div>
            <h2 className="font-display text-lg font-extrabold text-slate-900">
              Contact &amp; Match Support
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl leading-relaxed">
              Questions about live match scoring, account access, or fixture coverage? Reach our match-centre desk anytime.
            </p>
          </div>
        </div>

        <a
          href="mailto:support@krikbuzz.live"
          className="shrink-0 inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 transition shadow-sm shadow-emerald-600/20"
        >
          <IconMail className="w-4 h-4" />
          <span>support@krikbuzz.live</span>
        </a>
      </section>
    </div>
  );
}
