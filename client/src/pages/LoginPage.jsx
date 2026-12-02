import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { AxiosError } from 'axios';
import { SmartMessLogo } from '../components/common/SmartMessLogo.jsx';
import {
  AlertCircleIcon,
  ArrowRightIcon,
  CheckIcon,
  ClockIcon,
  EyeIcon,
  EyeOffIcon,
  TicketIcon,
  UtensilsIcon,
} from '../components/common/Icons.jsx';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [roleTab, setRoleTab] = useState('student');
  const [studentId, setStudentId] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Restore remembered identifier when switching role tab or mounting
  useEffect(() => {
    try {
      if (roleTab === 'student') {
        const savedId = localStorage.getItem('smart_mess_remember_student_id');
        if (savedId) {
          setStudentId(savedId);
          setRememberMe(true);
        } else {
          setRememberMe(false);
        }
      } else {
        const savedEmail = localStorage.getItem('smart_mess_remember_email');
        if (savedEmail) {
          setAdminEmail(savedEmail);
          setRememberMe(true);
        } else {
          setRememberMe(false);
        }
      }
    } catch {
      // Storage access blocked or unavailable
    }
  }, [roleTab]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setInfoMessage('');
    setIsSubmitting(true);

    try {
      if (roleTab === 'student') {
        const cleanId = studentId.trim();
        if (!cleanId) {
          setError('Student ID is required');
          setIsSubmitting(false);
          return;
        }
        if (!/^\d+$/.test(cleanId)) {
          setError('Student ID must contain only numbers');
          setIsSubmitting(false);
          return;
        }

        await login({ studentId: cleanId, password });

        try {
          if (rememberMe) {
            localStorage.setItem('smart_mess_remember_student_id', cleanId);
          } else {
            localStorage.removeItem('smart_mess_remember_student_id');
          }
        } catch {
          // Storage blocked
        }

        navigate('/student');
      } else {
        const cleanEmail = adminEmail.trim();
        if (!cleanEmail) {
          setError('Admin email address is required');
          setIsSubmitting(false);
          return;
        }

        await login({ email: cleanEmail, password });

        try {
          if (rememberMe) {
            localStorage.setItem('smart_mess_remember_email', cleanEmail);
          } else {
            localStorage.removeItem('smart_mess_remember_email');
          }
        } catch {
          // Storage blocked
        }

        navigate('/admin');
      }
    } catch (err) {
      if (err instanceof AxiosError && err.response?.data?.error?.message) {
        setError(err.response.data.error.message);
      } else if (err instanceof Error) {
        setError(err.message || 'Login failed. Please check your credentials.');
      } else {
        setError('Login failed. Please check your credentials and try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  // Quick fill demo credentials for development convenience only
  function handleQuickFill(type) {
    if (type === 'student') {
      setRoleTab('student');
      setStudentId('12410001');
      setPassword('StrongPass1');
    } else {
      setRoleTab('admin');
      setAdminEmail('rkrevanth07@gmail.com');
      setPassword('TestPass@123');
    }
    setError('');
  }

  return (
    <div className="min-h-screen bg-mess-bg text-mess-ink flex flex-col justify-center selection:bg-mess-accent selection:text-mess-accentInk">
      <div className="w-full max-w-6xl mx-auto px-4 py-8 sm:px-6 lg:px-8 animate-enter-calm">
        <div className="bg-mess-surface rounded-2xl border border-mess-border shadow-[0_1px_2px_rgba(31,27,22,0.04),0_12px_32px_rgba(31,27,22,0.05)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* ══════════════════════════════════════════════════════
              LEFT COLUMN: Login Form
             ══════════════════════════════════════════════════════ */}
          <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-between">
            <div>
              {/* Top Brand Row */}
              <div className="flex items-center justify-between mb-8">
                <SmartMessLogo size="md" />
                <span className="hidden sm:inline-flex items-center gap-2 px-2.5 py-1 rounded-md text-xs font-medium bg-mess-raised text-mess-inkSecondary border border-mess-border">
                  <span className="h-1.5 w-1.5 rounded-full bg-mess-positive" aria-hidden="true" />
                  Mess service
                </span>
              </div>

              {/* Contextual Heading */}
              <div className="mb-6">
                <h1 className="text-2xl sm:text-3xl font-medium text-mess-ink tracking-tight leading-tight">
                  {roleTab === 'student' ? 'Student dining access' : 'Mess administration'}
                </h1>
                <p className="mt-2 text-sm text-mess-inkSecondary leading-relaxed max-w-lg">
                  {roleTab === 'student'
                    ? 'Sign in with your numeric Student ID to book meal slots and track your dining queue ticket.'
                    : 'Sign in with your authorized admin email to manage meal schedules, queue counters, and food logs.'}
                </p>
                <span className="sr-only">Smart Mess Queue</span>
              </div>

              {/* Role Switcher */}
              <div className="mb-6">
                <span className="block text-xs font-medium text-mess-inkMuted mb-2">
                  Portal role
                </span>
                <div
                  aria-label="Select portal role"
                  className="grid grid-cols-2 p-1 bg-mess-raised rounded-xl border border-mess-border gap-1"
                >
                  <button
                    type="button"
                    aria-pressed={roleTab === 'student'}
                    onClick={() => {
                      setRoleTab('student');
                      setError('');
                    }}
                    className={`flex items-center justify-center gap-2 h-9 px-3 rounded-lg text-sm font-medium transition-colors duration-150 ease-unslop ${
                      roleTab === 'student'
                        ? 'bg-mess-surface text-mess-ink shadow-[0_1px_2px_rgba(31,27,22,0.06)] border border-mess-border'
                        : 'text-mess-inkSecondary hover:text-mess-ink'
                    }`}
                  >
                    <UtensilsIcon
                      size={16}
                      className={roleTab === 'student' ? 'text-mess-accentText' : 'text-mess-inkMuted'}
                    />
                    <span>Student Login</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={roleTab === 'admin'}
                    onClick={() => {
                      setRoleTab('admin');
                      setError('');
                    }}
                    className={`flex items-center justify-center gap-2 h-9 px-3 rounded-lg text-sm font-medium transition-colors duration-150 ease-unslop ${
                      roleTab === 'admin'
                        ? 'bg-mess-surface text-mess-ink shadow-[0_1px_2px_rgba(31,27,22,0.06)] border border-mess-border'
                        : 'text-mess-inkSecondary hover:text-mess-ink'
                    }`}
                  >
                    <TicketIcon
                      size={16}
                      className={roleTab === 'admin' ? 'text-mess-accentText' : 'text-mess-inkMuted'}
                    />
                    <span>Admin Login</span>
                  </button>
                </div>
              </div>

              {/* Admin Role Note */}
              {roleTab === 'admin' && (
                <div className="mb-5 flex items-start gap-2.5 p-3 rounded-lg bg-mess-raised/70 border border-mess-border text-xs text-mess-inkSecondary">
                  <AlertCircleIcon size={16} className="text-mess-accentText mt-0.5" />
                  <span>
                    Admin portal access requires an authorized mess administrator email account.
                  </span>
                </div>
              )}

              {/* Alerts */}
              {error && (
                <div
                  role="alert"
                  className="mb-5 flex items-start gap-2.5 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-mess-negative animate-fadeIn"
                >
                  <AlertCircleIcon size={16} className="text-mess-negative mt-0.5" />
                  <p className="flex-1 leading-relaxed">{error}</p>
                </div>
              )}

              {infoMessage && (
                <div className="mb-5 flex items-start gap-2.5 p-3 rounded-lg bg-mess-raised border border-mess-border text-xs text-mess-inkSecondary">
                  <p>{infoMessage}</p>
                </div>
              )}

              {/* Login Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {roleTab === 'student' ? (
                  <div>
                    <label
                      htmlFor="studentId"
                      className="block text-xs font-medium text-mess-inkSecondary mb-1.5"
                    >
                      Student ID <span className="text-mess-inkMuted">(numbers only)</span>
                    </label>
                    <input
                      id="studentId"
                      name="studentId"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      required
                      autoComplete="username"
                      value={studentId}
                      onChange={(e) => {
                        const numOnly = e.target.value.replace(/\D/g, '');
                        setStudentId(numOnly);
                      }}
                      placeholder="12410001"
                      className="block w-full h-11 px-3.5 bg-mess-bg/70 border border-mess-border rounded-lg text-sm font-mono tabular-nums text-mess-ink placeholder:text-mess-inkMuted focus:bg-mess-surface focus:outline-none focus:border-mess-accent focus:ring-2 focus:ring-mess-accent/15 transition-colors duration-150 ease-unslop"
                    />
                  </div>
                ) : (
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-xs font-medium text-mess-inkSecondary mb-1.5"
                    >
                      Email
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      placeholder="admin@campus.edu"
                      className="block w-full h-11 px-3.5 bg-mess-bg/70 border border-mess-border rounded-lg text-sm text-mess-ink placeholder:text-mess-inkMuted focus:bg-mess-surface focus:outline-none focus:border-mess-accent focus:ring-2 focus:ring-mess-accent/15 transition-colors duration-150 ease-unslop"
                    />
                  </div>
                )}

                {/* Password Input */}
                <div>
                  <label
                    htmlFor="password"
                    className="block text-xs font-medium text-mess-inkSecondary mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="block w-full h-11 pl-3.5 pr-11 bg-mess-bg/70 border border-mess-border rounded-lg text-sm text-mess-ink placeholder:text-mess-inkMuted focus:bg-mess-surface focus:outline-none focus:border-mess-accent focus:ring-2 focus:ring-mess-accent/15 transition-colors duration-150 ease-unslop"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 px-3 flex items-center text-mess-inkMuted hover:text-mess-ink transition-colors duration-150"
                      aria-label={showPassword ? 'Hide credentials' : 'Reveal credentials'}
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
                    </button>
                  </div>
                </div>

                {/* Remember Me & Dev Quick Fill */}
                <div className="flex items-center justify-between pt-1">
                  <label htmlFor="rememberMe" className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      id="rememberMe"
                      name="rememberMe"
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-mess-border text-mess-accent focus:ring-mess-accent cursor-pointer accent-[#F28C28]"
                    />
                    <span className="text-xs font-medium text-mess-inkSecondary">Remember me</span>
                  </label>

                  {import.meta.env.DEV && (
                    <button
                      type="button"
                      onClick={() => handleQuickFill(roleTab)}
                      className="text-xs font-medium text-mess-accentText hover:underline"
                    >
                      Use demo {roleTab === 'student' ? 'student' : 'admin'}
                    </button>
                  )}
                </div>

                {/* Submit Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full h-11 px-4 rounded-lg font-medium text-sm text-mess-accentInk bg-mess-accent hover:bg-mess-accentHover active:scale-[0.99] transition-[background-color,transform] duration-150 ease-unslop flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-mess-accentInk border-t-transparent" />
                        <span>Signing in...</span>
                      </>
                    ) : (
                      <>
                        <span>{roleTab === 'student' ? 'Sign In as Student' : 'Sign In as Admin'}</span>
                        <ArrowRightIcon size={16} />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Bottom Footer */}
            <div className="mt-8 pt-6 border-t border-mess-border flex flex-col sm:flex-row sm:items-center justify-between text-xs text-mess-inkMuted gap-3">
              {roleTab === 'student' ? (
                <div>
                  New to the dining hall?{' '}
                  <Link
                    to="/register"
                    className="font-medium text-mess-accentText hover:underline transition-colors"
                  >
                    Create Student Account
                  </Link>
                </div>
              ) : (
                <div>
                  Need admin access?{' '}
                  <span className="font-medium text-mess-inkSecondary">
                    Contact Mess Administration
                  </span>
                </div>
              )}
              <span className="font-mono text-[11px]">v1.2.0 · Smart Mess Queue</span>
            </div>
          </div>

          {/* ══════════════════════════════════════════════════════
              RIGHT COLUMN: Illustrative Meal Pass Preview
             ══════════════════════════════════════════════════════ */}
          <div
            aria-hidden="true"
            className="hidden lg:flex lg:col-span-5 bg-mess-raised/65 border-l border-mess-border p-10 flex-col justify-between"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-mess-inkSecondary">
                <UtensilsIcon size={15} className="text-mess-accentText" />
                Campus dining orchestration
              </span>
              <h2 className="mt-4 text-xl font-medium text-mess-ink leading-snug">
                Reserve your dining slot and skip the counter queue
              </h2>
              <p className="mt-2 text-sm text-mess-inkSecondary leading-relaxed">
                Pick a meal window ahead of time, check in when you reach the hall, and follow your ticket in real time.
              </p>
            </div>

            {/* Illustrative Static Meal Ticket Preview */}
            <div className="my-8 rounded-xl bg-mess-surface border border-mess-border shadow-[0_1px_2px_rgba(31,27,22,0.05),0_8px_20px_rgba(31,27,22,0.05)] overflow-hidden">
              <div className="p-5 pb-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="text-xs text-mess-inkMuted">Sample dining pass</span>
                    <p className="mt-0.5 text-base font-medium text-mess-ink">
                      Lunch · 12:30 – 12:50
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="block font-mono text-xl font-medium tabular-nums text-mess-accentText">
                      #014
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-mess-positiveText">
                      <CheckIcon size={12} />
                      Checked in
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {['Jeera Rice', 'Dal Tadka', 'Paneer Bhurji'].map((dish) => (
                    <span
                      key={dish}
                      className="px-2 py-1 rounded-md bg-mess-raised text-xs text-mess-inkSecondary border border-mess-border"
                    >
                      {dish}
                    </span>
                  ))}
                </div>
              </div>

              {/* Perforated Ticket Divider */}
              <div className="relative flex items-center px-4">
                <div className="h-3 w-3 -ml-5.5 rounded-full bg-mess-raised border border-mess-border shrink-0" />
                <div className="flex-1 border-t border-dashed border-mess-inkMuted/30 mx-2" />
                <div className="h-3 w-3 -mr-5.5 rounded-full bg-mess-raised border border-mess-border shrink-0" />
              </div>

              <div className="p-5 pt-4 grid grid-cols-2 gap-4 bg-mess-bg/40">
                <div>
                  <span className="flex items-center gap-1.5 text-xs text-mess-inkMuted">
                    <ClockIcon size={14} />
                    Waiting position
                  </span>
                  <p className="mt-1 font-mono text-sm font-medium tabular-nums text-mess-ink">
                    3rd in line
                  </p>
                </div>
                <div>
                  <span className="flex items-center gap-1.5 text-xs text-mess-inkMuted">
                    <TicketIcon size={14} />
                    Now serving
                  </span>
                  <p className="mt-1 font-mono text-sm font-medium tabular-nums text-mess-ink">
                    Ticket #011
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-mess-border flex items-center justify-between text-xs text-mess-inkMuted">
              <span>Slot capacity enforced per window</span>
              <span className="font-mono">Live queue</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
