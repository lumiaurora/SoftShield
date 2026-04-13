import { startTransition, useEffect, useRef, useState } from "react";

import {
  addIpToList,
  fetchDashboard,
  removeIpFromList,
  startSimulation,
  stopSimulation,
  updateSimulationMode
} from "../lib/api";

const defaultState = {
  summary: null,
  logs: { items: [], total: 0, limit: 18, offset: 0 },
  lists: { blacklist: [], whitelist: [], precedence: "" },
  simulation: { is_running: false, mode: "idle", updated_at: new Date().toISOString() }
};

export function useDashboardData() {
  const [data, setData] = useState(defaultState);
  const [decisionFilter, setDecisionFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState("");
  const consecutiveFailuresRef = useRef(0);
  const pollDelayMsRef = useRef(4000);

  async function refresh(filter) {
    try {
      const result = await fetchDashboard(filter);

      if (result.failed.length === 4) {
        throw new Error("SoftShield can't reach the backend right now. Make sure the API server is running on http://127.0.0.1:8000.");
      }

      consecutiveFailuresRef.current = 0;
      pollDelayMsRef.current = 4000;

      startTransition(() => {
        setData((current) => ({
          summary: result.data.summary ?? current.summary,
          logs: result.data.logs ?? current.logs,
          lists: result.data.lists ?? current.lists,
          simulation: result.data.simulation ?? current.simulation
        }));
        setError(
          result.failed.length
            ? "Some dashboard panels are temporarily unavailable. SoftShield is retrying in the background."
            : ""
        );
      });
    } catch (caughtError) {
      consecutiveFailuresRef.current += 1;
      pollDelayMsRef.current = Math.min(12000, 4000 + consecutiveFailuresRef.current * 2000);
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : consecutiveFailuresRef.current > 1
            ? "SoftShield is still reconnecting to the backend."
            : "SoftShield is reconnecting to the backend."
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    let timeoutId;
    let cancelled = false;

    setIsLoading(true);
    pollDelayMsRef.current = 4000;

    const run = async () => {
      await refresh(decisionFilter);
      if (!cancelled) {
        timeoutId = window.setTimeout(run, pollDelayMsRef.current);
      }
    };

    run();

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, [decisionFilter]);

  async function withMutation(task) {
    setIsMutating(true);
    try {
      await task();
      await refresh(decisionFilter);
    } finally {
      setIsMutating(false);
    }
  }

  return {
    data,
    decisionFilter,
    error,
    isLoading,
    isMutating,
    setDecisionFilter,
    start: () => withMutation(() => startSimulation()),
    stop: () => withMutation(() => stopSimulation()),
    setMode: (mode) => withMutation(() => updateSimulationMode(mode)),
    addIp: (listType, ip) => withMutation(() => addIpToList(listType, ip)),
    removeIp: (listType, ip) => withMutation(() => removeIpFromList(listType, ip))
  };
}
