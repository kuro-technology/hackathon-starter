import "./helper/team-name"; // first, so nothing starts without a team name
import { serve } from "bun";
import hackathonConfig from "../../team/config.toml";
import { startHeartbeat } from "./helper/heartbeat";
import { startPolling } from "./helper/poll";
import { withRequestId } from "./llm";
import { solve } from "./solve";

// The hub scores a drawing as 0 unless the answer has exactly this shape, so catch mistakes here, where you see them.
const countsProblem = (counts: unknown) => {
  if (typeof counts !== "object" || counts === null || Array.isArray(counts)) {
    return "solve() must return an object like { socket: 14 }";
  }
  const bad = Object.entries(counts).find(([, n]) => !Number.isInteger(n) || n < 0);
  return bad && `the count for "${bad[0]}" must be a whole number >= 0, not ${JSON.stringify(bad[1])}`;
};

// Answers one drawing: the counts from solve(), or why it failed.
const answer = async (file: File, requestId: string) => {
  const started = performance.now();
  try {
    const counts = await withRequestId(requestId, () => solve(file));
    const problem = countsProblem(counts);
    if (problem) throw new Error(problem);
    console.log(`✅ ${requestId} in ${((performance.now() - started) / 1000).toFixed(1)}s: ${JSON.stringify(counts)}`);
    return { counts };
  } catch (error) {
    console.log(`❌ ${requestId}: ${(error as Error).message}`);
    return { error: (error as Error).message };
  }
};

// Only for testing on your own machine. In the evaluation, your client fetches the drawings itself (helper/poll.ts).
const server = serve({
  port: 0, // any free port
  routes: {
    "/health": {
      GET() {
        return Response.json({ status: "ok" });
      },
    },
    // Send a drawing (a PDF) with curl to get the counts back, the same way the evaluation runs solve().
    "/upload": {
      POST: async (req, server) => {
        // Solving a drawing can take minutes; by default Bun drops a connection after 10s without a response.
        server.timeout(req, 0);
        const form = await req.formData();
        const file = form.get("file");
        const requestId = form.get("request_id");
        if (!(file instanceof File) || typeof requestId !== "string" || !requestId) {
          return Response.json({ error: "Expected file and request_id" }, { status: 400 });
        }

        const result = await answer(file, requestId);
        return Response.json(result, { status: "error" in result ? 500 : 200 });
      },
    },
  },
  development: {
    hmr: true,
  },
});

console.log(`🚀 Listening on ${server.url}`);
await startHeartbeat(hackathonConfig);
void startPolling(hackathonConfig, answer);
