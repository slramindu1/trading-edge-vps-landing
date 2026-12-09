"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  Film,
  Loader2,
  Lock,
  Maximize2,
  Minimize2,
  Play,
  Sparkles,
} from "lucide-react";
import { Wrapper } from "@/components";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FreeTrainingVideoPlayer } from "@/components/free-training/video-player";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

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

function getCompletedStorageKey(email?: string | null) {
  return `te_ft_completed_${(email || "guest").toLowerCase()}`;
}

function VideoGalleryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlToken = searchParams.get("token")?.trim() || "";
  const urlEmail = searchParams.get("email")?.trim() || "";

  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [viewer, setViewer] = useState<ViewerInfo | null>(null);
  const [videos, setVideos] = useState<GalleryVideo[]>([]);

  // Completion & Lock state
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  // Popup Player state
  const [playerOpen, setPlayerOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const playerContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleFsChange() {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => document.removeEventListener("fullscreenchange", handleFsChange);
  }, []);

  useEffect(() => {
    let active = true;

    function clearAndRedirect() {
      try {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        localStorage.removeItem(EMAIL_STORAGE_KEY);
        localStorage.removeItem("te_free_training_verified_name");
      } catch {
        // Ignore storage issues
      }
      router.replace("/free-training");
    }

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
        if (active) clearAndRedirect();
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
            const savedCompleted = localStorage.getItem(
              getCompletedStorageKey(data.viewer?.email)
            );
            if (savedCompleted) {
              const parsed = JSON.parse(savedCompleted);
              if (Array.isArray(parsed)) setCompletedIds(parsed);
            }
          } catch {
            // Ignore storage issues
          }
          setLoading(false);
        } else {
          clearAndRedirect();
        }
      } catch {
        if (active) clearAndRedirect();
      }
    }

    loadGallery();
    return () => {
      active = false;
    };
  }, [urlToken, urlEmail, router]);

  const isVideoUnlocked = (index: number) => {
    if (index === 0) return true;
    const prevVideo = videos[index - 1];
    return prevVideo ? completedIds.includes(prevVideo.id) : false;
  };

  const handleCardClick = (index: number) => {
    if (!isVideoUnlocked(index)) {
      toast.info(
        `Complete Lesson ${String(index).padStart(2, "0")} first to unlock this video.`
      );
      return;
    }
    setActiveIndex(index);
    setPlayerOpen(true);
  };

  const handleMarkCompleted = (videoId: string) => {
    if (completedIds.includes(videoId)) return;
    const nextCompleted = [...completedIds, videoId];
    setCompletedIds(nextCompleted);
    try {
      localStorage.setItem(
        getCompletedStorageKey(viewer?.email),
        JSON.stringify(nextCompleted)
      );
    } catch {
      // Ignore storage issues
    }
    const hasNext = activeIndex < videos.length - 1;
    toast.success(
      hasNext
        ? "Lesson marked as completed! Next video unlocked."
        : "Congratulations! You completed all Free Training videos."
    );
  };

  const handleToggleFullscreen = async () => {
    if (!playerContainerRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await playerContainerRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      toast.info("Use the fullscreen button inside the video player.");
    }
  };

  const activeVideo = videos[activeIndex] || null;
  const isActiveCompleted = activeVideo
    ? completedIds.includes(activeVideo.id)
    : false;
  const hasNextVideo = activeIndex < videos.length - 1;
  const completedCount = videos.filter((v) =>
    completedIds.includes(v.id)
  ).length;
  const progressPercent =
    videos.length > 0 ? Math.round((completedCount / videos.length) * 100) : 0;

  if (loading || !authorized) {
    return (
      <section className="w-full min-h-[70vh] flex flex-col items-center justify-center bg-white text-slate-900 px-4">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-3" />
        <p className="text-sm font-medium text-slate-600">
          {loading
            ? "Loading your Free Training Video Gallery..."
            : "Redirecting to Free Training..."}
        </p>
      </section>
    );
  }

  return (
    <>
      <ToastContainer
        position="top-right"
        theme="light"
        style={{ zIndex: 9999, top: "4.25rem" }}
      />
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

        {/* Top Welcome & Progress Bar */}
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
                Click any unlocked lesson to watch in the player. Mark each
                lesson as completed to unlock the next one.
              </p>
            </div>

            <div className="flex flex-col sm:items-end gap-2 shrink-0">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold">
                  <Film className="w-3.5 h-3.5 text-blue-600" />
                  {videos.length} {videos.length === 1 ? "Video" : "Videos"}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                  {completedCount}/{videos.length} Completed
                </span>
              </div>
              <div className="w-full sm:w-52 h-1.5 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>
        </Wrapper>

        {/* 3-Column Video Gallery Grid */}
        <Wrapper className="pb-12">
          {videos.length === 0 ? (
            <Card className="p-12 text-center border-slate-200 bg-slate-50">
              <Film className="w-10 h-10 text-blue-600 mx-auto mb-3" />
              <h2 className="text-lg font-bold text-slate-950">
                No Videos Published Yet
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Free Training videos are being uploaded. Please check back
                shortly!
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {videos.map((video, idx) => {
                const unlocked = isVideoUnlocked(idx);
                const completed = completedIds.includes(video.id);

                return (
                  <button
                    key={video.id}
                    type="button"
                    onClick={() => handleCardClick(idx)}
                    className={`group text-left rounded-2xl border overflow-hidden transition-all cursor-pointer bg-white flex flex-col ${
                      completed
                        ? "border-emerald-200 hover:border-emerald-400 shadow-sm hover:shadow-md"
                        : unlocked
                        ? "border-slate-200 hover:border-blue-400 shadow-sm hover:shadow-lg hover:shadow-blue-600/10"
                        : "border-slate-200/80 bg-slate-50/80 opacity-80"
                    }`}
                  >
                    {/* 16:9 Card Thumbnail / Cover */}
                    <div className="relative aspect-video w-full bg-gradient-to-br from-slate-900 via-slate-950 to-blue-950 flex items-center justify-center overflow-hidden">
                      {video.thumbnailUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={video.thumbnailUrl}
                          alt={video.title}
                          className={`absolute inset-0 w-full h-full object-cover transition-transform duration-300 ${
                            unlocked
                              ? "opacity-85 group-hover:scale-105"
                              : "opacity-35 grayscale"
                          }`}
                        />
                      )}

                      {!unlocked && (
                        <div className="absolute inset-0 bg-slate-950/55 backdrop-blur-[2px]" />
                      )}

                      <div
                        className={`relative z-10 w-13 h-13 p-3.5 rounded-full flex items-center justify-center shadow-lg transition-transform ${
                          unlocked
                            ? "bg-white/95 text-blue-600 group-hover:scale-110"
                            : "bg-slate-900/90 text-slate-300 border border-white/15"
                        }`}
                      >
                        {unlocked ? (
                          <Play className="w-5 h-5 fill-blue-600 ml-0.5" />
                        ) : (
                          <Lock className="w-5 h-5" />
                        )}
                      </div>

                      <span className="absolute top-3 left-3 z-10 px-2.5 py-0.5 rounded-full bg-slate-950/80 text-white text-[11px] font-bold backdrop-blur-sm">
                        {String(idx + 1).padStart(2, "0")}
                      </span>

                      {video.duration && (
                        <span className="absolute bottom-3 right-3 z-10 px-2 py-0.5 rounded-md bg-slate-950/80 text-white text-[11px] font-medium backdrop-blur-sm flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {video.duration}
                        </span>
                      )}
                    </div>

                    {/* Card Body */}
                    <div className="p-5 space-y-2 flex-1 flex flex-col justify-between">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[11px] font-semibold uppercase tracking-wider ${
                              completed
                                ? "text-emerald-600"
                                : unlocked
                                ? "text-blue-600"
                                : "text-slate-500"
                            }`}
                          >
                            {completed
                              ? "Completed"
                              : unlocked
                              ? `Lesson ${String(idx + 1).padStart(2, "0")} • Unlocked`
                              : `Lesson ${String(idx + 1).padStart(2, "0")} • Locked`}
                          </span>
                          {completed && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          )}
                        </div>

                        <h3
                          className={`text-base font-bold line-clamp-2 transition-colors ${
                            unlocked
                              ? "text-slate-950 group-hover:text-blue-600"
                              : "text-slate-600"
                          }`}
                        >
                          {video.title}
                        </h3>

                        {video.description && (
                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                            {video.description}
                          </p>
                        )}
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-medium">
                        <span
                          className={
                            unlocked ? "text-blue-600" : "text-slate-500"
                          }
                        >
                          {completed
                            ? "Watch Again"
                            : unlocked
                            ? "Watch Now"
                            : `Complete Lesson ${String(idx).padStart(2, "0")} to unlock`}
                        </span>
                        {unlocked && (
                          <ChevronRight className="w-4 h-4 text-blue-600 group-hover:translate-x-0.5 transition-transform" />
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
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
                  outlooks, live Q&amp;A calls, and our private trading
                  community.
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

      {/* Popup Video Player Modal */}
      <Dialog open={playerOpen} onOpenChange={setPlayerOpen}>
        <DialogContent className="sm:max-w-4xl w-[95vw] p-0 overflow-hidden bg-white text-slate-900 border-slate-200 rounded-2xl gap-0 [&>button]:cursor-pointer [&>button]:top-4 [&>button]:right-4">
          {activeVideo && (
            <>
              <DialogHeader className="px-5 py-4 border-b border-slate-200 bg-slate-50 text-left pr-12">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-xs font-bold">
                    Lesson {String(activeIndex + 1).padStart(2, "0")}
                  </span>
                  {activeVideo.duration && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                      <Clock className="w-3.5 h-3.5 text-blue-600" />
                      {activeVideo.duration}
                    </span>
                  )}
                  {isActiveCompleted && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Completed
                    </span>
                  )}
                </div>
                <DialogTitle className="text-lg sm:text-xl font-bold text-slate-950 pt-1">
                  {activeVideo.title}
                </DialogTitle>
                {activeVideo.description && (
                  <DialogDescription className="text-xs sm:text-sm text-slate-600">
                    {activeVideo.description}
                  </DialogDescription>
                )}
              </DialogHeader>

              {/* 16:9 Fullscreen-Capable Video Player */}
              <div
                ref={playerContainerRef}
                className="relative aspect-video w-full bg-black"
              >
                <FreeTrainingVideoPlayer
                  videoUrl={activeVideo.videoUrl}
                  title={activeVideo.title}
                  thumbnailUrl={activeVideo.thumbnailUrl}
                  autoplay
                />
              </div>

              {/* Bottom Action Bar: Fullscreen + Mark as Completed */}
              <div className="px-5 py-4 border-t border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-slate-600">
                  {isActiveCompleted
                    ? hasNextVideo
                      ? "Lesson completed! You can continue to the next lesson."
                      : "You have completed the entire Free Training Series!"
                    : "Finish watching and click Mark as Completed to unlock the next lesson."}
                </p>

                <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleToggleFullscreen}
                    className="border-slate-300 bg-white hover:bg-slate-100 text-slate-900 gap-1.5 cursor-pointer"
                  >
                    {isFullscreen ? (
                      <>
                        <Minimize2 className="w-4 h-4" />
                        Exit Full Screen
                      </>
                    ) : (
                      <>
                        <Maximize2 className="w-4 h-4" />
                        Full Screen
                      </>
                    )}
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    disabled={isActiveCompleted}
                    onClick={() => handleMarkCompleted(activeVideo.id)}
                    className={`gap-1.5 font-semibold cursor-pointer ${
                      isActiveCompleted
                        ? "bg-emerald-600 hover:bg-emerald-600 text-white"
                        : "bg-blue-600 hover:bg-blue-700 text-white"
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {isActiveCompleted ? "Completed" : "Mark as Completed"}
                  </Button>

                  {isActiveCompleted && hasNextVideo && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => setActiveIndex((prev) => prev + 1)}
                      className="bg-slate-900 hover:bg-slate-800 text-white gap-1.5 cursor-pointer"
                    >
                      Next Lesson
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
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
