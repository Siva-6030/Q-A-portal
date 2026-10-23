import { motion } from 'framer-motion';
import { FiPlus } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

export default function FloatingActionButton() {
  const navigate = useNavigate();
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={() => navigate('/ask')}
      className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-signal-gradient
                 shadow-lg shadow-signal-to/30 flex items-center justify-center text-white md:hidden"
      aria-label="Ask a question"
    >
      <FiPlus size={24} />
    </motion.button>
  );
}
