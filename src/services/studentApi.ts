import { authFetch } from '../lib/firebase';
import { Student, StudentStatus } from '../types/student';

interface ApiStudentRecord {
  id: number;
  studentCode: string;
  fullName: string;
  email: string;
  course: string;
  year: number;
  status: string;
  enrolledDate: string;
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function normalizeStatus(status: string): StudentStatus {
  if (status === 'On Leave' || status === 'Graduated') {
    return status;
  }
  return 'Active';
}

export function mapApiStudent(record: ApiStudentRecord): Student {
  return {
    id: String(record.id),
    studentCode: record.studentCode,
    fullName: record.fullName,
    email: record.email,
    course: record.course,
    year: record.year,
    status: normalizeStatus(record.status),
    enrolledDate: record.enrolledDate,
  };
}

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { error?: string };
    if (body.error) return body.error;
  } catch {
    // Ignore non-JSON error body
  }
  return `Request failed with status ${response.status}.`;
}

export async function fetchStudents(): Promise<Student[]> {
  const response = await authFetch('/api/students');
  if (!response.ok) {
    throw new ApiError(await parseErrorMessage(response), response.status);
  }

  const data = (await response.json()) as { students: ApiStudentRecord[] };
  return (data.students ?? []).map(mapApiStudent);
}

export async function fetchStudentById(id: string): Promise<Student> {
  const response = await authFetch(`/api/students/${encodeURIComponent(id)}`);
  if (!response.ok) {
    throw new ApiError(await parseErrorMessage(response), response.status);
  }

  const data = (await response.json()) as { student: ApiStudentRecord };
  return mapApiStudent(data.student);
}
