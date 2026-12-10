import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { StudentInput } from '../context/StudentsContext';
import { Student, StudentStatus } from '../types/student';

interface StudentFormProps {
  initialValues?: Student;
  defaultStudentCode?: string;
  existingStudents: Student[];
  editingStudentId?: string;
  submitLabel: string;
  submittingLabel?: string;
  isSubmitting?: boolean;
  serverError?: string | null;
  serverFieldErrors?: Record<string, string>;
  cancelTo: string;
  onSubmit: (values: StudentInput) => Promise<void> | void;
}

const COURSE_OPTIONS = [
  'B.Sc. Computer Science',
  'B.Sc. Data Science',
  'B.Eng. Software Engineering',
  'B.Sc. Cybersecurity',
  'B.Sc. Information Systems',
];

const STATUS_OPTIONS: StudentStatus[] = ['Active', 'On Leave', 'Graduated'];

interface FormErrors {
  studentCode?: string;
  fullName?: string;
  email?: string;
  course?: string;
  year?: string;
  enrolledDate?: string;
}

export default function StudentForm({
  initialValues,
  defaultStudentCode = '',
  existingStudents,
  editingStudentId,
  submitLabel,
  submittingLabel = 'Saving...',
  isSubmitting = false,
  serverError = null,
  serverFieldErrors,
  cancelTo,
  onSubmit,
}: StudentFormProps) {
  const [studentCode, setStudentCode] = useState(
    initialValues?.studentCode ?? defaultStudentCode
  );
  const [fullName, setFullName] = useState(initialValues?.fullName ?? '');
  const [email, setEmail] = useState(initialValues?.email ?? '');
  const [course, setCourse] = useState(
    initialValues?.course ?? COURSE_OPTIONS[0]
  );
  const [year, setYear] = useState<number>(initialValues?.year ?? 1);
  const [status, setStatus] = useState<StudentStatus>(
    initialValues?.status ?? 'Active'
  );
  const [enrolledDate, setEnrolledDate] = useState(
    initialValues?.enrolledDate ?? new Date().toISOString().slice(0, 10)
  );
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (!initialValues && defaultStudentCode && !studentCode) {
      setStudentCode(defaultStudentCode);
    }
  }, [defaultStudentCode, initialValues, studentCode]);

  useEffect(() => {
    if (serverFieldErrors && Object.keys(serverFieldErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...serverFieldErrors }));
    }
  }, [serverFieldErrors]);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    const trimmedCode = studentCode.trim();
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedCode) {
      nextErrors.studentCode = 'Student ID is required.';
    } else {
      const duplicateCode = existingStudents.some(
        (student) =>
          student.id !== editingStudentId &&
          student.studentCode.toLowerCase() === trimmedCode.toLowerCase()
      );
      if (duplicateCode) {
        nextErrors.studentCode = 'This Student ID is already assigned.';
      }
    }

    if (!trimmedName || trimmedName.length < 2) {
      nextErrors.fullName = 'Please enter a full name (at least 2 characters).';
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trimmedEmail) {
      nextErrors.email = 'Email address is required.';
    } else if (!emailPattern.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    } else {
      const duplicateEmail = existingStudents.some(
        (student) =>
          student.id !== editingStudentId &&
          student.email.toLowerCase() === trimmedEmail
      );
      if (duplicateEmail) {
        nextErrors.email = 'A student with this email already exists.';
      }
    }

    if (!course.trim()) {
      nextErrors.course = 'Please select a course.';
    }

    if (year < 1 || year > 4) {
      nextErrors.year = 'Year must be between 1 and 4.';
    }

    if (!enrolledDate) {
      nextErrors.enrolledDate = 'Enrollment date is required.';
    }

    return nextErrors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    await onSubmit({
      studentCode: studentCode.trim(),
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      course,
      year,
      status,
      enrolledDate,
    });
  };

  const inputBaseClass =
    'w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 disabled:bg-slate-50 disabled:text-slate-500';

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6"
    >
      {serverError && (
        <div
          role="alert"
          className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3"
        >
          {serverError}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label
            htmlFor="studentCode"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Student ID
          </label>
          <input
            id="studentCode"
            name="studentCode"
            type="text"
            disabled={isSubmitting}
            value={studentCode}
            onChange={(e) => setStudentCode(e.target.value)}
            placeholder="STU-2026-009"
            aria-invalid={Boolean(errors.studentCode)}
            className={`${inputBaseClass} font-mono ${
              errors.studentCode ? 'border-red-500' : 'border-slate-300'
            }`}
          />
          {errors.studentCode && (
            <p className="mt-1.5 text-xs text-red-600">{errors.studentCode}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="enrolledDate"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Enrollment Date
          </label>
          <input
            id="enrolledDate"
            name="enrolledDate"
            type="date"
            disabled={isSubmitting}
            value={enrolledDate}
            onChange={(e) => setEnrolledDate(e.target.value)}
            aria-invalid={Boolean(errors.enrolledDate)}
            className={`${inputBaseClass} tabular-nums ${
              errors.enrolledDate ? 'border-red-500' : 'border-slate-300'
            }`}
          />
          {errors.enrolledDate && (
            <p className="mt-1.5 text-xs text-red-600">{errors.enrolledDate}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="fullName"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Full Name
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            disabled={isSubmitting}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Riya Patel"
            aria-invalid={Boolean(errors.fullName)}
            className={`${inputBaseClass} ${
              errors.fullName ? 'border-red-500' : 'border-slate-300'
            }`}
          />
          {errors.fullName && (
            <p className="mt-1.5 text-xs text-red-600">{errors.fullName}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Email Address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            disabled={isSubmitting}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="riya.patel@edumanage.edu"
            aria-invalid={Boolean(errors.email)}
            className={`${inputBaseClass} ${
              errors.email ? 'border-red-500' : 'border-slate-300'
            }`}
          />
          {errors.email && (
            <p className="mt-1.5 text-xs text-red-600">{errors.email}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="course"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Course
          </label>
          <select
            id="course"
            name="course"
            disabled={isSubmitting}
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            aria-invalid={Boolean(errors.course)}
            className={`${inputBaseClass} ${
              errors.course ? 'border-red-500' : 'border-slate-300'
            }`}
          >
            {COURSE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {errors.course && (
            <p className="mt-1.5 text-xs text-red-600">{errors.course}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="year"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Academic Year
            </label>
            <select
              id="year"
              name="year"
              disabled={isSubmitting}
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              aria-invalid={Boolean(errors.year)}
              className={`${inputBaseClass} ${
                errors.year ? 'border-red-500' : 'border-slate-300'
              }`}
            >
              {[1, 2, 3, 4].map((yr) => (
                <option key={yr} value={yr}>
                  Year {yr}
                </option>
              ))}
            </select>
            {errors.year && (
              <p className="mt-1.5 text-xs text-red-600">{errors.year}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="status"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Status
            </label>
            <select
              id="status"
              name="status"
              disabled={isSubmitting}
              value={status}
              onChange={(e) => setStatus(e.target.value as StudentStatus)}
              className={`${inputBaseClass} border-slate-300`}
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-200 pt-5 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3">
        <Link
          to={cancelTo}
          className="w-full sm:w-auto inline-flex items-center justify-center min-h-[44px] sm:min-h-0 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full sm:w-auto inline-flex items-center justify-center min-h-[44px] sm:min-h-0 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          {isSubmitting ? submittingLabel : submitLabel}
        </button>
      </div>
    </form>
  );
}
