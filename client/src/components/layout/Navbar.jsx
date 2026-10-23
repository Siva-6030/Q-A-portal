import { Link, useNavigate } from 'react-router-dom';
import { FiSun, FiMoon, FiBell, FiSearch, FiLogOut } from 'react-icons/fi';
import { useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { logout } from '../../services/firebase';
import NotificationPanel from './NotificationPanel';

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated, profile } = useAuth();
  const [notifOpen, setNotifOpen] = useState(false);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) navigate(`/search?q=${encodeURIComponent(search)}`);
  };

  return (
    <header className="sticky top-0 z-30 glass">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center gap-4">
        <Link to="/" className="font-display font-700 text-lg whitespace-nowrap">
          AI<span className="bg-signal-gradient bg-clip-text text-transparent">Knowledge</span>Hub
        </Link>

        <form onSubmit={handleSearch} className="flex-1 hidden md:block max-w-md">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions..."
              className="input-field pl-9 py-2 text-sm"
            />
          </div>
        </form>

        <div className="ml-auto flex items-center gap-2">
          <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/10" aria-label="Toggle theme">
            {theme === 'dark' ? <FiSun size={18} /> : <FiMoon size={18} />}
          </button>

          {isAuthenticated ? (
            <>
              <div className="relative">
                <button
                  onClick={() => setNotifOpen((o) => !o)}
                  className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/10"
                  aria-label="Notifications"
                >
                  <FiBell size={18} />
                </button>
                {notifOpen && <NotificationPanel onClose={() => setNotifOpen(false)} />}
              </div>
              <Link to={`/profile/${profile?._id}`}>
                <img
                  src={profile?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${profile?.name}`}
                  alt={profile?.name}
                  className="w-8 h-8 rounded-full object-cover"
                />
              </Link>
              <button onClick={logout} className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/10" aria-label="Log out">
                <FiLogOut size={18} />
              </button>
            </>
          ) : (
            <Link to="/login" className="btn-primary">Log in</Link>
          )}
        </div>
      </div>
    </header>
  );
}
