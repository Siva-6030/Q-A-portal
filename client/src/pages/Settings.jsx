import { useTheme } from '../context/ThemeContext';

export default function Settings() {
  const { theme, toggleTheme } = useTheme();
  return (
    <div className="max-w-md">
      <h1 className="text-xl font-display font-bold mb-4">Settings</h1>
      <div className="card flex items-center justify-between">
        <span className="text-sm">Appearance</span>
        <button onClick={toggleTheme} className="btn-secondary text-xs capitalize">{theme} mode</button>
      </div>
    </div>
  );
}
