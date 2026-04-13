const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");

function buildUrl(path, params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, value);
    }
  });

  const query = search.toString();
  const base = API_BASE ? `${API_BASE}${path}` : path;
  return query ? `${base}?${query}` : base;
}

async function request(path, options = {}) {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), options.timeoutMs ?? 6000);
  let response;

  try {
    response = await fetch(buildUrl(path, options.params), {
      method: options.method ?? "GET",
      headers: {
        "Content-Type": "application/json",
        ...(options.headers ?? {})
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: controller.signal
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error(`Timed out while requesting ${path}`);
    }

    throw new Error(`Unable to reach ${path}`);
  } finally {
    window.clearTimeout(timeoutId);
  }

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Request failed with status ${response.status}`);
  }

  return response.json();
}

export async function fetchDashboard(decision) {
  const [summary, logs, lists, simulation] = await Promise.allSettled([
    request("/api/summary"),
    request("/api/logs", {
      params: {
        limit: 18,
        decision: decision === "all" ? undefined : decision
      }
    }),
    request("/api/lists"),
    request("/api/simulation")
  ]);

  const failed = [];

  if (summary.status === "rejected") {
    failed.push("summary");
  }

  if (logs.status === "rejected") {
    failed.push("logs");
  }

  if (lists.status === "rejected") {
    failed.push("lists");
  }

  if (simulation.status === "rejected") {
    failed.push("simulation");
  }

  return {
    failed,
    data: {
      summary: summary.status === "fulfilled" ? summary.value : undefined,
      logs: logs.status === "fulfilled" ? logs.value : undefined,
      lists: lists.status === "fulfilled" ? lists.value : undefined,
      simulation: simulation.status === "fulfilled" ? simulation.value : undefined
    }
  };
}

export function startSimulation() {
  return request("/api/simulation/start", { method: "POST" });
}

export function stopSimulation() {
  return request("/api/simulation/stop", { method: "POST" });
}

export function updateSimulationMode(mode) {
  return request("/api/simulation/mode", {
    method: "POST",
    body: { mode }
  });
}

export function addIpToList(listType, ip) {
  return request(`/api/lists/${listType}`, {
    method: "POST",
    body: { ip }
  });
}

export function removeIpFromList(listType, ip) {
  return request(`/api/lists/${listType}`, {
    method: "DELETE",
    body: { ip }
  });
}
