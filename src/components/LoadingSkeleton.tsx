export function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <div className="space-y-2">
        <div className="h-7 w-52 bg-slate-200 rounded-md animate-pulse motion-reduce:animate-none" />
        <div className="h-4 w-80 max-w-full bg-slate-100 rounded-md animate-pulse motion-reduce:animate-none" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {[1, 2, 3].map((slot) => (
          <div
            key={slot}
            className={`bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between gap-4 ${
              slot === 3 ? 'sm:col-span-2 lg:col-span-1' : ''
            }`}
          >
            <div className="space-y-3 flex-1">
              <div className="h-4 w-28 bg-slate-200 rounded animate-pulse motion-reduce:animate-none" />
              <div className="h-8 w-16 bg-slate-200 rounded animate-pulse motion-reduce:animate-none" />
              <div className="h-3 w-40 bg-slate-100 rounded animate-pulse motion-reduce:animate-none" />
            </div>
            <div className="w-10 h-10 rounded-lg bg-slate-100 animate-pulse motion-reduce:animate-none shrink-0" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 space-y-2">
            <div className="h-5 w-44 bg-slate-200 rounded animate-pulse motion-reduce:animate-none" />
            <div className="h-3 w-64 bg-slate-100 rounded animate-pulse motion-reduce:animate-none" />
          </div>
          <div className="divide-y divide-slate-100">
            {[1, 2, 3, 4, 5].map((row) => (
              <div
                key={row}
                className="px-6 py-4 flex items-center justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <div className="h-4 w-36 bg-slate-200 rounded animate-pulse motion-reduce:animate-none" />
                  <div className="h-3 w-24 bg-slate-100 rounded animate-pulse motion-reduce:animate-none" />
                </div>
                <div className="h-4 w-32 bg-slate-100 rounded animate-pulse motion-reduce:animate-none hidden sm:block" />
                <div className="h-4 w-16 bg-slate-100 rounded animate-pulse motion-reduce:animate-none" />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="space-y-2">
            <div className="h-5 w-36 bg-slate-200 rounded animate-pulse motion-reduce:animate-none" />
            <div className="h-3 w-48 bg-slate-100 rounded animate-pulse motion-reduce:animate-none" />
          </div>
          {[1, 2, 3, 4].map((bar) => (
            <div key={bar} className="space-y-2">
              <div className="flex justify-between">
                <div className="h-3 w-36 bg-slate-100 rounded animate-pulse motion-reduce:animate-none" />
                <div className="h-3 w-12 bg-slate-100 rounded animate-pulse motion-reduce:animate-none" />
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full animate-pulse motion-reduce:animate-none" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function StudentsTableSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading students"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100"
    >
      {[1, 2, 3, 4, 5, 6].map((row) => (
        <div
          key={row}
          className="px-6 py-4 flex items-center justify-between gap-4"
        >
          <div className="h-4 w-24 bg-slate-100 rounded animate-pulse motion-reduce:animate-none hidden md:block" />
          <div className="space-y-2 flex-1">
            <div className="h-4 w-40 bg-slate-200 rounded animate-pulse motion-reduce:animate-none" />
            <div className="h-3 w-48 bg-slate-100 rounded animate-pulse motion-reduce:animate-none" />
          </div>
          <div className="h-4 w-36 bg-slate-100 rounded animate-pulse motion-reduce:animate-none hidden sm:block" />
          <div className="h-4 w-16 bg-slate-100 rounded animate-pulse motion-reduce:animate-none" />
        </div>
      ))}
    </section>
  );
}

export function StudentDetailsSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading student details"
      className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6"
    >
      <div className="space-y-3">
        <div className="h-4 w-32 bg-slate-100 rounded animate-pulse motion-reduce:animate-none" />
        <div className="h-7 w-56 bg-slate-200 rounded animate-pulse motion-reduce:animate-none" />
        <div className="h-4 w-44 bg-slate-100 rounded animate-pulse motion-reduce:animate-none" />
      </div>
      <div className="border-t border-slate-200 pt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
        {[1, 2, 3, 4, 5, 6].map((field) => (
          <div key={field} className="space-y-2">
            <div className="h-3 w-24 bg-slate-100 rounded animate-pulse motion-reduce:animate-none" />
            <div className="h-4 w-40 bg-slate-200 rounded animate-pulse motion-reduce:animate-none" />
          </div>
        ))}
      </div>
    </section>
  );
}
