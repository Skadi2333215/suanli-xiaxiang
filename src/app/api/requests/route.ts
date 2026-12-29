import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { createRequest, listRequests } from "@/lib/requests";
import { validateNewRequest } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const requests = await listRequests();
  return NextResponse.json({ requests });
}

export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session) {
    return NextResponse.json({ error: "UNAUTHORIZED", message: "请先登录 GitHub。" }, { status: 401 });
  }
  let body: { repo?: string; issue?: string; summary?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "BAD_REQUEST" }, { status: 400 });
  }
  const result = validateNewRequest({
    repo: body.repo ?? "",
    issue: body.issue ?? "", // 选填：空字符串 / undefined 都行
    summary: body.summary ?? "",
  });
  if (!result.ok || !result.normalized) {
    return NextResponse.json({ error: "VALIDATION", errors: result.errors }, { status: 400 });
  }

  const u = session.user as { id: string; name?: string | null; email?: string | null; image?: string | null; githubLogin?: string | null };
  const authorLogin = (u.githubLogin || (u.name ?? "") || (u.email ?? "").split("@")[0] || "user").toLowerCase();

  try {
    const request = await createRequest({
      ...result.normalized,
      authorId: u.id,
      authorLogin,
      authorImage: u.image ?? null,
    });
    return NextResponse.json({ request }, { status: 201 });
  } catch (e: unknown) {
    const code = (e as { code?: string })?.code;
    if (code === "23505") {
      return NextResponse.json(
        { error: "DUPLICATE", message: "这个 Issue 已经登记过了。" },
        { status: 409 },
      );
    }
    console.error("[POST /api/requests]", e);
    return NextResponse.json({ error: "INTERNAL" }, { status: 500 });
  }
}
