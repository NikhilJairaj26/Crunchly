import type { Instrumentation } from "next";

/** Logs the full error (message and cause chain). Cloudflare's log view otherwise shows only the stack. */
export const onRequestError: Instrumentation.onRequestError = (err, request) => {
  const chain: string[] = [];
  let e: unknown = err;
  for (let i = 0; e && i < 5; i++) {
    const x = e as { name?: string; message?: string; code?: string; cause?: unknown };
    chain.push(`${x.name ?? "Error"}${x.code ? ` [${x.code}]` : ""}: ${x.message ?? String(e)}`);
    e = x.cause;
  }
  console.error(`[crunchly] ${request.method} ${request.path} failed -> ${chain.join(" <- caused by ")}`);
};
