import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { resetPassword } from '../services/firebase';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await resetPassword(email);
      setSent(true);
    } catch {
      toast.error('Could not send reset email — check the address');
    }
  };

  return (
    <div className="max-w-sm mx-auto mt-16 px-4">
      <h1 className="text-2xl font-display font-bold mb-6 text-center">Reset your password</h1>
      <div className="card">
        {sent ? (
          <p className="text-sm text-center">Check your inbox for a reset link.</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="input-field" required />
            <button type="submit" className="btn-primary w-full">Send reset link</button>
          </form>
        )}
        <p className="text-xs text-center mt-4">
          <Link to="/login" className="text-signal-to hover:underline">Back to login</Link>
        </p>
      </div>
    </div>
  );
}
