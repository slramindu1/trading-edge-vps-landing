export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const setting = await prisma.systemSetting.findUnique({
      where: { id: "global" },
      select: { freeTrainingEnabled: true },
    });

    return NextResponse.json(
      { enabled: setting?.freeTrainingEnabled ?? true },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("Free training status error:", error);
    return NextResponse.json({ enabled: true });
  }
}
