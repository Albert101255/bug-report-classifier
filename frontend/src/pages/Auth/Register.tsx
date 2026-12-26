import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AlertCircle } from 'lucide-react';
import { Button, InputClass } from '../../components/ui/primitives';

export const Register: React.FC = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await register({
        full_name: fullName,
        email,
        password,
        organization_name: organizationName || undefined,
      });
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Could not create account.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-[380px]">
        <div className="flex items-center gap-2.5 mb-6">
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

        <div className="bg-white border border-zinc-200 rounded-md p-6">
          <h2 className="text-[15px] font-semibold text-zinc-900">
            Create account
          </h2>
          <p className="text-[12px] text-zinc-500 mt-0.5 mb-5">
            Set up a new engineering workspace.
          </p>

          {error && (
            <div className="mb-4 px-3 py-2 rounded-md bg-red-50 border border-red-200 text-red-700 text-[12px] flex items-start gap-2">
              <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-[12px] font-medium text-zinc-700 mb-1">
                Full name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={InputClass}
                placeholder="Alex Rivera"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-zinc-700 mb-1">
                Work email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={InputClass}
                placeholder="alex@company.com"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-zinc-700 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={InputClass}
                placeholder="At least 6 characters"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-zinc-700 mb-1">
                Organization{' '}
                <span className="text-zinc-400 font-normal">(optional)</span>
              </label>
              <input
                type="text"
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                className={InputClass}
                placeholder="Acme Engineering"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              disabled={isSubmitting}
              className="w-full h-9"
            >
              {isSubmitting ? 'Creating workspace…' : 'Create account'}
            </Button>
          </form>
        </div>

        <p className="text-center text-[12px] text-zinc-500 mt-4">
          Already have an account?{' '}
          <Link
            to="/login"
            className="text-zinc-900 font-medium hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};
