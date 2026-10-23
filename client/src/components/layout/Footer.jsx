import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-black/5 dark:border-white/10 py-8 text-sm text-slate-500 dark:text-slate-400">
      <div className="max-w-6xl mx-auto px-4 flex flex-wrap justify-between gap-4">
        <span>© {new Date().getFullYear()} AI KnowledgeHub</span>
        <div className="flex gap-4">
          <Link to="/about" className="hover:underline">About</Link>
          <Link to="/contact" className="hover:underline">Contact</Link>
          <Link to="/settings" className="hover:underline">Settings</Link>
        </div>
      </div>
    </footer>
  );
}
