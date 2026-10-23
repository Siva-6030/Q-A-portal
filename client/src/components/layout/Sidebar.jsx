import { NavLink } from 'react-router-dom';
import { FiHome, FiTrendingUp, FiBookmark, FiGrid, FiUser, FiPlusCircle } from 'react-icons/fi';

const links = [
  { to: '/', label: 'Home Feed', icon: FiHome },
  { to: '/trending', label: 'Trending', icon: FiTrendingUp },
  { to: '/categories', label: 'Categories', icon: FiGrid },
  { to: '/bookmarks', label: 'Bookmarks', icon: FiBookmark },
  { to: '/dashboard', label: 'Dashboard', icon: FiUser },
];

export default function Sidebar() {
  return (
    <aside className="hidden lg:block w-56 shrink-0">
      <nav className="sticky top-24 space-y-1">
        <NavLink
          to="/ask"
          className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold
                     bg-signal-gradient text-white shadow-sm shadow-signal-to/30 mb-3"
        >
          <FiPlusCircle size={16} /> Ask Question
        </NavLink>
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition ${
                isActive
                  ? 'bg-signal-gradient text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10'
              }`
            }
          >
            <Icon size={16} /> {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}