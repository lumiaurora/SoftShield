import StatusBadge from "./StatusBadge";

export default function ThreatMeter({ summary }) {
  const score = summary?.threat_score ?? 0;
  const progress = Math.min(100, Math.max(0, score));

  return (
    <section className="glass-panel-strong p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-shield-700/55">Threat posture</p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-shield-900">
            Pastel defense, serious signal
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-shield-700/75">
            SoftShield watches the recent event stream, weighs bans and suspicious bursts, and keeps the dashboard in a
            calm, guarded, or under-attack state.
          </p>
        </div>
        <StatusBadge value={summary?.threat_level ?? "Calm"} />
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <div className="flex items-center justify-between text-sm text-shield-700/70">
            <span>Threat score</span>
            <span className="font-semibold text-shield-900">{score}/100</span>
          </div>
          <div className="mt-3 h-4 overflow-hidden rounded-full bg-white/70 ring-1 ring-white/80">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-300 via-cloud-300 to-petal-300 shadow-[0_0_30px_rgba(164,135,232,0.35)] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-4 flex flex-wrap gap-3 text-xs font-medium text-shield-700/75">
            <span className="rounded-full bg-white/70 px-3 py-1 ring-1 ring-white/70">
              {summary?.requests_last_minute ?? 0} req last minute
            </span>
            <span className="rounded-full bg-white/70 px-3 py-1 ring-1 ring-white/70">
              {summary?.traffic_spike ? "Traffic spike detected" : "Traffic baseline stable"}
            </span>
            <span className="rounded-full bg-white/70 px-3 py-1 ring-1 ring-white/70">
              Mode: {summary?.simulation_mode ?? "idle"}
            </span>
          </div>
        </div>

        <div className="rounded-[24px] border border-white/80 bg-white/70 p-5">
          <p className="text-sm font-semibold text-shield-900">Current interpretation</p>
          <p className="mt-3 text-sm leading-7 text-shield-700/75">
            Calm means requests are largely within policy. Guarded indicates rising pressure. Under Attack means the
            simulator is generating enough abuse, bans, or blocking to represent an active defensive response.
          </p>
        </div>
      </div>
    </section>
  );
}
