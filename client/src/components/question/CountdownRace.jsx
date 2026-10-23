import { motion } from 'framer-motion';
import { useEffect } from 'react';
import { useCountdown } from '../../hooks/useCountdown';
import { useSocket } from '../../context/SocketContext';

// The signature interaction: a two-lane track showing the 60s race between
// a human answer and the AI fallback. Amber lane = human, indigo/cyan = AI.
// The lane fills as time elapses; if a human answer is accepted, the AI lane
// simply stops (handled by parent re-render when question.status changes).
export default function CountdownRace({ deadline, totalSeconds = 60, resolved }) {
  const { remaining, resync } = useCountdown(deadline);
  const socket = useSocket();

  useEffect(() => {
    if (!socket) return;
    const onTick = (payload) => resync(payload.remaining);
    socket.on('raceTick', onTick);
    return () => socket.off('raceTick', onTick);
  }, [socket]);

  if (resolved) return null;

  const elapsedPct = Math.min(100, ((totalSeconds - remaining) / totalSeconds) * 100);

  return (
    <div className="card border border-signal-to/20">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Human answers get priority — AI steps in if none is accepted in time
        </span>
        <span className="font-mono text-sm font-medium tabular-nums">{remaining}s</span>
      </div>

      <div className="relative h-3 rounded-full bg-black/5 dark:bg-white/10 overflow-hidden">
        {/* Human lane (amber) — the "runway" that shrinks as AI's lane grows */}
        <motion.div
          className="absolute inset-y-0 left-0 bg-ember-gradient rounded-full"
          animate={{ width: `${100 - elapsedPct}%` }}
          transition={{ ease: 'linear', duration: 1 }}
        />
        {/* AI lane (indigo/cyan) — grows from the right as the clock runs down */}
        <motion.div
          className="absolute inset-y-0 right-0 bg-signal-gradient rounded-full opacity-90"
          animate={{ width: `${elapsedPct}%` }}
          transition={{ ease: 'linear', duration: 1 }}
        />
      </div>

      <div className="flex justify-between mt-1.5 text-[11px] text-slate-400">
        <span>Human lane</span>
        <span>AI lane</span>
      </div>
    </div>
  );
}
