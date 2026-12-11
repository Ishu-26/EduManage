import { authFetch } from '../lib/firebase';
import { ApiError } from './studentApi';

export type UserRole = 'ADMIN' | 'STUDENT';

export interface AuthStatus {
  envConfigured: boolean;
  hasClaimedAdmin: boolean;
  requiresSetup: boolean;
  demoEnabled?: boolean;
}

export interface AuthenticatedUser {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  authMethod: 'google' | 'password';
}

export interface AuthSessionResponse {
  token: string;
  user: AuthenticatedUser;
}

async function parseAuthApiError(response: Response): Promise<ApiError> {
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

export async function fetchAuthStatus(): Promise<AuthStatus> {
  const response = await fetch('/api/auth/status');
  if (!response.ok) {
    throw await parseAuthApiError(response);
  }
  return (await response.json()) as AuthStatus;
}

export async function fetchCurrentUserApi(): Promise<AuthenticatedUser> {
  const response = await authFetch('/api/auth/me');
  if (!response.ok) {
    throw await parseAuthApiError(response);
  }
  const data = (await response.json()) as { user: AuthenticatedUser };
  return data.user;
}

export async function setupPrimaryAdminApi(input: {
  displayName: string;
  email: string;
  password: string;
}): Promise<AuthSessionResponse> {
  const response = await fetch('/api/auth/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw await parseAuthApiError(response);
  }

  return (await response.json()) as AuthSessionResponse;
}

export async function loginAdminApi(input: {
  email: string;
  password: string;
}): Promise<AuthSessionResponse> {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw await parseAuthApiError(response);
  }

  return (await response.json()) as AuthSessionResponse;
}

export async function registerStudentApi(input: {
  displayName: string;
  email: string;
  password: string;
  studentCode?: string;
}): Promise<AuthSessionResponse> {
  const response = await fetch('/api/auth/student/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw await parseAuthApiError(response);
  }

  return (await response.json()) as AuthSessionResponse;
}

export async function loginStudentApi(input: {
  email: string;
  password: string;
}): Promise<AuthSessionResponse> {
  const response = await fetch('/api/auth/student/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw await parseAuthApiError(response);
  }

  return (await response.json()) as AuthSessionResponse;
}

export async function loginDemoApi(
  role: UserRole
): Promise<AuthSessionResponse> {
  const response = await fetch('/api/auth/demo', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role }),
  });

  if (!response.ok) {
    throw await parseAuthApiError(response);
  }

  return (await response.json()) as AuthSessionResponse;
}
