import { type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Spinner } from '@/components/ui/Spinner';

/**
 * Wraps any route that must only be reachable by a signed-in user.
 * This is a client-side convenience only — the real security boundary is
 * the database's Row-Level Security policies (002_rls_policies.sql), which
 * hold even if this guard were somehow bypassed.
 */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { initializing, isAuthenticated } = useAuth();

  if (initializing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-console-950 text-console-400">
        <Spinner size={28} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
