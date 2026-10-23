import { useEffect, useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [reports, setReports] = useState([]);

  const load = async () => {
    const [a, r] = await Promise.all([api.get('/admin/analytics'), api.get('/admin/reports')]);
    setAnalytics(a.data);
    setReports(r.data.reports);
  };

  useEffect(() => {
    load();
  }, []);

  const resolve = async (id, action) => {
    await api.post(`/admin/reports/${id}/resolve`, { action });
    toast.success(action === 'delete_target' ? 'Content removed' : 'Report dismissed');
    load();
  };

  if (!analytics) return <p className="text-sm text-slate-400">Loading...</p>;

  return (
    <div>
      <h1 className="text-xl font-display font-bold mb-4">Admin dashboard</h1>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
        {Object.entries(analytics).map(([key, value]) => (
          <div key={key} className="card text-center">
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-xs text-slate-400">{key.replace(/([A-Z])/g, ' $1')}</p>
          </div>
        ))}
      </div>

      <h2 className="font-semibold text-sm mb-2">Pending reports</h2>
      <div className="space-y-2">
        {reports.length === 0 ? (
          <p className="text-xs text-slate-400">No pending reports.</p>
        ) : (
          reports.map((r) => (
            <div key={r._id} className="card flex items-center justify-between">
              <div>
                <p className="text-sm">{r.targetType} — {r.reason}</p>
                <p className="text-xs text-slate-400">Reported by {r.reporterId?.name}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => resolve(r._id, 'delete_target')} className="btn-secondary text-xs">Remove content</button>
                <button onClick={() => resolve(r._id, 'dismiss')} className="btn-secondary text-xs">Dismiss</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
