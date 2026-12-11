import { UserRole } from '../services/authApi';

export function getDashboardPathForRole(role: UserRole): string {
  return role === 'ADMIN' ? '/admin/dashboard' : '/student/dashboard';
}

export function isPathAllowedForRole(pathname: string, role: UserRole): boolean {
  if (role === 'ADMIN') {
    return pathname.startsWith('/admin');
  }
  return pathname.startsWith('/student');
}
