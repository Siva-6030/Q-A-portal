import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import EmptyState from '../common/EmptyState';

export default function NotificationPanel({ onClose }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/notifications').then(({ data }) => {
      setNotifications(data.notifications);
      setLoading(false);
    });
  }, []);

  const markAllRead = async () => {
    await api.put('/notifications/read-all');
    setNotifications((ns) => ns.map((n) => ({ ...n, isRead: true })));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className="absolute right-0 top-12 w-80 max-h-96 overflow-y-auto card bg-paperraised dark:bg-inkraised"
    >
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-semibold text-sm">Notifications</h4>
        <button onClick={markAllRead} className="text-xs text-signal-to hover:underline">Mark all read</button>
      </div>

      {loading ? (
        <p className="text-xs text-slate-400">Loading...</p>
      ) : notifications.length === 0 ? (
        <EmptyState title="All caught up" message="No notifications yet." />
      ) : (
        <ul className="space-y-2">
          {notifications.map((n) => (
            <li key={n._id}>
              <Link
                to={n.link || '#'}
                onClick={onClose}
                className={`block p-2 rounded-lg text-xs ${n.isRead ? 'opacity-60' : 'bg-signal-to/10'}`}
              >
                {n.message}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </motion.div>
  );
}
