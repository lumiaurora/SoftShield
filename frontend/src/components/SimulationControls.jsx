const modes = ["idle", "normal", "spike", "attack"];

export default function SimulationControls({ simulation, summary, busy, onStart, onStop, onModeChange }) {
  return (
    <section className="glass-panel p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.22em] text-shield-700/55">Simulation engine</p>
          <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-shield-900">Traffic controls</h3>
          <p className="mt-2 max-w-xl text-sm leading-7 text-shield-700/75">
            Switch between idle background traffic, steady browsing, sharp spikes, and a condensed attack pattern to
            watch policies react in real time.
          </p>
        </div>
        <div className="rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-shield-900 ring-1 ring-white/80">
          {simulation?.is_running ? "Running" : "Paused"}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onStart}
          disabled={busy}
          className="rounded-full bg-shield-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-shield-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Start traffic
        </button>
        <button
          type="button"
          onClick={onStop}
          disabled={busy}
          className="rounded-full bg-white/80 px-5 py-3 text-sm font-semibold text-shield-900 ring-1 ring-white/80 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          Stop traffic
        </button>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {modes.map((mode) => {
          const active = simulation?.mode === mode;

          return (
            <button
              key={mode}
              type="button"
              onClick={() => onModeChange(mode)}
              disabled={busy}
              className={`rounded-[22px] border px-4 py-4 text-left transition ${
                active
                  ? "border-cloud-300 bg-gradient-to-br from-white to-cloud-50 shadow-soft"
                  : "border-white/70 bg-white/55 hover:bg-white/75"
              } disabled:cursor-not-allowed disabled:opacity-60`}
            >
              <p className="font-display text-lg font-semibold capitalize text-shield-900">{mode}</p>
              <p className="mt-2 text-sm leading-6 text-shield-700/70">
                {mode === "idle" && "Almost quiet, ideal for watching baseline metrics settle."}
                {mode === "normal" && "Balanced browsing and API activity with light background variation."}
                {mode === "spike" && "Short bursts that push rate limits without full attack density."}
                {mode === "attack" && "Concentrated abusive traffic designed to trigger bans and alerts."}
              </p>
            </button>
          );
        })}
      </div>

      <div className="mt-6 rounded-[24px] border border-white/80 bg-white/65 p-4 text-sm text-shield-700/75">
        Active threat level: <span className="font-semibold text-shield-900">{summary?.threat_level ?? "Calm"}</span>.
        Recent blocked requests: <span className="font-semibold text-shield-900">{summary?.blocked_requests ?? 0}</span>.
      </div>
    </section>
  );
}
