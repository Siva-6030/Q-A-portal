import { useEffect, useState } from 'react';
import api from '../services/api';
import QuestionCard from '../components/question/QuestionCard';
import { QuestionCardSkeleton } from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';
import TagPill from '../components/common/TagPill';

const SORTS = [
  { key: 'newest', label: 'Newest' },
  { key: 'votes', label: 'Top voted' },
  { key: 'unanswered', label: 'Unanswered' },
];

export default function HomeFeed() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    setLoading(true);
    api.get('/questions', { params: { sort } }).then(({ data }) => {
      setQuestions(data.questions);
      setLoading(false);
    });
  }, [sort]);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-display font-bold">Home Feed</h1>
        <div className="flex gap-2">
          {SORTS.map((s) => (
            <TagPill key={s.key} active={sort === s.key} onClick={() => setSort(s.key)}>{s.label}</TagPill>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => <QuestionCardSkeleton key={i} />)
        ) : questions.length === 0 ? (
          <EmptyState title="No questions yet" message="Be the first to ask something." />
        ) : (
          questions.map((q) => <QuestionCard key={q._id} question={q} />)
        )}
      </div>
    </div>
  );
}
