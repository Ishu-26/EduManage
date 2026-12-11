import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useStudents } from '../context/StudentsContext';
import { UserRole } from '../services/authApi';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

export function AuthSessionSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div
        aria-busy="true"
        aria-label="Checking authentication session"
        className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-8 space-y-4"
      >
        <div className="w-12 h-12 rounded-xl bg-slate-100 mx-auto animate-pulse motion-reduce:animate-none" />
        <div className="h-5 w-44 bg-slate-200 rounded mx-auto animate-pulse motion-reduce:animate-none" />
        <div className="h-4 w-64 bg-slate-100 rounded mx-auto animate-pulse motion-reduce:animate-none" />
        <div className="h-11 w-full bg-slate-100 rounded-lg animate-pulse motion-reduce:animate-none" />
      </div>
    </div>
  );
}

export default function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { authUser, authLoading } = useStudents();
  const location = useLocation();

  if (authLoading) {
    return <AuthSessionSkeleton />;
  }

  if (!authUser) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(authUser.role)) {
    return (
      <Navigate
        to="/access-denied"
        state={{ attemptedPath: location.pathname }}
        replace
      />
    );
  }

  return <Outlet />;
}
