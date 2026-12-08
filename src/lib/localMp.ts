import { handle } from "./mpServer";

/**
 * This build is a static page with no backend, so the multiplayer room server
 * (an in-memory state machine) runs inside the browser instead. Requests the game
 * sends to /api/mp are answered locally. Rooms live in this browser tab.
 */
export function installLocalMultiplayer(): void {
  const realFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url =
      typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    if (!/\/api\/mp(\?|$)/.test(url)) return realFetch(input, init);
    let body: Record<string, unknown> = {};
    try {
      const raw = typeof init?.body === "string" ? init.body : "";
      body = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
    } catch {
      return Response.json({ ok: false, error: "BAD REQUEST" }, { status: 400 });
    }
    return Response.json(handle(body), { headers: { "Cache-Control": "no-store" } });
  };

  const realBeacon = navigator.sendBeacon?.bind(navigator);
  navigator.sendBeacon = (url: string | URL, data?: BodyInit | null) => {
    if (/\/api\/mp(\?|$)/.test(String(url))) {
      try {
        handle(JSON.parse(typeof data === "string" ? data : "{}"));
      } catch {
        /* ignore */
      }
      return true;
    }
    return realBeacon ? realBeacon(url, data) : false;
  };
}
