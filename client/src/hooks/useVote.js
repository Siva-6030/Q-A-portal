import { useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

// Encapsulates the optimistic-update pattern used by both question and answer voting.
export function useVote(targetType, targetId, initialScore) {
  const [score, setScore] = useState(initialScore);
  const [pending, setPending] = useState(false);

  const vote = async (value) => {
    if (pending) return;
    setPending(true);
    const previous = score;
    setScore((s) => s + value); // optimistic
    try {
      const { data } = await api.post('/votes', { targetType, targetId, value });
      setScore(data.voteScore); // reconcile with server truth
    } catch {
      setScore(previous);
      toast.error('Vote failed — please try again');
    } finally {
      setPending(false);
    }
  };

  return { score, vote, pending };
}
