import {
  Award,
  BookOpen,
  Calendar,
  GraduationCap,
  IdCard,
  Mail,
  RefreshCw,
  UserCheck,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import ErrorState from '../components/ErrorState';
import { StudentDetailsSkeleton } from '../components/LoadingSkeleton';
import StatCard from '../components/StatCard';
import { useStudents } from '../context/StudentsContext';
import {
  fetchOwnStudentProfile,
  StudentProfileResponse,
} from '../services/studentApi';
import { StudentStatus } from '../types/student';

const statusTextStyles: Record<StudentStatus, string> = {
  Active: 'text-emerald-700',
  'On Leave': 'text-amber-700',
  Graduated: 'text-slate-600',
};

export default function StudentDashboardPage() {
  const { authUser } = useStudents();
  const [data, setData] = useState<StudentProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchOwnStudentProfile();
      setData(response);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load your student profile.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  if (loading && !data) {
    return <StudentDetailsSkeleton />;
  }

  if (error && !data) {
    return (
      <div className="max-w-3xl">
        <ErrorState
          title="Unable to load your student dashboard"
          message={error}
          retrying={loading}
          onRetry={() => void loadProfile()}
        />
      </div>
    );
  }

  const profile = data?.profile ?? null;
  const account = data?.account;
  const displayName =
    profile?.fullName ||
    account?.displayName ||
    authUser?.displayName ||
    'Student';
  const accountEmail =
    profile?.email || account?.email || authUser?.email || '';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            Welcome, {displayName}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            View your personal academic profile, enrolled degree program, and enrollment standing.
          </p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() => void loadProfile()}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${
              loading ? 'animate-spin motion-reduce:animate-none' : ''
            }`}
            aria-hidden="true"
          />
          <span>{loading ? 'Refreshing...' : 'Refresh'}</span>
        </button>
      </div>

      {error && (
        <ErrorState
          compact
          title="Refresh failed"
          message={error}
          retrying={loading}
          onRetry={() => void loadProfile()}
        />
      )}

      {profile ? (
        <>
          <section
            aria-label="Academic summary"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            <StatCard
              label="Student ID"
              value={profile.studentCode}
              description="University enrollment code"
              icon={IdCard}
            />
            <StatCard
              label="Academic Year"
              value={`Year ${profile.year}`}
              description="Current study level"
              icon={Award}
            />
            <div className="sm:col-span-2 lg:col-span-1">
              <StatCard
                label="Enrollment Status"
                value={profile.status}
                description="Current academic standing"
                icon={UserCheck}
              />
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex items-center gap-2.5 mb-5">
                <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <GraduationCap className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    My Profile
                  </h3>
                  <p className="text-xs text-slate-500">
                    Personal and account details
                  </p>
                </div>
              </div>

              <dl className="space-y-4 text-sm">
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-slate-100 pb-3">
                  <dt className="text-xs font-medium text-slate-500 shrink-0">
                    Full Name
                  </dt>
                  <dd className="font-medium text-slate-900 sm:text-right min-w-0">
                    {profile.fullName}
                  </dd>
                </div>

                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-slate-100 pb-3">
                  <dt className="text-xs font-medium text-slate-500 shrink-0">
                    Email Address
                  </dt>
                  <dd className="font-medium text-slate-900 inline-flex items-center gap-1.5 sm:justify-end break-all min-w-0">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    <span>{profile.email}</span>
                  </dd>
                </div>

                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-slate-100 pb-3">
                  <dt className="text-xs font-medium text-slate-500 shrink-0">
                    Student ID
                  </dt>
                  <dd className="font-mono tabular-nums font-medium text-slate-900 sm:text-right">
                    {profile.studentCode}
                  </dd>
                </div>

                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="text-xs font-medium text-slate-500 shrink-0">
                    Account Access
                  </dt>
                  <dd className="font-medium text-slate-700 sm:text-right">
                    Student
                  </dd>
                </div>
              </dl>
            </section>

            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex items-center gap-2.5 mb-5">
                <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    Enrolled Course & Academics
                  </h3>
                  <p className="text-xs text-slate-500">
                    Assigned degree program and timeline
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 mb-5">
                <p className="text-xs font-medium text-slate-500">
                  Assigned Degree Program
                </p>
                <p className="mt-1 text-base font-semibold text-slate-900">
                  {profile.course}
                </p>
                <p className="mt-1 text-xs text-slate-600 tabular-nums">
                  Year {profile.year}{' '}
                  <span aria-hidden="true">·</span>{' '}
                  <span className={`font-medium ${statusTextStyles[profile.status]}`}>
                    {profile.status}
                  </span>
                </p>
              </div>

              <dl className="space-y-4 text-sm">
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-slate-100 pb-3">
                  <dt className="text-xs font-medium text-slate-500 shrink-0">
                    Academic Year
                  </dt>
                  <dd className="font-medium text-slate-900 tabular-nums sm:text-right">
                    Year {profile.year}
                  </dd>
                </div>

                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-slate-100 pb-3">
                  <dt className="text-xs font-medium text-slate-500 shrink-0">
                    Enrollment Date
                  </dt>
                  <dd className="font-mono tabular-nums text-slate-900 inline-flex items-center gap-1.5 sm:justify-end">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    <span>{profile.enrolledDate}</span>
                  </dd>
                </div>

                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="text-xs font-medium text-slate-500 shrink-0">
                    Standing
                  </dt>
                  <dd className={`font-medium sm:text-right ${statusTextStyles[profile.status]}`}>
                    {profile.status}
                  </dd>
                </div>
              </dl>
            </section>
          </div>
        </>
      ) : (
        <section className="max-w-2xl bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                No Course Enrollment Linked Yet
              </h3>
              <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                Your student account is signed in with{' '}
                <span className="font-medium text-slate-900">{accountEmail}</span>,
                but no student enrollment record has been assigned to this email yet. Once an administrator enrolls your email, click Refresh to view your course details.
              </p>
            </div>
          </div>

          <dl className="border-t border-slate-200 pt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-xs font-medium text-slate-500">Account Name</dt>
              <dd className="mt-1 font-medium text-slate-900">{displayName}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Role</dt>
              <dd className="mt-1 font-medium text-slate-900">Student</dd>
            </div>
          </dl>
        </section>
      )}
    </div>
  );
}
