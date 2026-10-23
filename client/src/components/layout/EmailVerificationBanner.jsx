import { useState } from 'react';
import toast from 'react-hot-toast';
import { sendEmailVerification } from 'firebase/auth';
import { auth } from '../../services/firebase';
import { useAuth } from '../../context/AuthContext';

// Shown app-wide (mounted in App.jsx, above the routed content) whenever the
// logged-in user's email isn't verified yet. Posting is blocked server-side
// regardless (see requireVerified.js), so this is about clarity, not enforcement.
export default function EmailVerificationBanner() {
  const { profile } = useAuth();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  if (!profile || profile.emailVerified) return null;

  const resend = async () => {
    setSending(true);
    try {
      await sendEmailVerification(auth.currentUser);
      setSent(true);
      toast.success('Verification email sent');
    } catch {
      toast.error('Could not send verification email — try again shortly');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-ember/10 border-b border-ember/20 px-4 py-2 text-xs flex items-center justify-center gap-3">
      <span>Verify your email to ask questions, answer, and comment.</span>
      <button onClick={resend} disabled={sending || sent} className="font-medium text-ember hover:underline disabled:opacity-50">
        {sent ? 'Sent — check your inbox' : sending ? 'Sending...' : 'Resend email'}
      </button>
    </div>
  );
}
