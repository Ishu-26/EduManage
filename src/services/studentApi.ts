import { authFetch } from '../lib/firebase';
import { Student, StudentStatus } from '../types/student';
import type { UserRole } from './authApi';

export type StudentPayload = Omit<Student, 'id'>;

export interface StudentQueryFilters {
  search?: string;
  course?: string;
  status?: string;
}

export interface StudentProfileResponse {
  profile: Student | null;
  account: {
    uid: string;
    email: string;
    displayName: string;
    role: UserRole;
  };
}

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
  details?: Record<string, string>;

  constructor(
    message: string,
    status: number,
    details?: Record<string, string>
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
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

async function parseApiError(response: Response): Promise<ApiError> {
  try {
    const body = (await response.json()) as {
      error?: string;
      details?: Record<string, string>;
    };
    return new ApiError(
      body.error || `Request failed with status ${response.status}.`,
      response.status,
      body.details
    );
  } catch {
    return new ApiError(
      `Request failed with status ${response.status}.`,
      response.status
    );
  }
}

export async function fetchStudents(
  filters: StudentQueryFilters = {}
): Promise<Student[]> {
  const params = new URLSearchParams();
  if (filters.search?.trim()) {
    params.set('search', filters.search.trim());
  }
  if (filters.course && filters.course !== 'All') {
    params.set('course', filters.course);
  }
  if (filters.status && filters.status !== 'All') {
    params.set('status', filters.status);
  }

  const queryString = params.toString();
  const url = queryString ? `/api/students?${queryString}` : '/api/students';
  const response = await authFetch(url);

  if (!response.ok) {
    throw await parseApiError(response);
  }

  const data = (await response.json()) as { students: ApiStudentRecord[] };
  return (data.students ?? []).map(mapApiStudent);
}

export async function fetchStudentById(id: string): Promise<Student> {
  const response = await authFetch(`/api/students/${encodeURIComponent(id)}`);
  if (!response.ok) {
    throw await parseApiError(response);
  }

  const data = (await response.json()) as { student: ApiStudentRecord };
  return mapApiStudent(data.student);
}

export async function fetchOwnStudentProfile(): Promise<StudentProfileResponse> {
  const response = await authFetch('/api/student/profile');
  if (!response.ok) {
    throw await parseApiError(response);
  }

  const data = (await response.json()) as {
    profile: ApiStudentRecord | null;
    account: StudentProfileResponse['account'];
  };

  return {
    profile: data.profile ? mapApiStudent(data.profile) : null,
    account: data.account,
  };
}

export async function createStudentApi(
  payload: StudentPayload
): Promise<Student> {
  const response = await authFetch('/api/students', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw await parseApiError(response);
  }

  const data = (await response.json()) as { student: ApiStudentRecord };
  return mapApiStudent(data.student);
}

export async function updateStudentApi(
  id: string,
  payload: StudentPayload
): Promise<Student> {
  const response = await authFetch(`/api/students/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw await parseApiError(response);
  }

  const data = (await response.json()) as { student: ApiStudentRecord };
  return mapApiStudent(data.student);
}

export async function deleteStudentApi(id: string): Promise<void> {
  const response = await authFetch(`/api/students/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw await parseApiError(response);
  }
}
