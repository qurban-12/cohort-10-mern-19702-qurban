import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Logo } from '../components/Logo';
import { PasswordField } from '../components/PasswordField';
import { useAuth } from '../context/useAuth';
import { validateLoginForm } from '../utils/validation';

export function Login() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated) {
    const redirectTo = location.state?.from?.pathname || '/dashboard';
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = validateLoginForm({ email, password });
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      await login({ email, password, rememberMe });
      const redirectTo = location.state?.from?.pathname || '/dashboard';
      await navigate(redirectTo, { replace: true });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to sign in. Please try again.';
      toast.error(message);
      setErrors({ form: message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:grid lg:grid-cols-12">
      {/* Editorial Left Column */}
      <div className="hidden lg:flex lg:col-span-5 bg-white border-r border-slate-200 p-12 flex-col justify-between">
        <div>
          <Logo size="lg" />
          <div className="mt-16 max-w-md">
            <h1 className="font-display text-3xl font-bold tracking-tight text-[#1E293B] text-balance leading-tight">
              A calm, structured workspace for everything you write.
            </h1>
            <p className="mt-4 text-base text-[#64748B] leading-relaxed">
              Capture technical notes, organize project plans by category, star key references, and recover deleted drafts anytime.
            </p>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-8 space-y-4">
          <div className="flex items-baseline justify-between text-sm">
            <span className="font-medium text-[#1E293B]">Rich Text Authoring</span>
            <span className="text-xs text-[#64748B]">Headings, lists, code</span>
          </div>
          <div className="flex items-baseline justify-between text-sm">
            <span className="font-medium text-[#1E293B]">Instant Client Search</span>
            <span className="text-xs text-[#64748B]">Title, body &amp; category</span>
          </div>
          <div className="flex items-baseline justify-between text-sm">
            <span className="font-medium text-[#1E293B]">Trash Recovery</span>
            <span className="text-xs text-[#64748B]">Restore deleted notes</span>
          </div>
        </div>
      </div>

      {/* Right Auth Form Column */}
      <div className="flex-1 lg:col-span-7 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8">
            <Logo size="lg" />
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#1E293B]">
                  Sign in to FolioNote
                </h2>
                <p className="mt-1 text-sm text-[#64748B]">
                  Enter your credentials to access your notes workspace.
                </p>
              </div>
            </div>

            {errors.form && (
              <div
                role="alert"
                className="mt-5 px-3.5 py-2.5 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-[#EF4444]"
              >
                {errors.form}
              </div>
            )}

            <form
              onSubmit={(event) => {
                void handleSubmit(event);
              }}
              className="mt-6 space-y-4"
              noValidate
            >
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-sm font-medium text-[#1E293B] mb-1.5"
                >
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                  }}
                  placeholder="you@company.com"
                  className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-lg text-[#1E293B] placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                    errors.email
                      ? 'border-[#EF4444] focus:ring-red-100'
                      : 'border-slate-200 focus:border-[#6366F1] focus:ring-[#6366F1]/15'
                  }`}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-[#EF4444]">{errors.email}</p>
                )}
              </div>

              <PasswordField
                id="login-password"
                label="Password"
                value={password}
                autoComplete="current-password"
                placeholder="Enter your password"
                error={errors.password}
                isVisible={showPassword}
                onChange={(event) => {
                  setPassword(event.target.value);
                  if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                }}
                onToggleVisibility={() => setShowPassword((prev) => !prev)}
              />

              <div className="flex items-center justify-between pt-1">
                <label className="inline-flex items-center gap-2 text-sm text-[#64748B] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-[#6366F1] focus:ring-[#6366F1]"
                  />
                  <span>Remember me</span>
                </label>

              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#6366F1] hover:bg-indigo-600 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
              >
                {isSubmitting ? 'Signing in...' : 'Login'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#64748B]">
              Don&apos;t have an account?{' '}
              <Link
                to="/signup"
                className="font-medium text-[#6366F1] hover:text-indigo-700 transition-colors"
              >
                Sign Up
              </Link>
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}
