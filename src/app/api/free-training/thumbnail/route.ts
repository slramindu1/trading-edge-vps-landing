export const runtime = "nodejs";

import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";

function getContentType(fileName: string): string {
  const ext = path.extname(fileName).toLowerCase();
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  if (ext === ".gif") return "image/gif";
  if (ext === ".svg") return "image/svg+xml";
  return "image/jpeg";
}

export async function GET(request: NextRequest) {
  try {
    const rawPath = request.nextUrl.searchParams.get("path") || "";
    const fileName = path.basename(rawPath.split("?")[0]);

    if (!fileName || fileName === "." || fileName === "..") {
      return new NextResponse("Not found", { status: 404 });
    }

    // 1. Check sibling LMS / local public/uploads directories on disk
    const candidatePaths = [
      path.resolve(process.cwd(), "..", "trading-edge-vps-lms", "public", "uploads", fileName),
      path.resolve(process.cwd(), "..", "lms", "public", "uploads", fileName),
      path.resolve(process.cwd(), "public", "uploads", fileName),
    ];

    for (const filePath of candidatePaths) {
      if (fs.existsSync(filePath)) {
        const buffer = fs.readFileSync(filePath);
        return new NextResponse(buffer, {
          status: 200,
          headers: {
            "Content-Type": getContentType(fileName),
            "Cache-Control": "public, max-age=86400",
          },
        });
      }
    }

    // 2. Fallback: fetch from LMS URL (internal or public)
    const lmsBases = [
      process.env.INTERNAL_LMS_URL,
      process.env.NEXT_PUBLIC_LMS_URL,
      "https://lms.tradingedgefx.com",
    ].filter(Boolean) as string[];

    for (const base of lmsBases) {
      try {
        const target = `${base.replace(/\/$/, "")}/uploads/${encodeURIComponent(fileName)}`;
        const upstream = await fetch(target, { cache: "no-store" });
        if (upstream.ok) {
          const arrayBuffer = await upstream.arrayBuffer();
          return new NextResponse(arrayBuffer, {
            status: 200,
            headers: {
              "Content-Type":
                upstream.headers.get("content-type") || getContentType(fileName),
              "Cache-Control": "public, max-age=86400",
            },
          });
        }
      } catch {
        // Try next base URL
      }
    }

    return new NextResponse("Thumbnail not found", { status: 404 });
  } catch (error) {
    console.error("Thumbnail proxy error:", error);
    return new NextResponse("Error loading thumbnail", { status: 500 });
  }
}
