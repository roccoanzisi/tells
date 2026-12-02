import {
  useId,
  useState,
  type CSSProperties,
  type FormEvent,
  type MouseEvent,
} from 'react';

export interface LoginFormValues {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface LoginFormProps {
  /** Called with validated form values when the user submits the form. */
  onSubmit?: (values: LoginFormValues) => void | Promise<void>;
  /** Destination URL for the "Forgot password?" link. */
  forgotPasswordHref?: string;
  /** Optional click handler for SPA routing or modal handling. */
  onForgotPasswordClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  /** Initial email address value. */
  initialEmail?: string;
  /** Initial state of the "Remember me" checkbox. */
  initialRememberMe?: boolean;
  /** External loading state; overrides internal async submit tracking when provided. */
  isLoading?: boolean;
  /** Server-side or external authentication error message. */
  error?: string | null;
  /** Optional CSS class name for the outer form element. */
  className?: string;
}

interface FieldErrors {
  email?: string;
  password?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateFields(email: string, password: string): FieldErrors {
  const errors: FieldErrors = {};
  const trimmedEmail = email.trim();

  if (!trimmedEmail) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  }

  return errors;
}

export function LoginForm({
  onSubmit,
  forgotPasswordHref = '/forgot-password',
  onForgotPasswordClick,
  initialEmail = '',
  initialRememberMe = false,
  isLoading,
  error,
  className,
}: LoginFormProps) {
  const formId = useId();
  const emailId = `${formId}-email`;
  const emailErrorId = `${formId}-email-error`;
  const passwordId = `${formId}-password`;
  const passwordErrorId = `${formId}-password-error`;
  const rememberMeId = `${formId}-remember-me`;
  const formErrorId = `${formId}-form-error`;

  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(initialRememberMe);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const busy = isLoading ?? isSubmitting;

  const handleEmailChange = (value: string) => {
    setEmail(value);
    if (hasSubmitted) {
      setFieldErrors(validateFields(value, password));
    }
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (hasSubmitted) {
      setFieldErrors(validateFields(email, value));
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) {
      return;
    }

    setHasSubmitted(true);
    const errors = validateFields(email, password);
    setFieldErrors(errors);

    if (errors.email || errors.password) {
      return;
    }

    if (!onSubmit) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        email: email.trim(),
        password,
        rememberMe,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={className}
      style={styles.form}
      aria-describedby={error ? formErrorId : undefined}
    >
      <div style={styles.header}>
        <h2 style={styles.title}>Sign in</h2>
        <p style={styles.subtitle}>Enter your credentials to access your account.</p>
      </div>

      {error ? (
        <div id={formErrorId} role="alert" style={styles.alert}>
          {error}
        </div>
      ) : null}

      <div style={styles.fieldGroup}>
        <label htmlFor={emailId} style={styles.label}>
          Email address
        </label>
        <input
          id={emailId}
          name="email"
          type="email"
          autoComplete="email"
          required
          disabled={busy}
          value={email}
          onChange={(e) => handleEmailChange(e.target.value)}
          placeholder="you@example.com"
          aria-invalid={Boolean(fieldErrors.email)}
          aria-describedby={fieldErrors.email ? emailErrorId : undefined}
          style={{
            ...styles.input,
            ...(fieldErrors.email ? styles.inputError : undefined),
          }}
        />
        {fieldErrors.email ? (
          <p id={emailErrorId} role="alert" style={styles.errorText}>
            {fieldErrors.email}
          </p>
        ) : null}
      </div>

      <div style={styles.fieldGroup}>
        <label htmlFor={passwordId} style={styles.label}>
          Password
        </label>
        <div style={styles.passwordWrapper}>
          <input
            id={passwordId}
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            required
            disabled={busy}
            value={password}
            onChange={(e) => handlePasswordChange(e.target.value)}
            placeholder="Enter your password"
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={fieldErrors.password ? passwordErrorId : undefined}
            style={{
              ...styles.input,
              ...styles.passwordInput,
              ...(fieldErrors.password ? styles.inputError : undefined),
            }}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            disabled={busy}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
            style={styles.toggleButton}
          >
            {showPassword ? 'Hide' : 'Show'}
          </button>
        </div>
        {fieldErrors.password ? (
          <p id={passwordErrorId} role="alert" style={styles.errorText}>
            {fieldErrors.password}
          </p>
        ) : null}
      </div>

      <div style={styles.optionsRow}>
        <label htmlFor={rememberMeId} style={styles.checkboxLabel}>
          <input
            id={rememberMeId}
            name="rememberMe"
            type="checkbox"
            disabled={busy}
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            style={styles.checkbox}
          />
          <span>Remember me</span>
        </label>

        <a
          href={forgotPasswordHref}
          onClick={onForgotPasswordClick}
          style={styles.forgotLink}
        >
          Forgot password?
        </a>
      </div>

      <button
        type="submit"
        disabled={busy}
        style={{
          ...styles.submitButton,
          ...(busy ? styles.submitButtonDisabled : undefined),
        }}
      >
        {busy ? 'Signing in...' : 'Sign in'}
      </button>
    </form>
  );
}

export default LoginForm;

const styles: Record<string, CSSProperties> = {
  form: {
    width: '100%',
    maxWidth: '400px',
    margin: '0 auto',
    padding: '24px',
    borderRadius: '10px',
    border: '1px solid #e2e8f0',
    backgroundColor: '#ffffff',
    boxSizing: 'border-box',
    fontFamily:
      'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    color: '#0f172a',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  header: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  title: {
    margin: 0,
    fontSize: '22px',
    fontWeight: 600,
    lineHeight: 1.3,
  },
  subtitle: {
    margin: 0,
    fontSize: '14px',
    color: '#475569',
  },
  alert: {
    padding: '10px 12px',
    borderRadius: '6px',
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
    color: '#b91c1c',
    fontSize: '14px',
  },
  fieldGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '14px',
    fontWeight: 500,
    color: '#1e293b',
  },
  input: {
    width: '100%',
    padding: '10px 12px',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    fontSize: '14px',
    lineHeight: 1.4,
    color: '#0f172a',
    backgroundColor: '#ffffff',
    boxSizing: 'border-box',
  },
  inputError: {
    borderColor: '#dc2626',
  },
  passwordWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  passwordInput: {
    paddingRight: '64px',
  },
  toggleButton: {
    position: 'absolute',
    right: '8px',
    padding: '4px 8px',
    border: 'none',
    background: 'transparent',
    color: '#475569',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
  },
  errorText: {
    margin: 0,
    fontSize: '13px',
    color: '#dc2626',
  },
  optionsRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
    fontSize: '14px',
  },
  checkboxLabel: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer',
    color: '#334155',
    userSelect: 'none',
  },
  checkbox: {
    width: '16px',
    height: '16px',
    margin: 0,
    cursor: 'pointer',
  },
  forgotLink: {
    color: '#2563eb',
    textDecoration: 'none',
    fontWeight: 500,
  },
  submitButton: {
    marginTop: '4px',
    padding: '10px 16px',
    borderRadius: '6px',
    border: 'none',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    fontSize: '15px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  submitButtonDisabled: {
    opacity: 0.65,
    cursor: 'not-allowed',
  },
};
