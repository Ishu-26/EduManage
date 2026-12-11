import { ArrowLeft, Mail, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import ErrorState from '../components/ErrorState';
import { StudentDetailsSkeleton } from '../components/LoadingSkeleton';
import { useStudents } from '../context/StudentsContext';
import { StudentStatus } from '../types/student';

const statusTextStyles: Record<StudentStatus, string> = {
  Active: 'text-emerald-700',
  'On Leave': 'text-amber-700',
  Graduated: 'text-slate-600',
};

export default function StudentDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getStudentById, deleteStudent, loading, error, refreshStudents } =
    useStudents();

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const student = id ? getStudentById(id) : undefined;

  if (loading && !student) {
    return <StudentDetailsSkeleton />;
  }

  if (error && !student) {
    return (
      <div className="max-w-3xl">
        <ErrorState
          title="Unable to load student record"
          message={error}
          retrying={loading}
          onRetry={() => void refreshStudents()}
        />
      </div>
    );
  }

  if (!student) {
    return (
      <section className="max-w-xl bg-white border border-slate-200 rounded-xl p-8">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">
          Student not found
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          We could not find a student record matching this ID. It may have been removed or the URL is incorrect.
        </p>
        <Link
          to="/admin/students"
          className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Return to Students</span>
        </Link>
      </section>
    );
  }

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await deleteStudent(student.id);
      navigate('/admin/students');
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : 'Failed to delete student.'
      );
      setIsDeleting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <Link
          to="/admin/students"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Students</span>
        </Link>
      </div>

      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
              <span className="font-mono tabular-nums text-slate-700 font-medium">
                {student.studentCode}
              </span>
              <span aria-hidden="true">·</span>
              <span className={`font-medium ${statusTextStyles[student.status]}`}>
                {student.status}
              </span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              {student.fullName}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{student.course}</p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
            <Link
              to={`/admin/students/${student.id}/edit`}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[44px] sm:min-h-0 px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              <Pencil className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Edit Student</span>
            </Link>

            <button
              type="button"
              onClick={() => {
                setDeleteError(null);
                setShowDeleteModal(true);
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[44px] sm:min-h-0 px-4 py-2.5 rounded-lg border border-red-200 bg-white text-red-600 text-sm font-medium hover:bg-red-50 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
            >
              <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Delete</span>
            </button>
          </div>
        </div>

        <div className="border-t border-slate-200 px-6 py-6 sm:px-8">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">
            Academic & Contact Information
          </h3>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 text-sm">
            <div>
              <dt className="text-xs font-medium text-slate-500">Student ID</dt>
              <dd className="mt-1 font-mono tabular-nums text-slate-900 font-medium">
                {student.studentCode}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-slate-500">
                Email Address
              </dt>
              <dd className="mt-1">
                <a
                  href={`mailto:${student.email}`}
                  className="inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-700 font-medium break-all"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{student.email}</span>
                </a>
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-slate-500">
                Degree Program
              </dt>
              <dd className="mt-1 text-slate-900 font-medium">
                {student.course}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-slate-500">
                Academic Year
              </dt>
              <dd className="mt-1 text-slate-900 font-medium tabular-nums">
                Year {student.year}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-slate-500">
                Enrollment Date
              </dt>
              <dd className="mt-1 font-mono tabular-nums text-slate-900">
                {student.enrolledDate}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-slate-500">
                Enrollment Status
              </dt>
              <dd
                className={`mt-1 font-medium ${statusTextStyles[student.status]}`}
              >
                {student.status}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {showDeleteModal && (
        <ConfirmDeleteModal
          studentName={student.fullName}
          isDeleting={isDeleting}
          error={deleteError}
          onConfirm={() => void handleConfirmDelete()}
          onCancel={() => setShowDeleteModal(false)}
        />
      )}
    </div>
  );
}
