# 📐 TypeScript starter

A working client in TypeScript on [Bun](https://bun.sh). Plug in your logic and you're in the game.
The challenge, how the client talks to the server, and the scoring are in the **[team guide](../README.md)**.

## 🚀 Quick start

```bash
bun install
```

Set your team name and icon in **[`../team/config.toml`](../team/config.toml)** (see the [team guide](../README.md#-set-up-your-team)). Then start the client:

```bash
bun start
```

The first time (or whenever `.env` has no key) you should see `🔑 Got your team key`: it's now in `.env` (see [your key](../README.md#-how-your-client-talks-to-the-server)). Then `✅ Registered with the hackathon server`, and your team should appear on the big screen. 🎉

## 🧠 Where your code goes

Write **`solve()`** in **[`src/solve.ts`](src/solve.ts)**:

```ts
export async function solve(pdf: File): Promise<Record<string, number>> {
  // 1. find the legend and read which symbols it lists
  // 2. count each of them on the plan
  return { socket: 14, switch: 6, light: 9 };
}
```

The starter checks the shape of your answer and wraps it in `{ "counts": … }` for you.
How you get there is up to you: render the PDF, ask a vision model, match templates, build an agent. Whatever works.

## 🤖 Calling models

Import the clients from **[`src/llm.ts`](src/llm.ts)**. They're already pointed at the Langfuse gateway and tag each call with the drawing it belongs to.

```ts
import { anthropic, openai } from "./llm";

const response = await openai.responses.create({ model: "<model id>", input: "Hello" });
const message = await anthropic.messages.create({ model: "<model id>", max_tokens: 1024, messages: [{ role: "user", content: "Hello" }] });
```

## 🗺️ The code

| file | what it does |
| --- | --- |
| [`src/solve.ts`](src/solve.ts) | **your code** |
| [`src/index.ts`](src/index.ts) | runs `solve()` for each drawing; `/upload` for testing on your machine |
| [`src/llm.ts`](src/llm.ts) | OpenAI and Anthropic clients via the Langfuse gateway |
| [`src/helper/heartbeat.ts`](src/helper/heartbeat.ts) | keeps your team online |
| [`src/helper/poll.ts`](src/helper/poll.ts) | fetches drawings from the server and sends back your answers |

`bun check` type-checks the project.
