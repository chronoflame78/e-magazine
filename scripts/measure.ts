// Requests each page type twice (cold, then warm) and prints status, time and cache
// headers. Run right after a deploy, while `wrangler tail` shows CPU per request.
//   pnpm measure https://e-magazine.<account>.workers.dev
// Design: docs/features/deployment/design.md (Measurements)
const base = (process.argv[2] ?? "http://localhost:8787").replace(/\/+$/, "");

const pages: [string, string][] = [
  ["health", "/api/health"],
  ["home", "/vi"],
  ["article", "/vi/hoi-an-ve-dem"],
  ["article (en)", "/en/hoi-an-by-night"],
  ["category", "/vi/category/am-thuc"],
  ["category p2", "/vi/category/am-thuc/page/2"],
  ["author", "/vi/author/nguyen-van-an"],
  ["tag", "/en/tag/heritage"],
  ["404", "/vi/khong-ton-tai"],
  ["sitemap", "/sitemap.xml"],
  ["robots", "/robots.txt"],
];

async function hit(path: string) {
  const start = performance.now();
  const res = await fetch(base + path, {
    redirect: "manual",
    headers: { "User-Agent": "e-magazine-measure" },
    signal: AbortSignal.timeout(30_000), // a hung request must not hang the measurement
  });
  await res.arrayBuffer();
  return {
    status: res.status,
    ms: Math.round(performance.now() - start),
    cache: res.headers.get("x-nextjs-cache") ?? res.headers.get("cf-cache-status") ?? "-",
    robots: res.headers.get("x-robots-tag") ?? "-",
  };
}

console.log(`Measuring ${base}\n`);
console.log("page".padEnd(14), "cold".padEnd(24), "warm".padEnd(24), "x-robots-tag");
for (const [name, path] of pages) {
  const cold = await hit(path);
  const warm = await hit(path);
  const fmt = (r: Awaited<ReturnType<typeof hit>>) => `${r.status} ${String(r.ms).padStart(5)}ms ${r.cache}`.padEnd(24);
  console.log(name.padEnd(14), fmt(cold), fmt(warm), warm.robots);
}

export {};
