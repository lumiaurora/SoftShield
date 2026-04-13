const decisionStyles = {
  allowed: "bg-emerald-100 text-emerald-700 ring-emerald-200",
  allowed_whitelist: "bg-sky-100 text-sky-700 ring-sky-200",
  rate_limited: "bg-amber-100 text-amber-700 ring-amber-200",
  blocked_blacklist: "bg-rose-100 text-rose-700 ring-rose-200",
  temp_banned: "bg-fuchsia-100 text-fuchsia-700 ring-fuchsia-200",
  suspicious: "bg-violet-100 text-violet-700 ring-violet-200",
  Calm: "bg-emerald-100 text-emerald-700 ring-emerald-200",
  Guarded: "bg-amber-100 text-amber-700 ring-amber-200",
  "Under Attack": "bg-rose-100 text-rose-700 ring-rose-200"
};

function prettify(label) {
  if (label === "allowed_whitelist") {
    return "Allowed / Whitelist";
  }

  if (label === "blocked_blacklist") {
    return "Blocked / Blacklist";
  }

  if (label === "temp_banned") {
    return "Temporary Ban";
  }

  return label.replaceAll("_", " ");
}

export default function StatusBadge({ value, className = "" }) {
  const tone = decisionStyles[value] ?? "bg-slate-100 text-slate-700 ring-slate-200";

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize tracking-wide ring-1 ${tone} ${className}`}
    >
      {prettify(value)}
    </span>
  );
}
