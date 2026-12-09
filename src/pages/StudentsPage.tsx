import { Pencil, Plus, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStudents } from '../context/StudentsContext';
import { StudentStatus } from '../types/student';

const statusTextStyles: Record<StudentStatus, string> = {
  Active: 'text-emerald-700',
  'On Leave': 'text-amber-700',
  Graduated: 'text-slate-600',
};

export default function StudentsPage() {
  const { students } = useStudents();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            Students
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Browse and manage all enrolled student records across departments.
          </p>
        </div>

        <p className="text-sm text-slate-500 tabular-nums">
          Total records:{' '}
          <span className="font-semibold text-slate-900">{students.length}</span>
        </p>
      </div>

      {students.length === 0 ? (
        <section className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <div className="w-11 h-11 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-4">
            <Users className="w-5 h-5" aria-hidden="true" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">
            No students recorded yet
          </h3>
          <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
            Add your first student record to start tracking course enrollments and academic status.
          </p>
          <Link
            to="/students/new"
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add First Student</span>
          </Link>
        </section>
      ) : (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-3.5 px-6">Student ID</th>
                  <th className="py-3.5 px-4">Name</th>
                  <th className="py-3.5 px-4">Course</th>
                  <th className="py-3.5 px-4">Year</th>
                  <th className="py-3.5 px-4">Enrolled Date</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {students.map((student) => (
                  <tr
                    key={student.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3.5 px-6 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {student.studentCode}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-slate-900">
                        {student.fullName}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {student.email}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                      {student.course}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 tabular-nums whitespace-nowrap">
                      Year {student.year}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {student.enrolledDate}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`text-xs font-medium ${statusTextStyles[student.status]}`}
                      >
                        {student.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-right whitespace-nowrap">
                      <Link
                        to={`/students/${student.id}/edit`}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
