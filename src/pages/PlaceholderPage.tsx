interface PlaceholderPageProps {
  title: string;
  description: string;
  stepLabel: string;
}

export default function PlaceholderPage({
  title,
  description,
  stepLabel,
}: PlaceholderPageProps) {
  return (
    <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
      <p className="text-xs font-medium text-blue-600 mb-2">{stepLabel}</p>
      <h2 className="text-xl font-bold text-slate-900 tracking-tight mb-2">
        {title}
      </h2>
      <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
        {description}
      </p>
    </section>
  );
}
