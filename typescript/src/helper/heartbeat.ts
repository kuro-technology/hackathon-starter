import { resolve } from "node:path";
import type { HackathonConfig } from "./team-config.domain";

const CLIENT_DIR = resolve(import.meta.dir, "../..");
const TEAM_DIR = resolve(CLIENT_DIR, "../team"); // config.toml and the icon, shared by both starters

// Registers this team now and every 5s; the server drops teams it hasn't heard from in 15s.
// The server knows your team by its name.
export const startHeartbeat = async (config: HackathonConfig) => {
  let registered: boolean | undefined;

  const beat = async () => {
    const form = new FormData();
    form.append("name", config.team.name);
    if (config.team.iconPath) form.append("icon", Bun.file(resolve(TEAM_DIR, config.team.iconPath)));

    // A server that is down must not crash the client; we just try again in 5s.
    let ok = false;
    try {
      const res = await fetch(`${config.settings.server}/heartbeat`, { method: "POST", body: form });
      ok = res.ok;
      if (!ok) console.log("Heartbeat error:", res.status, await res.text());
    } catch (error) {
      console.log("Heartbeat error:", (error as Error).message);
    }
    if (ok !== registered) console.log(ok ? "✅ Registered with the hackathon server" : "❌ Not registered, retrying");
    registered = ok;
  };

  await beat();
  setInterval(beat, 5_000);
};
