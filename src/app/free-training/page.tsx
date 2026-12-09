"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  KeyRound,
  Lock,
  Mail,
  Play,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Target,
  Unlock,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

interface TrainingEpisode {
  id: number;
  title: string;
  duration: string;
  isFreePreview: boolean;
  summary: string;
  takeaways: string[];
}

const TRAINING_EPISODES: TrainingEpisode[] = [
  {
    id: 1,
    title: "Why Most Traders Lose & The Mechanical Edge",
    duration: "14:20",
    isFreePreview: true,
    summary:
      "Understand why emotional decision-making destroys consistency and how a rules-based mechanical framework removes guesswork from every session.",
    takeaways: [
      "The 3 traps keeping retail traders stuck in breakeven cycles",
      "How institutional order flow differs from standard retail patterns",
      "Building a repeatable pre-market checklist",
    ],
  },
  {
    id: 2,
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
  const [selectedEpisodeId, setSelectedEpisodeId] = useState<number>(1);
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

  // Restore unlock state for returning visitors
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

  const activeEpisode =
    TRAINING_EPISODES.find((ep) => ep.id === selectedEpisodeId) ||
    TRAINING_EPISODES[0];

  const canWatchActiveEpisode = activeEpisode.isFreePreview || isUnlocked;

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
    <div className="bg-white text-slate-900">
      <ToastContainer position="top-right" theme="light" />

      {/* Top Hero Header */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-blue-50/80 via-white to-white pt-10 pb-10 sm:pt-14 sm:pb-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold tracking-wide uppercase mb-4">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span>Free Training Series • 4 Step-by-Step Lessons</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-950 leading-[1.15]">
              Learn Mechanical Forex Trading{" "}
              <span className="text-blue-600">Without the Guesswork</span>
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              Watch Lesson 1 right away, then verify your email with a quick
              one-time code to unlock the complete 4-part Trading Edge training
              series for free.
            </p>
          </div>
        </div>
      </section>

      {/* Main Split Course Layout: Video Player Left + Lead Capture & Episode List Right */}
      <section className="max-w-7xl mx-auto px-4 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: Video Player + Episode Details */}
          <div className="lg:col-span-7 space-y-6">
            {/* Video Player / Preview Container */}
            <div className="rounded-2xl border border-slate-200 bg-slate-950 overflow-hidden shadow-xl shadow-blue-950/5">
              <div className="relative aspect-video w-full flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-950 to-blue-950">
                {canWatchActiveEpisode ? (
                  isPlayingPreview ? (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white bg-gradient-to-br from-slate-900 via-blue-950/90 to-slate-950">
                      <div className="w-16 h-16 rounded-full bg-blue-600/20 border border-blue-400/40 flex items-center justify-center mb-4">
                        <PlayCircle className="w-9 h-9 text-blue-400" />
                      </div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-blue-300 mb-2">
                        Now Playing • Episode {activeEpisode.id}
                      </span>
                      <h3 className="text-lg sm:text-xl font-bold max-w-lg">
                        {activeEpisode.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-md">
                        Duration: {activeEpisode.duration} • Trading Edge Free
                        Training Series
                      </p>
                      <button
                        type="button"
                        onClick={() => setIsPlayingPreview(false)}
                        className="mt-5 text-xs text-slate-300 hover:text-white underline cursor-pointer"
                      >
                        Show Lesson Cover
                      </button>
                    </div>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-600/20 border border-blue-400/30 text-blue-300 text-xs font-medium mb-4">
                        <Unlock className="w-3.5 h-3.5" />
                        {activeEpisode.isFreePreview
                          ? "Free Preview Ready"
                          : "Unlocked Lesson"}
                      </span>
                      <h3 className="text-xl sm:text-2xl font-bold max-w-lg mb-2">
                        Episode {activeEpisode.id}: {activeEpisode.title}
                      </h3>
                      <p className="text-sm text-slate-300 mb-6">
                        {activeEpisode.duration} • HD Video Training
                      </p>
                      <Button
                        type="button"
                        onClick={() => setIsPlayingPreview(true)}
                        className="rounded-full bg-blue-600 hover:bg-blue-500 text-white px-7 h-12 text-sm font-semibold shadow-lg shadow-blue-600/30 cursor-pointer"
                      >
                        <Play className="w-4 h-4 mr-2 fill-white" />
                        Watch Episode {activeEpisode.id}
                      </Button>
                    </div>
                  )
                ) : (
                  /* Locked Overlay for Episodes 2-4 before OTP verification */
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white bg-slate-950/90 backdrop-blur-sm">
                    <div className="w-14 h-14 rounded-full bg-blue-600/20 border border-blue-500/40 flex items-center justify-center mb-4">
                      <Lock className="w-6 h-6 text-blue-400" />
                    </div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-blue-400 mb-1.5">
                      Episode {activeEpisode.id} Locked
                    </span>
                    <h3 className="text-lg sm:text-xl font-bold max-w-md mb-2">
                      {activeEpisode.title}
                    </h3>
                    <p className="text-sm text-slate-300 max-w-md mb-5">
                      Verify your email with a 6-digit OTP in the access panel
                      to unlock all 4 episodes immediately.
                    </p>
                    <a
                      href="#unlock-panel"
                      className="inline-flex items-center gap-2 rounded-full bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 text-sm font-semibold transition-colors"
                    >
                      <KeyRound className="w-4 h-4" />
                      Unlock Free Access
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Active Episode Overview & Key Takeaways */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-blue-600 text-white text-xs font-semibold">
                    Episode {activeEpisode.id} of {TRAINING_EPISODES.length}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                    {activeEpisode.duration}
                  </span>
                </div>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${
                    canWatchActiveEpisode
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-amber-50 text-amber-700 border border-amber-200"
                  }`}
                >
                  {canWatchActiveEpisode ? (
                    <>
                      <Unlock className="w-3 h-3" /> Available
                    </>
                  ) : (
                    <>
                      <Lock className="w-3 h-3" /> Email Verification Required
                    </>
                  )}
                </span>
              </div>

              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-950">
                  {activeEpisode.title}
                </h2>
                <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                  {activeEpisode.summary}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-200">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                  Key Takeaways in This Lesson
                </p>
                <ul className="space-y-2">
                  {activeEpisode.takeaways.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-sm text-slate-700"
                    >
                      <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Email + OTP Verification Card + Episode Selector */}
          <div className="lg:col-span-5 space-y-6">
            {/* Lead Capture / OTP Verification Card */}
            <div
              id="unlock-panel"
              className="rounded-2xl border border-blue-200 bg-white p-6 shadow-lg shadow-blue-600/5"
            >
              {isUnlocked ? (
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-950">
                        Full Training Series Unlocked
                      </h3>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Verified for{" "}
                        <span className="font-semibold text-slate-900">
                          {verifiedEmail}
                        </span>
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600">
                    All 4 episodes are now unlocked. Select any lesson below to
                    start watching.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetAccess}
                    className="text-xs font-medium text-blue-600 hover:underline cursor-pointer"
                  >
                    Use a different email address
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-950">
                        Unlock All 4 Free Lessons
                      </h3>
                      <p className="text-xs text-slate-500">
                        Instant access via 6-digit email OTP
                      </p>
                    </div>
                  </div>

                  {!isCodeSent ? (
                    <form onSubmit={handleSendCode} className="space-y-3">
                      <div className="space-y-1.5">
                        <Label
                          htmlFor="ft-email"
                          className="text-xs font-semibold text-slate-700"
                        >
                          Email Address
                        </Label>
                        <Input
                          id="ft-email"
                          type="email"
                          placeholder="you@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus-visible:ring-blue-600"
                          required
                        />
                      </div>
                      <Button
                        type="submit"
                        disabled={isSendingCode}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold h-10 rounded-lg cursor-pointer"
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
                      <div className="rounded-lg bg-blue-50 border border-blue-100 px-3 py-2 text-xs text-blue-800 flex items-center justify-between gap-2">
                        <span className="truncate">
                          Code sent to <strong>{email}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setIsCodeSent(false);
                            setPin("");
                          }}
                          className="text-blue-700 font-semibold hover:underline shrink-0 cursor-pointer"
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
                          className="bg-slate-50 border-slate-200 text-slate-900 tracking-widest text-center font-semibold placeholder:tracking-normal placeholder:font-normal placeholder:text-slate-400 focus-visible:ring-blue-600"
                          required
                        />
                      </div>

                      <Button
                        type="submit"
                        disabled={isVerifying || pin.length !== 6}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold h-10 rounded-lg cursor-pointer"
                      >
                        {isVerifying ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Verifying...
                          </>
                        ) : (
                          <>
                            <Unlock className="w-4 h-4 mr-2" />
                            Verify & Unlock Series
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
            </div>

            {/* Episode Selector List */}
            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
              <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-950">
                    Training Series Curriculum
                  </h3>
                  <p className="text-xs text-slate-500">
                    4 Episodes • 70 mins total
                  </p>
                </div>
                <span className="text-xs font-semibold text-blue-600 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full">
                  {isUnlocked ? "4/4 Unlocked" : "1/4 Free"}
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {TRAINING_EPISODES.map((ep) => {
                  const isSelected = ep.id === activeEpisode.id;
                  const unlocked = ep.isFreePreview || isUnlocked;

                  return (
                    <button
                      key={ep.id}
                      type="button"
                      onClick={() => {
                        setSelectedEpisodeId(ep.id);
                        setIsPlayingPreview(false);
                      }}
                      className={`w-full text-left px-5 py-4 flex items-start gap-3.5 transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-blue-50/80 border-l-4 border-l-blue-600"
                          : "hover:bg-slate-50"
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold ${
                          isSelected
                            ? "bg-blue-600 text-white"
                            : unlocked
                            ? "bg-blue-100 text-blue-700"
                            : "bg-slate-100 text-slate-500"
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
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
                            Episode {ep.id}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            {ep.duration}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-slate-900 mt-0.5 leading-snug">
                          {ep.title}
                        </p>
                        <span className="inline-block mt-1 text-[11px] font-medium text-slate-500">
                          {ep.isFreePreview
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
            </div>
          </div>
        </div>
      </section>

      {/* Structured Training Sections */}
      <section className="border-t border-slate-200 bg-slate-50/70 py-14 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Inside The Free Series
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-950 mt-2">
              What You Will Master
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              Designed for both beginners and traders looking for a structured,
              repeatable edge in the Forex market.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {LEARNING_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md hover:border-blue-200 transition-all"
                >
                  <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-950">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Call-to-Action Block */}
      <section className="py-14 px-4 bg-white">
        <div className="max-w-5xl mx-auto rounded-3xl bg-gradient-to-br from-blue-600 to-blue-700 p-8 sm:p-12 text-white shadow-xl shadow-blue-600/20">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-xs font-semibold uppercase tracking-wider mb-3">
                Ready for the Next Step?
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold leading-tight">
                Join the Complete Trading Edge Mentorship
              </h2>
              <p className="mt-2 text-sm sm:text-base text-blue-100">
                Get full access to 180+ training videos, Trading Edge Flix,
                daily market outlooks, live Q&amp;A sessions, and our private
                community.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/checkout"
                className="inline-flex items-center gap-2 rounded-full bg-white text-blue-700 hover:bg-blue-50 px-6 py-3 text-sm font-bold transition-colors shadow-sm"
              >
                Get Full Access
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/#pricing"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 hover:bg-white/20 text-white px-5 py-3 text-sm font-semibold transition-colors"
              >
                View Pricing
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
