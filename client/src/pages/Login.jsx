import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FcGoogle } from 'react-icons/fc';
import { loginWithEmail, loginWithGoogle } from '../services/firebase';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await loginWithEmail(email, password);
      navigate('/');
    } catch (err) {
      toast.error('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    try {
      await loginWithGoogle();
      navigate('/');
    } catch {
      toast.error('Google sign-in failed');
    }
  };

  return (
    <div className="max-w-sm mx-auto mt-16 px-4">
      <h1 className="text-2xl font-display font-bold mb-6 text-center">Welcome back</h1>
      <div className="card space-y-4">
        <button onClick={handleGoogle} className="btn-secondary w-full flex items-center justify-center gap-2">
          <FcGoogle size={18} /> Continue with Google
        </button>
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <div className="flex-1 h-px bg-black/10 dark:bg-white/10" /> or <div className="flex-1 h-px bg-black/10 dark:bg-white/10" />
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="input-field" required />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="input-field" required />
          <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? 'Signing in...' : 'Log in'}</button>
        </form>
        <div className="flex justify-between text-xs">
          <Link to="/forgot-password" className="text-signal-to hover:underline">Forgot password?</Link>
          <Link to="/register" className="text-signal-to hover:underline">Create account</Link>
        </div>
      </div>
    </div>
  );
}
