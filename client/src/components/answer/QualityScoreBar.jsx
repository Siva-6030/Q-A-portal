const LABELS = { accuracy: 'Accuracy', completeness: 'Completeness', readability: 'Readability' };

export default function QualityScoreBar({ scores }) {
  if (!scores || Object.values(scores).every((v) => v == null)) return null;

  return (
    <div className="mt-3 space-y-1.5">
      {Object.entries(scores).map(([key, value]) =>
        value == null ? null : (
          <div key={key} className="flex items-center gap-2">
            <span className="text-[11px] w-24 text-slate-400 font-mono">{LABELS[key]}</span>
            <div className="flex-1 h-1.5 rounded-full bg-black/5 dark:bg-white/10 overflow-hidden">
              <div className="h-full bg-signal-gradient rounded-full" style={{ width: `${value}%` }} />
            </div>
            <span className="text-[11px] font-mono w-8 text-right">{value}</span>
          </div>
        )
      )}
    </div>
  );
}
