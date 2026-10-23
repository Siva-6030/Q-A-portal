import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';

export default function Profile() {
  const { id } = useParams();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get(`/users/${id}/dashboard`).then((res) => setData(res.data));
  }, [id]);

  if (!data) return <p className="text-sm text-slate-400">Loading...</p>;
  const { user, stats } = data;

  return (
    <div className="max-w-2xl">
      <div className="card flex items-center gap-4 mb-4">
        <img
          src={user.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`}
          className="w-16 h-16 rounded-full object-cover"
          alt={user.name}
        />
        <div>
          <h1 className="text-lg font-display font-bold">{user.name}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{user.bio || 'No bio yet.'}</p>
          <p className="text-xs text-signal-to mt-1">{stats.reputation} reputation</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="card text-center"><p className="text-xl font-bold">{stats.questionsAsked}</p><p className="text-xs text-slate-400">Asked</p></div>
        <div className="card text-center"><p className="text-xl font-bold">{stats.answersGiven}</p><p className="text-xs text-slate-400">Answered</p></div>
        <div className="card text-center"><p className="text-xl font-bold">{stats.acceptedAnswers}</p><p className="text-xs text-slate-400">Accepted</p></div>
      </div>

      {user.categoriesFollowed?.length > 0 && (
        <div className="card">
          <h3 className="text-sm font-semibold mb-2">Following</h3>
          <div className="flex flex-wrap gap-1.5">
            {user.categoriesFollowed.map((c) => (
              <span key={c._id} className="px-3 py-1 rounded-full text-xs bg-black/5 dark:bg-white/10">{c.name}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
