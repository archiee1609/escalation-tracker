import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

/**
 * Temporary landing page after a successful login.
 * The real dashboard (case table, add/edit forms, live updates) is Module 2.
 * This page exists so Module 1 is independently verifiable end-to-end:
 * sign in -> land here -> sign out -> back to /login.
 */
export function DashboardPlaceholder() {
  const { staffProfile, user, signOut } = useAuth();

  return (
    <div className="min-h-screen bg-console-950 font-body text-console-50">
      <header className="flex items-center justify-between border-b border-console-800 px-6 py-4">
        <div>
          <p className="font-display text-lg font-semibold">Escalation Tracker</p>
          <p className="text-xs text-console-400">Module 1 — Auth &amp; Login complete</p>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Button variant="ghost" onClick={() => void signOut()}>
            Sign out
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-6 py-16 text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-signal-green/30 bg-signal-green/10 px-3 py-1 text-xs font-mono uppercase tracking-wide text-signal-green">
          <span className="h-1.5 w-1.5 rounded-full bg-signal-green" />
          Signed in
        </div>
        <h1 className="font-display text-2xl font-semibold">
          Welcome{staffProfile ? `, ${staffProfile.full_name}` : ''}
        </h1>
        <p className="mt-2 text-console-400">
          {staffProfile
            ? `Signed in as ${staffProfile.email} (${staffProfile.role}).`
            : `Signed in as ${user?.email}. Your staff profile hasn't been provisioned yet — ask your admin to add you in Supabase.`}
        </p>
        <p className="mt-6 text-sm text-console-500">
          The case dashboard, real-time updates, and add/edit workflows arrive in Module 2.
        </p>
      </main>
    </div>
  );
}
