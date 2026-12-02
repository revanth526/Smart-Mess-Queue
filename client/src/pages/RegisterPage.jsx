import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { AxiosError } from 'axios';
import { SmartMessLogo } from '../components/common/SmartMessLogo.jsx';
import { AlertCircleIcon, EyeIcon, EyeOffIcon } from '../components/common/Icons.jsx';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const cleanStudentId = studentId.trim();

    // Frontend validation
    if (!/^\d+$/.test(cleanStudentId)) {
      setError('Student ID must contain only numbers (digits 0-9)');
      return;
    }

    if (cleanStudentId.length < 4 || cleanStudentId.length > 20) {
      setError('Student ID must be between 4 and 20 digits long');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
      setError('Password must contain at least 1 uppercase letter, 1 lowercase letter, and 1 digit');
      return;
    }

    setIsSubmitting(true);

    try {
      await register({
        name: name.trim(),
        studentId: cleanStudentId,
        password,
        confirmPassword,
      });

      // Once successfully registered as a Student, navigate to the student portal
      navigate('/student');
    } catch (err) {
      if (err instanceof AxiosError && err.response?.data?.error?.message) {
        setError(err.response.data.error.message);
      } else if (err instanceof Error) {
        setError(err.message || 'Registration failed. Please try again.');
      } else {
        setError('Registration failed. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-mess-bg text-mess-ink flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 selection:bg-mess-accent selection:text-mess-accentInk">
      <div className="sm:mx-auto sm:w-full sm:max-w-md animate-enter-calm">
        {/* Brand & Heading */}
        <div className="mb-6">
          <div className="mb-6">
            <SmartMessLogo size="md" />
          </div>
          <h1 className="text-2xl font-medium text-mess-ink tracking-tight">
            Create student account
          </h1>
          <p className="mt-1.5 text-sm text-mess-inkSecondary">
            Register with your numeric Student ID to access meal slot booking and live queue updates.
          </p>
          <span className="sr-only">Smart Mess Queue</span>
        </div>

        {/* Registration Card */}
        <div className="bg-mess-surface py-8 px-6 rounded-2xl border border-mess-border shadow-[0_1px_2px_rgba(31,27,22,0.04),0_12px_32px_rgba(31,27,22,0.05)] sm:px-8">
          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-mess-negative animate-fadeIn"
            >
              <AlertCircleIcon size={16} className="text-mess-negative mt-0.5" />
              <p className="flex-1 leading-relaxed">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div>
              <label htmlFor="name" className="block text-xs font-medium text-mess-inkSecondary mb-1.5">
                Full Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="block w-full h-10 px-3.5 bg-mess-bg/70 border border-mess-border rounded-lg text-sm text-mess-ink placeholder:text-mess-inkMuted focus:bg-mess-surface focus:outline-none focus:border-mess-accent focus:ring-2 focus:ring-mess-accent/15 transition-colors duration-150 ease-unslop"
                placeholder="Alex Morgan"
              />
            </div>

            {/* Student ID (Numeric Only) */}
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
                minLength={4}
                maxLength={20}
                value={studentId}
                onChange={(e) => {
                  const numbers = e.target.value.replace(/\D/g, '');
                  setStudentId(numbers);
                }}
                className="block w-full h-10 px-3.5 bg-mess-bg/70 border border-mess-border rounded-lg text-sm font-mono tabular-nums text-mess-ink placeholder:text-mess-inkMuted focus:bg-mess-surface focus:outline-none focus:border-mess-accent focus:ring-2 focus:ring-mess-accent/15 transition-colors duration-150 ease-unslop"
                placeholder="12410001"
              />
              <p className="mt-1 text-xs text-mess-inkMuted">
                Digits only, between 4 and 20 characters.
              </p>
            </div>

            {/* Password */}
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
                  minLength={8}
                  maxLength={128}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full h-10 pl-3.5 pr-10 bg-mess-bg/70 border border-mess-border rounded-lg text-sm text-mess-ink placeholder:text-mess-inkMuted focus:bg-mess-surface focus:outline-none focus:border-mess-accent focus:ring-2 focus:ring-mess-accent/15 transition-colors duration-150 ease-unslop"
                  placeholder="Minimum 8 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-mess-inkMuted hover:text-mess-ink transition-colors duration-150"
                  aria-label={showPassword ? 'Hide credentials' : 'Reveal credentials'}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
                </button>
              </div>
              <p className="mt-1 text-xs text-mess-inkMuted">
                Include at least one uppercase letter, one lowercase letter, and one digit.
              </p>
            </div>

            {/* Confirm Password */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-xs font-medium text-mess-inkSecondary mb-1.5"
              >
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  maxLength={128}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="block w-full h-10 pl-3.5 pr-10 bg-mess-bg/70 border border-mess-border rounded-lg text-sm text-mess-ink placeholder:text-mess-inkMuted focus:bg-mess-surface focus:outline-none focus:border-mess-accent focus:ring-2 focus:ring-mess-accent/15 transition-colors duration-150 ease-unslop"
                  placeholder="Re-enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-mess-inkMuted hover:text-mess-ink transition-colors duration-150"
                  aria-label={showConfirmPassword ? 'Hide confirm credential' : 'Reveal confirm credential'}
                  title={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
                </button>
              </div>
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
                    <span>Creating account...</span>
                  </>
                ) : (
                  <span>Create Student Account</span>
                )}
              </button>
            </div>

            <div className="pt-3 border-t border-mess-border text-center">
              <p className="text-xs text-mess-inkSecondary">
                Already registered?{' '}
                <Link
                  to="/login"
                  className="font-medium text-mess-accentText hover:underline"
                >
                  Sign in with Student ID
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
