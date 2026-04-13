export default function SummaryCard({ title, value, caption, accent }) {
  return (
    <article className="glass-panel p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-shield-700/70">{title}</p>
          <p className="mt-3 font-display text-3xl font-bold tracking-tight text-shield-900">{value}</p>
        </div>
        <span className={`h-3 w-3 rounded-full ${accent}`} />
      </div>
      <p className="mt-4 text-sm leading-6 text-shield-700/75">{caption}</p>
    </article>
  );
}
