import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { LoginForm } from '@/components/auth/LoginForm';

// Mock useAuth so these tests exercise the form in isolation, without a
// real Supabase network call.
const signInMock = vi.fn();
vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ signIn: signInMock }),
}));

function renderLoginForm() {
  return render(
    <MemoryRouter>
      <LoginForm />
    </MemoryRouter>
  );
}

describe('LoginForm', () => {
  beforeEach(() => {
    signInMock.mockReset();
  });

  it('shows validation errors and does not call signIn when fields are empty', async () => {
    const user = userEvent.setup();
    renderLoginForm();

    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText(/enter your work email/i)).toBeInTheDocument();
    expect(screen.getByText(/enter your password/i)).toBeInTheDocument();
    expect(signInMock).not.toHaveBeenCalled();
  });

  it('calls signIn with trimmed credentials on valid submit', async () => {
    signInMock.mockResolvedValue({ error: null });
    const user = userEvent.setup();
    renderLoginForm();

    await user.type(screen.getByLabelText(/work email/i), 'agent@lenovo-support.com');
    await user.type(screen.getByLabelText(/^password$/i), 'correct-password');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(signInMock).toHaveBeenCalledWith('agent@lenovo-support.com', 'correct-password');
    });
  });

  it('displays a friendly error banner when signIn fails', async () => {
    signInMock.mockResolvedValue({ error: 'Incorrect email or password. Double-check both and try again.' });
    const user = userEvent.setup();
    renderLoginForm();

    await user.type(screen.getByLabelText(/work email/i), 'agent@lenovo-support.com');
    await user.type(screen.getByLabelText(/^password$/i), 'wrong-password');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/incorrect email or password/i);
  });

  it('toggles password visibility when the show/hide button is clicked', async () => {
    const user = userEvent.setup();
    renderLoginForm();

    const passwordField = screen.getByLabelText(/^password$/i) as HTMLInputElement;
    expect(passwordField.type).toBe('password');

    await user.click(screen.getByRole('button', { name: /show password/i }));
    expect(passwordField.type).toBe('text');

    await user.click(screen.getByRole('button', { name: /hide password/i }));
    expect(passwordField.type).toBe('password');
  });
});
