import {
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  LogIn,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { FormEvent, useState } from 'react';
import { useStudents } from '../context/StudentsContext';
import { ApiError } from '../services/studentApi';

type PortalTab = 'student' | 'admin';
type StudentAuthMode = 'login' | 'register';

export default function SignInCard() {
  const {
    authStatus,
    signIn,
    loginWithPassword,
    setupPrimaryAdmin,
    loginStudentWithPassword,
    registerStudentWithPassword,
    loginDemo,
    signingIn,
    authError,
    clearAuthError,
  } = useStudents();

  const isFirstRunAdminSetup = Boolean(authStatus?.requiresSetup);

  const [portalTab, setPortalTab] = useState<PortalTab>('student');
  const [studentMode, setStudentMode] = useState<StudentAuthMode>('login');

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [studentCode, setStudentCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const isRegistrationFlow =
    (portalTab === 'admin' && isFirstRunAdminSetup) ||
    (portalTab === 'student' && studentMode === 'register');

  const switchPortalTab = (nextTab: PortalTab) => {
    setPortalTab(nextTab);
    setFieldErrors({});
    setPassword('');
    setConfirmPassword('');
    clearAuthError();
  };

  const switchStudentMode = (nextMode: StudentAuthMode) => {
    setStudentMode(nextMode);
    setFieldErrors({});
    setPassword('');
    setConfirmPassword('');
    clearAuthError();
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFieldErrors({});

    const trimmedEmail = email.trim();
    const errors: Record<string, string> = {};

    if (isRegistrationFlow && displayName.trim().length < 2) {
      errors.displayName = 'Enter your full name (at least 2 characters).';
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Enter a valid email address.';
    }
    if (!password) {
      errors.password = 'Enter your password.';
    } else if (isRegistrationFlow && password.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    }
    if (isRegistrationFlow && password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    try {
      if (portalTab === 'admin') {
        if (isFirstRunAdminSetup) {
          await setupPrimaryAdmin({
            displayName: displayName.trim(),
            email: trimmedEmail,
            password,
          });
        } else {
          await loginWithPassword(trimmedEmail, password);
        }
      } else if (studentMode === 'register') {
        await registerStudentWithPassword({
          displayName: displayName.trim(),
          email: trimmedEmail,
          password,
          ...(studentCode.trim() ? { studentCode: studentCode.trim() } : {}),
        });
      } else {
        await loginStudentWithPassword(trimmedEmail, password);
      }
    } catch (err) {
      if (err instanceof ApiError && err.details) {
        setFieldErrors(err.details);
      }
    }
  };

  const heading =
    portalTab === 'admin'
      ? isFirstRunAdminSetup
        ? 'Set up Admin Account'
        : 'Admin Sign In'
      : studentMode === 'register'
        ? 'Create Student Account'
        : 'Student Sign In';

  const subtitle =
    portalTab === 'admin'
      ? isFirstRunAdminSetup
        ? 'Create the primary administrator login for EduManage. Your password is salted and hashed with scrypt.'
        : 'Sign in with your administrator email and password to manage students and courses.'
      : studentMode === 'register'
        ? 'Register with your student email to view your own academic profile and enrolled course.'
        : 'Sign in with your student email or Google account to view your personal dashboard.';

  return (
    <section className="max-w-md mx-auto mt-2 sm:mt-8 bg-white border border-slate-200 rounded-xl p-5 sm:p-8">
      <div
        role="tablist"
        aria-label="Select sign in portal"
        className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg mb-6"
      >
        <button
          type="button"
          role="tab"
          aria-selected={portalTab === 'student'}
          onClick={() => switchPortalTab('student')}
          className={`px-3 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
            portalTab === 'student'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Student Portal
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={portalTab === 'admin'}
          onClick={() => switchPortalTab('admin')}
          className={`px-3 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
            portalTab === 'admin'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Admin Portal
        </button>
      </div>

      <div className="text-center">
        <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4">
          {portalTab === 'admin' && isFirstRunAdminSetup ? (
            <ShieldCheck className="w-6 h-6" aria-hidden="true" />
          ) : portalTab === 'student' && studentMode === 'register' ? (
            <UserPlus className="w-6 h-6" aria-hidden="true" />
          ) : (
            <GraduationCap className="w-6 h-6" aria-hidden="true" />
          )}
        </div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">
          {heading}
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
          {subtitle}
        </p>
      </div>

      {authError && (
        <p
          role="alert"
          className="mt-5 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5"
        >
          {authError}
        </p>
      )}

      <form
        onSubmit={(e) => void handleSubmit(e)}
        noValidate
        className="mt-6 space-y-4"
      >
        {isRegistrationFlow && (
          <div>
            <label
              htmlFor="auth-display-name"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Full Name
            </label>
            <input
              id="auth-display-name"
              type="text"
              autoComplete="name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g., Aarav Sharma"
              className={`w-full px-3.5 py-2 text-sm text-slate-900 bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 ${
                fieldErrors.displayName ? 'border-red-400' : 'border-slate-300'
              }`}
            />
            {fieldErrors.displayName && (
              <p className="mt-1 text-xs text-red-600">
                {fieldErrors.displayName}
              </p>
            )}
          </div>
        )}

        <div>
          <label
            htmlFor="auth-email"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            {portalTab === 'admin' ? 'Admin Email' : 'Student Email'}
          </label>
          <input
            id="auth-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={
              portalTab === 'admin'
                ? 'admin@university.edu'
                : 'student@edumanage.edu'
            }
            className={`w-full px-3.5 py-2 text-sm text-slate-900 bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 ${
              fieldErrors.email ? 'border-red-400' : 'border-slate-300'
            }`}
          />
          {fieldErrors.email && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
          )}
        </div>

        {portalTab === 'student' && studentMode === 'register' && (
          <div>
            <label
              htmlFor="auth-student-code"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Student ID{' '}
              <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <input
              id="auth-student-code"
              type="text"
              value={studentCode}
              onChange={(e) => setStudentCode(e.target.value)}
              placeholder="e.g., STU-2026-001"
              className={`w-full px-3.5 py-2 text-sm font-mono text-slate-900 bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 ${
                fieldErrors.studentCode ? 'border-red-400' : 'border-slate-300'
              }`}
            />
            {fieldErrors.studentCode ? (
              <p className="mt-1 text-xs text-red-600">
                {fieldErrors.studentCode}
              </p>
            ) : (
              <p className="mt-1 text-xs text-slate-500">
                Required only if an admin already enrolled your email.
              </p>
            )}
          </div>
        )}

        <div>
          <label
            htmlFor="auth-password"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="auth-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete={
                isRegistrationFlow ? 'new-password' : 'current-password'
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={
                isRegistrationFlow
                  ? 'Minimum 8 characters'
                  : 'Enter your password'
              }
              className={`w-full pl-3.5 pr-10 py-2 text-sm text-slate-900 bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 ${
                fieldErrors.password ? 'border-red-400' : 'border-slate-300'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-md text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Eye className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {fieldErrors.password && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.password}</p>
          )}
        </div>

        {isRegistrationFlow && (
          <div>
            <label
              htmlFor="auth-confirm-password"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Confirm Password
            </label>
            <input
              id="auth-confirm-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              className={`w-full px-3.5 py-2 text-sm text-slate-900 bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 ${
                fieldErrors.confirmPassword
                  ? 'border-red-400'
                  : 'border-slate-300'
              }`}
            />
            {fieldErrors.confirmPassword && (
              <p className="mt-1 text-xs text-red-600">
                {fieldErrors.confirmPassword}
              </p>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={signingIn}
          className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            {signingIn
              ? isRegistrationFlow
                ? 'Creating Account...'
                : 'Signing in...'
              : portalTab === 'admin'
                ? isFirstRunAdminSetup
                  ? 'Create Admin & Sign In'
                  : 'Sign in as Admin'
                : studentMode === 'register'
                  ? 'Create Student Account'
                  : 'Sign in as Student'}
          </span>
        </button>
      </form>

      {portalTab === 'student' && (
        <>
          <div className="mt-4 text-center">
            {studentMode === 'login' ? (
              <p className="text-xs text-slate-600">
                New student?{' '}
                <button
                  type="button"
                  onClick={() => switchStudentMode('register')}
                  className="font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
                >
                  Create an account
                </button>
              </p>
            ) : (
              <p className="text-xs text-slate-600">
                Already have a student account?{' '}
                <button
                  type="button"
                  onClick={() => switchStudentMode('login')}
                  className="font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
                >
                  Sign in instead
                </button>
              </p>
            )}
          </div>

          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-3 text-slate-500">
                or continue with
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={signingIn}
            onClick={() => void signIn()}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {signingIn ? 'Signing in...' : 'Sign in with Google'}
            </span>
          </button>
        </>
      )}

      {authStatus?.demoEnabled !== false && (
        <div className="mt-6 pt-5 border-t border-slate-200">
          <div className="text-center mb-3">
            <p className="text-xs font-semibold text-slate-700">
              Quick Demo Access
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Preview either role instantly with sample data.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={signingIn}
              onClick={() => void loginDemo('STUDENT')}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 text-xs font-medium hover:bg-slate-100 hover:border-slate-300 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              <GraduationCap className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
              <span>Demo Student</span>
            </button>
            <button
              type="button"
              disabled={signingIn}
              onClick={() => void loginDemo('ADMIN')}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 text-xs font-medium hover:bg-slate-100 hover:border-slate-300 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
              <span>Demo Admin</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
