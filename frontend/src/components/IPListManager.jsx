import { useState } from "react";

function ListPanel({ title, listType, items, busy, onAdd, onRemove }) {
  const [value, setValue] = useState("");

  async function submit(event) {
    event.preventDefault();
    const ip = value.trim();
    if (!ip) {
      return;
    }

    await onAdd(listType, ip);
    setValue("");
  }

  return (
    <div className="rounded-[24px] border border-white/80 bg-white/65 p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-display text-xl font-semibold text-shield-900">{title}</p>
          <p className="mt-1 text-sm text-shield-700/70">{items.length} tracked IPs</p>
        </div>
        <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-shield-700/70">
          {listType}
        </span>
      </div>

      <form onSubmit={submit} className="mt-4 flex gap-2">
        <input
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="203.0.113.14"
          className="min-w-0 flex-1 rounded-full border border-white/80 bg-white/90 px-4 py-3 text-sm text-shield-900 outline-none ring-0 placeholder:text-shield-700/35"
        />
        <button
          type="submit"
          disabled={busy}
          className="rounded-full bg-shield-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-shield-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Add
        </button>
      </form>

      <div className="mt-4 space-y-3">
        {items.map((entry) => (
          <div
            key={`${listType}-${entry.id}`}
            className="flex items-center justify-between gap-3 rounded-2xl border border-white/80 bg-white/80 px-4 py-3"
          >
            <div>
              <p className="font-medium text-shield-900">{entry.ip}</p>
              <p className="text-xs text-shield-700/60">
                Added {new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(entry.created_at))}
              </p>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => onRemove(listType, entry.ip)}
              className="rounded-full bg-white px-3 py-2 text-xs font-semibold text-shield-900 ring-1 ring-slate-200 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Remove
            </button>
          </div>
        ))}

        {!items.length && <div className="rounded-2xl bg-white/70 px-4 py-6 text-sm text-shield-700/65">No IPs here yet.</div>}
      </div>
    </div>
  );
}

export default function IPListManager({ lists, busy, onAdd, onRemove }) {
  return (
    <section className="glass-panel p-6">
      <p className="text-sm font-medium uppercase tracking-[0.22em] text-shield-700/55">Manual controls</p>
      <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-shield-900">Blacklist & whitelist</h3>
      <p className="mt-2 text-sm leading-7 text-shield-700/75">
        Use manual controls to model operator intervention. Adding an IP to one list automatically removes it from the
        other to keep the simulator state easy to reason about.
      </p>

      <div className="mt-4 rounded-[22px] border border-white/80 bg-white/65 px-4 py-3 text-sm text-shield-700/75">
        {lists.precedence}
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <ListPanel
          title="Whitelist"
          listType="whitelist"
          items={lists.whitelist}
          busy={busy}
          onAdd={onAdd}
          onRemove={onRemove}
        />
        <ListPanel
          title="Blacklist"
          listType="blacklist"
          items={lists.blacklist}
          busy={busy}
          onAdd={onAdd}
          onRemove={onRemove}
        />
      </div>
    </section>
  );
}
