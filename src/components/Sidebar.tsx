import { GraduationCap, LayoutDashboard, LogOut, UserPlus, Users, X } from 'lucide-react';
import { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { useStudents } from '../context/StudentsContext';
import { getDashboardPathForRole } from '../lib/routes';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const adminNavigationItems = [
  {
    label: 'Dashboard',
    to: '/admin/dashboard',
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: 'Students',
    to: '/admin/students',
    icon: Users,
    end: true,
  },
  {
    label: 'Add Student',
    to: '/admin/students/new',
    icon: UserPlus,
    end: true,
  },
];

const studentNavigationItems = [
  {
    label: 'My Dashboard',
    to: '/student/dashboard',
    icon: LayoutDashboard,
    end: true,
  },
];

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { authUser, signOutUser } = useStudents();

  const navigationItems =
    authUser?.role === 'ADMIN'
      ? adminNavigationItems
      : authUser?.role === 'STUDENT'
        ? studentNavigationItems
        : [];

  const homePath = authUser ? getDashboardPathForRole(authUser.role) : '/login';

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Primary navigation"
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 text-slate-100 flex flex-col border-r border-slate-800 transition-transform duration-200 ease-out motion-reduce:transition-none lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800 shrink-0">
          <NavLink
            to={homePath}
            onClick={onClose}
            className="flex items-center gap-3 text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md"
          >
            <span className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
              <GraduationCap className="w-4 h-4 text-white" aria-hidden="true" />
            </span>
            <span className="text-lg font-bold tracking-tight font-display">
              EduManage
            </span>
          </NavLink>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          <p className="px-3 pb-2 text-xs font-medium text-slate-400">
            {authUser?.role === 'ADMIN' ? 'Admin Menu' : 'Student Menu'}
          </p>
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="px-5 py-4 border-t border-slate-800 text-xs text-slate-400 shrink-0 space-y-3">
          <div>
            <p className="font-medium text-slate-200 truncate">
              {authUser ? authUser.displayName || 'EduManage User' : 'EduManage'}
            </p>
            <p className="mt-0.5 text-slate-400 truncate">
              {authUser ? authUser.email : 'Sign in required'}
            </p>
            {authUser && (
              <p className="mt-1 text-slate-500">
                Role: {authUser.role === 'ADMIN' ? 'Administrator' : 'Student'}
              </p>
            )}
          </div>
          {authUser && (
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
