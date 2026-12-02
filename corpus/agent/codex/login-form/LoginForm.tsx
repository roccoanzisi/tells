import { useId, type FormEvent } from 'react';

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface LoginFormProps {
  onSubmit: (credentials: LoginCredentials) => void | Promise<void>;
  forgotPasswordHref?: string;
  isSubmitting?: boolean;
}

export default function LoginForm({
  onSubmit,
  forgotPasswordHref = '/forgot-password',
  isSubmitting = false,
}: LoginFormProps) {
  const id = useId();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const data = new FormData(event.currentTarget);
    void onSubmit({
      email: String(data.get('email') ?? '').trim(),
      password: String(data.get('password') ?? ''),
      rememberMe: data.get('rememberMe') === 'on',
    });
  }

  return (
    <form onSubmit={handleSubmit} aria-busy={isSubmitting}>
      <div>
        <label htmlFor={`${id}-email`}>Email</label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="username"
          required
        />
      </div>

      <div>
        <label htmlFor={`${id}-password`}>Password</label>
        <input
          id={`${id}-password`}
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>

      <div>
        <label htmlFor={`${id}-remember-me`}>
          <input
            id={`${id}-remember-me`}
            name="rememberMe"
            type="checkbox"
          />
          Remember me
        </label>
        <a href={forgotPasswordHref}>Forgot password?</a>
      </div>

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}
