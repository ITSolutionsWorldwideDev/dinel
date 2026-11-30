// apps/web/app/api/revalidate/route.ts
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function POST(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const secret = searchParams.get("secret");

    // Optional authentication check
    const expectedSecret =
      process.env.REVALIDATION_SECRET || process.env.NEXTAUTH_SECRET;
    if (expectedSecret && secret && secret !== expectedSecret) {
      return NextResponse.json({ message: "Invalid secret token" }, { status: 401 });
    }

    let path = searchParams.get("path");
    let tag = searchParams.get("tag");

    try {
      const body = await req.json().catch(() => ({}));
      if (body?.path) path = body.path;
      if (body?.tag) tag = body.tag;
    } catch {
      // Optional body
    }

    if (tag) {
      (revalidateTag as any)(tag);
      return NextResponse.json({
        revalidated: true,
        tag,
        now: Date.now(),
      });
    }

    if (path) {
      revalidatePath(path);
      return NextResponse.json({
        revalidated: true,
        path,
        now: Date.now(),
      });
    }

    // Default: revalidate all vacancy & job routes
    revalidatePath("/careers");
    revalidatePath("/vacatures");
    revalidatePath("/vacancies");
    revalidatePath("/all-vacancies");
    revalidatePath("/[locale]/jobs/[slug]", "page");
    revalidatePath("/[locale]/careers", "page");
    revalidatePath("/sitemap.xml");

    return NextResponse.json({
      revalidated: true,
      paths: [
        "/careers",
        "/vacatures",
        "/vacancies",
        "/all-vacancies",
        "/[locale]/jobs/[slug]",
        "/[locale]/careers",
        "/sitemap.xml",
      ],
      now: Date.now(),
    });
  } catch (err: any) {
    console.error("Revalidation error:", err);
    return NextResponse.json(
      { message: "Error revalidating", error: err?.message || String(err) },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  return POST(req);
}
