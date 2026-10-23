import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import QuestionCard from '../components/question/QuestionCard';
import EmptyState from '../components/common/EmptyState';

export default function SearchResults() {
  const [params] = useSearchParams();
  const q = params.get('q') || '';
  const [questions, setQuestions] = useState(null);

  useEffect(() => {
    api.get('/search', { params: Object.fromEntries(params) }).then(({ data }) => setQuestions(data.questions));
  }, [params.toString()]);

  return (
    <div>
      <h1 className="text-xl font-display font-bold mb-4">
        {q ? `Results for "${q}"` : 'Search'}
      </h1>
      {questions === null ? (
        <p className="text-sm text-slate-400">Searching...</p>
      ) : questions.length === 0 ? (
        <EmptyState title="No matches" message="Try a different search term or browse categories instead." />
      ) : (
        <div className="space-y-3">
          {questions.map((qn) => <QuestionCard key={qn._id} question={qn} />)}
        </div>
      )}
    </div>
  );
}
