import { IconMic, IconShield, IconSparkles } from './Icons.jsx';

const SUGGESTED_PROMPTS = [
  'Who is the top scorer so far?',
  'What is the current run rate?',
  'Who has taken the most wickets?',
  'What is the weather forecast?',
];

export default function AskAIPanel({
  question,
  setQuestion,
  answer,
  asking,
  listening,
  onAsk,
  onVoiceAsk,
}) {
  return (
    <section className="kb-card rounded-3xl p-5 sm:p-6 space-y-5 lg:min-h-[580px]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
            <IconSparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-extrabold text-slate-900">
              Ask the Match
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Strictly grounded in recorded deliveries — refuses unrecorded facts like weather or odds.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
          <IconShield className="w-3 h-3" />
          Grounded AI
        </span>
      </div>

      {/* Prompt Chips */}
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_PROMPTS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => {
              setQuestion(chip);
              onAsk(chip);
            }}
            className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 transition cursor-pointer"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onAsk();
        }}
        className="flex flex-col sm:flex-row gap-2.5"
      >
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask about score, batters, bowlers, run rate…"
          className="flex-1 rounded-2xl bg-slate-50 border border-slate-200 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-emerald-500 transition-colors"
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onVoiceAsk}
            title="Ask with voice"
            className={`inline-flex items-center justify-center gap-1.5 rounded-2xl border px-4 py-3 text-xs font-bold transition cursor-pointer shrink-0 ${
              listening
                ? 'bg-rose-50 border-rose-300 text-rose-700 animate-pulse'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <IconMic className="w-4 h-4" />
            <span>{listening ? 'Listening…' : 'Voice'}</span>
          </button>
          <button
            type="submit"
            disabled={asking}
            className="flex-1 sm:flex-none rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-extrabold text-white hover:bg-emerald-700 disabled:opacity-50 transition cursor-pointer shadow-sm shadow-emerald-600/20"
          >
            {asking ? 'Thinking…' : 'Ask AI'}
          </button>
        </div>
      </form>

      {/* Answer Display */}
      {asking && (
        <div className="rounded-2xl border border-slate-200 p-4 space-y-2">
          <div className="h-3 w-3/4 rounded kb-shimmer" />
          <div className="h-3 w-1/2 rounded kb-shimmer" />
        </div>
      )}

      {!asking && answer && (
        <div className="animate-kb-in rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 sm:p-5 space-y-2">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-emerald-700">
            <IconSparkles className="w-3.5 h-3.5" />
            AI Match Answer
          </div>
          <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
            {answer}
          </p>
        </div>
      )}
    </section>
  );
}
