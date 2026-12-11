import { GraduationCap } from 'lucide-react';
import SignInCard from '../components/SignInCard';

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center">
        <div className="max-w-6xl w-full mx-auto flex items-center gap-3">
          <span className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
            <GraduationCap className="w-4 h-4 text-white" aria-hidden="true" />
          </span>
          <span className="text-lg font-bold tracking-tight text-slate-900 font-display">
            EduManage
          </span>
        </div>
      </header>

      <main className="flex-1 px-4 py-8 sm:py-12">
        <SignInCard />
      </main>
    </div>
  );
}
