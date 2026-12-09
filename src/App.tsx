import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import PlaceholderPage from './pages/PlaceholderPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route
            index
            element={
              <PlaceholderPage
                stepLabel="Upcoming · Step 4"
                title="Dashboard Overview"
                description="This view will display total students, active enrollments, total courses, recently added students, and summary statistics."
              />
            }
          />
          <Route
            path="students"
            element={
              <PlaceholderPage
                stepLabel="Upcoming · Step 5"
                title="Student Directory"
                description="This view will display the full student records table with actions to view, edit, and manage enrollments."
              />
            }
          />
          <Route
            path="students/new"
            element={
              <PlaceholderPage
                stepLabel="Upcoming · Step 6"
                title="Add New Student"
                description="This view will provide the form to register a new student with validation and course assignment."
              />
            }
          />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
