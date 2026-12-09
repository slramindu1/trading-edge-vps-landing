"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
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
import { FreeTrainingVideoPlayer } from "@/components/free-training/video-player";
import { BorderBeam } from "@/components/ui/border-beam";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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

interface IntroVideoData {
  id: string;
  title: string;
  description: string | null;
  videoUrl: string;
  thumbnailUrl: string | null;
  duration: string | null;
}

export default function FreeTrainingPage() {
  const router = useRouter();
  const [selectedChapterId] = useState<number>(1);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [introVideo, setIntroVideo] = useState<IntroVideoData | null>(null);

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
    fetch("/api/free-training/videos?introOnly=true", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data?.introVideo) {
          setIntroVideo(data.introVideo);
        }
      })
      .catch(() => {
        // Fallback to static preview metadata
      });

    try {
      const savedEmail = localStorage.getItem(STORAGE_KEY);
      const savedName = localStorage.getItem(STORAGE_NAME_KEY);
      if (savedEmail) {
        fetch(`/api/free-training/videos?email=${encodeURIComponent(savedEmail)}`, {
          cache: "no-store",
        })
          .then((res) => res.json())
          .then((data) => {
            if (data?.authorized) {
              setVerifiedEmail(savedEmail);
              setVerifiedName(savedName || "");
              setEmail(savedEmail);
              setIsUnlocked(true);
            } else {
              localStorage.removeItem(STORAGE_KEY);
              localStorage.removeItem(STORAGE_NAME_KEY);
              localStorage.removeItem("te_free_training_access_token");
            }
          })
          .catch(() => {
            // Keep locked if check fails
          });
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
      const res = await fetch("/api/free-training/request-access", {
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
        toast.success("Access link & 6-digit OTP sent to your email!");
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
        try {
          localStorage.setItem(STORAGE_KEY, trimmedEmail);
          if (fullName) localStorage.setItem(STORAGE_NAME_KEY, fullName);
        } catch {
          // Ignore storage access issues
        }
        toast.success("Access unlocked! Opening Video Gallery...");
        router.push(
          `/free-training/videos?email=${encodeURIComponent(trimmedEmail)}`
        );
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
    <>
      <ToastContainer
        position="top-right"
        theme="light"
        style={{ zIndex: 9999, top: "4.25rem" }}
      />
      <section className="w-full relative isolate overflow-x-clip flex flex-col items-center px-4 md:px-0 py-8 bg-white text-slate-900">

      {/* Subtle architectural dot backdrop + clean top blue ambient glow on white */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_65%_55%_at_50%_0%,#000_65%,transparent_100%)] opacity-70 -z-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[540px] h-72 bg-blue-100/90 rounded-full blur-[100px] -z-10"
      />

      {/* Top Hero Intro */}
      <Wrapper className="pt-4 pb-10 relative">
        <div className="max-w-3xl mx-auto text-center flex flex-col items-center">
          <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold uppercase tracking-wider">
            Free Training Series
          </span>
          <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-bold tracking-tight mt-5 leading-[1.12] text-slate-950">
            Master Mechanical Forex Trading{" "}
            <span className="bg-gradient-to-r from-blue-600 to-blue-500 bg-clip-text text-transparent">
              Step-by-Step
            </span>
          </h1>
          <p className="text-slate-600 mt-4 text-sm sm:text-base max-w-2xl leading-relaxed">
            Watch the Introduction Video on the left, then verify your email
            with a quick 6-digit OTP to unlock all chapters of the Trading Edge
            Free Training Series.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 mt-6 text-xs">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-medium">
              <PlayCircle className="w-3.5 h-3.5 text-blue-600" />4 HD Chapters
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-medium">
              <Clock className="w-3.5 h-3.5 text-blue-600" />
              70+ Minutes Total
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              100% Free Access
            </span>
          </div>
        </div>
      </Wrapper>

      {/* Main Split Layout: Left Introduction Video + Right OTP Unlock & Included Card */}
      <Wrapper className="py-4 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* LEFT COLUMN: Introduction Video Player & Chapter Overview */}
          <div className="lg:col-span-7 space-y-5">
            <div className="relative rounded-2xl p-[1px] bg-gradient-to-b from-blue-300/80 via-slate-200 to-slate-200 shadow-xl shadow-slate-200/70">
              <BorderBeam
                size={240}
                duration={12}
                borderWidth={1.5}
                colorFrom="#2563eb"
                colorTo="#93c5fd"
              />
              <Card className="overflow-hidden rounded-[15px] border-0 bg-white text-slate-900">
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-slate-50/80">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                      {activeChapter.chapterLabel}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 px-2.5 py-0.5 rounded-full">
                    <Clock className="w-3 h-3 text-blue-600" />
                    {introVideo?.duration || activeChapter.duration}
                  </span>
                </div>

                <div className="relative aspect-video w-full flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-950 to-blue-950 overflow-hidden">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.22),transparent_65%)]"
                  />

                  {isPlayingPreview && introVideo?.videoUrl ? (
                    <div className="relative z-10 w-full h-full">
                      <FreeTrainingVideoPlayer
                        videoUrl={introVideo.videoUrl}
                        title={introVideo.title}
                        thumbnailUrl={introVideo.thumbnailUrl}
                        autoplay
                      />
                    </div>
                  ) : isPlayingPreview ? (
                    <div className="relative z-10 w-full h-full flex flex-col items-center justify-center p-6 text-center">
                      <div className="w-16 h-16 rounded-full bg-blue-500/20 border border-blue-400/50 flex items-center justify-center mb-4 shadow-[0_0_25px_rgba(59,130,246,0.35)]">
                        <PlayCircle className="w-9 h-9 text-blue-400" />
                      </div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-blue-400 mb-1.5">
                        Now Playing • {activeChapter.chapterLabel}
                      </span>
                      <h2 className="text-lg sm:text-xl font-semibold text-white max-w-lg">
                        {introVideo?.title || activeChapter.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-300 mt-2">
                        {introVideo?.duration || activeChapter.duration} • Trading Edge Free Training
                      </p>
                      <button
                        type="button"
                        onClick={() => setIsPlayingPreview(false)}
                        className="mt-5 text-xs text-slate-300 hover:text-white underline cursor-pointer"
                      >
                        Back to Chapter Cover
                      </button>
                    </div>
                  ) : (
                    <div className="relative z-10 w-full h-full flex flex-col items-center justify-center p-6 text-center">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white text-xs font-medium mb-4 backdrop-blur-md">
                        <Unlock className="w-3.5 h-3.5 text-blue-400" />
                        Introduction Video • Free Preview
                      </span>
                      <h2 className="text-xl sm:text-2xl font-semibold text-white max-w-lg mb-2">
                        {introVideo?.title || activeChapter.title}
                      </h2>
                      <p className="text-sm text-slate-300 mb-6">
                        {introVideo?.duration || activeChapter.duration} • HD Training Video
                      </p>
                      <Button
                        type="button"
                        onClick={() => setIsPlayingPreview(true)}
                        className="rounded-full bg-blue-600 hover:bg-blue-700 text-white font-semibold px-7 h-11 shadow-[0_0_28px_rgba(37,99,235,0.5)] hover:scale-[1.03] transition-all cursor-pointer"
                      >
                        <Play className="w-4 h-4 mr-2 fill-white" />
                        Play Introduction Video
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            </div>

            {/* Active Chapter Overview */}
            <Card className="p-5 sm:p-6 border-slate-200 bg-white text-slate-900 space-y-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                  {activeChapter.chapterLabel}
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full border ${
                    canWatchActiveChapter
                      ? "bg-blue-50 text-blue-700 border-blue-200"
                      : "bg-slate-100 text-slate-700 border-slate-200"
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
                <h3 className="text-xl font-bold text-slate-950">
                  {activeChapter.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {activeChapter.summary}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                  Chapter Takeaways
                </p>
                <ul className="space-y-2">
                  {activeChapter.takeaways.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-sm text-slate-700 rounded-lg bg-slate-50 border border-slate-200/80 px-3.5 py-2.5"
                    >
                      <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          </div>

          {/* RIGHT COLUMN: Email + OTP Verification & Included With Free Access */}
          <div className="lg:col-span-5 space-y-6">
            {/* Email + OTP Unlock Card */}
            <Card
              id="unlock-panel"
              className="relative overflow-hidden p-5 sm:p-6 border-blue-200 bg-white text-slate-900 shadow-xl shadow-blue-600/5"
            >
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-blue-600 via-blue-400 to-blue-600"
              />

              {isUnlocked ? (
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-950">
                        Full Training Series Unlocked
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Verified for{" "}
                        <span className="text-slate-900 font-semibold">
                          {verifiedName
                            ? `${verifiedName} (${verifiedEmail})`
                            : verifiedEmail}
                        </span>
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600">
                    Your free training access is active. Open the full Video
                    Gallery below.
                  </p>
                  <Link
                    href={`/free-training/videos?email=${encodeURIComponent(verifiedEmail)}`}
                    className="inline-flex items-center justify-center gap-2 w-full rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 text-sm transition-colors shadow-md shadow-blue-600/20"
                  >
                    <PlayCircle className="w-4 h-4" />
                    Open Video Gallery
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={handleResetAccess}
                    className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                  >
                    Use a different email address
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0">
                        <Mail className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-slate-950">
                          Unlock All Training Chapters
                        </h3>
                        <p className="text-xs text-slate-500">
                          Enter your details to get a 6-digit OTP
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 shrink-0">
                      Step {isCodeSent ? "2" : "1"}/2
                    </span>
                  </div>

                  {!isCodeSent ? (
                    <form onSubmit={handleSendCode} className="space-y-3.5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <Label
                            htmlFor="ft-first-name"
                            className="text-xs font-semibold text-slate-700"
                          >
                            First Name
                          </Label>
                          <div className="relative">
                            <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <Input
                              id="ft-first-name"
                              type="text"
                              placeholder="First name"
                              value={firstName}
                              onChange={(e) => setFirstName(e.target.value)}
                              className="bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus-visible:ring-blue-600 h-10 pl-8"
                              required
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <Label
                            htmlFor="ft-last-name"
                            className="text-xs font-semibold text-slate-700"
                          >
                            Last Name
                          </Label>
                          <div className="relative">
                            <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <Input
                              id="ft-last-name"
                              type="text"
                              placeholder="Last name"
                              value={lastName}
                              onChange={(e) => setLastName(e.target.value)}
                              className="bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus-visible:ring-blue-600 h-10 pl-8"
                              required
                            />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <Label
                          htmlFor="ft-email"
                          className="text-xs font-semibold text-slate-700"
                        >
                          Email Address
                        </Label>
                        <div className="relative">
                          <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <Input
                            id="ft-email"
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus-visible:ring-blue-600 h-10 pl-8"
                            required
                          />
                        </div>
                      </div>

                      <Button
                        type="submit"
                        disabled={isSendingCode}
                        className="w-full h-10 bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-md shadow-blue-600/20 cursor-pointer"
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
                      <div className="rounded-lg bg-blue-50 border border-blue-200 px-3 py-2 text-xs text-blue-900 flex items-center justify-between gap-2">
                        <span className="truncate">
                          Code sent to{" "}
                          <strong className="text-slate-950">{email}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setIsCodeSent(false);
                            setPin("");
                          }}
                          className="text-blue-600 font-semibold hover:underline shrink-0 cursor-pointer"
                        >
                          Change
                        </button>
                      </div>

                      <div className="space-y-1.5">
                        <Label
                          htmlFor="ft-otp"
                          className="text-xs font-semibold text-slate-700"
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
                          className="bg-slate-50 border-slate-200 text-slate-900 tracking-widest text-center font-semibold placeholder:tracking-normal placeholder:font-normal placeholder:text-slate-400 focus-visible:ring-blue-600 h-10"
                          required
                        />
                      </div>

                      <Button
                        type="submit"
                        disabled={isVerifying || pin.length !== 6}
                        className="w-full h-10 bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-md shadow-blue-600/20 cursor-pointer"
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
                          className="text-xs text-slate-600 hover:text-blue-600 disabled:opacity-50 cursor-pointer"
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

            {/* Right-Column Card: Included With Free Access */}
            <Card className="overflow-hidden border-slate-200 bg-white text-slate-900 shadow-sm">
              <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-950">
                    Included With Free Access
                  </h3>
                  <p className="text-xs text-slate-500">
                    Everything unlocked after email verification
                  </p>
                </div>
                <span className="text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full">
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
                      className="flex items-start gap-3 rounded-xl bg-slate-50 border border-slate-200/80 p-3"
                    >
                      <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0 mt-0.5">
                        <BenefitIcon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900">
                          {benefit.title}
                        </p>
                        <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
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
          <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold uppercase tracking-wider">
            Curriculum Focus
          </span>
          <h2 className="text-2xl lg:text-3xl font-bold text-slate-950 mt-4">
            What You Will Master
          </h2>
          <p className="text-slate-600 mt-3 text-sm sm:text-base">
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
                className="relative overflow-hidden p-6 border-slate-200 bg-white text-slate-900 hover:border-blue-300 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 shadow-sm"
              >
                <span className="absolute top-4 right-5 text-2xl font-bold text-slate-900/[0.06] select-none">
                  {item.step}
                </span>
                <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-950">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </Card>
            );
          })}
        </div>
      </Wrapper>

      {/* Call-to-Action Block */}
      <Wrapper className="py-10 pb-16 relative">
        <Card className="relative overflow-hidden p-8 sm:p-10 border-blue-200 bg-slate-50/80 text-slate-900 shadow-lg shadow-slate-200/60">
          <BorderBeam
            size={220}
            duration={16}
            borderWidth={1.5}
            colorFrom="#2563eb"
            colorTo="#93c5fd"
          />
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <span className="inline-block px-3 py-1 rounded-md bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold uppercase tracking-wider mb-3">
                Next Step
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-950">
                Join the Complete Trading Edge Program
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600">
                Unlock 180+ training videos, Trading Edge Flix, daily market
                outlooks, live Q&amp;A calls, and our private trading community.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/checkout"
                className="inline-flex items-center gap-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 text-sm font-semibold shadow-md shadow-blue-600/20 transition-all"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/#pricing"
                className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-slate-900 px-5 py-2.5 text-sm font-semibold transition-colors"
              >
                View Pricing
              </Link>
            </div>
          </div>
        </Card>
      </Wrapper>
    </section>
    </>
  );
}
