export function MetricCard({
  title,
  value,
  detail,
}: {
  title: string;
  value: string | number;
  detail?: string;
}) {
  return (
    <section className="rounded-2xl border border-slate-700 bg-slate-900 p-4">
      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{title}</p>
      <p className="mt-2 text-3xl font-semibold text-cyan-200">{value}</p>
      {detail ? <p className="mt-1 text-sm text-slate-300">{detail}</p> : null}
    </section>
  );
}
