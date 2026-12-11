import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: number | string;
  description: string;
  icon: LucideIcon;
}

export default function StatCard({
  label,
  value,
  description,
  icon: Icon,
}: StatCardProps) {
  const isLongTextValue = typeof value === 'string' && value.length > 6;

  return (
    <article className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between gap-3 sm:gap-4">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-slate-500 truncate">{label}</p>
        <p
          className={`mt-2 font-bold text-slate-900 tracking-tight tabular-nums font-display break-words ${
            isLongTextValue
              ? 'text-xl sm:text-2xl'
              : 'text-2xl sm:text-3xl'
          }`}
        >
          {value}
        </p>
        <p className="mt-1.5 text-xs text-slate-500">{description}</p>
      </div>
      <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
        <Icon className="w-5 h-5" aria-hidden="true" />
      </div>
    </article>
  );
}
