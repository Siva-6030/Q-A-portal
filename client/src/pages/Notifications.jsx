import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import EmptyState from '../components/common/EmptyState';

export default function Notifications() {
  const [notifications, setNotifications] = useState(null);

  useEffect(() => {
    api.get('/notifications').then(({ data }) => setNotifications(data.notifications));
  }, []);

  const markRead = async (id) => {
    await api.put(`/notifications/${id}/read`);
    setNotifications((ns) => ns.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
  };

  if (!notifications) return <p className="text-sm text-slate-400">Loading...</p>;

  return (
    <div className="max-w-xl">
      <h1 className="text-xl font-display font-bold mb-4">Notifications</h1>
      {notifications.length === 0 ? (
        <EmptyState title="Nothing here" message="You'll see answers, comments, and milestones here." />
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <Link
              key={n._id}
              to={n.link || '#'}
              onClick={() => markRead(n._id)}
              className={`block card ${n.isRead ? 'opacity-60' : 'border-l-2 border-signal-to'}`}
            >
              <p className="text-sm">{n.message}</p>
              <p className="text-xs text-slate-400 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
