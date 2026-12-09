"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Play,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Target,
  Unlock,
  User,
} from "lucide-react";
import { Wrapper } from "@/components";
import { BorderBeam } from "@/components/ui/border-beam";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import SectionBadge from "@/components/ui/section-badge";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

interface TrainingChapter {
  id: number;
  chapterLabel: string;
  title: string;
  duration: string;
  isFreePreview: boolean;
  summary: string;
  takeaways: string[];
}

const TRAINING_CHAPTERS: TrainingChapter[] = [
  {
    id: 1,
    chapterLabel: "Introduction Video • Chapter 1",
    title: "Why Most Traders Lose & The Mechanical Edge",
    duration: "14:20",
    isFreePreview: true,
    summary:
      "Start with the Introduction Video to understand why emotional decision-making destroys consistency and how a rules-based mechanical framework removes guesswork.",
    takeaways: [
      "The 3 traps keeping retail traders stuck in breakeven cycles",
      "How institutional order flow differs from standard retail patterns",
      "Building a repeatable pre-market checklist",
    ],
  },
  {
    id: 2,
    chapterLabel: "Chapter 2",
    title: "Market Structure & High-Probability Liquidity Zones",
    duration: "18:45",
    isFreePreview: false,
    summary:
      "Learn how to map clean higher-timeframe bias, identify where liquidity rests, and avoid false breakouts during London and New York opens.",
    takeaways: [
      "Multi-timeframe structure mapping in under 10 minutes",
      "Spotting genuine liquidity sweeps vs. continuation moves",
      "Filtering out low-probability Asian session noise",
    ],
  },
  {
    id: 3,
    chapterLabel: "Chapter 3",
    title: "Precision Entry Triggers & Trade Execution",
    duration: "21:10",
    isFreePreview: false,
    summary:
      "Step-by-step walkthrough of exact entry confirmations, stop-loss placement, and managing active positions without panic.",
    takeaways: [
      "Exact confirmation rules before pressing buy or sell",
      "Objective stop-loss & take-profit placement",
      "Live chart breakdown on EUR/USD and XAU/USD",
    ],
  },
  {
    id: 4,
    chapterLabel: "Chapter 4",
    title: "Risk Management & Scaling Funded Accounts",
    duration: "16:30",
    isFreePreview: false,
    summary:
      "Protect your capital during drawdowns and structure your position sizing to pass prop firm evaluations and grow personal accounts.",
    takeaways: [
      "Fixed fractional risk rules that prevent blown accounts",
      "Managing winning streaks and drawdown recovery",
      "Your roadmap to consistent monthly payouts",
    ],
  },
];

const LEARNING_PILLARS = [
  {
    step: "01",
    icon: Target,
    title: "Mechanical Clarity",
    description:
      "Replace random indicator signals with an objective, step-by-step market framework you can apply every single day.",
  },
  {
    step: "02",
    icon: BarChart3,
    title: "Real Chart Execution",
    description:
      "Watch practical breakdowns on live market structure, liquidity sweeps, and clean risk-to-reward setups.",
  },
  {
    step: "03",
    icon: ShieldCheck,
    title: "Capital Protection",
    description:
      "Master position sizing and drawdown rules designed to keep your account safe while compounding steady gains.",
  },
];

const STORAGE_KEY = "te_free_training_verified_email";
const STORAGE_NAME_KEY = "te_free_training_verified_name";

