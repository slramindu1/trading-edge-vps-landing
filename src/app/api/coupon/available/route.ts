export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const now = new Date();

    const activeCoupons = await prisma.coupon.findMany({
      where: {
        isActive: true,
        AND: [
          {
            OR: [{ startsAt: null }, { startsAt: { lte: now } }],
          },
          {
            OR: [{ expiresAt: null }, { expiresAt: { gte: now } }],
          },
        ],
      },
      select: {
        id: true,
        maxUses: true,
        usedCount: true,
      },
    });

    const hasAvailableCoupon = activeCoupons.some(
      (c) => c.maxUses === null || c.usedCount < c.maxUses
    );

    return NextResponse.json(
      { hasAvailableCoupon },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("Coupon availability check error:", error);
    return NextResponse.json(
      { hasAvailableCoupon: false },
      { status: 500 }
    );
  }
}
