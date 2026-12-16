import "server-only";
import { NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { ZodError, type ZodType } from "zod";

import { auth } from "@/lib/auth";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { user } from "@/lib/db/schema";
import { isAdmin } from "@/lib/services/admin";
import { ApiError, badRequest, notFound, unauthorized } from "./errors";
import { clientIp, enforceLimit, type Limit } from "./rate-limit";

export type Viewer = { id: string; username: string | null; name: string };

type Ctx<P> = {
  req: Request;
  params: P;
  viewer: Viewer | null;
};

type AuthedCtx<P> = Omit<Ctx<P>, "viewer"> & { viewer: Viewer };

type Options = { limit?: Limit };

function toResponse(error: unknown) {
  // Let Next.js handle its own control-flow errors (prerender bailouts, redirects).
  unstable_rethrow(error);
  if (error instanceof ApiError) {
    return NextResponse.json(
      { error: { code: error.code, message: error.message, fields: error.fields } },
      { status: error.status },
    );
  }
  if (error instanceof ZodError) {
    const fields: Record<string, string> = {};
    for (const issue of error.issues) {
      const key = issue.path.join(".") || "_";
      fields[key] ??= issue.message;
    }
    return NextResponse.json(
      { error: { code: "invalid_request", message: "Check the highlighted fields.", fields } },
      { status: 400 },
    );
  }
  // Never leak internals to the client.
  console.error("[api] unhandled error", error);
  return NextResponse.json(
    { error: { code: "server_error", message: "Something went wrong on our side." } },
    { status: 500 },
  );
}

export async function getViewer(headers: Headers): Promise<Viewer | null> {
  const session = await auth.api.getSession({ headers });
  if (!session) return null;
  const u = session.user as typeof session.user & { username?: string | null };
  return { id: u.id, username: u.username ?? null, name: u.name };
}

function json(result: unknown) {
  if (result instanceof Response) return result;
  if (result === undefined) return new NextResponse(null, { status: 204 });
  return NextResponse.json(result);
}

type RouteContext<P> = { params: Promise<P> };

/** Public route: viewer is optional. */
export function publicRoute<P = Record<string, never>>(
  fn: (ctx: Ctx<P>) => Promise<unknown>,
  options: Options = {},
) {
  return async (req: Request, context: RouteContext<P>) => {
    try {
      const viewer = await getViewer(req.headers);
      if (options.limit) await enforceLimit(options.limit, viewer?.id ?? clientIp(req.headers));
      return json(await fn({ req, params: await context.params, viewer }));
    } catch (error) {
      return toResponse(error);
    }
  };
}

/** Signed-in route: responds 401 without a valid session. */
export function authedRoute<P = Record<string, never>>(
  fn: (ctx: AuthedCtx<P>) => Promise<unknown>,
  options: Options = {},
) {
  return async (req: Request, context: RouteContext<P>) => {
    try {
      const viewer = await getViewer(req.headers);
      if (!viewer) throw unauthorized();
      // Sessions are cached in the cookie for a few minutes, so a fresh ban is checked on every write.
      if (req.method !== "GET") await assertNotBanned(viewer.id);
      if (options.limit) await enforceLimit(options.limit, viewer.id);
      return json(await fn({ req, params: await context.params, viewer }));
    } catch (error) {
      return toResponse(error);
    }
  };
}

/** Admins only. Everyone else is told there's nothing here. */
export function adminRoute<P = Record<string, never>>(fn: (ctx: AuthedCtx<P>) => Promise<unknown>) {
  return async (req: Request, context: RouteContext<P>) => {
    try {
      const viewer = await getViewer(req.headers);
      if (!viewer || !(await isAdmin(viewer.id))) throw notFound();
      return json(await fn({ req, params: await context.params, viewer }));
    } catch (error) {
      return toResponse(error);
    }
  };
}

async function assertNotBanned(userId: string) {
  const u = await db.query.user.findFirst({ where: eq(user.id, userId), columns: { bannedAt: true } });
  if (!u) throw unauthorized();
  if (u.bannedAt) throw new ApiError(403, "banned", "This account has been banned.");
}

export async function readJson<T>(req: Request, schema: ZodType<T>): Promise<T> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw badRequest("Request body must be JSON.");
  }
  return schema.parse(body);
}

export function readQuery<T>(req: Request, schema: ZodType<T>): T {
  const params = Object.fromEntries(new URL(req.url).searchParams);
  return schema.parse(params);
}
