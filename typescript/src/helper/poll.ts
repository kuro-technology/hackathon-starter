import type { HackathonConfig } from "./team-config.domain";

type Answer = { counts: Record<string, number> } | { error: string };

// Fetches drawings from the hackathon server, one at a time, and sends back the answer to each.
// Every request waits on the server until there is a drawing (or ~25s), so nothing has to reach this machine.
export const startPolling = async (config: HackathonConfig, answer: (pdf: File, requestId: string) => Promise<Answer>) => {
  const server = config.settings.server;

  // `bun --hot` runs this again on every save; stop the loop of the copy it replaced, or old code would fetch drawings too.
  const g = globalThis as { polling?: AbortController };
  g.polling?.abort();
  const { signal } = (g.polling = new AbortController());

  while (!signal.aborted) {
    try {
      const res = await fetch(`${server}/jobs?name=${encodeURIComponent(config.team.name)}`, {
        signal: AbortSignal.any([signal, AbortSignal.timeout(60_000)]),
      });
      if (res.status === 204) continue; // no drawing yet, ask again
      if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);

      const requestId = res.headers.get("x-request-id")!;
      const result = await answer(new File([await res.blob()], `${requestId}.pdf`, { type: "application/pdf" }), requestId);

      const sent = await fetch(`${server}/answer`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: config.team.name, request_id: requestId, ...result }),
      });
      if (!sent.ok) console.log(`❌ ${requestId}: answer not accepted:`, sent.status, await sent.text());
    } catch (error) {
      if (signal.aborted) return;
      // A server that is down must not crash the client; we just try again in 5s.
      console.log("Can't fetch drawings, retrying:", (error as Error).message);
      await Bun.sleep(5_000);
    }
  }
};
