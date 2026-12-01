import { AsyncLocalStorage } from "node:async_hooks";
import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import { receiveApiKey } from "./helper/api-key";

await receiveApiKey(); // 🔑 if LANGFUSE_GATEWAY_KEY is missing: gets your team's key from the hackathon server and saves it in .env

// Every model call goes through the Langfuse AI Gateway with your team key, which records what each call costs.
// Calls made while answering an /upload are tagged with that drawing's request id, so their cost counts for it.
const GATEWAY_URL = "https://gateway.cloud.langfuse.com";
if (!process.env.LANGFUSE_GATEWAY_KEY) console.log("⚠️  LANGFUSE_GATEWAY_KEY is not set: your team key goes in .env");
// Without a key the SDKs won't even start, so the server keeps running and only model calls fail.
const apiKey = process.env.LANGFUSE_GATEWAY_KEY || "missing-LANGFUSE_GATEWAY_KEY";

const currentRequest = new AsyncLocalStorage<string>();

// Runs `fn` with every model call inside it tagged with `requestId`.
export const withRequestId = <T>(requestId: string, fn: () => Promise<T>) => currentRequest.run(requestId, fn);

const gatewayFetch = (input: string | URL | Request, init?: RequestInit) => {
  const requestId = currentRequest.getStore();
  const headers = new Headers(init?.headers);
  if (requestId) headers.set("langfuse-session-id", requestId);
  return fetch(input, { ...init, headers });
};

export const openai = new OpenAI({ apiKey, baseURL: `${GATEWAY_URL}/openai/v1`, fetch: gatewayFetch });
// authToken: null, so an ANTHROPIC_AUTH_TOKEN set for Claude Code doesn't get sent as a second key.
export const anthropic = new Anthropic({ apiKey, authToken: null, baseURL: `${GATEWAY_URL}/anthropic`, fetch: gatewayFetch });
