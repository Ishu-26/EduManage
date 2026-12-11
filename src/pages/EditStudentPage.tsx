import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ErrorState from '../components/ErrorState';
import { StudentDetailsSkeleton } from '../components/LoadingSkeleton';
import StudentForm from '../components/StudentForm';
import { StudentInput, useStudents } from '../context/StudentsContext';
import { ApiError } from '../services/studentApi';

export default function EditStudentPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    students,
    loading,
    error,
    refreshStudents,
    getStudentById,
    updateStudent,
  } = useStudents();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [serverFieldErrors, setServerFieldErrors] = useState<
    Record<string, string> | undefined
  >(undefined);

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
          The student record you tried to edit does not exist or may have been removed.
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

  const handleUpdate = async (values: StudentInput) => {
    setIsSubmitting(true);
    setServerError(null);
    setServerFieldErrors(undefined);

    try {
      await updateStudent(student.id, values);
      navigate('/admin/students');
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
        setServerFieldErrors(err.details);
      } else {
        setServerError('Failed to update student record. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <Link
          to="/admin/students"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors mb-3"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Students</span>
        </Link>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
          Edit Student
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Update enrollment details for {student.fullName}.
        </p>
      </div>

      <StudentForm
        initialValues={student}
        existingStudents={students}
        editingStudentId={student.id}
        submitLabel="Update Student"
        submittingLabel="Updating..."
        isSubmitting={isSubmitting}
        serverError={serverError}
        serverFieldErrors={serverFieldErrors}
        cancelTo="/admin/students"
        onSubmit={handleUpdate}
      />
    </div>
  );
}
