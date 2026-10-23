import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Modal from '../common/Modal';

// AI Debate Mode — triggered when two answers disagree and are close in vote score.
// Compares them and gives strengths/weaknesses/likely-more-accurate.
export default function DebateModal({ open, onClose, answerIdA, answerIdB, labelA, labelB }) {
  const [loading, setLoading] = useState(false);
  const [debate, setDebate] = useState(null);

  const runDebate = async () => {
    setLoading(true);
    setDebate(null);
    try {
      const { data } = await api.post('/answers/debate', { answerIdA, answerIdB });
      setDebate(data.debate);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not compare these answers right now');
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="AI Debate Mode">
      {!debate && !loading && (
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
            These two answers disagree. AI will compare {labelA} and {labelB} and estimate which is more accurate.
          </p>
          <button onClick={runDebate} className="btn-primary w-full">Compare answers</button>
        </div>
      )}

      {loading && <p className="text-sm text-slate-400">Comparing answers...</p>}

      {debate && (
        <div className="space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="font-medium mb-1">{labelA}</p>
              <p className="text-xs text-green-500 mb-1">+ {debate.strengthsA}</p>
              <p className="text-xs text-red-400">− {debate.weaknessesA}</p>
            </div>
            <div>
              <p className="font-medium mb-1">{labelB}</p>
              <p className="text-xs text-green-500 mb-1">+ {debate.strengthsB}</p>
              <p className="text-xs text-red-400">− {debate.weaknessesB}</p>
            </div>
          </div>
          <div className="pt-2 border-t border-black/5 dark:border-white/10">
            <p className="text-xs font-medium text-signal-to mb-1">
              Likely more accurate: {debate.likelyMoreAccurate === 'A' ? labelA : debate.likelyMoreAccurate === 'B' ? labelB : 'Inconclusive'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{debate.reasoning}</p>
          </div>
        </div>
      )}
    </Modal>
  );
}
