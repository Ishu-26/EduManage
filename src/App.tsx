import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute, {
  AuthSessionSkeleton,
  PublicOnlyRoute,
} from './components/ProtectedRoute';
import { StudentsProvider, useStudents } from './context/StudentsContext';
import MainLayout from './layouts/MainLayout';
import { getDashboardPathForRole } from './lib/routes';
import AccessDeniedPage from './pages/AccessDeniedPage';
import AddStudentPage from './pages/AddStudentPage';
import DashboardPage from './pages/DashboardPage';
import EditStudentPage from './pages/EditStudentPage';
import LoginPage from './pages/LoginPage';
import StudentDashboardPage from './pages/StudentDashboardPage';
import StudentDetailsPage from './pages/StudentDetailsPage';
import StudentsPage from './pages/StudentsPage';

function RoleHomeRedirect() {
  const { authUser, authLoading } = useStudents();

  if (authLoading) {
    return <AuthSessionSkeleton />;
  }

  if (!authUser) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={getDashboardPathForRole(authUser.role)} replace />;
}

export default function App() {
  return (
    <StudentsProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<LoginPage />} />
          </Route>
          <Route path="/" element={<RoleHomeRedirect />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
                <Route path="/admin/dashboard" element={<DashboardPage />} />
                <Route path="/admin/students" element={<StudentsPage />} />
                <Route path="/admin/students/new" element={<AddStudentPage />} />
                <Route
                  path="/admin/students/:id"
                  element={<StudentDetailsPage />}
                />
                <Route
                  path="/admin/students/:id/edit"
                  element={<EditStudentPage />}
                />
                <Route
                  path="/students"
                  element={<Navigate to="/admin/students" replace />}
                />
                <Route
                  path="/students/*"
                  element={<Navigate to="/admin/students" replace />}
                />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={['STUDENT']} />}>
                <Route
                  path="/student/dashboard"
                  element={<StudentDashboardPage />}
                />
              </Route>

              <Route path="/access-denied" element={<AccessDeniedPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </StudentsProvider>
  );
}
