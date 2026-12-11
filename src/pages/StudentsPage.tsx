import { Eye, Pencil, Plus, RefreshCw, Search, Trash2, Users, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import ErrorState from '../components/ErrorState';
import { StudentsTableSkeleton } from '../components/LoadingSkeleton';
import { useStudents } from '../context/StudentsContext';
import { fetchStudents } from '../services/studentApi';
import { Student, StudentStatus } from '../types/student';

const statusTextStyles: Record<StudentStatus, string> = {
  Active: 'text-emerald-700',
  'On Leave': 'text-amber-700',
  Graduated: 'text-slate-600',
};

const STATUS_FILTERS: Array<'All' | StudentStatus> = [
  'All',
  'Active',
  'On Leave',
  'Graduated',
];

export default function StudentsPage() {
  const { students, loading, error, refreshStudents, deleteStudent } =
    useStudents();

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState<'All' | StudentStatus>(
    'All'
  );

  const [filteredResults, setFilteredResults] = useState<Student[] | null>(
    null
  );
  const [filtering, setFiltering] = useState(false);
  const [filterError, setFilterError] = useState<string | null>(null);

  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const courseOptions = useMemo(() => {
    const unique = Array.from(new Set(students.map((s) => s.course))).sort();
    return ['All', ...unique];
  }, [students]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const hasActiveFilters =
    debouncedSearch !== '' ||
    selectedCourse !== 'All' ||
    selectedStatus !== 'All';

  useEffect(() => {
    if (!hasActiveFilters) {
      setFilteredResults(null);
      setFilterError(null);
      setFiltering(false);
      return;
    }

    let cancelled = false;
    setFiltering(true);
    setFilterError(null);

    fetchStudents({
      search: debouncedSearch,
      course: selectedCourse,
      status: selectedStatus,
    })
      .then((results) => {
        if (!cancelled) {
          setFilteredResults(results);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setFilterError(
            err instanceof Error ? err.message : 'Unable to filter students.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setFiltering(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [hasActiveFilters, debouncedSearch, selectedCourse, selectedStatus, students]);

  const displayedStudents = hasActiveFilters
    ? (filteredResults ?? students)
    : students;

  const resetFilters = () => {
    setSearchQuery('');
    setDebouncedSearch('');
    setSelectedCourse('All');
    setSelectedStatus('All');
  };

  const handleConfirmDelete = async () => {
    if (!studentToDelete) return;
    setIsDeleting(true);
    setDeleteError(null);

    try {
      await deleteStudent(studentToDelete.id);
      setStudentToDelete(null);
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : 'Failed to delete student.'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            Students
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Browse, search, and manage all enrolled student records across departments.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3">
          <p className="text-sm text-slate-500 tabular-nums">
            {filtering ? (
              <span>Filtering records...</span>
            ) : (
              <>
                Showing{' '}
                <span className="font-semibold text-slate-900">
                  {displayedStudents.length}
                </span>{' '}
                of{' '}
                <span className="font-semibold text-slate-900">
                  {students.length}
                </span>{' '}
                students
              </>
            )}
          </p>

          <button
            type="button"
            disabled={loading}
            onClick={() => void refreshStudents()}
            aria-label="Refresh students"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${
                loading ? 'animate-spin motion-reduce:animate-none' : ''
              }`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && students.length > 0 && (
        <ErrorState
          compact
          title="Refresh failed"
          message={error}
          retrying={loading}
          onRetry={() => void refreshStudents()}
        />
      )}

      {students.length > 0 && (
        <section
          aria-label="Search and filter students"
          className="bg-white border border-slate-200 rounded-xl p-4 space-y-4"
        >
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, student ID, email, or course..."
                aria-label="Search students"
                className="w-full pl-10 pr-9 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-slate-400 hover:text-slate-700"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="w-full md:w-64">
              <select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                aria-label="Filter by course"
                className="w-full px-3.5 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              >
                {courseOptions.map((course) => (
                  <option key={course} value={course}>
                    {course === 'All' ? 'All Courses' : course}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filter by status"
              className="w-full sm:w-auto inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
            >
              {STATUS_FILTERS.map((status) => {
                const isActive = selectedStatus === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setSelectedStatus(status)}
                    className={`flex-1 sm:flex-none text-center px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>

            {(searchQuery.trim() !== '' ||
              selectedCourse !== 'All' ||
              selectedStatus !== 'All') && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer whitespace-nowrap shrink-0"
              >
                Reset filters
              </button>
            )}
          </div>

          {filterError && (
            <p
              role="alert"
              className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2"
            >
              {filterError}
            </p>
          )}
        </section>
      )}

      {loading && students.length === 0 ? (
        <StudentsTableSkeleton />
      ) : error && students.length === 0 ? (
        <ErrorState
          title="Failed to load students"
          message={error}
          retrying={loading}
          onRetry={() => void refreshStudents()}
        />
      ) : students.length === 0 ? (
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
            to="/admin/students/new"
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add First Student</span>
          </Link>
        </section>
      ) : displayedStudents.length === 0 ? (
        <section className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <div className="w-11 h-11 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-4">
            <Search className="w-5 h-5" aria-hidden="true" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">
            No matching students found
          </h3>
          <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
            No student records matched your current search term or filter selection.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            Clear Filters
          </button>
        </section>
      ) : (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <ul className="md:hidden divide-y divide-slate-100">
            {displayedStudents.map((student) => (
              <li key={student.id} className="p-4 sm:p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      to={`/admin/students/${student.id}`}
                      className="text-base font-semibold text-slate-900 hover:text-blue-600 transition-colors block truncate"
                    >
                      {student.fullName}
                    </Link>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {student.email}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-medium shrink-0 ${statusTextStyles[student.status]}`}
                  >
                    {student.status}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
                  <span className="font-mono tabular-nums text-slate-700 font-medium">
                    {student.studentCode}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{student.course}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">Year {student.year}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {student.enrolledDate}
                  </span>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <Link
                    to={`/admin/students/${student.id}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>View</span>
                  </Link>
                  <Link
                    to={`/admin/students/${student.id}/edit`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 rounded-lg border border-blue-200 bg-blue-50/50 text-xs font-medium text-blue-700 hover:bg-blue-50 transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteError(null);
                      setStudentToDelete(student);
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 rounded-lg border border-red-200 bg-white text-xs font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="hidden md:block overflow-x-auto">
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
                {displayedStudents.map((student) => (
                  <tr
                    key={student.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3.5 px-6 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {student.studentCode}
                    </td>
                    <td className="py-3.5 px-4">
                      <Link
                        to={`/admin/students/${student.id}`}
                        className="font-medium text-slate-900 hover:text-blue-600 transition-colors"
                      >
                        {student.fullName}
                      </Link>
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
                      <div className="inline-flex items-center gap-1">
                        <Link
                          to={`/admin/students/${student.id}`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>View</span>
                        </Link>
                        <Link
                          to={`/admin/students/${student.id}/edit`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteError(null);
                            setStudentToDelete(student);
                          }}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-red-600 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {studentToDelete && (
        <ConfirmDeleteModal
          studentName={studentToDelete.fullName}
          isDeleting={isDeleting}
          error={deleteError}
          onConfirm={() => void handleConfirmDelete()}
          onCancel={() => setStudentToDelete(null)}
        />
      )}
    </div>
  );
}
