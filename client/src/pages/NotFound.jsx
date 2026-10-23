import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="text-center py-24">
      <h1 className="text-5xl font-display font-bold mb-2 bg-signal-gradient bg-clip-text text-transparent">404</h1>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">This page doesn't exist — maybe the AI is still thinking about it.</p>
      <Link to="/" className="btn-primary">Back to home</Link>
    </div>
  );
}
