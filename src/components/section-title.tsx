export function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <section className="mb-4">
      <h2 className="text-2xl font-semibold text-slate-100">{title}</h2>
      {subtitle ? <p className="text-sm text-slate-400">{subtitle}</p> : null}
    </section>
  );
}
