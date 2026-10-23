import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiMessageSquare, FiEye, FiArrowUp } from 'react-icons/fi';
import TagPill from '../common/TagPill';

export default function QuestionCard({ question }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="card hover:shadow-md transition-shadow"
    >
      <Link to={`/questions/${question._id}`}>
        <h3 className="font-display font-semibold text-base mb-1.5 hover:text-signal-to transition-colors">
          {question.title}
        </h3>
      </Link>
      <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">
        {question.body?.replace(/[#*`]/g, '')}
      </p>

      <div className="flex flex-wrap gap-1.5 mb-3">
        {question.tags?.slice(0, 4).map((tag) => (
          <TagPill key={tag}>{tag}</TagPill>
        ))}
        {question.aiAnswerGenerated && (
          <span className="px-3 py-1 rounded-full text-xs font-medium bg-signal-gradient text-white">
            AI answered
          </span>
        )}
      </div>

      <div className="flex items-center gap-4 text-xs text-slate-400">
        <span className="flex items-center gap-1"><FiArrowUp size={12} /> {question.voteScore}</span>
        <span className="flex items-center gap-1"><FiMessageSquare size={12} /> {question.answerCount}</span>
        <span className="flex items-center gap-1"><FiEye size={12} /> {question.viewCount}</span>
        <span className="ml-auto">{question.authorId?.name}</span>
      </div>
    </motion.div>
  );
}
