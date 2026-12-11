import { UserRole } from '../services/authApi';

export function getDashboardPathForRole(role: UserRole): string {
  return role === 'ADMIN' ? '/admin/dashboard' : '/student/dashboard';
}

export function isPathAllowedForRole(targetUrl: string, role: UserRole): boolean {
  const pathname = targetUrl.split('?')[0];
  if (role === 'ADMIN') {
    return pathname.startsWith('/admin');
  }
  return pathname.startsWith('/student');
}
