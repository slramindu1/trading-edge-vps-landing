"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Film,
  Loader2,
  Lock,
  Play,
  PlayCircle,
  Sparkles,
} from "lucide-react";
import { Wrapper } from "@/components";
import { BorderBeam } from "@/components/ui/border-beam";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FreeTrainingVideoPlayer } from "@/components/free-training/video-player";

interface GalleryVideo {
  id: string;
  title: string;
  description: string | null;
  videoUrl: string;
  thumbnailUrl: string | null;
  duration: string | null;
  position: number;
  isIntro: boolean;
}

interface ViewerInfo {
  email: string;
  firstName: string | null;
  lastName: string | null;
}

const TOKEN_STORAGE_KEY = "te_free_training_access_token";
const EMAIL_STORAGE_KEY = "te_free_training_verified_email";

function VideoGalleryContent() {
  const searchParams = useSearchParams();
  const urlToken = searchParams.get("token")?.trim() || "";
  const urlEmail = searchParams.get("email")?.trim() || "";

  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [denyReason, setDenyReason] = useState<string | null>(null);
  const [viewer, setViewer] = useState<ViewerInfo | null>(null);
  const [videos, setVideos] = useState<GalleryVideo[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadGallery() {
      setLoading(true);
      let tokenToUse = urlToken;
      let emailToUse = urlEmail;

      if (!tokenToUse && !emailToUse) {
        try {
          tokenToUse = localStorage.getItem(TOKEN_STORAGE_KEY) || "";
          emailToUse = localStorage.getItem(EMAIL_STORAGE_KEY) || "";
        } catch {
          // Ignore storage issues
        }
      }

      if (!tokenToUse && !emailToUse) {
        if (active) {
          setAuthorized(false);
          setLoading(false);
        }
        return;
      }

      const query = tokenToUse
        ? `token=${encodeURIComponent(tokenToUse)}`
        : `email=${encodeURIComponent(emailToUse)}`;

      try {
        const res = await fetch(`/api/free-training/videos?${query}`, {
          cache: "no-store",
        });
        const data = await res.json();

        if (!active) return;

        if (res.ok && data.authorized) {
          setAuthorized(true);
          setViewer(data.viewer || null);
          setVideos(data.videos || []);
          try {
            if (data.token) localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
            if (data.viewer?.email) {
              localStorage.setItem(EMAIL_STORAGE_KEY, data.viewer.email);
            }
          } catch {
            // Ignore storage issues
          }
        } else {
          setAuthorized(false);
          setDenyReason(data.reason || null);
          if (data.reason === "reverify" || data.reason === "not_found" || data.reason === "blocked") {
            try {
              localStorage.removeItem(TOKEN_STORAGE_KEY);
              localStorage.removeItem(EMAIL_STORAGE_KEY);
            } catch {
              // Ignore storage issues
            }
          }
        }
      } catch {
        if (active) setAuthorized(false);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadGallery();
    return () => {
      active = false;
    };
  }, [urlToken, urlEmail]);

  const activeVideo = videos[activeIndex] || null;

  const handleSelectVideo = (index: number) => {
    setActiveIndex(index);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (loading) {
    return (
      <section className="w-full min-h-[70vh] flex flex-col items-center justify-center bg-white text-slate-900 px-4">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-3" />
        <p className="text-sm font-medium text-slate-600">
          Loading your Free Training Video Gallery...
        </p>
      </section>
    );
  }

  if (!authorized) {
    return (
      <section className="w-full min-h-[70vh] flex items-center justify-center bg-white text-slate-900 px-4 py-16">
        <Card className="max-w-md w-full p-8 text-center border-slate-200 bg-white shadow-xl shadow-slate-200/70 space-y-4">
          <div className="w-14 h-14 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-950">
            {denyReason === "blocked"
              ? "Access Restricted"
              : denyReason === "reverify"
              ? "Re-verification Required"
              : "Access Link Required"}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            {denyReason === "blocked"
              ? "Your access to the Free Training Video Gallery has been restricted by the administrator."
              : denyReason === "reverify"
              ? "Please re-verify your email address on the Free Training page to continue watching."
              : "Enter your name and email on the Free Training page to receive your instant access link to the full Video Gallery."}
          </p>
          <Link
            href="/free-training"
            className="inline-flex items-center justify-center gap-2 w-full rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 text-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Go to Free Training Access
          </Link>
        </Card>
      </section>
    );
  }

  return (
    <section className="w-full relative isolate overflow-x-clip flex flex-col items-center px-4 md:px-0 py-8 bg-white text-slate-900">
      {/* Subtle architectural dot backdrop + blue ambient top glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[500px] bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_65%_55%_at_50%_0%,#000_65%,transparent_100%)] opacity-70 -z-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[540px] h-72 bg-blue-100/90 rounded-full blur-[100px] -z-10"
      />

      {/* Top Welcome Bar */}
      <Wrapper className="pt-2 pb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold uppercase tracking-wider mb-3">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              Free Training Video Gallery
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold text-slate-950 tracking-tight">
              {viewer?.firstName
                ? `Welcome, ${viewer.firstName}`
                : "Your Free Training Series"}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Watch every lesson in sequence below. Click any video card to
              switch lessons.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold">
              <Film className="w-3.5 h-3.5 text-blue-600" />
              {videos.length} {videos.length === 1 ? "Video" : "Videos"}
            </span>
          </div>
        </div>
      </Wrapper>

      {/* Featured Active Cinema Player */}
      <Wrapper className="pb-10">
        {videos.length === 0 ? (
          <Card className="p-12 text-center border-slate-200 bg-slate-50">
            <Film className="w-10 h-10 text-blue-600 mx-auto mb-3" />
            <h2 className="text-lg font-bold text-slate-950">
              No Videos Published Yet
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Free Training videos are being uploaded. Please check back shortly!
            </p>
          </Card>
        ) : activeVideo ? (
          <div className="space-y-6">
            <div className="relative rounded-2xl p-[1px] bg-gradient-to-b from-blue-300/80 via-slate-200 to-slate-200 shadow-2xl shadow-slate-200/80">
              <BorderBeam
                size={260}
                duration={14}
                borderWidth={1.5}
                colorFrom="#2563eb"
                colorTo="#93c5fd"
              />
              <Card className="overflow-hidden rounded-[15px] border-0 bg-white text-slate-900">
                <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-b border-slate-200 bg-slate-50/90">
                  <div className="flex items-center gap-2.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-xs font-bold">
                      Lesson {String(activeIndex + 1).padStart(2, "0")}
                    </span>
                    <span className="text-sm font-bold text-slate-950 truncate">
                      {activeVideo.title}
                    </span>
                  </div>
                  {activeVideo.duration && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 px-2.5 py-0.5 rounded-full">
                      <Clock className="w-3 h-3 text-blue-600" />
                      {activeVideo.duration}
                    </span>
                  )}
                </div>

                <div className="relative aspect-video w-full bg-slate-950">
                  <FreeTrainingVideoPlayer
                    videoUrl={activeVideo.videoUrl}
                    title={activeVideo.title}
                    thumbnailUrl={activeVideo.thumbnailUrl}
                    autoplay={false}
                  />
                </div>

                <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white">
                  <div className="max-w-2xl">
                    <h2 className="text-lg sm:text-xl font-bold text-slate-950">
                      {activeVideo.title}
                    </h2>
                    {activeVideo.description && (
                      <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                        {activeVideo.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={activeIndex === 0}
                      onClick={() => handleSelectVideo(activeIndex - 1)}
                      className="border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4 mr-1" />
                      Prev
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      disabled={activeIndex >= videos.length - 1}
                      onClick={() => handleSelectVideo(activeIndex + 1)}
                      className="bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
                    >
                      Next
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                </div>
              </Card>
            </div>

            {/* Unique Video Gallery Grid */}
            <div className="pt-4">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg sm:text-xl font-bold text-slate-950">
                  All Series Episodes
                </h2>
                <span className="text-xs font-medium text-slate-500">
                  Playing {activeIndex + 1} of {videos.length}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {videos.map((video, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={video.id}
                      type="button"
                      onClick={() => handleSelectVideo(idx)}
                      className={`group text-left rounded-2xl border overflow-hidden transition-all cursor-pointer bg-white ${
                        isActive
                          ? "border-blue-600 ring-4 ring-blue-600/10 shadow-lg shadow-blue-600/10"
                          : "border-slate-200 hover:border-blue-300 hover:shadow-md"
                      }`}
                    >
                      {/* Card Thumbnail / Cover */}
                      <div className="relative aspect-video w-full bg-gradient-to-br from-slate-900 via-slate-950 to-blue-950 flex items-center justify-center overflow-hidden">
                        {video.thumbnailUrl && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={video.thumbnailUrl}
                            alt={video.title}
                            className="absolute inset-0 w-full h-full object-cover opacity-75 group-hover:scale-105 transition-transform duration-300"
                          />
                        )}
                        <div className="relative z-10 w-12 h-12 rounded-full bg-white/95 text-blue-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                          {isActive ? (
                            <PlayCircle className="w-6 h-6 text-blue-600" />
                          ) : (
                            <Play className="w-5 h-5 fill-blue-600 ml-0.5" />
                          )}
                        </div>

                        <span className="absolute top-3 left-3 z-10 px-2.5 py-0.5 rounded-full bg-slate-950/80 text-white text-[11px] font-bold backdrop-blur-sm">
                          {String(idx + 1).padStart(2, "0")}
                        </span>

                        {video.duration && (
                          <span className="absolute bottom-3 right-3 z-10 px-2 py-0.5 rounded-md bg-slate-950/80 text-white text-[11px] font-medium backdrop-blur-sm">
                            {video.duration}
                          </span>
                        )}
                      </div>

                      {/* Card Body */}
                      <div className="p-4 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
                            {isActive ? "Now Playing" : `Episode ${idx + 1}`}
                          </span>
                          {video.isIntro && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                              Intro
                            </span>
                          )}
                        </div>
                        <h3 className="text-sm font-bold text-slate-950 line-clamp-2 group-hover:text-blue-600 transition-colors">
                          {video.title}
                        </h3>
                        {video.description && (
                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                            {video.description}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : null}
      </Wrapper>

      {/* Bottom Mentorship CTA */}
      <Wrapper className="py-8 pb-16">
        <Card className="p-8 border-blue-200 bg-slate-50/80 text-slate-900">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <span className="inline-block px-3 py-1 rounded-md bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold uppercase tracking-wider mb-2.5">
                Ready for Full Access?
              </span>
              <h2 className="text-2xl font-bold text-slate-950">
                Join the Complete Trading Edge Mentorship
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Unlock 180+ training videos, Trading Edge Flix, daily market
                outlooks, live Q&amp;A calls, and our private trading community.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/checkout"
                className="inline-flex items-center gap-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 text-sm font-semibold transition-colors"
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
  );
}

export default function FreeTrainingVideosPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full min-h-[70vh] flex items-center justify-center bg-white text-slate-900">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      }
    >
      <VideoGalleryContent />
    </Suspense>
  );
}
