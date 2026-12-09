import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import StudentForm from '../components/StudentForm';
import { StudentInput, useStudents } from '../context/StudentsContext';

export default function AddStudentPage() {
  const navigate = useNavigate();
  const { students, addStudent, getNextStudentCode } = useStudents();

  const handleCreate = (values: StudentInput) => {
    addStudent(values);
    navigate('/students');
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <Link
          to="/students"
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
        cancelTo="/students"
        onSubmit={handleCreate}
      />
    </div>
  );
}
