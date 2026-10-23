export function QuestionCardSkeleton() {
  return (
    <div className="card animate-pulse space-y-3">
      <div className="h-4 w-2/3 rounded bg-black/10 dark:bg-white/10" />
      <div className="h-3 w-full rounded bg-black/10 dark:bg-white/10" />
      <div className="h-3 w-4/5 rounded bg-black/10 dark:bg-white/10" />
      <div className="flex gap-2 pt-2">
        <div className="h-5 w-14 rounded-full bg-black/10 dark:bg-white/10" />
        <div className="h-5 w-14 rounded-full bg-black/10 dark:bg-white/10" />
      </div>
    </div>
  );
}
