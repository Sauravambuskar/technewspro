"use client";

import { useEffect } from "react";

/**
 * Counts one impression per ad per visit. Deliberately not per page view: the
 * whole store is a single JSON row, and a write on every render of every page
 * would put every reader behind the same row lock.
 */
export default function AdBeacon({ id }: { id: string }) {
  useEffect(() => {
    const key = `tnp:placement:${id}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "pending");
    } catch {
      // Private mode or blocked storage — counting it again is harmless.
    }

    fetch(`/api/site-media?id=${encodeURIComponent(id)}&mode=view`, { method: "POST", keepalive: true })
      .then((response) => {
        if (!response.ok) throw new Error("Impression was not accepted.");
        try { sessionStorage.setItem(key, "1"); } catch { /* storage is optional */ }
      })
      .catch(() => {
        // Let a later page retry instead of marking a failed request as counted.
        try {
          if (sessionStorage.getItem(key) === "pending") sessionStorage.removeItem(key);
        } catch {
          // A missed impression is not worth surfacing to the reader.
        }
      });
  }, [id]);

  return null;
}
