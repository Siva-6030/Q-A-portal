import { useEffect, useState } from 'react';

// Local countdown, resynced by 'raceTick' socket events from the server
// (see aiRaceScheduler.js on the backend) so it stays accurate even if the
// tab was backgrounded.
export function useCountdown(deadlineISO) {
  const [remaining, setRemaining] = useState(() =>
    Math.max(0, Math.floor((new Date(deadlineISO) - Date.now()) / 1000))
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setRemaining(Math.max(0, Math.floor((new Date(deadlineISO) - Date.now()) / 1000)));
    }, 1000);
    return () => clearInterval(interval);
  }, [deadlineISO]);

  const resync = (serverRemaining) => setRemaining(serverRemaining);

  return { remaining, resync };
}
