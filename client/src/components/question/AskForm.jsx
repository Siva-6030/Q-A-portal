import { useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../services/api';

// Debounced duplicate-check: fires ~600ms after the user stops typing a title.
function useDebouncedDuplicateCheck() {
  const timer = useRef(null);
  const [duplicates, setDuplicates] = useState([]);
  const [checking, setChecking] = useState(false);

  const check = useCallback((title) => {
    clearTimeout(timer.current);
    if (title.trim().length < 10) return setDuplicates([]);
    timer.current = setTimeout(async () => {
      setChecking(true);
      try {
        const { data } = await api.post('/questions/check-duplicates', { title });
        setDuplicates(data.duplicates || []);
      } finally {
        setChecking(false);
      }
    }, 600);
  }, []);

  return { duplicates, checking, check };
}

export default function AskForm() {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { duplicates, checking, check } = useDebouncedDuplicateCheck();
  const navigate = useNavigate();

  const handleTitleChange = (e) => {
    setTitle(e.target.value);
    check(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return toast.error('Title and details are required');
    setSubmitting(true);
    try {
      const { data } = await api.post('/questions', { title, body });
      toast.success('Question posted — the 60s answer race has started!');
      navigate(`/questions/${data.question._id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to post question');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card space-y-4 max-w-2xl">
      <div>
        <label className="text-sm font-medium block mb-1.5">Question title</label>
        <input
          value={title}
          onChange={handleTitleChange}
          placeholder="Be specific — imagine you're asking a colleague"
          className="input-field"
        />
        {checking && <p className="text-xs text-slate-400 mt-1">Checking for similar questions...</p>}
      </div>

      {duplicates.length > 0 && (
        <div className="rounded-xl border border-ember/30 bg-ember/10 p-3 space-y-1.5">
          <p className="text-xs font-medium text-ember">Similar questions found:</p>
          {duplicates.map((d) => (
            <a key={d._id} href={`/questions/${d._id}`} className="block text-xs text-slate-600 dark:text-slate-300 hover:underline">
              {d.title}
            </a>
          ))}
          <p className="text-xs text-slate-400">You can still post if yours is genuinely different.</p>
        </div>
      )}

      <div>
        <label className="text-sm font-medium block mb-1.5">Details</label>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={8}
          placeholder="Include what you've tried, error messages, and relevant code."
          className="input-field resize-none"
        />
      </div>

      <p className="text-xs text-slate-400">
        Tags and difficulty are generated automatically by AI once you post.
      </p>

      <button type="submit" disabled={submitting} className="btn-primary w-full">
        {submitting ? 'Posting...' : 'Post question'}
      </button>
    </form>
  );
}
