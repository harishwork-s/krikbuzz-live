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
    <section className="kb-card rounded-3xl p-4 sm:p-6 flex flex-col lg:h-full gap-4 sm:gap-5">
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
          className="flex-1 min-w-0 min-h-[44px] rounded-2xl bg-slate-50 border border-slate-200 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-emerald-500 transition-colors"
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onVoiceAsk}
            title="Ask with voice"
            className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-2xl border px-4 py-3 text-xs font-bold transition cursor-pointer shrink-0 ${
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
            className="flex-1 sm:flex-none min-h-[44px] rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-extrabold text-white hover:bg-emerald-700 disabled:opacity-50 transition cursor-pointer shadow-sm shadow-emerald-600/20"
          >
            {asking ? 'Thinking…' : 'Ask AI'}
          </button>
        </div>
      </form>

      {/* Answer Display (stretches cleanly to match right rail height) */}
      {asking ? (
        <div className="flex-1 min-h-[160px] rounded-2xl border border-slate-200 p-5 flex flex-col justify-center gap-3">
          <div className="h-3.5 w-3/4 rounded kb-shimmer" />
          <div className="h-3.5 w-1/2 rounded kb-shimmer" />
          <div className="h-3.5 w-2/3 rounded kb-shimmer" />
        </div>
      ) : answer ? (
        <div className="animate-kb-in flex-1 min-h-[160px] rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-emerald-700">
              <IconSparkles className="w-3.5 h-3.5" />
              AI Match Answer
            </div>
            <p className="text-sm sm:text-[15px] text-slate-800 leading-relaxed whitespace-pre-line">
              {answer}
            </p>
          </div>
          <div className="pt-3 border-t border-emerald-200/70 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#047857]">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <IconShield className="w-3.5 h-3.5 text-emerald-600" />
              Grounded in recorded deliveries only
            </span>
            <span className="font-semibold text-[#065f46]">
              Try asking about wickets, CRR, or extras
            </span>
          </div>
        </div>
      ) : (
        <div className="flex-1 min-h-[160px] rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/35 p-5 flex flex-col items-center justify-center text-center gap-2">
          <span className="h-9 w-9 rounded-xl bg-emerald-100/80 text-emerald-600 flex items-center justify-center">
            <IconSparkles className="w-4 h-4" />
          </span>
          <div className="text-sm font-bold text-slate-800">
            Ready for your match question
          </div>
          <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
            Pick a quick prompt above, type a question, or tap <strong>Voice</strong> to get a grounded answer from live match stats.
          </p>
        </div>
      )}
    </section>
  );
}
