import StatusBadge from "./StatusBadge";

const filters = ["all", "allowed", "suspicious", "rate_limited", "temp_banned", "blocked_blacklist", "allowed_whitelist"];

function formatTimestamp(value) {
  return new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    month: "short",
    day: "numeric"
  }).format(new Date(value));
}

export default function LogsTable({ logs, decisionFilter, onDecisionFilterChange, isLoading }) {
  return (
    <section className="glass-panel p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.22em] text-shield-700/55">Request log</p>
          <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-shield-900">Recent enforcement feed</h3>
          <p className="mt-2 text-sm leading-7 text-shield-700/75">
            Review simulated requests as SoftShield applies list checks, rate limits, suspicious pattern detection, and
            temporary bans.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => onDecisionFilterChange(filter)}
              className={`rounded-full px-3 py-2 text-xs font-semibold tracking-wide transition ${
                decisionFilter === filter
                  ? "bg-shield-900 text-white"
                  : "bg-white/75 text-shield-700 ring-1 ring-white/80 hover:bg-white"
              }`}
            >
              {filter === "all" ? "All decisions" : filter.replaceAll("_", " ")}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-[24px] border border-white/80 bg-white/60">
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse">
            <thead>
              <tr className="bg-white/85 text-left text-xs uppercase tracking-[0.2em] text-shield-700/55">
                <th className="px-4 py-4 font-medium">Time</th>
                <th className="px-4 py-4 font-medium">IP</th>
                <th className="px-4 py-4 font-medium">Request</th>
                <th className="px-4 py-4 font-medium">Region</th>
                <th className="px-4 py-4 font-medium">Decision</th>
                <th className="px-4 py-4 font-medium">Reason</th>
              </tr>
            </thead>
            <tbody>
              {logs.items.map((entry) => (
                <tr key={entry.id} className="border-t border-white/80 text-sm text-shield-800/85">
                  <td className="px-4 py-4 whitespace-nowrap">{formatTimestamp(entry.timestamp)}</td>
                  <td className="px-4 py-4 font-medium text-shield-900">{entry.ip}</td>
                  <td className="px-4 py-4">
                    <div className="font-medium text-shield-900">
                      {entry.method} <span className="text-shield-700/70">{entry.path}</span>
                    </div>
                    <div className="mt-1 text-xs text-shield-700/65">{entry.user_agent}</div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">{entry.country}</td>
                  <td className="px-4 py-4">
                    <StatusBadge value={entry.decision} />
                  </td>
                  <td className="px-4 py-4 text-shield-700/75">{entry.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!logs.items.length && (
          <div className="px-4 py-12 text-center text-sm text-shield-700/65">
            {isLoading ? "Loading traffic feed..." : "No traffic has been recorded for the selected filter yet."}
          </div>
        )}
      </div>
    </section>
  );
}
