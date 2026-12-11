import { ArrowRight, BookOpen, RefreshCw, UserCheck, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import ErrorState from '../components/ErrorState';
import { DashboardSkeleton } from '../components/LoadingSkeleton';
import StatCard from '../components/StatCard';
import { useStudents } from '../context/StudentsContext';
import { StudentStatus } from '../types/student';

const statusTextStyles: Record<StudentStatus, string> = {
  Active: 'text-emerald-700',
  'On Leave': 'text-amber-700',
  Graduated: 'text-slate-600',
};

export default function DashboardPage() {
  const { students, loading, error, refreshStudents } = useStudents();

  if (loading && students.length === 0) {
    return <DashboardSkeleton />;
  }

  if (error && students.length === 0) {
    return (
      <ErrorState
        title="Unable to load dashboard data"
        message={error}
        retrying={loading}
        onRetry={() => void refreshStudents()}
      />
    );
  }

  const totalStudents = students.length;
  const activeStudents = students.filter(
    (student) => student.status === 'Active'
  ).length;

  const uniqueCourses = Array.from(
    new Set(students.map((student) => student.course))
  );
  const totalCourses = uniqueCourses.length;

  const activeRate =
    totalStudents > 0 ? Math.round((activeStudents / totalStudents) * 100) : 0;

  const courseBreakdown = uniqueCourses
    .map((course) => {
      const count = students.filter(
        (student) => student.course === course
      ).length;
      const percentage =
        totalStudents > 0 ? Math.round((count / totalStudents) * 100) : 0;
      return { course, count, percentage };
    })
    .sort((a, b) => b.count - a.count);

  const statusBreakdown: { status: StudentStatus; count: number }[] = [
    {
      status: 'Active',
      count: activeStudents,
    },
    {
      status: 'On Leave',
      count: students.filter((s) => s.status === 'On Leave').length,
    },
    {
      status: 'Graduated',
      count: students.filter((s) => s.status === 'Graduated').length,
    },
  ];

  const recentStudents = [...students]
    .sort((a, b) => b.enrolledDate.localeCompare(a.enrolledDate))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            Dashboard Overview
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Summary of student enrollments, active courses, and recent registrations.
          </p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() => void refreshStudents()}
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
          onRetry={() => void refreshStudents()}
        />
      )}

      <section
        aria-label="Key metrics"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
      >
        <StatCard
          label="Total Students"
          value={totalStudents}
          description="Registered across all degree programs"
          icon={Users}
        />
        <StatCard
          label="Total Courses"
          value={totalCourses}
          description="Active academic programs"
          icon={BookOpen}
        />
        <div className="sm:col-span-2 lg:col-span-1">
          <StatCard
            label="Active Students"
            value={activeStudents}
            description={`${activeRate}% of total student body`}
            icon={UserCheck}
          />
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Recently Added Students
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Latest 5 enrollments ordered by registration date
              </p>
            </div>
            <Link
              to="/admin/students"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
            >
              <span>View all</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <ul className="sm:hidden divide-y divide-slate-100">
            {recentStudents.map((student) => (
              <li key={student.id} className="px-5 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      to={`/admin/students/${student.id}`}
                      className="text-sm font-medium text-slate-900 hover:text-blue-600 transition-colors block truncate"
                    >
                      {student.fullName}
                    </Link>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {student.course}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-medium shrink-0 ${statusTextStyles[student.status]}`}
                  >
                    {student.status}
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
                  <span>{student.studentCode}</span>
                  <span aria-hidden="true">·</span>
                  <span>{student.enrolledDate}</span>
                </div>
              </li>
            ))}
          </ul>

          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-3 px-6">Student</th>
                  <th className="py-3 px-4">Course</th>
                  <th className="py-3 px-4">Enrolled</th>
                  <th className="py-3 px-6 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {recentStudents.map((student) => (
                  <tr
                    key={student.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3.5 px-6">
                      <Link
                        to={`/admin/students/${student.id}`}
                        className="font-medium text-slate-900 hover:text-blue-600 transition-colors"
                      >
                        {student.fullName}
                      </Link>
                      <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                        {student.studentCode}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">
                      {student.course}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 tabular-nums font-mono text-xs">
                      {student.enrolledDate}
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <span
                        className={`text-xs font-medium ${statusTextStyles[student.status]}`}
                      >
                        {student.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-6">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Student Statistics
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Distribution by course and enrollment status
            </p>

            <div className="mt-5 space-y-4">
              {courseBreakdown.map((item) => (
                <div key={item.course}>
                  <div className="flex items-center justify-between text-xs mb-1.5 gap-2">
                    <span className="font-medium text-slate-700 truncate">
                      {item.course}
                    </span>
                    <span className="text-slate-500 tabular-nums shrink-0">
                      {item.count} · {item.percentage}%
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full"
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5">
            <h4 className="text-xs font-semibold text-slate-500 mb-3">
              Status Breakdown
            </h4>
            <dl className="space-y-2.5 text-sm">
              {statusBreakdown.map((entry) => (
                <div
                  key={entry.status}
                  className="flex items-center justify-between"
                >
                  <dt className={`font-medium ${statusTextStyles[entry.status]}`}>
                    {entry.status}
                  </dt>
                  <dd className="font-mono tabular-nums text-slate-900 font-medium">
                    {entry.count}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </div>
    </div>
  );
}
