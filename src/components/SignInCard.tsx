import { GraduationCap, LogIn } from 'lucide-react';
import { useStudents } from '../context/StudentsContext';

export default function SignInCard() {
  const { signIn, signingIn, authError } = useStudents();

  return (
    <section className="max-w-md mx-auto mt-10 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 text-center">
      <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4">
        <GraduationCap className="w-6 h-6" aria-hidden="true" />
      </div>
      <h2 className="text-xl font-bold text-slate-900 tracking-tight">
        Sign in to EduManage
      </h2>
      <p className="mt-2 text-sm text-slate-600 leading-relaxed">
        Authenticate with your Google account to load and manage live student records from the PostgreSQL database.
      </p>

      {authError && (
        <p
          role="alert"
          className="mt-4 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5 text-left"
        >
          {authError}
        </p>
      )}

      <button
        type="button"
        disabled={signingIn}
        onClick={() => void signIn()}
        className="mt-6 w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
      >
        <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{signingIn ? 'Signing in...' : 'Sign in with Google'}</span>
      </button>
    </section>
  );
}
