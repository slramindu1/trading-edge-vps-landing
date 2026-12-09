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
  Target,
  Unlock,
} from "lucide-react";
import { Wrapper } from "@/components";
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
    icon: Target,
    title: "Mechanical Clarity",
    description:
      "Replace random indicator signals with an objective, step-by-step market framework you can apply every single day.",
  },
  {
    icon: BarChart3,
    title: "Real Chart Execution",
    description:
      "Watch practical breakdowns on live market structure, liquidity sweeps, and clean risk-to-reward setups.",
  },
  {
    icon: ShieldCheck,
    title: "Capital Protection",
    description:
      "Master position sizing and drawdown rules designed to keep your account safe while compounding steady gains.",
  },
];

const STORAGE_KEY = "te_free_training_verified_email";

export default function FreeTrainingPage() {
  const [selectedChapterId, setSelectedChapterId] = useState<number>(1);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);

  // Email + OTP verification state
  const [email, setEmail] = useState("");
  const [pin, setPin] = useState("");
  const [isCodeSent, setIsCodeSent] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [verifiedEmail, setVerifiedEmail] = useState("");
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  useEffect(() => {
    try {
      const savedEmail = localStorage.getItem(STORAGE_KEY);
      if (savedEmail) {
        setVerifiedEmail(savedEmail);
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

    const trimmedEmail = email.trim();
    if (!isValidEmail(trimmedEmail)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setIsSendingCode(true);
    try {
      const res = await fetch("/api/auth/send-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail }),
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
        setIsUnlocked(true);
        setVerifiedEmail(trimmedEmail);
        setIsPlayingPreview(true);
        try {
          localStorage.setItem(STORAGE_KEY, trimmedEmail);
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
    setIsPlayingPreview(false);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access issues
    }
  };

  return (
    <section className="w-full relative flex flex-col items-center px-4 md:px-0 py-8 overflow-x-clip">
      <ToastContainer position="top-right" theme="dark" />

      {/* Top Hero Intro */}
      <Wrapper className="pt-4 pb-8 relative">
        <div className="hidden md:block absolute -top-1/4 -left-1/3 w-72 h-72 bg-indigo-500 rounded-full blur-[10rem] -z-10" />
        <div className="hidden md:block absolute top-0 -right-1/3 w-72 h-72 bg-blue-500 rounded-full blur-[10rem] -z-10" />

        <div className="max-w-3xl mx-auto text-center flex flex-col items-center">
          <SectionBadge title="Free Training Series" />
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-white mt-6 tracking-tight">
            Master Mechanical Forex Trading{" "}
            <span className="text-primary">Step-by-Step</span>
          </h1>
          <p className="text-muted-foreground mt-4 text-sm sm:text-base max-w-2xl">
            Watch the Introduction Video on the left, then verify your email
            with a quick 6-digit OTP to unlock all chapters of the Trading Edge
            Free Training Series.
          </p>
        </div>
      </Wrapper>

      {/* Main Split Layout: Left Introduction Video + Right OTP Unlock & Chapters Curriculum */}
      <Wrapper className="py-4 relative">
        <div className="hidden md:block absolute bottom-0 -left-1/3 w-72 h-72 bg-indigo-600 rounded-full blur-[10rem] -z-10" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* LEFT COLUMN: Introduction Video Player & Chapter Overview */}
          <div className="lg:col-span-7 space-y-5">
            <Card className="overflow-hidden border-neutral-700 bg-card">
              <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-background/60">
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                  {activeChapter.chapterLabel}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock className="w-3.5 h-3.5 text-primary" />
                  {activeChapter.duration}
                </span>
              </div>

              <div className="relative aspect-video w-full flex items-center justify-center bg-gradient-to-br from-background via-slate-950 to-blue-950/60">
                {canWatchActiveChapter ? (
                  isPlayingPreview ? (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                      <div className="w-16 h-16 rounded-full bg-primary/20 border border-primary/50 flex items-center justify-center mb-4">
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
                        className="mt-5 text-xs text-muted-foreground hover:text-white underline cursor-pointer"
                      >
                        Back to Chapter Cover
                      </button>
                    </div>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/15 border border-primary/30 text-blue-300 text-xs font-medium mb-4">
                        <Unlock className="w-3.5 h-3.5" />
                        {activeChapter.isFreePreview
                          ? "Introduction Video • Free Preview"
                          : "Chapter Unlocked"}
                      </span>
                      <h2 className="text-xl sm:text-2xl font-semibold text-white max-w-lg mb-2">
                        {activeChapter.title}
                      </h2>
                      <p className="text-sm text-muted-foreground mb-6">
                        {activeChapter.duration} • HD Training Video
                      </p>
                      <Button
                        type="button"
                        onClick={() => setIsPlayingPreview(true)}
                        className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-6 h-11 cursor-pointer"
                      >
                        <Play className="w-4 h-4 mr-2 fill-current" />
                        Play{" "}
                        {activeChapter.id === 1
                          ? "Introduction Video"
                          : `Chapter ${activeChapter.id}`}
                      </Button>
                    </div>
                  )
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-black/80">
                    <div className="w-14 h-14 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center mb-4">
                      <Lock className="w-6 h-6 text-blue-400" />
                    </div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-blue-400 mb-1.5">
                      {activeChapter.chapterLabel} Locked
                    </span>
                    <h2 className="text-lg sm:text-xl font-semibold text-white max-w-md mb-2">
                      {activeChapter.title}
                    </h2>
                    <p className="text-sm text-muted-foreground max-w-md mb-5">
                      Verify your email with a 6-digit OTP on the right to unlock
                      all chapters immediately.
                    </p>
                    <a
                      href="#unlock-panel"
                      className="inline-flex items-center gap-2 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2.5 text-sm font-medium transition-colors"
                    >
                      <KeyRound className="w-4 h-4" />
                      Unlock Chapters
                    </a>
                  </div>
                )}
              </div>
            </Card>

            {/* Active Chapter Overview */}
            <Card className="p-5 sm:p-6 border-neutral-700 bg-card space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                  {activeChapter.chapterLabel}
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-md border ${
                    canWatchActiveChapter
                      ? "bg-primary/15 text-blue-300 border-primary/30"
                      : "bg-background text-muted-foreground border-border"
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

              <div className="pt-3 border-t border-border">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2.5">
                  Chapter Takeaways
                </p>
                <ul className="space-y-2">
                  {activeChapter.takeaways.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-sm text-foreground/90"
                    >
                      <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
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
              className="p-5 sm:p-6 border-2 border-primary/60 bg-card"
            >
              {isUnlocked ? (
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-white">
                        Full Training Series Unlocked
                      </h3>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Verified for{" "}
                        <span className="text-white font-medium">
                          {verifiedEmail}
                        </span>
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    All chapters are unlocked. Select any chapter below to
                    watch.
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
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center text-blue-400 shrink-0">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-white">
                        Unlock All Training Chapters
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Verify your email via 6-digit OTP
                      </p>
                    </div>
                  </div>

                  {!isCodeSent ? (
                    <form onSubmit={handleSendCode} className="space-y-3">
                      <div className="space-y-1.5">
                        <Label
                          htmlFor="ft-email"
                          className="text-xs font-medium text-foreground"
                        >
                          Email Address
                        </Label>
                        <Input
                          id="ft-email"
                          type="email"
                          placeholder="you@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="bg-background border-border text-white placeholder:text-muted-foreground"
                          required
                        />
                      </div>
                      <Button
                        type="submit"
                        disabled={isSendingCode}
                        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold cursor-pointer"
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
                      <div className="rounded-md bg-primary/10 border border-primary/30 px-3 py-2 text-xs text-blue-200 flex items-center justify-between gap-2">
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
                          className="text-xs font-medium text-foreground"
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
                          className="bg-background border-border text-white tracking-widest text-center font-semibold placeholder:tracking-normal placeholder:font-normal"
                          required
                        />
                      </div>

                      <Button
                        type="submit"
                        disabled={isVerifying || pin.length !== 6}
                        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold cursor-pointer"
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

            {/* Training Series Curriculum — Chapter Names Listed Clearly */}
            <Card className="overflow-hidden border-neutral-700 bg-card">
              <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-background/50">
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    Training Series Curriculum
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    4 Chapters • 70 mins total
                  </p>
                </div>
                <span className="text-xs font-semibold text-blue-300 bg-primary/15 border border-primary/30 px-2.5 py-0.5 rounded-md">
                  {isUnlocked ? "4/4 Unlocked" : "1/4 Free"}
                </span>
              </div>

              <div className="divide-y divide-border">
                {TRAINING_CHAPTERS.map((chapter) => {
                  const isSelected = chapter.id === activeChapter.id;
                  const unlocked = chapter.isFreePreview || isUnlocked;

                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      onClick={() => {
                        setSelectedChapterId(chapter.id);
                        setIsPlayingPreview(false);
                      }}
                      className={`w-full text-left px-5 py-4 flex items-start gap-3.5 transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-primary/15 border-l-4 border-l-primary"
                          : "hover:bg-background/40"
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold border ${
                          isSelected
                            ? "bg-primary text-primary-foreground border-primary"
                            : unlocked
                            ? "bg-primary/15 text-blue-400 border-primary/30"
                            : "bg-background text-muted-foreground border-border"
                        }`}
                      >
                        {unlocked ? (
                          <Play className="w-3.5 h-3.5 fill-current" />
                        ) : (
                          <Lock className="w-3.5 h-3.5" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-400">
                            {chapter.chapterLabel}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {chapter.duration}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-white mt-0.5 leading-snug">
                          {chapter.title}
                        </p>
                        <span className="inline-block mt-1 text-[11px] text-muted-foreground">
                          {chapter.isFreePreview
                            ? "Free Preview"
                            : isUnlocked
                            ? "Unlocked"
                            : "Verify email to unlock"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      </Wrapper>

      {/* Structured Training Pillars */}
      <Wrapper className="py-12 relative">
        <div className="hidden md:block absolute top-0 -right-1/3 w-72 h-72 bg-blue-500 rounded-full blur-[10rem] -z-10" />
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
                className="p-6 border-neutral-700 bg-card hover:border-primary/60 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center text-blue-400 mb-4">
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
        <div className="hidden md:block absolute top-0 -left-1/3 w-72 h-72 bg-blue-500 rounded-full blur-[10rem] -z-10" />
        <Card className="p-8 sm:p-10 border-2 border-primary/50 bg-card">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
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
                className="inline-flex items-center gap-2 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2.5 text-sm font-medium transition-colors"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/#pricing"
                className="inline-flex items-center gap-2 rounded-md border border-border bg-foreground text-background hover:bg-foreground/90 px-5 py-2.5 text-sm font-medium transition-colors"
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
