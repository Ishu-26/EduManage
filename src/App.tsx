import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { StudentsProvider } from './context/StudentsContext';
import MainLayout from './layouts/MainLayout';
import AddStudentPage from './pages/AddStudentPage';
import DashboardPage from './pages/DashboardPage';
import EditStudentPage from './pages/EditStudentPage';
import StudentDetailsPage from './pages/StudentDetailsPage';
import StudentsPage from './pages/StudentsPage';

export default function App() {
  return (
    <StudentsProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MainLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="students" element={<StudentsPage />} />
            <Route path="students/new" element={<AddStudentPage />} />
            <Route path="students/:id" element={<StudentDetailsPage />} />
            <Route path="students/:id/edit" element={<EditStudentPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </StudentsProvider>
  );
}
