import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import StudentForm from '../components/StudentForm';
import { StudentInput, useStudents } from '../context/StudentsContext';
import { ApiError } from '../services/studentApi';

export default function AddStudentPage() {
  const navigate = useNavigate();
  const { students, addStudent, getNextStudentCode } = useStudents();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [serverFieldErrors, setServerFieldErrors] = useState<
    Record<string, string> | undefined
  >(undefined);

  const handleCreate = async (values: StudentInput) => {
    setIsSubmitting(true);
    setServerError(null);
    setServerFieldErrors(undefined);

    try {
      await addStudent(values);
      navigate('/admin/students');
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
        setServerFieldErrors(err.details);
      } else {
        setServerError('Failed to save student record. Please try again.');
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
          Add Student
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Register a new student record with course assignment and enrollment status.
        </p>
      </div>

      <StudentForm
        defaultStudentCode={getNextStudentCode()}
        existingStudents={students}
        submitLabel="Save Student"
        submittingLabel="Saving..."
        isSubmitting={isSubmitting}
        serverError={serverError}
        serverFieldErrors={serverFieldErrors}
        cancelTo="/admin/students"
        onSubmit={handleCreate}
      />
    </div>
  );
}
