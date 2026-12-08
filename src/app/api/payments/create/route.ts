import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import fs from "fs";
import path from "path";
import nodemailer from "nodemailer";

export const runtime = "nodejs";

// App Router segment config — replaces the deprecated `export const config = { api: { bodyParser: ... } }`
export const maxDuration = 60; // seconds
// Note: body size limit for App Router is controlled via next.config.js
// experimental.serverActions.bodySizeLimit — already set to "20mb" there.

const MAX_FILE_SIZE_MB = 10;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

// ─── Email transporter ────────────────────────────────────────────────────────
function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

// ─── File validation helpers (mobile-safe) ────────────────────────────────────
function getMimeTypeFromExtension(fileName: string): string {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".pdf")) return "application/pdf";
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  return "application/octet-stream";
}

function isValidFileExtension(fileName: string): boolean {
  return [".jpg", ".jpeg", ".png", ".pdf"].some((ext) =>
    fileName.toLowerCase().endsWith(ext),
  );
}

function isAcceptableMimeType(mimeType: string): boolean {
  return [
    "image/jpeg",
    "image/png",
    "image/jpg",
    "application/pdf",
    "application/octet-stream",
    "",
  ].includes(mimeType);
}

export async function POST(request: NextRequest) {
  console.log("🔥 POST /api/payments/create called");

  const userAgent = request.headers.get("user-agent") ?? "unknown";
  const contentLength = request.headers.get("content-length");
  const contentLengthMB = contentLength
    ? (parseInt(contentLength) / 1024 / 1024).toFixed(2)
    : "unknown";

  console.log(`📦 Request size: ~${contentLengthMB}MB`);

  try {
    // ── Parse form data ────────────────────────────────────────────────────
    let formData: FormData;
    try {
      formData = await request.formData();
    } catch (parseError) {
      console.error("❌ FormData parse error:", parseError);
      return NextResponse.json(
        {
          success: false,
          message: "Upload failed. Please try with a smaller file.",
        },
        { status: 413 },
      );
    }

    const email = formData.get("email") as string;
    const fullName = formData.get("fullName") as string;
    const amount = formData.get("amount") as string;
    const discount = formData.get("discount") as string;
    const couponCode = formData.get("couponCode") as string;
    const file = formData.get("slip") as File;
    const subscribe = formData.get("subscribe") as string;

    console.log("Extracted data:", {
      email,
      fullName,
      amount,
      discount,
      couponCode,
      fileName: file?.name,
      fileSize: file?.size,
      fileMime: file?.type,
    });

    // ── Required-field validation ──────────────────────────────────────────
    if (!email || !fullName || !amount || !file) {
      const msg = "Missing required fields";
      return NextResponse.json(
        { success: false, message: msg },
        { status: 400 },
      );
    }

    const amountNum = parseFloat(amount);
    const discountNum = parseFloat(discount || "0");

    if (isNaN(amountNum)) {
      return NextResponse.json(
        { success: false, message: "Invalid amount" },
        { status: 400 },
      );
    }

    const finalAmount = amountNum - (amountNum * discountNum) / 100;

    // ── File handling ──────────────────────────────────────────────────────
    let slipUrl = "";
    if (file && file.size > 0) {
      try {
        const uploadsDir = path.join(process.cwd(), "public/uploads/slips");
        if (!fs.existsSync(uploadsDir)) {
          fs.mkdirSync(uploadsDir, { recursive: true });
        }

        // 1. Extension check
        if (!isValidFileExtension(file.name)) {
          return NextResponse.json(
            {
              success: false,
              message: "Invalid file type. Please upload JPEG, PNG, or PDF.",
            },
            { status: 400 },
          );
        }

        // 2. MIME check (allow empty / octet-stream for mobile)
        if (file.type && !isAcceptableMimeType(file.type)) {
          return NextResponse.json(
            {
              success: false,
              message: "Invalid file type. Please upload JPEG, PNG, or PDF.",
            },
            { status: 400 },
          );
        }

        // 3. Size check — 10MB
        if (file.size > MAX_FILE_SIZE_BYTES) {
          return NextResponse.json(
            {
              success: false,
              message: `File size should be less than ${MAX_FILE_SIZE_MB}MB.`,
            },
            { status: 400 },
          );
        }

        const resolvedMime =
          file.type && file.type !== "application/octet-stream"
            ? file.type
            : getMimeTypeFromExtension(file.name);

        console.log(
          `File OK — ${file.name} | ${(file.size / 1024).toFixed(0)}KB | ${resolvedMime}`,
        );

        const arrayBuffer = await file.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        const safeFileName = `${Date.now()}-${file.name.replace(/\s+/g, "-")}`;
        const filePath = path.join(uploadsDir, safeFileName);

        fs.writeFileSync(filePath, uint8Array);
        slipUrl = `/uploads/slips/${safeFileName}`;
        console.log("File saved:", slipUrl);
      } catch (fileError) {
        console.error("File upload error:", fileError);
        return NextResponse.json(
          { success: false, message: "Failed to upload file" },
          { status: 500 },
        );
      }
    }

    // ── Database record ────────────────────────────────────────────────────
    let payment: { id: string };
    try {
      payment = await prisma.payment.create({
        data: {
          email,
          fullName,
          amount: amountNum,
          discount: discountNum,
          finalAmount,
          couponCode: couponCode || null,
          slipUrl: slipUrl || null,
          status: "PENDING",
        },
      });
      console.log("Payment created:", payment.id);
    } catch (dbError) {
      console.error("DB error:", dbError);
      return NextResponse.json(
        { success: false, message: "Failed to create payment record" },
        { status: 500 },
      );
    }

    // ── Admin notification email ───────────────────────────────────────────
    // ── Admin notification email ───────────────────────────────────────────
    try {
      if (
        process.env.SMTP_HOST &&
        process.env.SMTP_USER &&
        process.env.SMTP_PASS
      ) {
        const transporter = createTransporter();
        const adminBaseUrl =
          process.env.NEXT_PUBLIC_ADMIN_URL || "http://localhost:3001";
        const acceptUrl = `${adminBaseUrl}/api/payments/accept?paymentId=${payment.id}&email=${encodeURIComponent(email)}&fullName=${encodeURIComponent(fullName)}`;

        // ── Slip attachment + inline image ──────────────────────────────
        const attachments: nodemailer.SendMailOptions["attachments"] = [];
        let slipHtmlSection = "";

        if (slipUrl) {
          const slipFilePath = path.join(process.cwd(), "public", slipUrl);
          const slipFileName = path.basename(slipFilePath);
          const slipMime = slipFileName.toLowerCase().endsWith(".pdf")
            ? "application/pdf"
            : slipFileName.toLowerCase().endsWith(".png")
              ? "image/png"
              : "image/jpeg";

          const isImage = slipMime.startsWith("image/");

          attachments.push({
            filename: slipFileName,
            path: slipFilePath,
            cid: "bankslip@tradingedge", // Content-ID for inline use
          });

          slipHtmlSection = isImage
            ? `<div style="margin:20px 0;">
            <p style="font-weight:600;margin-bottom:8px;">📎 Bank Slip:</p>
            <img src="cid:bankslip@tradingedge" alt="Bank Slip" style="max-width:100%;border-radius:8px;border:1px solid #ddd;" />
          </div>`
            : `<div style="background:#f9f9f9;padding:15px;border-radius:5px;margin:20px 0;">
            <p><strong>📄 Bank Slip (PDF):</strong> ${slipFileName} — attached above</p>
          </div>`;
        }
        // ────────────────────────────────────────────────────────────────

        await transporter.sendMail({
          from: `"Trading Edge" <${process.env.SMTP_USER}>`,
          to: "info@tradingedgefx.com", // ← updated
          subject: "New Payment Pending Approval",
          attachments,
          html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;border:1px solid #ddd;border-radius:8px;">
          <h2 style="color:#333;border-bottom:2px solid #4CAF50;padding-bottom:10px;">✅ New Payment Submitted</h2>
          <div style="margin:20px 0;">
            <p><strong>👤 User:</strong> ${fullName}</p>
            <p><strong>📧 Email:</strong> ${email}</p>
            <p><strong>💰 Amount:</strong> $${finalAmount.toFixed(2)} USD</p>
            <p><strong>📅 Date:</strong> ${new Date().toLocaleDateString()}</p>
            ${couponCode ? `<p><strong>🎫 Coupon:</strong> ${couponCode} (${discountNum}% off)</p>` : ""}
          </div>
          ${slipHtmlSection}
          <div style="text-align:center;margin:30px 0;">
            <a href="${acceptUrl}" style="background-color:#4CAF50;color:white;padding:14px 40px;text-decoration:none;border-radius:5px;font-weight:bold;font-size:16px;display:inline-block;">
              ✅ Accept Payment & Create Student Account
            </a>
          </div>
          <div style="margin-top:20px;font-size:12px;color:#999;text-align:center;">
            <p>Payment ID: ${payment.id}</p>
          </div>
        </div>`,
        });
        console.log("Admin email sent");
      }
    } catch (emailError) {
      console.error("Admin email error:", emailError);
    }

    return NextResponse.json({
      success: true,
      paymentId: payment.id,
      message: "Payment recorded successfully",
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    console.error("❌ Unhandled error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to create payment", error: msg },
      { status: 500 },
    );
  }
}
