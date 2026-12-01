import { useId, useState } from 'react';
import type { FormEvent } from 'react';

export type LoginCredentials = {
  email: string;
  password: string;
  rememberMe: boolean;
};

export type LoginPageProps = {
  /** Debe rechazar la promesa si las credenciales no son válidas. */
  onLogin: (credentials: LoginCredentials) => Promise<void>;
  resetPasswordUrl?: string;
  signUpUrl?: string;
  productName?: string;
};

/** El servidor debe crear la sesión; este componente no almacena contraseñas. */
export default function LoginPage({
  onLogin,
  resetPasswordUrl = '/recuperar-contrasena',
  signUpUrl = '/registro',
  productName = 'Tu espacio',
}: LoginPageProps) {
  const id = useId();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const loading = status === 'loading';

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setStatus('loading');
    try {
      await onLogin({ email: email.trim(), password, rememberMe });
      setPassword('');
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }

  return (
    <main className="login-page">
      <style>{`
        .login-page,.login-page *{box-sizing:border-box}
        .login-page{min-height:100svh;display:grid;place-items:center;padding:24px;background:#eef2f8;color:#172237;font:16px/1.5 system-ui,sans-serif}
        .login-page .login-card{width:100%;max-width:440px;background:white;border:1px solid #dce3ed;border-radius:20px;padding:clamp(24px,5vw,40px);box-shadow:0 12px 40px #1722370d}
        .login-page h1{font-size:2rem;line-height:1.15;margin:8px 0 12px;letter-spacing:-.04em}
        .login-page .login-brand{color:#304f90;font-weight:750;margin:0}
        .login-page .login-description{color:#536078;margin-bottom:28px}
        .login-page label{display:block;font-weight:600;margin-bottom:7px}
        .login-page input:not([type=checkbox]){width:100%;padding:12px;border:1px solid #8c9ab0;border-radius:8px;font:inherit}
        .login-page .login-field{margin-bottom:20px}
        .login-page .login-password{display:flex;gap:8px;align-items:stretch}
        .login-page .login-password input{min-width:0;flex:1}
        .login-page button{font:inherit;cursor:pointer;border-radius:8px;font-weight:650}
        .login-page .login-toggle{padding:8px 12px;color:#254a8b;background:#f0f4fc;border:1px solid #b5c5df}
        .login-page .login-options{display:flex;gap:16px;flex-wrap:wrap;align-items:center;justify-content:space-between;font-size:.875rem;margin-bottom:24px}
        .login-page .login-remember{display:flex;align-items:center;gap:8px;margin:0;font-weight:400}
        .login-page input[type=checkbox]{width:18px;height:18px;accent-color:#304f90}
        .login-page a{color:#254a8b;text-underline-offset:3px}
        .login-page .login-submit{width:100%;padding:13px;background:#304f90;color:white;border:0}
        .login-page .login-message{padding:12px;border-radius:8px;font-size:.9rem}
        .login-page .login-error{background:#fff0ef;color:#9b2323}
        .login-page .login-success{background:#edf7ee;color:#255c2e}
        .login-page .login-signup{text-align:center;margin:24px 0 0;font-size:.9rem}
        .login-page :focus-visible{outline:3px solid #bd7d0e;outline-offset:3px}
        .login-page button:disabled{opacity:.65;cursor:wait}
      `}</style>
      <section className="login-card" aria-labelledby={`${id}-title`}>
        <p className="login-brand">{productName}</p>
        <h1 id={`${id}-title`}>Te damos la bienvenida</h1>
        <p className="login-description">Introduce tus datos para acceder a tu cuenta.</p>
        <form onSubmit={handleSubmit} aria-busy={loading}>
          <div className="login-field">
            <label htmlFor={`${id}-email`}>Correo electrónico</label>
            <input id={`${id}-email`} name="email" type="email" autoComplete="username"
              required value={email} disabled={loading}
              onChange={(event) => setEmail(event.target.value)} />
          </div>
          <div className="login-field">
            <label htmlFor={`${id}-password`}>Contraseña</label>
            <div className="login-password">
              <input id={`${id}-password`} name="password"
                type={showPassword ? 'text' : 'password'} autoComplete="current-password"
                required value={password} disabled={loading}
                onChange={(event) => setPassword(event.target.value)} />
              <button className="login-toggle" type="button" disabled={loading}
                aria-controls={`${id}-password`} aria-pressed={showPassword}
                aria-label="Mostrar contraseña" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
          </div>
          <div className="login-options">
            <label className="login-remember">
              <input name="rememberMe" type="checkbox" checked={rememberMe} disabled={loading}
                onChange={(event) => setRememberMe(event.target.checked)} />
              Recordarme
            </label>
            <a href={resetPasswordUrl}>Olvidé mi contraseña</a>
          </div>
          {status === 'error' && <p className="login-message login-error" role="alert">
            No pudimos iniciar sesión. Revisa tus datos o inténtalo de nuevo en unos minutos.
          </p>}
          <button className="login-submit" type="submit" disabled={loading}>
            {loading ? 'Entrando…' : 'Iniciar sesión'}
          </button>
          <div role="status" aria-live="polite">
            {status === 'loading' && <p>Comprobando tus datos…</p>}
            {status === 'success' && <p className="login-message login-success">Sesión iniciada correctamente.</p>}
          </div>
        </form>
        <p className="login-signup">¿Todavía no tienes cuenta? <a href={signUpUrl}>Crear una cuenta</a></p>
      </section>
    </main>
  );
}
