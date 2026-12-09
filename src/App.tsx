import { BrowserRouter, Route, Routes } from 'react-router-dom';

function SetupPlaceholder() {
  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <section className="w-full max-w-xl bg-white border border-slate-200 rounded-xl p-8">
        <p className="text-sm font-medium text-blue-600 mb-2">
          Phase 1 · Step 1
        </p>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight mb-3">
          EduManage Workspace Initialized
        </h1>
        <p className="text-slate-600 text-sm leading-relaxed mb-6">
          The base React application, routing provider, typography, and modular folder structure are ready.
          Next, we will build the main application layout and sidebar navigation.
        </p>
        <div className="border-t border-slate-200 pt-5">
          <h2 className="text-xs font-semibold text-slate-500 mb-3">
            Prepared Architecture
          </h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3">
              <dt className="font-medium text-slate-900">src/layouts</dt>
              <dd className="text-slate-500 text-xs mt-0.5">Page shells and navigation frames</dd>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3">
              <dt className="font-medium text-slate-900">src/components</dt>
              <dd className="text-slate-500 text-xs mt-0.5">Reusable UI building blocks</dd>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3">
              <dt className="font-medium text-slate-900">src/pages</dt>
              <dd className="text-slate-500 text-xs mt-0.5">Route-level screen views</dd>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3">
              <dt className="font-medium text-slate-900">src/services</dt>
              <dd className="text-slate-500 text-xs mt-0.5">API client and request helpers</dd>
            </div>
          </dl>
        </div>
      </section>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="*" element={<SetupPlaceholder />} />
      </Routes>
    </BrowserRouter>
  );
}
