import hackathonConfig from "../../../team/config.toml";
import type { HackathonConfig } from "./team-config.domain";

// The server tells teams apart by name alone, so without one every request would fail: stop right at launch instead.
if (!(hackathonConfig as HackathonConfig).team.name?.trim()) {
  console.log("❌ Set your team name in team/config.toml (pick one no other team uses), then start again.");
  process.exit(1);
}
