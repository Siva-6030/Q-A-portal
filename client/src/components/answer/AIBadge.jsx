import { FiZap } from 'react-icons/fi';

export default function AIBadge({ confidence }) {
  return (
    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-signal-gradient text-white text-xs font-medium">
      <FiZap size={12} />
      AI generated
      {confidence != null && <span className="opacity-80">· {confidence}% confidence</span>}
    </div>
  );
}
