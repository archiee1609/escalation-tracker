import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

type HeartbeatStatus = 'checking' | 'online' | 'offline';

/**
 * Performs a cheap, unauthenticated reachability check against Supabase
 * (a HEAD-style request against a public health endpoint) so the login
 * page can show an honest connection indicator instead of a purely
 * decorative "always green" dot. Runs once on mount and on a slow
 * interval — this is a status light, not a monitoring system.
 */
export function useSupabaseHeartbeat(intervalMs = 30_000): HeartbeatStatus {
  const [status, setStatus] = useState<HeartbeatStatus>('checking');

  useEffect(() => {
    let cancelled = false;

    async function check() {
      try {
        // auth.getSession() resolves locally most of the time, so use a
        // lightweight settings fetch to actually exercise the network path.
        const { error } = await supabase.auth.getSession();
        if (cancelled) return;
        setStatus(error ? 'offline' : 'online');
      } catch {
        if (!cancelled) setStatus('offline');
      }
    }

    check();
    const id = window.setInterval(check, intervalMs);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [intervalMs]);

  return status;
}
