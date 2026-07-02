import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { validateEmail, validateLoginPassword } from '@/utils/validation';
import { Input } from '@/components/ui/Input';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { Button } from '@/components/ui/Button';

interface FieldErrors {
  email?: string | null;
  password?: string | null;
}

export function LoginForm() {
  const { signIn } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function validate(): boolean {
    const emailResult = validateEmail(email);
    const passwordResult = validateLoginPassword(password);

    setFieldErrors({
      email: emailResult.valid ? null : emailResult.error,
      password: passwordResult.valid ? null : passwordResult.error,
    });

    return emailResult.valid && passwordResult.valid;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (!validate()) return;

    setSubmitting(true);
    const { error } = await signIn(email, password);
    setSubmitting(false);

    if (error) {
      setFormError(error);
      return;
    }

    navigate('/', { replace: true });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5" aria-describedby={formError ? 'login-form-error' : undefined}>
      {formError && (
        <div
          id="login-form-error"
          role="alert"
          className="rounded-lg border border-signal-red/40 bg-signal-red/10 px-4 py-3 text-sm text-signal-red"
        >
          {formError}
        </div>
      )}

      <Input
        label="Work email"
        type="email"
        name="email"
        autoComplete="username"
        placeholder="you@company.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={fieldErrors.email}
        disabled={submitting}
        autoFocus
      />

      <PasswordInput
        label="Password"
        name="password"
        placeholder="••••••••"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={fieldErrors.password}
        disabled={submitting}
      />

      <Button type="submit" loading={submitting} className="w-full">
        {submitting ? 'Signing in…' : 'Sign in'}
      </Button>

      <p className="text-center text-sm text-console-400">
        Forgot your password? Ask your team admin to reset it from the Staff panel.
      </p>
    </form>
  );
}
