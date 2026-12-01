import { resolve } from "node:path";
import hackathonConfig from "../../../team/config.toml";
import type { HackathonConfig } from "./team-config.domain";

const ENV_FILE = resolve(import.meta.dir, "../../.env");

const KEY_LINE = /^LANGFUSE_GATEWAY_KEY=(.*)$/m;

// Whenever LANGFUSE_GATEWAY_KEY is missing or empty: asks the hackathon server for your team's gateway key
// and saves it in .env. If the key is already set, this does nothing.
export const receiveApiKey = async () => {
  if (process.env.LANGFUSE_GATEWAY_KEY) return;
  // Bun only loads .env from the folder you start in, so look in the file too.
  const file = Bun.file(ENV_FILE);
  const env = (await file.exists()) ? await file.text() : "";
  const inFile = env.match(KEY_LINE)?.[1]?.trim();
  if (inFile) {
    process.env.LANGFUSE_GATEWAY_KEY = inFile;
    return;
  }
  const config = hackathonConfig as HackathonConfig;
  const form = new FormData();
  form.append("name", config.team.name);
  try {
    const res = await fetch(`${config.settings.server}/api-key`, {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(5_000),
    });
    const body = (await res.json().catch(() => ({}))) as { keyName?: string; key?: string; error?: string };
    if (!res.ok || !body.key) throw new Error(body.error ?? `HTTP ${res.status}`);

    process.env.LANGFUSE_GATEWAY_KEY = body.key;
    const line = `LANGFUSE_GATEWAY_KEY=${body.key}`;
    await Bun.write(file, KEY_LINE.test(env) ? env.replace(KEY_LINE, () => line) : `${env}${env && !env.endsWith("\n") ? "\n" : ""}${line}\n`);
    console.log(`🔑 Got your team key (${body.keyName}), saved in .env`);
  } catch (error) {
    console.log(`❌ Couldn't get your team key from the hackathon server: ${(error as Error).message}. Restart once it's up.`);
  }
};
