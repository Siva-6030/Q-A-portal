import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiZap, FiUsers, FiTrendingUp } from 'react-icons/fi';

export default function Landing() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 text-center">
      <motion.h1
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-4xl md:text-5xl font-display font-bold mb-4"
      >
        Ask fast. Answer faster.<br />
        <span className="bg-signal-gradient bg-clip-text text-transparent">The AI only steps in if you don't.</span>
      </motion.h1>
      <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto mb-8">
        Post a question and a 60-second clock starts. If the community answers first, that's what stands.
        If not, Claude generates one — clearly labeled, never pretending to be human.
      </p>
      <div className="flex justify-center gap-3 mb-16">
        <Link to="/register" className="btn-primary">Get started</Link>
        <Link to="/" className="btn-secondary">Browse questions</Link>
      </div>

      <div className="grid md:grid-cols-3 gap-4 text-left">
        <div className="card">
          <FiZap className="text-signal-to mb-2" size={20} />
          <h3 className="font-semibold text-sm mb-1">AI Answer Race</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Real answers get priority. AI is the fallback, not the default.</p>
        </div>
        <div className="card">
          <FiUsers className="text-ember mb-2" size={20} />
          <h3 className="font-semibold text-sm mb-1">Reputation that means something</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Earn points for quality, not just activity.</p>
        </div>
        <div className="card">
          <FiTrendingUp className="text-signal-to mb-2" size={20} />
          <h3 className="font-semibold text-sm mb-1">Quality scoring</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Every answer gets an accuracy, completeness, and readability score.</p>
        </div>
      </div>
    </div>
  );
}
