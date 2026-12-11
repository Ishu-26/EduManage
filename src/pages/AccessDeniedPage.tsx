import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useStudents } from '../context/StudentsContext';
import { getDashboardPathForRole } from '../lib/routes';

interface AccessDeniedState {
  attemptedPath?: string;
}

export default function AccessDeniedPage() {
  const { authUser } = useStudents();
  const location = useLocation();
  const state = location.state as AccessDeniedState | null;

  const dashboardPath = authUser
    ? getDashboardPathForRole(authUser.role)
    : '/login';

  return (
    <section
      aria-labelledby="access-denied-title"
      className="max-w-lg mx-auto mt-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
    >
      <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center mb-4">
        <ShieldAlert className="w-6 h-6" aria-hidden="true" />
      </div>

      <h2
        id="access-denied-title"
        className="text-xl font-bold text-slate-900 tracking-tight"
      >
        Access Denied
      </h2>
      <p className="mt-2 text-sm text-slate-600 leading-relaxed">
        You do not have permission to view{' '}
        {state?.attemptedPath ? (
          <span className="font-mono text-slate-800">{state.attemptedPath}</span>
        ) : (
          'this page'
        )}
        .
        {authUser && (
          <>
            {' '}
            Your account is signed in with the{' '}
            <span className="font-semibold text-slate-800">{authUser.role}</span>{' '}
            role.
          </>
        )}
      </p>

      <div className="mt-6">
        <Link
          to={dashboardPath}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>
            {authUser ? 'Go to My Dashboard' : 'Return to Sign In'}
          </span>
        </Link>
      </div>
    </section>
  );
}
