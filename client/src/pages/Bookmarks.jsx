import { useEffect, useState } from 'react';
import api from '../services/api';
import QuestionCard from '../components/question/QuestionCard';
import EmptyState from '../components/common/EmptyState';

export default function Bookmarks() {
  const [bookmarks, setBookmarks] = useState(null);

  useEffect(() => {
    api.get('/bookmarks').then(({ data }) => setBookmarks(data.bookmarks));
  }, []);

  if (!bookmarks) return <p className="text-sm text-slate-400">Loading...</p>;

  return (
    <div>
      <h1 className="text-xl font-display font-bold mb-4">Bookmarks</h1>
      {bookmarks.length === 0 ? (
        <EmptyState title="No bookmarks yet" message="Save questions to revisit them later." />
      ) : (
        <div className="space-y-3">
          {bookmarks.map((b) => <QuestionCard key={b._id} question={b.questionId} />)}
        </div>
      )}
    </div>
  );
}
