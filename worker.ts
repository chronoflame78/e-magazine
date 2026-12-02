// Worker entry: wraps the Worker that OpenNext generates (.open-next/worker.js) to add
// headers that depend on runtime variables. Design: docs/features/deployment/design.md (D2)

// The generated file exists only after `opennextjs-cloudflare build`, hence @ts-ignore.
// eslint-disable-next-line @typescript-eslint/ban-ts-comment -- file may or may not exist when type-checking
// @ts-ignore
import { default as openNextWorker } from "./.open-next/worker.js";
// Durable Object classes must be exported from the entry module.
// eslint-disable-next-line @typescript-eslint/ban-ts-comment -- file may or may not exist when type-checking
// @ts-ignore
export { DOQueueHandler } from "./.open-next/worker.js";

type Env = { SITE_INDEXING?: string };

const worker = {
  async fetch(request: Request, env: Env, ctx: unknown): Promise<Response> {
    const response: Response = await openNextWorker.fetch(request, env, ctx);
    if (env.SITE_INDEXING === "on") return response;

    // Indexing off (sample data, pre-launch): tell search engines not to index anything.
    const headers = new Headers(response.headers);
    headers.set("X-Robots-Tag", "noindex, nofollow");
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  },
};

export default worker;
