import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { addComment, getRequest } from "@/lib/requests";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const num = Number(id);
  if (!Number.isInteger(num) || num <= 0) return NextResponse.json({ error: "BAD_ID" }, { status: 400 });

  const session = await auth.api.getSession({ headers: req.headers });
  if (!session) return NextResponse.json({ error: "UNAUTHORIZED", message: "请先登录 GitHub。" }, { status: 401 });

  let body: { text?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "BAD_REQUEST" }, { status: 400 });
  }
  const text = (body.text ?? "").trim();
  if (!text) return NextResponse.json({ error: "EMPTY", message: "请输入评论内容。" }, { status: 400 });
  if ([...text].length > 2000) return NextResponse.json({ error: "TOO_LONG" }, { status: 400 });

  const exists = await getRequest(num);
  if (!exists) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });

  const u = session.user as { id: string; name?: string | null; email?: string | null; image?: string | null; githubLogin?: string | null };
  const authorLogin = (u.githubLogin || (u.name ?? "") || (u.email ?? "").split("@")[0] || "user").toLowerCase();

  const comment = await addComment({
    requestId: num,
    authorId: u.id,
    authorLogin,
    authorImage: u.image ?? null,
    text,
  });
  return NextResponse.json({ comment }, { status: 201 });
}
