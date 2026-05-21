export default function SectionHeader({ title, subtitle, action }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-4xl font-bold tracking-normal text-ink">{title}</h1>
        {subtitle && <p className="mt-3 text-xl text-slate-700">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
