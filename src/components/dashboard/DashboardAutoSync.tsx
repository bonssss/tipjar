"use client";

import * as React from "react";
import { syncPendingTransactionsAction } from "@/actions/tips";

const MIN_GAP_MS = 15_000;
const INTERVAL_MS = 30_000;

/**
 * Backup for missed webhooks. Rendered only while payments are pending, and
 * runs only while the tab is visible.
 */
export function DashboardAutoSync() {
  React.useEffect(() => {
    let last = 0;
    const sync = () => {
      if (document.visibilityState !== "visible" || Date.now() - last < MIN_GAP_MS) return;
      last = Date.now();
      syncPendingTransactionsAction().catch(() => {});
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    const interval = setInterval(sync, INTERVAL_MS);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      clearInterval(interval);
    };
  }, []);
  return null;
}
