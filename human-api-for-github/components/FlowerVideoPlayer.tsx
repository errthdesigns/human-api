"use client";

import { useRef, useEffect } from "react";

// Your flower video in public/videos/
const DEFAULT_VIDEO_SRC = "/videos/erin_A_close-up_of_a_closed_elegant_flower_made_from_silk_on__c4942aca-549e-46dd-8ba3-39d900fce746_0.mp4";

const VIDEO_SRC =
  typeof process !== "undefined" && process.env.NEXT_PUBLIC_VIDEO_SRC
    ? process.env.NEXT_PUBLIC_VIDEO_SRC
    : DEFAULT_VIDEO_SRC;

type FlowerVideoPlayerProps = {
  forward: boolean;
  active: boolean;
};

export default function FlowerVideoPlayer({ forward, active }: FlowerVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !active) return;

    try {
      if (forward) {
        video.playbackRate = 1;
        video.loop = true;
        video.play().catch(() => {});
      } else {
        video.loop = false;
        video.playbackRate = 1;
        video.pause();
      }
    } catch {
      video.playbackRate = 1;
      video.play().catch(() => {});
    }
  }, [forward, active]);

  if (!active) return null;

  return (
    <div className="fixed inset-0 bg-black z-0">
      <video
        ref={videoRef}
        src={VIDEO_SRC}
        className="w-full h-full object-cover"
        muted
        playsInline
        preload="auto"
      />
    </div>
  );
}
