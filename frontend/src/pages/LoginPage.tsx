import { LoginForm } from '@/components/auth/LoginForm';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useSupabaseHeartbeat } from '@/hooks/useSupabaseHeartbeat';

/**
 * Signature element: a live "link status" readout in the corner, styled
 * like a diagnostic panel's connection LED. It's not decorative — it
 * reflects a real check against Supabase (see useSupabaseHeartbeat) and
 * doubles as an honest signal to staff if realtime sync is unreachable
 * before they even try to log in.
 */
export function LoginPage() {
  const status = useSupabaseHeartbeat();

  return (
    <div className="flex min-h-screen items-center justify-center bg-console-950 px-4 font-body text-console-50">
      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-6 py-4">
        <ConnectionBadge status={status} />
        <ThemeToggle />
      </div>

      <main className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-console-700 bg-console-900 px-3 py-1 font-mono text-xs uppercase tracking-wide text-signal-amber">
            <span className="h-1.5 w-1.5 rounded-full bg-signal-amber animate-pulse-dot" />
            Escalation Tracker
          </div>
          <h1 className="font-display text-2xl font-semibold text-console-50">Sign in to your workspace</h1>
          <p className="mt-1 text-sm text-console-400">
            Track, resolve, and hand off escalations with your team — live.
          </p>
        </div>

        <div className="rounded-2xl border border-console-700 bg-console-900 p-6 shadow-panel sm:p-8">
          <LoginForm />
        </div>

        <p className="mt-6 text-center text-xs text-console-500">
          Access is issued by your team admin. This page never asks for your
          Microsoft 365 or OneDrive password.
        </p>
      </main>
    </div>
  );
}

function ConnectionBadge({ status }: { status: 'checking' | 'online' | 'offline' }) {
  const config = {
    checking: { color: 'bg-console-500', label: 'Checking connection…' },
    online: { color: 'bg-signal-green', label: 'Realtime connected' },
    offline: { color: 'bg-signal-red', label: 'Connection unavailable' },
  }[status];

  return (
    <div className="flex items-center gap-2 font-mono text-xs text-console-400">
      <span className={`h-2 w-2 rounded-full ${config.color}`} aria-hidden="true" />
      {config.label}
    </div>
  );
}
