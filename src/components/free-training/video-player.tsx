"use client";

import React from "react";

interface FreeTrainingVideoPlayerProps {
  videoUrl: string;
  title: string;
  thumbnailUrl?: string | null;
  autoplay?: boolean;
}

function getYouTubeEmbedUrl(url: string, autoplay: boolean): string | null {
  try {
    const parsed = new URL(url);
    let videoId = "";
    if (parsed.hostname.includes("youtu.be")) {
      videoId = parsed.pathname.slice(1);
    } else if (parsed.hostname.includes("youtube.com")) {
      if (parsed.pathname.startsWith("/embed/")) {
        videoId = parsed.pathname.split("/embed/")[1]?.split("/")[0] || "";
      } else {
        videoId = parsed.searchParams.get("v") || "";
      }
    }
    if (!videoId) return null;
    return `https://www.youtube.com/embed/${videoId}?rel=0&autoplay=${autoplay ? 1 : 0}`;
  } catch {
    return null;
  }
}

function getVimeoEmbedUrl(url: string, autoplay: boolean): string | null {
  try {
    const parsed = new URL(url);
    if (!parsed.hostname.includes("vimeo.com")) return null;
    const parts = parsed.pathname.split("/").filter(Boolean);
    const id = parts[parts.length - 1];
    if (!id) return null;
    return `https://player.vimeo.com/video/${id}?autoplay=${autoplay ? 1 : 0}`;
  } catch {
    return null;
  }
}

function getGoogleDriveEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (!parsed.hostname.includes("drive.google.com")) return null;
    const match = parsed.pathname.match(/\/file\/d\/([^/]+)/);
    const id = match?.[1] || parsed.searchParams.get("id");
    if (!id) return null;
    return `https://drive.google.com/file/d/${id}/preview`;
  } catch {
    return null;
  }
}

export function FreeTrainingVideoPlayer({
  videoUrl,
  title,
  thumbnailUrl,
  autoplay = false,
}: FreeTrainingVideoPlayerProps) {
  const trimmed = videoUrl.trim();

  if (!trimmed) {
    return (
      <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">
        Video source not configured yet.
      </div>
    );
  }

  const isHttp = /^https?:\/\//i.test(trimmed);

  // Direct MP4 / WebM / MOV
  if (isHttp && /\.(mp4|webm|mov)(\?.*)?$/i.test(trimmed)) {
    return (
      <video
        key={trimmed}
        src={trimmed}
        poster={thumbnailUrl || undefined}
        controls
        autoPlay={autoplay}
        playsInline
        className="w-full h-full object-cover bg-black"
      />
    );
  }

  // YouTube
  if (isHttp && (trimmed.includes("youtube.com") || trimmed.includes("youtu.be"))) {
    const ytEmbed = getYouTubeEmbedUrl(trimmed, autoplay);
    if (ytEmbed) {
      return (
        <iframe
          key={ytEmbed}
          src={ytEmbed}
          title={title}
          className="w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      );
    }
  }

  // Vimeo
  if (isHttp && trimmed.includes("vimeo.com")) {
    const vimeoEmbed = getVimeoEmbedUrl(trimmed, autoplay);
    if (vimeoEmbed) {
      return (
        <iframe
          key={vimeoEmbed}
          src={vimeoEmbed}
          title={title}
          className="w-full h-full border-0"
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
        />
      );
    }
  }

  // Google Drive
  if (isHttp && trimmed.includes("drive.google.com")) {
    const driveEmbed = getGoogleDriveEmbedUrl(trimmed);
    if (driveEmbed) {
      return (
        <iframe
          key={driveEmbed}
          src={driveEmbed}
          title={title}
          className="w-full h-full border-0"
          allow="autoplay; fullscreen"
          allowFullScreen
        />
      );
    }
  }

  // Full iframe URL (e.g. Bunny embed URL) or Bunny Stream Video ID (library 382750)
  const iframeSrc = isHttp
    ? trimmed
    : `https://iframe.mediadelivery.net/embed/382750/${trimmed}?autoplay=${autoplay ? "true" : "false"}${
        thumbnailUrl ? `&poster=${encodeURIComponent(thumbnailUrl)}` : ""
      }`;

  return (
    <iframe
      key={iframeSrc}
      src={iframeSrc}
      title={title}
      loading="lazy"
      className="w-full h-full border-0"
      allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
      allowFullScreen
    />
  );
}
