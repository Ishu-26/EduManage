import { Menu, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { useStudents } from '../context/StudentsContext';

function getRouteTitle(pathname: string): string {
  if (pathname === '/admin/dashboard') return 'Admin Dashboard';
  if (pathname === '/admin/students') return 'Students';
  if (pathname === '/admin/students/new') return 'Add Student';
  if (pathname.startsWith('/admin/students/') && pathname.endsWith('/edit')) {
    return 'Edit Student';
  }
  if (pathname.startsWith('/admin/students/')) return 'Student Details';
  if (pathname === '/student/dashboard') return 'Student Dashboard';
  if (pathname === '/access-denied') return 'Access Denied';
  return 'Overview';
}

export default function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { authUser } = useStudents();

  const currentTitle = getRouteTitle(location.pathname);
  const showAddButton =
    authUser?.role === 'ADMIN' && location.pathname !== '/admin/students/new';

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-1 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-500 hidden sm:inline whitespace-nowrap">
                EduManage
              </span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <h1 className="text-sm sm:text-base font-semibold text-slate-900 truncate">
                {currentTitle}
              </h1>
            </div>
          </div>

          {showAddButton && (
            <Link
              to="/admin/students/new"
              className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[40px] sm:min-h-0 px-3 sm:px-4 py-2 rounded-lg bg-blue-600 text-white text-xs sm:text-sm font-medium hover:bg-blue-700 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">Add</span>
              <span className="hidden sm:inline">Add Student</span>
            </Link>
          )}
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
