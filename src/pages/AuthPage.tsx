import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, KeyRound, ShieldCheck } from 'lucide-react';
import { claimAdminSchema, loginSchema, registerSchema } from '../../shared/schemas.ts';
import type { AuthUser } from '../../shared/schemas.ts';
import { apiRequest } from '../lib/api.ts';
import { useAppStore } from '../store/useAppStore.ts';

type AuthMode = 'login' | 'register' | 'admin-claim';

export const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, setUser } = useAppStore();

  const [mode, setMode] = useState<AuthMode>('login');
  const [adminStatus, setAdminStatus] = useState<{ adminClaimed: boolean; passcodeRequired: boolean }>({
    adminClaimed: true,
    passcodeRequired: false,
  });

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'citizen' | 'volunteer'>('citizen');
  const [village, setVillage] = useState('');
  const [passcode, setPasscode] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<{ adminClaimed: boolean; passcodeRequired: boolean }>('/api/auth/admin-status')
      .then(setAdminStatus)
      .catch(() => {});
  }, []);

  const passwordChecks = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'login') {
      const parsed = loginSchema.safeParse({ email, password });
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message || 'Enter your email and password.');
        return;
      }
      setLoading(true);
      try {
        const res = await apiRequest<{ user: AuthUser }>('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify(parsed.data),
        });
        setUser(res.user);
        navigate(res.user.role === 'citizen' ? '/literacy' : '/insights');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Sign in failed.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (mode === 'register') {
      const parsed = registerSchema.safeParse({ name, email, password, role, village });
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message || 'Please check your registration fields.');
        return;
      }
      setLoading(true);
      try {
        const res = await apiRequest<{ user: AuthUser }>('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify(parsed.data),
        });
        setUser(res.user);
        navigate(res.user.role === 'citizen' ? '/literacy' : '/insights');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Registration failed.');
      } finally {
        setLoading(false);
      }
      return;
    }

    // One-time Admin Claim
    const parsed = claimAdminSchema.safeParse({ name, email, password, passcode: passcode || undefined });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Invalid admin setup details.');
      return;
    }
    setLoading(true);
    try {
      const res = await apiRequest<{ user: AuthUser }>('/api/auth/claim-admin', {
        method: 'POST',
        body: JSON.stringify(parsed.data),
      });
      setUser(res.user);
      navigate('/insights');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Admin setup failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md space-y-6 py-4">
      <div className="text-center">
        <p className="text-xs font-semibold text-[#D95B07] dark:text-[#F97316]">
          Citizen · Volunteer · Administrator
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)]">
          {mode === 'login'
            ? 'Sign In to GramSeva'
            : mode === 'register'
              ? 'Create Account'
              : 'Initial Admin Setup'}
        </h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Save Digital Literacy Academy progress or access Volunteer/Admin survey insights.
        </p>
      </div>

      {user && (
        <div className="rounded-xl border border-[#15803D]/40 bg-[#15803D]/10 p-4 text-center text-sm">
          Signed in as <strong>{user.name}</strong> ({user.role}).
        </div>
      )}

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-sm">
        <div className="mb-6 flex gap-1 rounded-xl bg-[var(--bg-surface-muted)] p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`min-h-[38px] flex-1 rounded-lg transition ${
              mode === 'login'
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`min-h-[38px] flex-1 rounded-lg transition ${
              mode === 'register'
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            Register
          </button>
          {(!adminStatus.adminClaimed || adminStatus.passcodeRequired) && (
            <button
              type="button"
              onClick={() => {
                setMode('admin-claim');
                setError(null);
              }}
              className={`min-h-[38px] flex-1 rounded-lg transition ${
                mode === 'admin-claim'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Claim Admin
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode !== 'login' && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-semibold text-[var(--text-primary)]">
                Full Name
              </label>
              <input
                id="auth-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-semibold text-[var(--text-primary)]">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-xs font-semibold text-[var(--text-primary)]">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              required
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
            />

            {mode !== 'login' && (
              <ul className="mt-2 grid grid-cols-2 gap-1 text-[11px]">
                {[
                  { ok: passwordChecks.length, label: '8+ characters' },
                  { ok: passwordChecks.upper, label: '1 uppercase letter' },
                  { ok: passwordChecks.lower, label: '1 lowercase letter' },
                  { ok: passwordChecks.number, label: '1 number' },
                ].map((c) => (
                  <li
                    key={c.label}
                    className={`flex items-center gap-1 ${
                      c.ok ? 'text-[#15803D] dark:text-[#22C55E]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    {c.label}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {mode === 'register' && (
            <>
              <div>
                <label htmlFor="auth-role" className="block text-xs font-semibold text-[var(--text-primary)]">
                  Account Role
                </label>
                <select
                  id="auth-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as 'citizen' | 'volunteer')}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
                >
                  <option value="citizen">Citizen Learner</option>
                  <option value="volunteer">Student Volunteer (Unlocks Insights Dashboard)</option>
                </select>
              </div>
              <div>
                <label htmlFor="auth-village" className="block text-xs font-semibold text-[var(--text-primary)]">
                  Village / Mandal (Optional)
                </label>
                <input
                  id="auth-village"
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  placeholder="e.g. Vizianagaram"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
                />
              </div>
            </>
          )}

          {mode === 'admin-claim' && adminStatus.passcodeRequired && (
            <div>
              <label htmlFor="auth-passcode" className="block text-xs font-semibold text-[var(--text-primary)]">
                Server Admin Passcode
              </label>
              <input
                id="auth-passcode"
                type="password"
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
              />
            </div>
          )}

          {error && (
            <p role="alert" className="text-xs font-semibold text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#D95B07] text-sm font-semibold text-white transition hover:bg-[#BE4D04] disabled:opacity-50"
          >
            <KeyRound className="h-4 w-4" />
            {loading
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign In'
                : mode === 'register'
                  ? 'Create Account'
                  : 'Claim Initial Admin Account'}
          </button>
        </form>
      </div>

      <p className="flex items-center justify-center gap-2 text-center text-xs text-[var(--text-muted)]">
        <ShieldCheck className="h-4 w-4 text-[#0F766E]" />
        Sessions use httpOnly cookies and bcrypt password hashing. Never enter Aadhaar or banking PINs.
      </p>
    </div>
  );
};
