"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { AdPlacement } from "@/lib/types";

const HEIGHTS: Record<AdPlacement, { initial: number; max: number }> = {
  header: { initial: 90, max: 120 },
  article: { initial: 250, max: 600 },
  footer: { initial: 90, max: 120 }
};

function adDocument(html: string, token: string) {
  const safeToken = JSON.stringify(token).replace(/</g, "\\u003c");

  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <base target="_blank">
    <style>
      html,body{margin:0;padding:0;background:transparent;overflow:hidden}
      img,video,iframe{max-width:100%}
    </style>
  </head>
  <body>
    ${html}
    <script>
      (() => {
        const token = ${safeToken};
        const report = () => {
          const body = document.body;
          const root = document.documentElement;
          const height = Math.max(body?.scrollHeight || 0, root?.scrollHeight || 0);
          parent.postMessage({ source: "salesinfopro-ad", token, height }, "*");
        };
        addEventListener("load", report);
        if ("ResizeObserver" in window) new ResizeObserver(report).observe(document.documentElement);
        setTimeout(report, 50);
        setTimeout(report, 500);
      })();
    <\/script>
  </body>
</html>`;
}

/**
 * Renders an ad snippet pasted into the admin panel — an AdSense or ad-manager
 * tag, usually.
 *
 * The snippet runs in a unique-origin sandbox. A broken or hostile tag can
 * damage its own frame, but it cannot rewrite the newsroom DOM, read the admin
 * session, or crash the React application around it.
 */
export default function AdHtml({ html, placement }: { html: string; placement: AdPlacement }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const token = useId();
  const limits = HEIGHTS[placement];
  const [height, setHeight] = useState(limits.initial);
  const srcDoc = useMemo(() => adDocument(html, token), [html, token]);

  useEffect(() => {
    setHeight(limits.initial);
  }, [html, limits.initial]);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.source !== frame.current?.contentWindow) return;
      if (event.data?.source !== "salesinfopro-ad" || event.data?.token !== token) return;
      const measured = Number(event.data.height);
      if (!Number.isFinite(measured) || measured <= 0) return;
      setHeight(Math.max(limits.initial, Math.min(limits.max, Math.ceil(measured))));
    }

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [limits.initial, limits.max, token]);

  return (
    <iframe
      ref={frame}
      className="site-media-frame"
      title="Advertisement content"
      srcDoc={srcDoc}
      sandbox="allow-forms allow-popups allow-popups-to-escape-sandbox allow-scripts allow-top-navigation-by-user-activation"
      referrerPolicy="strict-origin-when-cross-origin"
      scrolling="no"
      style={{ height }}
    />
  );
}
