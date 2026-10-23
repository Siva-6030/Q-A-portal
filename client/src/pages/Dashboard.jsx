import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { motion } from 'framer-motion';
import { FiAward, FiZap, FiCheckCircle, FiTrendingUp } from 'react-icons/fi';

const STATS = [
  { key: 'questionsAsked', label: 'Questions asked', icon: FiTrendingUp },
  { key: 'answersGiven', label: 'Answers given', icon: FiZap },
  { key: 'acceptedAnswers', label: 'Accepted answers', icon: FiCheckCircle },
  { key: 'reputation', label: 'Reputation', icon: FiAward },
];

export default function Dashboard() {
  const { profile } = useAuth();
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);

  useEffect(() => {
    if (!profile) return;
    api.get(`/users/${profile._id}/dashboard`).then(({ data }) => {
      setStats(data.stats);
      setActivity(data.recentActivity);
    });
  }, [profile]);

  if (!stats) return <p className="text-sm text-slate-400">Loading dashboard...</p>;

  return (
    <div>
      <h1 className="text-xl font-display font-bold mb-1">Your learning dashboard</h1>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
        {stats.streak.count > 0 ? `${stats.streak.count}-day streak — keep it going.` : 'Answer something today to start a streak.'}
      </p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {STATS.map(({ key, label, icon: Icon }, i) => (
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="card text-center"
          >
            <Icon className="mx-auto mb-1 text-signal-to" size={18} />
            <p className="text-2xl font-display font-bold">{stats[key]}</p>
            <p className="text-xs text-slate-400">{label}</p>
          </motion.div>
        ))}
      </div>

      <h2 className="font-semibold text-sm mb-2">Recent activity</h2>
      <div className="card space-y-2">
        {activity.length === 0 ? (
          <p className="text-xs text-slate-400">No activity yet.</p>
        ) : (
          activity.map((a) => (
            <div key={a._id} className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>{a.action.replace(/_/g, ' ')}</span>
              <span>{new Date(a.createdAt).toLocaleDateString()}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
