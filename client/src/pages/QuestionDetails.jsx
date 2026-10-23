import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import CountdownRace from '../components/question/CountdownRace';
import AnswerCard from '../components/answer/AnswerCard';
import VoteControls from '../components/answer/VoteControls';
import CommentThread from '../components/comment/CommentThread';
import TagPill from '../components/common/TagPill';
import DebateModal from '../components/answer/DebateModal';
import { FiBookmark, FiShuffle } from 'react-icons/fi';

// Two answers are worth debating when both have real (non-zero) votes and are
// within 2 points of each other — a rough proxy for "the community is split."
function findDebatablePair(answers) {
  const contenders = answers.filter((a) => !a.isAccepted).sort((a, b) => b.voteScore - a.voteScore);
  if (contenders.length < 2) return null;
  const [first, second] = contenders;
  if (Math.abs(first.voteScore - second.voteScore) <= 2 && first.voteScore > 0) {
    return [first, second];
  }
  return null;
}

export default function QuestionDetails() {
  const { id } = useParams();
  const [question, setQuestion] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [newAnswer, setNewAnswer] = useState('');
  const [bookmarked, setBookmarked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [debateOpen, setDebateOpen] = useState(false);
  const socket = useSocket();
  const { profile } = useAuth();

  const load = async () => {
    const { data } = await api.get(`/questions/${id}`);
    setQuestion(data.question);
    setAnswers(data.answers);
  };

  useEffect(() => {
    load();
  }, [id]);

  useEffect(() => {
    if (!socket) return;
    socket.emit('watchQuestion', id);
    const onNewAnswer = (payload) => {
      if (payload.questionId === id) setAnswers((a) => [...a, payload.answer]);
    };
    const onAIAnswer = (payload) => {
      if (payload.questionId === id) {
        setAnswers((a) => [...a, payload.answer]);
        toast('The AI answered — no human answer was accepted in time.', { icon: '⚡' });
        setQuestion((q) => ({ ...q, aiRaceResolved: true, aiAnswerGenerated: true }));
      }
    };
    socket.on('newAnswer', onNewAnswer);
    socket.on('aiAnswerPosted', onAIAnswer);
    return () => {
      socket.off('newAnswer', onNewAnswer);
      socket.off('aiAnswerPosted', onAIAnswer);
    };
  }, [socket, id]);

  const submitAnswer = async () => {
    if (!newAnswer.trim() || submitting) return;
    setSubmitting(true);
    try {
      const { data } = await api.post('/answers', { questionId: id, body: newAnswer });
      setAnswers((a) => [...a, data.answer]);
      setNewAnswer('');
      setQuestion((q) => ({ ...q, aiRaceResolved: true })); // a human answered — race is effectively over for UI purposes

      if (data.moderationFlag) {
        toast(
          "Your answer was posted, but flagged for review (it may be removed if a moderator confirms the flag).",
          { icon: '⚠️', duration: 6000 }
        );
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to post answer — please try again');
    } finally {
      setSubmitting(false);
    }
  };

  const acceptAnswer = async (answerId) => {
    await api.post(`/questions/${id}/accept-answer/${answerId}`);
    load();
  };

  const toggleBookmark = async () => {
    const { data } = await api.post('/bookmarks', { questionId: id });
    setBookmarked(data.bookmarked);
  };

  if (!question) return <p className="text-sm text-slate-400">Loading...</p>;

  const debatablePair = findDebatablePair(answers);

  return (
    <div className="max-w-3xl space-y-4">
      <div className="card">
        <div className="flex gap-4">
          <VoteControls targetType="question" targetId={question._id} initialScore={question.voteScore} />
          <div className="flex-1">
            <h1 className="text-xl font-display font-bold mb-2">{question.title}</h1>
            <p className="text-sm whitespace-pre-wrap leading-relaxed mb-3">{question.body}</p>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {question.tags?.map((t) => <TagPill key={t}>{t}</TagPill>)}
              <TagPill>{question.difficulty}</TagPill>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Asked by {question.authorId?.name}</span>
              <button onClick={toggleBookmark} className="flex items-center gap-1 hover:text-signal-to">
                <FiBookmark size={14} className={bookmarked ? 'fill-current' : ''} /> Bookmark
              </button>
            </div>
            <CommentThread parentType="question" parentId={question._id} />
          </div>
        </div>
      </div>

      <CountdownRace
        deadline={question.aiRaceDeadline}
        resolved={question.aiRaceResolved || question.acceptedAnswerId || answers.some((a) => !a.isAIGenerated)}
      />

      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-sm text-slate-500 dark:text-slate-400">{answers.length} Answers</h2>
        {debatablePair && (
          <button onClick={() => setDebateOpen(true)} className="btn-secondary text-xs flex items-center gap-1.5">
            <FiShuffle size={12} /> These disagree — compare with AI
          </button>
        )}
      </div>

      <div className="space-y-3">
        {answers.map((a) => (
          <AnswerCard key={a._id} answer={a} questionAuthorId={question.authorId?._id} questionId={id} onAccept={acceptAnswer} />
        ))}
      </div>

      {profile && (
        <div className="card">
          <h3 className="font-semibold text-sm mb-2">Your answer</h3>
          <textarea
            value={newAnswer}
            onChange={(e) => setNewAnswer(e.target.value)}
            rows={5}
            className="input-field resize-none mb-2"
            placeholder="Write a clear, complete answer..."
          />
          <button onClick={submitAnswer} disabled={submitting} className="btn-primary">
            {submitting ? 'Posting...' : 'Post answer'}
          </button>
        </div>
      )}

      {debatablePair && (
        <DebateModal
          open={debateOpen}
          onClose={() => setDebateOpen(false)}
          answerIdA={debatablePair[0]._id}
          answerIdB={debatablePair[1]._id}
          labelA={debatablePair[0].isAIGenerated ? 'AI answer' : debatablePair[0].authorId?.name || 'Answer A'}
          labelB={debatablePair[1].isAIGenerated ? 'AI answer' : debatablePair[1].authorId?.name || 'Answer B'}
        />
      )}
    </div>
  );
}
