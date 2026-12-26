import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AlertCircle, Moon, Sun } from 'lucide-react';
import { Button, InputClass } from '../../components/ui/primitives';
import { useTheme } from '../../context/ThemeContext';

const DEMO_ACCOUNTS = [
  {
    label: 'Admin',
    role: 'ORG_ADMIN',
    description: 'Overview, review queue, analytics, model',
    email: 'admin@triage.local',
    password: 'password123',
  },
  {
    label: 'QA Reporter',
    role: 'DEVELOPER',
    description: 'Create and track bug reports',
    email: 'qa@triage.local',
    password: 'password123',
  },
] as const;

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [email, setEmail] = useState('admin@triage.local');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState<string | null>(null);
  const [submittingKey, setSubmittingKey] = useState<string | null>(null);

  const performLogin = async (
    creds: { email: string; password: string },
    key: string,
  ) => {
    setError(null);
    setSubmittingKey(key);
    try {
      await login(creds);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Unable to sign in.');
    } finally {
      setSubmittingKey(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await performLogin({ email, password }, 'form');
  };

  return (
    <div className="min-h-screen bg-[#fafafa] flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-[380px]">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-zinc-900 text-white flex items-center justify-center text-[13px] font-semibold">
              T
            </div>
            <div>
              <h1 className="text-[15px] font-semibold text-zinc-900 tracking-tight leading-none">
                Triage
              </h1>
              <p className="text-[12px] text-zinc-500 mt-0.5">
                Bug tracking &amp; engineering routing
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            title={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            aria-label={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            className="h-7 w-7 rounded-md border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-600 hover:text-zinc-900 flex items-center justify-center transition-colors cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-3.5 h-3.5" />
            ) : (
              <Moon className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        <div className="bg-white border border-zinc-200 rounded-md p-6">
          <h2 className="text-[15px] font-semibold text-zinc-900">Sign in</h2>
          <p className="text-[12px] text-zinc-500 mt-0.5 mb-5">
            Enter your credentials or use a seeded workspace account below.
          </p>

          {error && (
            <div className="mb-4 px-3 py-2 rounded-md bg-red-50 border border-red-200 text-red-700 text-[12px] flex items-start gap-2">
              <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label
                htmlFor="login-email"
                className="block text-[12px] font-medium text-zinc-700 mb-1"
              >
                Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={InputClass}
                placeholder="name@company.com"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-[12px] font-medium text-zinc-700 mb-1"
              >
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={InputClass}
                placeholder="••••••••"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              disabled={submittingKey !== null}
              className="w-full h-9"
            >
              {submittingKey === 'form' ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>

          <div className="mt-5 pt-4 border-t border-zinc-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-medium text-zinc-500">
                Quick demo sign-in
              </span>
              <span className="text-[11px] font-mono text-zinc-400">
                password123
              </span>
            </div>
            <div className="space-y-1.5">
              {DEMO_ACCOUNTS.map((acct) => (
                <button
                  key={acct.email}
                  type="button"
                  disabled={submittingKey !== null}
                  onClick={() => {
                    setEmail(acct.email);
                    setPassword(acct.password);
                    performLogin(
                      { email: acct.email, password: acct.password },
                      acct.email,
                    );
                  }}
                  className="w-full px-3 py-2 rounded-md border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 hover:border-zinc-300 text-left transition-colors flex items-center justify-between cursor-pointer disabled:opacity-50"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[12px] font-medium text-zinc-900">
                        {acct.label}
                      </span>
                      <span className="text-[11px] font-mono text-zinc-500 truncate">
                        {acct.email}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-500 mt-0.5">
                      {acct.description}
                    </p>
                  </div>
                  <span className="text-[11px] font-medium text-zinc-700 shrink-0 ml-2">
                    {submittingKey === acct.email ? '…' : 'Use'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="text-center text-[12px] text-zinc-500 mt-4">
          Need a workspace?{' '}
          <Link
            to="/register"
            className="text-zinc-900 font-medium hover:underline"
          >
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
};
