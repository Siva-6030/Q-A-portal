export default function EmptyState({ title, message, action }) {
  return (
    <div className="text-center py-16 px-6">
      <h3 className="text-lg font-semibold mb-1">{title}</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">{message}</p>
      {action}
    </div>
  );
}
