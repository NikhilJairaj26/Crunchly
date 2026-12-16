import { adminRoute } from "@/lib/api/handler";
import { db } from "@/lib/db";
import { audit, backup } from "@/lib/services/admin";

/** Every table as a JSON download. No sessions, password hashes or sign-in tokens. */
export const GET = adminRoute(async ({ viewer }) => {
  await audit(db, viewer.id, { action: "export" });
  const parts = backup();
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const { done, value } = await parts.next();
      if (done) controller.close();
      else controller.enqueue(encoder.encode(value));
    },
  });
  return new Response(stream, {
    headers: {
      "content-type": "application/json",
      "content-disposition": `attachment; filename="crunchly-${new Date().toISOString().slice(0, 10)}.json"`,
      "cache-control": "no-store",
    },
  });
});
