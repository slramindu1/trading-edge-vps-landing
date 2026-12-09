export const runtime = "nodejs";

import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { sendEmail } from "@/lib/email";

export async function POST(request: NextRequest) {
  try {
    const { email, firstName, lastName } = await request.json();

    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const cleanFname = typeof firstName === "string" ? firstName.trim() : "";
    const cleanLname = typeof lastName === "string" ? lastName.trim() : "";

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!cleanFname || !cleanLname) {
      return NextResponse.json(
        { success: false, message: "First name and last name are required." },
        { status: 400 }
      );
    }

    // Check if this email is blocked by admin
    const blockedRecord = await prisma.freeTrainingAccess.findFirst({
      where: { email: cleanEmail, isBlocked: true },
    });
    if (blockedRecord) {
      return NextResponse.json(
        {
          success: false,
          message: "Your access to Free Training has been restricted.",
        },
        { status: 403 }
      );
    }

    // Generate 6-digit OTP + unique magic gallery token
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const token = crypto.randomBytes(24).toString("hex");

    // Save/update placeholder user for OTP verification
    const existingUser = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (existingUser) {
      await prisma.user.update({
        where: { email: cleanEmail },
        data: {
          verification_code: code,
          reset_token_expiry: new Date(Date.now() + 10 * 60 * 1000),
          ...(!existingUser.fname && cleanFname ? { fname: cleanFname } : {}),
          ...(!existingUser.lname && cleanLname ? { lname: cleanLname } : {}),
        },
      });
    } else {
      await prisma.user.create({
        data: {
          email: cleanEmail,
          fname: cleanFname,
          lname: cleanLname,
          verification_code: code,
          reset_token_expiry: new Date(Date.now() + 10 * 60 * 1000),
          user_type_id: 2,
          status_id: 2,
          mobile: "",
          aboutMe: "",
        },
      });
    }

    // Store magic access token for direct Video Gallery link
    await prisma.freeTrainingAccess.create({
      data: {
        email: cleanEmail,
        firstName: cleanFname,
        lastName: cleanLname,
        token,
      },
    });

    const origin =
      process.env.NEXT_PUBLIC_APP_URL ||
      request.headers.get("origin") ||
      "https://tradingedgefx.com";
    const galleryUrl = `${origin.replace(/\/$/, "")}/free-training/videos?token=${token}`;

    const html = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%); padding: 28px 32px; text-align: center;">
          <h1 style="margin: 0; color: #ffffff; font-size: 22px; font-weight: 700;">Trading Edge Free Training</h1>
          <p style="margin: 8px 0 0; color: #bfdbfe; font-size: 14px;">Your Free Training Video Gallery is Ready</p>
        </div>
        <div style="padding: 32px; color: #1e293b;">
          <p style="margin: 0 0 14px; font-size: 16px;">Hi <strong>${cleanFname}</strong>,</p>
          <p style="margin: 0 0 22px; font-size: 15px; line-height: 1.6; color: #475569;">
            Thank you for requesting access to the <strong>Trading Edge Free Training Series</strong>. Click the button below to open the complete Video Gallery directly:
          </p>
          <div style="text-align: center; margin: 28px 0;">
            <a href="${galleryUrl}" style="display: inline-block; background: #2563eb; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 15px; padding: 14px 28px; border-radius: 8px;">
              Open Free Training Video Gallery &rarr;
            </a>
          </div>
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px; text-align: center; margin-top: 24px;">
            <p style="margin: 0 0 6px; font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em;">Or use your 6-digit verification code</p>
            <p style="margin: 0; font-size: 26px; font-weight: 700; letter-spacing: 6px; color: #0f172a;">${code}</p>
          </div>
          <p style="margin: 22px 0 0; font-size: 12px; color: #94a3b8; word-break: break-all;">
            If the button doesn't work, copy and paste this link into your browser:<br />
            <a href="${galleryUrl}" style="color: #2563eb;">${galleryUrl}</a>
          </p>
        </div>
      </div>
    `;

    const emailResult = await sendEmail({
      to: cleanEmail,
      subject: `Access Your Free Training Video Gallery - Trading Edge`,
      html,
    });

    if (!emailResult.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Failed to send access email. Please try again.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Access link and verification code sent to your email.",
    });
  } catch (error) {
    console.error("Free training request-access error:", error);
    return NextResponse.json(
      { success: false, message: "Server error. Please try again." },
      { status: 500 }
    );
  }
}
