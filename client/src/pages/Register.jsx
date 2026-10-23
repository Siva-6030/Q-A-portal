import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { registerWithEmail } from '../services/firebase';

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      await registerWithEmail(email, password);
      toast.success('Check your email to verify your account');
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto mt-16 px-4">
      <h1 className="text-2xl font-display font-bold mb-6 text-center">Create your account</h1>
      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-3">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="input-field" required />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min 6 characters)" className="input-field" required />
          <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? 'Creating account...' : 'Sign up'}</button>
        </form>
        <p className="text-xs text-center mt-4">
          Already have an account? <Link to="/login" className="text-signal-to hover:underline">Log in</Link>
        </p>
      </div>
    </div>
  );
}
