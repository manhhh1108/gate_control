export default function StatCard({ icon: Icon, label, value, tone = 'text-primary', subtext }) {
  return (
    <section className="panel flex min-h-[132px] items-center gap-5 p-6">
      <div className={`flex h-14 w-14 items-center justify-center rounded-lg bg-[#dce8ff] ${tone}`}>
        <Icon className="h-7 w-7" />
      </div>
      <div>
        <p className="text-sm uppercase tracking-[0.18em] text-slate-500">{label}</p>
        <p className="mt-2 text-3xl font-bold text-ink">{value}</p>
        {subtext && <p className="mt-1 text-sm text-slate-600">{subtext}</p>}
      </div>
    </section>
  );
}