export default function FreeTrainingPage() {
  const [selectedChapterId, setSelectedChapterId] = useState<number>(1);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);

  // Email + OTP verification state
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [pin, setPin] = useState("");
  const [isCodeSent, setIsCodeSent] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [verifiedEmail, setVerifiedEmail] = useState("");
  const [verifiedName, setVerifiedName] = useState("");
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  useEffect(() => {
    try {
      const savedEmail = localStorage.getItem(STORAGE_KEY);
      const savedName = localStorage.getItem(STORAGE_NAME_KEY);
      if (savedEmail) {
        setVerifiedEmail(savedEmail);
        setVerifiedName(savedName || "");
        setEmail(savedEmail);
        setIsUnlocked(true);
      }
    } catch {
      // Ignore storage access issues
    }
  }, []);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const timer = setTimeout(() => setResendTimer((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendTimer]);

  const activeChapter =
    TRAINING_CHAPTERS.find((ch) => ch.id === selectedChapterId) ||
    TRAINING_CHAPTERS[0];

  const canWatchActiveChapter = activeChapter.isFreePreview || isUnlocked;

  const isValidEmail = (value: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

  const handleSendCode = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isSendingCode) return;

    const trimmedFirst = firstName.trim();
    const trimmedLast = lastName.trim();
    const trimmedEmail = email.trim();

    if (!trimmedFirst || !trimmedLast) {
      toast.error("Please enter your first and last name.");
      return;
    }

    if (!isValidEmail(trimmedEmail)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setIsSendingCode(true);
    try {
      const res = await fetch("/api/auth/send-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmedEmail,
          firstName: trimmedFirst,
          lastName: trimmedLast,
        }),
      });
      const data = await res.json();

      if (data.success) {
        setIsCodeSent(true);
        setResendTimer(60);
        toast.success("6-digit verification code sent to your email.");
      } else {
        toast.error(data.message || "Failed to send verification code.");
      }
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setIsSendingCode(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isVerifying) return;

    const trimmedEmail = email.trim();
    const trimmedPin = pin.trim();

    if (trimmedPin.length !== 6) {
      toast.error("Please enter the 6-digit verification code.");
      return;
    }

    setIsVerifying(true);
    try {
      const res = await fetch("/api/auth/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail, pin: trimmedPin }),
      });
      const data = await res.json();

      if (data.success) {
        const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
        setIsUnlocked(true);
        setVerifiedEmail(trimmedEmail);
        setVerifiedName(fullName);
        setIsPlayingPreview(true);
        try {
          localStorage.setItem(STORAGE_KEY, trimmedEmail);
          if (fullName) localStorage.setItem(STORAGE_NAME_KEY, fullName);
        } catch {
          // Ignore storage access issues
        }
        toast.success("Access unlocked! Enjoy the full Free Training Series.");
      } else {
        toast.error(data.message || "Invalid or expired verification code.");
      }
    } catch {
      toast.error("Verification failed. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResetAccess = () => {
    setIsUnlocked(false);
    setIsCodeSent(false);
    setPin("");
    setVerifiedEmail("");
    setVerifiedName("");
    setIsPlayingPreview(false);
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(STORAGE_NAME_KEY);
    } catch {
      // Ignore storage access issues
    }
  };

  return (
    <section className="w-full relative flex flex-col items-center px-4 md:px-0 py-8 overflow-x-clip">
      <ToastContainer position="top-right" theme="dark" />

      {/* Subtle architectural dot backdrop + single clean top ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_65%_55%_at_50%_0%,#000_65%,transparent_100%)] opacity-60 -z-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[520px] h-72 bg-blue-600/20 rounded-full blur-[110px] -z-10"
      />

      {/* Top Hero Intro */}
      <Wrapper className="pt-4 pb-10 relative">
        <div className="max-w-3xl mx-auto text-center flex flex-col items-center">
          <SectionBadge title="Free Training Series" />
          <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-semibold tracking-tight mt-6 leading-[1.12] bg-gradient-to-b from-white via-white to-blue-100 bg-clip-text text-transparent">
            Master Mechanical Forex Trading{" "}
            <span className="bg-gradient-to-r from-blue-400 via-blue-500 to-sky-300 bg-clip-text text-transparent">
              Step-by-Step
            </span>
          </h1>
          <p className="text-muted-foreground mt-4 text-sm sm:text-base max-w-2xl leading-relaxed">
            Watch the Introduction Video on the left, then verify your email
            with a quick 6-digit OTP to unlock all chapters of the Trading Edge
            Free Training Series.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 mt-6 text-xs text-white/80">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10">
              <PlayCircle className="w-3.5 h-3.5 text-blue-400" />4 HD Chapters
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10">
              <Clock className="w-3.5 h-3.5 text-blue-400" />
              70+ Minutes Total
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-200">
              <Sparkles className="w-3.5 h-3.5 text-blue-400" />
              100% Free Access
            </span>
          </div>
        </div>
      </Wrapper>

      {/* Main Split Layout: Left Introduction Video + Right OTP Unlock & Chapters Curriculum */}
      <Wrapper className="py-4 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* LEFT COLUMN: Introduction Video Player & Chapter Overview */}
          <div className="lg:col-span-7 space-y-5">
            <div className="relative rounded-2xl p-[1px] bg-gradient-to-b from-blue-500/40 via-white/15 to-white/5 shadow-2xl shadow-blue-950/40">
              <BorderBeam
                size={240}
                duration={12}
                borderWidth={1.5}
                colorFrom="#3b82f6"
                colorTo="#ffffff"
              />
              <Card className="overflow-hidden rounded-[15px] border-0 bg-card/95 backdrop-blur-xl">
                <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-black/50">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                      {activeChapter.chapterLabel}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white/75 bg-white/[0.05] border border-white/10 px-2.5 py-0.5 rounded-full">
                    <Clock className="w-3 h-3 text-blue-400" />
                    {activeChapter.duration}
                  </span>
                </div>

                <div className="relative aspect-video w-full flex items-center justify-center bg-gradient-to-br from-background via-slate-950 to-blue-950/60 overflow-hidden">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.22),transparent_65%)]"
                  />

                  {canWatchActiveChapter ? (
                    isPlayingPreview ? (
                      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center p-6 text-center">
                        <div className="w-16 h-16 rounded-full bg-blue-500/20 border border-blue-400/50 flex items-center justify-center mb-4 shadow-[0_0_25px_rgba(59,130,246,0.35)]">
                          <PlayCircle className="w-9 h-9 text-blue-400" />
                        </div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-blue-400 mb-1.5">
                          Now Playing • {activeChapter.chapterLabel}
                        </span>
                        <h2 className="text-lg sm:text-xl font-semibold text-white max-w-lg">
                          {activeChapter.title}
                        </h2>
                        <p className="text-xs sm:text-sm text-muted-foreground mt-2">
                          {activeChapter.duration} • Trading Edge Free Training
                        </p>
                        <button
                          type="button"
                          onClick={() => setIsPlayingPreview(false)}
                          className="mt-5 text-xs text-white/70 hover:text-white underline cursor-pointer"
                        >
                          Back to Chapter Cover
                        </button>
                      </div>
                    ) : (
                      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center p-6 text-center">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white text-xs font-medium mb-4 backdrop-blur-md">
                          <Unlock className="w-3.5 h-3.5 text-blue-400" />
                          {activeChapter.isFreePreview
                            ? "Introduction Video • Free Preview"
                            : "Chapter Unlocked"}
                        </span>
                        <h2 className="text-xl sm:text-2xl font-semibold text-white max-w-lg mb-2">
                          {activeChapter.title}
                        </h2>
                        <p className="text-sm text-white/65 mb-6">
                          {activeChapter.duration} • HD Training Video
                        </p>
                        <Button
                          type="button"
                          onClick={() => setIsPlayingPreview(true)}
                          className="rounded-full bg-white text-slate-950 hover:bg-blue-50 font-semibold px-7 h-11 shadow-[0_0_28px_rgba(59,130,246,0.45)] hover:scale-[1.03] transition-all cursor-pointer"
                        >
                          <Play className="w-4 h-4 mr-2 fill-slate-950" />
                          Play{" "}
                          {activeChapter.id === 1
                            ? "Introduction Video"
                            : `Chapter ${activeChapter.id}`}
                        </Button>
                      </div>
                    )
                  ) : (
                    <div className="relative z-10 w-full h-full flex flex-col items-center justify-center p-6 text-center bg-black/75 backdrop-blur-sm">
                      <div className="w-14 h-14 rounded-full bg-blue-500/15 border border-blue-400/40 flex items-center justify-center mb-4">
                        <Lock className="w-6 h-6 text-blue-400" />
                      </div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-blue-400 mb-1.5">
                        {activeChapter.chapterLabel} Locked
                      </span>
                      <h2 className="text-lg sm:text-xl font-semibold text-white max-w-md mb-2">
                        {activeChapter.title}
                      </h2>
                      <p className="text-sm text-muted-foreground max-w-md mb-5">
                        Verify your email with a 6-digit OTP on the right to
                        unlock all chapters immediately.
                      </p>
                      <a
                        href="#unlock-panel"
                        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white px-5 py-2.5 text-sm font-semibold shadow-lg shadow-blue-600/25 transition-all"
                      >
                        <KeyRound className="w-4 h-4" />
                        Unlock Chapters
                      </a>
                    </div>
                  )}
                </div>
              </Card>
            </div>

            {/* Active Chapter Overview */}
            <Card className="p-5 sm:p-6 border-white/10 bg-card/80 backdrop-blur-md space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                  {activeChapter.chapterLabel}
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full border ${
                    canWatchActiveChapter
                      ? "bg-blue-500/15 text-blue-300 border-blue-500/30"
                      : "bg-white/[0.04] text-white/75 border-white/15"
                  }`}
                >
                  {canWatchActiveChapter ? (
                    <>
                      <Unlock className="w-3 h-3" /> Available Now
                    </>
                  ) : (
                    <>
                      <Lock className="w-3 h-3" /> OTP Required
                    </>
                  )}
                </span>
              </div>

              <div>
                <h3 className="text-xl font-semibold text-white">
                  {activeChapter.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  {activeChapter.summary}
                </p>
              </div>

              <div className="pt-3 border-t border-white/10">
                <p className="text-xs font-semibold uppercase tracking-wider text-white/60 mb-3">
                  Chapter Takeaways
                </p>
                <ul className="space-y-2">
                  {activeChapter.takeaways.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-sm text-white/90 rounded-lg bg-white/[0.03] border border-white/5 px-3.5 py-2.5"
                    >
                      <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          </div>

          {/* RIGHT COLUMN: Email + OTP Verification & Chapters Curriculum */}
          <div className="lg:col-span-5 space-y-6">
            {/* Email + OTP Unlock Card */}
            <Card
              id="unlock-panel"
              className="relative overflow-hidden p-5 sm:p-6 border-blue-500/35 bg-card/90 backdrop-blur-xl shadow-xl shadow-blue-950/30"
            >
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-blue-500 to-transparent"
              />

              {isUnlocked ? (
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-500/20 border border-blue-400/40 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-white">
                        Full Training Series Unlocked
                      </h3>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Verified for{" "}
                        <span className="text-white font-medium">
                          {verifiedName ? `${verifiedName} (${verifiedEmail})` : verifiedEmail}
                        </span>
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Your free training access is active. You can now watch the
                    full series.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetAccess}
                    className="text-xs font-medium text-blue-400 hover:underline cursor-pointer"
                  >
                    Use a different email address
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
                        <Mail className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-base font-semibold text-white">
                          Unlock All Training Chapters
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          Enter your details to get a 6-digit OTP
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/25 text-blue-300 shrink-0">
                      Step {isCodeSent ? "2" : "1"}/2
                    </span>
                  </div>

                  {!isCodeSent ? (
                    <form onSubmit={handleSendCode} className="space-y-3.5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <Label
                            htmlFor="ft-first-name"
                            className="text-xs font-medium text-white/85"
                          >
                            First Name
                          </Label>
                          <div className="relative">
                            <User className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <Input
                              id="ft-first-name"
                              type="text"
                              placeholder="First name"
                              value={firstName}
                              onChange={(e) => setFirstName(e.target.value)}
                              className="bg-background/80 border-white/15 text-white placeholder:text-muted-foreground focus-visible:ring-blue-500 h-10 pl-8"
                              required
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <Label
                            htmlFor="ft-last-name"
                            className="text-xs font-medium text-white/85"
                          >
                            Last Name
                          </Label>
                          <div className="relative">
                            <User className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <Input
                              id="ft-last-name"
                              type="text"
                              placeholder="Last name"
                              value={lastName}
                              onChange={(e) => setLastName(e.target.value)}
                              className="bg-background/80 border-white/15 text-white placeholder:text-muted-foreground focus-visible:ring-blue-500 h-10 pl-8"
                              required
                            />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <Label
                          htmlFor="ft-email"
                          className="text-xs font-medium text-white/85"
                        >
                          Email Address
                        </Label>
                        <div className="relative">
                          <Mail className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <Input
                            id="ft-email"
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="bg-background/80 border-white/15 text-white placeholder:text-muted-foreground focus-visible:ring-blue-500 h-10 pl-8"
                            required
                          />
                        </div>
                      </div>

                      <Button
                        type="submit"
                        disabled={isSendingCode}
                        className="w-full h-10 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-semibold shadow-lg shadow-blue-600/25 cursor-pointer"
                      >
                        {isSendingCode ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Sending OTP...
                          </>
                        ) : (
                          <>
                            Send Free Access Code
                            <ArrowRight className="w-4 h-4 ml-2" />
                          </>
                        )}
                      </Button>
                    </form>
                  ) : (
                    <form onSubmit={handleVerifyCode} className="space-y-3">
                      <div className="rounded-lg bg-blue-500/10 border border-blue-500/30 px-3 py-2 text-xs text-blue-200 flex items-center justify-between gap-2">
                        <span className="truncate">
                          Code sent to{" "}
                          <strong className="text-white">{email}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setIsCodeSent(false);
                            setPin("");
                          }}
                          className="text-blue-400 font-semibold hover:underline shrink-0 cursor-pointer"
                        >
                          Change
                        </button>
                      </div>

                      <div className="space-y-1.5">
                        <Label
                          htmlFor="ft-otp"
                          className="text-xs font-medium text-white/85"
                        >
                          6-Digit Verification Code
                        </Label>
                        <Input
                          id="ft-otp"
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          placeholder="Enter 6-digit OTP"
                          value={pin}
                          onChange={(e) =>
                            setPin(e.target.value.replace(/\D/g, ""))
                          }
                          className="bg-background/80 border-white/15 text-white tracking-widest text-center font-semibold placeholder:tracking-normal placeholder:font-normal h-10"
                          required
                        />
                      </div>

                      <Button
                        type="submit"
                        disabled={isVerifying || pin.length !== 6}
                        className="w-full h-10 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-semibold shadow-lg shadow-blue-600/25 cursor-pointer"
                      >
                        {isVerifying ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Verifying...
                          </>
                        ) : (
                          <>
                            <Unlock className="w-4 h-4 mr-2" />
                            Verify &amp; Unlock Chapters
                          </>
                        )}
                      </Button>

                      <div className="text-center">
                        <button
                          type="button"
                          disabled={resendTimer > 0 || isSendingCode}
                          onClick={() => handleSendCode()}
                          className="text-xs text-muted-foreground hover:text-white disabled:opacity-50 cursor-pointer"
                        >
                          {resendTimer > 0
                            ? `Resend code in ${resendTimer}s`
                            : "Didn't receive it? Resend OTP"}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </Card>

            {/* Right-Column Replacement Card: What's Included in Free Access */}
            <Card className="overflow-hidden border-white/10 bg-card/80 backdrop-blur-md">
              <div className="px-5 py-4 border-b border-white/10 bg-black/30 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    Included With Free Access
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Everything unlocked after email verification
                  </p>
                </div>
                <span className="text-xs font-semibold text-blue-300 bg-blue-500/15 border border-blue-500/30 px-2.5 py-0.5 rounded-full">
                  {isUnlocked ? "Unlocked" : "Free"}
                </span>
              </div>

              <div className="p-5 space-y-3">
                {[
                  {
                    icon: PlayCircle,
                    title: "Mechanical Trading Framework",
                    desc: "Learn the exact rules-based approach used to remove emotional guesswork.",
                  },
                  {
                    icon: BarChart3,
                    title: "Live Chart Breakdowns",
                    desc: "Real market structure, liquidity sweeps, and execution examples.",
                  },
                  {
                    icon: ShieldCheck,
                    title: "Risk & Prop-Firm Rules",
                    desc: "Position sizing and drawdown protection built for consistent payouts.",
                  },
                  {
                    icon: Sparkles,
                    title: "Instant Lifetime Replay",
                    desc: "Revisit the full free training anytime using your verified email.",
                  },
                ].map((benefit) => {
                  const BenefitIcon = benefit.icon;
                  return (
                    <div
                      key={benefit.title}
                      className="flex items-start gap-3 rounded-xl bg-white/[0.03] border border-white/5 p-3"
                    >
                      <div className="w-8 h-8 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0 mt-0.5">
                        <BenefitIcon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white">
                          {benefit.title}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                          {benefit.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      </Wrapper>

      {/* Structured Training Pillars */}
      <Wrapper className="py-14 relative">
        <div className="max-w-md mx-auto text-center mb-10">
          <SectionBadge title="Curriculum Focus" />
          <h2 className="text-2xl lg:text-3xl font-semibold text-white mt-6">
            What You Will Master
          </h2>
          <p className="text-muted-foreground mt-3 text-sm sm:text-base">
            Built to take you from uncertain entries to structured, repeatable
            execution.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {LEARNING_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.title}
                className="relative overflow-hidden p-6 border-white/10 bg-card/80 backdrop-blur-md hover:border-blue-500/50 hover:-translate-y-0.5 transition-all duration-300"
              >
                <span className="absolute top-4 right-5 text-2xl font-bold text-white/[0.06] select-none">
                  {item.step}
                </span>
                <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400 mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  {item.description}
                </p>
              </Card>
            );
          })}
        </div>
      </Wrapper>

      {/* Call-to-Action Block */}
      <Wrapper className="py-10 pb-16 relative">
        <Card className="relative overflow-hidden p-8 sm:p-10 border-blue-500/40 bg-gradient-to-br from-blue-950/60 via-card to-black shadow-2xl shadow-blue-950/30">
          <BorderBeam
            size={220}
            duration={16}
            borderWidth={1.5}
            colorFrom="#3b82f6"
            colorTo="#93c5fd"
          />
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <SectionBadge title="Next Step" />
              <h2 className="text-2xl sm:text-3xl font-semibold text-white mt-4">
                Join the Complete Trading Edge Program
              </h2>
              <p className="mt-2 text-sm sm:text-base text-muted-foreground">
                Unlock 180+ training videos, Trading Edge Flix, daily market
                outlooks, live Q&amp;A calls, and our private trading community.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/checkout"
                className="inline-flex items-center gap-2 rounded-md bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white px-5 py-2.5 text-sm font-semibold shadow-lg shadow-blue-600/25 transition-all"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/#pricing"
                className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-white text-slate-950 hover:bg-blue-50 px-5 py-2.5 text-sm font-semibold transition-colors"
              >
                View Pricing
              </Link>
            </div>
          </div>
        </Card>
      </Wrapper>
    </section>
  );
}
