export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

function resolveThumbnailUrl(url: string | null): string | null {
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  const adminBase = (
    process.env.NEXT_PUBLIC_ADMIN_URL || "https://lms.tradingedgefx.com"
  ).replace(/\/$/, "");
  return `${adminBase}${url.startsWith("/") ? url : `/${url}`}`;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const introOnly = searchParams.get("introOnly") === "true";
    const token = searchParams.get("token")?.trim() || "";
    const email = searchParams.get("email")?.trim().toLowerCase() || "";

    if (introOnly) {
      const introVideo =
        (await prisma.freeTrainingVideo.findFirst({
          where: { isPublished: true, isIntro: true },
          orderBy: { position: "asc" },
        })) ||
        (await prisma.freeTrainingVideo.findFirst({
          where: { isPublished: true },
          orderBy: { position: "asc" },
        }));

      return NextResponse.json(
        {
          introVideo: introVideo
            ? {
                ...introVideo,
                thumbnailUrl: resolveThumbnailUrl(introVideo.thumbnailUrl),
              }
            : null,
        },
        { headers: { "Cache-Control": "no-store, max-age=0" } }
      );
    }

    let accessRecord = null;
    if (token) {
      accessRecord = await prisma.freeTrainingAccess.findUnique({
        where: { token },
      });
    } else if (email) {
      accessRecord = await prisma.freeTrainingAccess.findFirst({
        where: { email },
        orderBy: { createdAt: "desc" },
      });
    }

    if (!accessRecord) {
      return NextResponse.json(
        { authorized: false, reason: "not_found", videos: [] },
        { status: 401 }
      );
    }

    if (accessRecord.isBlocked) {
      return NextResponse.json(
        { authorized: false, reason: "blocked", videos: [] },
        { status: 403 }
      );
    }

    if (accessRecord.requiresReverify) {
      return NextResponse.json(
        { authorized: false, reason: "reverify", videos: [] },
        { status: 401 }
      );
    }

    const videos = await prisma.freeTrainingVideo.findMany({
      where: { isPublished: true },
      orderBy: [{ position: "asc" }, { createdAt: "asc" }],
    });

    return NextResponse.json(
      {
        authorized: true,
        token: accessRecord.token,
        viewer: {
          email: accessRecord.email,
          firstName: accessRecord.firstName,
          lastName: accessRecord.lastName,
        },
        videos: videos.map((v) => ({
          ...v,
          thumbnailUrl: resolveThumbnailUrl(v.thumbnailUrl),
        })),
      },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error) {
    console.error("Free training videos fetch error:", error);
    return NextResponse.json(
      { authorized: false, videos: [] },
      { status: 500 }
    );
  }
}
