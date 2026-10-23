import { useState } from 'react';
import { FiCheckCircle, FiFlag, FiBarChart2 } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';
import VoteControls from './VoteControls';
import AIBadge from './AIBadge';
import QualityScoreBar from './QualityScoreBar';
import CommentThread from '../comment/CommentThread';
import { useAuth } from '../../context/AuthContext';

export default function AnswerCard({ answer, questionAuthorId, questionId, onAccept }) {
  const { profile } = useAuth();
  const [qualityScores, setQualityScores] = useState(answer.qualityScores);
  const [eli5, setEli5] = useState(null);
  const [showComments, setShowComments] = useState(false);
  const isQuestionOwner = profile?._id === questionAuthorId;

  const fetchQualityScore = async () => {
    try {
      const { data } = await api.get(`/answers/${answer._id}/quality-score`);
      setQualityScores(data.qualityScores);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not score this answer right now');
    }
  };

  const fetchEli5 = async () => {
    try {
      const { data } = await api.post(`/answers/${answer._id}/eli5`);
      setEli5(data.simplified);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not simplify this answer right now');
    }
  };

  const report = async () => {
    await api.post('/reports', { targetType: 'answer', targetId: answer._id, reason: 'User reported via UI' });
    toast.success('Reported — our team will review this');
  };

  return (
    <div className={`card ${answer.isAccepted ? 'border-2 border-ember/40' : ''}`}>
      <div className="flex gap-4">
        <VoteControls targetType="answer" targetId={answer._id} initialScore={answer.voteScore} />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            {answer.isAIGenerated ? (
              <AIBadge confidence={answer.aiConfidenceScore} />
            ) : (
              <span className="text-sm font-medium">{answer.authorId?.name}</span>
            )}
            {answer.isAccepted && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-ember">
                <FiCheckCircle size={14} /> Accepted answer
              </span>
            )}
          </div>

          <p className="text-sm whitespace-pre-wrap leading-relaxed">{answer.body}</p>

          {eli5 && (
            <div className="mt-3 p-3 rounded-xl bg-signal-to/10 text-sm">
              <p className="text-xs font-medium text-signal-to mb-1">Explain like I'm 5</p>
              {eli5}
            </div>
          )}

          <QualityScoreBar scores={qualityScores} />

          <div className="flex items-center gap-3 mt-3 text-xs text-slate-400">
            {isQuestionOwner && !answer.isAccepted && (
              <button onClick={() => onAccept(answer._id)} className="hover:text-ember font-medium">
                Accept answer
              </button>
            )}
            {!qualityScores?.accuracy && (
              <button onClick={fetchQualityScore} className="flex items-center gap-1 hover:text-signal-to">
                <FiBarChart2 size={12} /> Quality score
              </button>
            )}
            {!eli5 && (
              <button onClick={fetchEli5} className="hover:text-signal-to">Explain like I'm 5</button>
            )}
            <button onClick={() => setShowComments((s) => !s)} className="hover:underline">
              {showComments ? 'Hide comments' : 'Comments'}
            </button>
            <button onClick={report} className="ml-auto flex items-center gap-1 hover:text-red-400">
              <FiFlag size={12} /> Report
            </button>
          </div>

          {showComments && <CommentThread parentType="answer" parentId={answer._id} />}
        </div>
      </div>
    </div>
  );
}
