import { AlertCircle, RefreshCw } from 'lucide-react';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retrying?: boolean;
  compact?: boolean;
}

export default function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
  retrying = false,
  compact = false,
}: ErrorStateProps) {
  if (compact) {
    return (
      <div
        role="alert"
        className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
      >
        <div className="flex items-start gap-2.5 min-w-0">
          <AlertCircle
            className="w-4 h-4 text-red-600 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="text-sm text-red-800 min-w-0">
            <span className="font-semibold">{title}: </span>
            <span>{message}</span>
          </div>
        </div>

        {onRetry && (
          <button
            type="button"
            disabled={retrying}
            onClick={onRetry}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-medium text-red-700 hover:bg-red-100/60 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${
                retrying ? 'animate-spin motion-reduce:animate-none' : ''
              }`}
              aria-hidden="true"
            />
            <span>{retrying ? 'Retrying...' : 'Retry'}</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <section
      role="alert"
      className="bg-white border border-red-200 rounded-xl p-6 sm:p-8"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-red-50 text-red-600 flex items-center justify-center shrink-0">
          <AlertCircle className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-slate-900">{title}</h3>
          <p className="mt-1 text-sm text-slate-600 leading-relaxed">{message}</p>
          {onRetry && (
            <button
              type="button"
              disabled={retrying}
              onClick={onRetry}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RefreshCw
                className={`w-4 h-4 ${
                  retrying ? 'animate-spin motion-reduce:animate-none' : ''
                }`}
                aria-hidden="true"
              />
              <span>{retrying ? 'Retrying...' : 'Try Again'}</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
