import IPListManager from "./components/IPListManager";
import LogsTable from "./components/LogsTable";
import SimulationControls from "./components/SimulationControls";
import SummaryCard from "./components/SummaryCard";
import ThreatMeter from "./components/ThreatMeter";
import { useDashboardData } from "./hooks/useDashboardData";

const accents = [
  "bg-sky-300 shadow-[0_0_30px_rgba(100,180,255,0.4)]",
  "bg-cloud-300 shadow-[0_0_30px_rgba(188,160,243,0.4)]",
  "bg-petal-300 shadow-[0_0_30px_rgba(249,184,219,0.4)]",
  "bg-amber-300 shadow-[0_0_30px_rgba(252,211,77,0.4)]"
];

export default function App() {
  const { data, decisionFilter, error, isLoading, isMutating, setDecisionFilter, start, stop, setMode, addIp, removeIp } =
    useDashboardData();

  const cards = [
    {
      title: "Recent requests",
      value: data.summary?.total_recent_requests ?? 0,
      caption: "All simulated traffic seen in the current rolling summary window."
    },
    {
      title: "Blocked",
      value: data.summary?.blocked_requests ?? 0,
      caption: "Requests dropped because the IP was blacklisted or temporarily banned."
    },
    {
      title: "Rate limited",
      value: data.summary?.rate_limited_requests ?? 0,
      caption: "Requests that crossed the per-minute allowance without escalating into a ban."
    },
    {
      title: "Suspicious IPs",
      value: data.summary?.suspicious_ip_count ?? 0,
      caption: "Distinct IPs generating elevated signals in the recent event stream."
    }
  ];

  return (
    <div className="dashboard-shell relative overflow-hidden">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <header className="glass-panel-strong relative overflow-hidden p-6">
          <div className="absolute inset-y-0 right-0 w-1/3 bg-gradient-to-l from-cloud-200/40 via-transparent to-transparent" />
          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.28em] text-shield-700/55">SoftShield</p>
              <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-shield-900 sm:text-5xl">
                cute traffic defense simulator
              </h1>
              <p className="mt-4 max-w-3xl text-sm leading-7 text-shield-700/78 sm:text-base">
                A local-first educational dashboard that simulates how a protective layer could observe traffic, apply
                rate limits, flag suspicious behavior, and support operator controls before evolving into a lightweight
                website protection platform.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-[22px] border border-white/80 bg-white/70 px-4 py-4">
                <p className="text-xs uppercase tracking-[0.18em] text-shield-700/55">Current mode</p>
                <p className="mt-2 font-display text-2xl font-bold capitalize text-shield-900">{data.simulation.mode}</p>
              </div>
              <div className="rounded-[22px] border border-white/80 bg-white/70 px-4 py-4">
                <p className="text-xs uppercase tracking-[0.18em] text-shield-700/55">Active temp bans</p>
                <p className="mt-2 font-display text-2xl font-bold text-shield-900">{data.summary?.active_temp_bans ?? 0}</p>
              </div>
            </div>
          </div>
        </header>

        {error && (
          <div className="rounded-[24px] border border-rose-200 bg-rose-50/90 px-5 py-4 text-sm text-rose-700 shadow-soft">
            {error}
          </div>
        )}

        <ThreatMeter summary={data.summary} />

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {cards.map((card, index) => (
            <SummaryCard key={card.title} {...card} accent={accents[index]} />
          ))}
        </section>

        <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
          <SimulationControls
            simulation={data.simulation}
            summary={data.summary}
            busy={isMutating}
            onStart={start}
            onStop={stop}
            onModeChange={setMode}
          />
          <IPListManager lists={data.lists} busy={isMutating} onAdd={addIp} onRemove={removeIp} />
        </section>

        <LogsTable
          logs={data.logs}
          decisionFilter={decisionFilter}
          onDecisionFilterChange={setDecisionFilter}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
