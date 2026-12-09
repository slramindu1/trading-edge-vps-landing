export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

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
        { introVideo },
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
        { authorized: false, videos: [] },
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
        videos,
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
