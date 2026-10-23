import { FiChevronUp, FiChevronDown } from 'react-icons/fi';
import { useVote } from '../../hooks/useVote';

export default function VoteControls({ targetType, targetId, initialScore }) {
  const { score, vote, pending } = useVote(targetType, targetId, initialScore);

  return (
    <div className="flex flex-col items-center gap-1">
      <button
        onClick={() => vote(1)}
        disabled={pending}
        className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 hover:text-signal-to transition"
        aria-label="Upvote"
      >
        <FiChevronUp size={20} />
      </button>
      <span className="font-mono text-sm font-medium tabular-nums">{score}</span>
      <button
        onClick={() => vote(-1)}
        disabled={pending}
        className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 hover:text-ember transition"
        aria-label="Downvote"
      >
        <FiChevronDown size={20} />
      </button>
    </div>
  );
}
