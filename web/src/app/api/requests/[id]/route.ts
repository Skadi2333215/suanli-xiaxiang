import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getRequest, setRequestStatus } from "@/lib/requests";
import { STATUS_TRANSITIONS, type RequestStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const num = Number(id);
  if (!Number.isInteger(num) || num <= 0) return NextResponse.json({ error: "BAD_ID" }, { status: 400 });
  const request = await getRequest(num);
  if (!request) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  return NextResponse.json({ request });
}

export async function PATCH(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const num = Number(id);
  if (!Number.isInteger(num) || num <= 0) return NextResponse.json({ error: "BAD_ID" }, { status: 400 });

  const session = await auth.api.getSession({ headers: req.headers });
  if (!session) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });

  let body: { status?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "BAD_REQUEST" }, { status: 400 });
  }
  const next = body.status as RequestStatus;
  if (!next || !Object.prototype.hasOwnProperty.call(STATUS_TRANSITIONS, next)) {
    return NextResponse.json({ error: "BAD_STATUS" }, { status: 400 });
  }

  const result = await setRequestStatus(num, next, session.user.id);
  if ("error" in result) {
    const status = result.error === "not_found" ? 404 : result.error === "forbidden" ? 403 : 409;
    const message =
      result.error === "forbidden"
        ? "只有求助的作者才能修改状态。"
        : result.error === "invalid_transition"
          ? "当前状态不能这样改。"
          : "找不到这条求助。";
    return NextResponse.json({ error: result.error.toUpperCase(), message }, { status });
  }
  return NextResponse.json({ request: result.request });
}
