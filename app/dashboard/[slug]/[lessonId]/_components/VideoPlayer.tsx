/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useRef, useEffect } from "react";
import { BookIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useConstructUrl } from "@/hooks/use-construct-url";
import { toast } from "sonner";

interface VideoPlayerProps {
  thumbnailKey: string;
  videoKey?: string;
  videoUrl?: string; // This is the YouTube URL
  videoSource: "UPLOAD" | "YOUTUBE";
  title: string;
  onTimeUpdate: (time: number, duration?: number) => void;
  onEnded: () => void;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  lastTimeRef: React.RefObject<number>;
  isCompleted?: boolean;
}

export function VideoPlayer({
  thumbnailKey,
  videoKey,
  videoUrl,
  videoSource,
  title, // eslint-disable-line @typescript-eslint/no-unused-vars
  onTimeUpdate,
  onEnded,
  videoRef,
  lastTimeRef,
  isCompleted = false,
}: VideoPlayerProps) {
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isApiLoading, setIsApiLoading] = useState(true);

  const youtubePlayerRef = useRef<any>(null);
  const isYoutubeReady = useRef(false);
  const lastToastTimeRef = useRef(0);

  const onTimeUpdateRef = useRef(onTimeUpdate);
  const onEndedRef = useRef(onEnded);
  const isCompletedRef = useRef(isCompleted);

  const constructedVideoUrl = useConstructUrl(videoKey || "");
  const thumbnailUrl = useConstructUrl(thumbnailKey || "");

  const youtubeContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    onTimeUpdateRef.current = onTimeUpdate;
    onEndedRef.current = onEnded;
    isCompletedRef.current = isCompleted;
  }, [onTimeUpdate, onEnded, isCompleted]);

  // --- YouTube IFrame API Setup ---
  useEffect(() => {
    if (videoSource !== "YOUTUBE" || !videoUrl) {
      return;
    }

    const videoId = getYouTubeID(videoUrl);
    if (!videoId) {
      setLoadError("Invalid YouTube URL");
      setIsApiLoading(false);
      return;
    }

    let retryCount = 0;
    const maxRetries = 50;

    const initPlayer = () => {
      if (youtubePlayerRef.current) return;

      if (!(window as any).YT || !(window as any).YT.Player) {
        if (retryCount < maxRetries) {
          retryCount++;
          setTimeout(initPlayer, 100);
        } else {
          setLoadError("YouTube API failed to load. Please refresh.");
          setIsApiLoading(false);
        }
        return;
      }

      if (!youtubeContainerRef.current) {
        setTimeout(initPlayer, 100);
        return;
      }

      try {
        youtubePlayerRef.current = new (window as any).YT.Player(
          youtubeContainerRef.current,
          {
            videoId: videoId,
            height: "100%",
            width: "100%",
            playerVars: {
              autoplay: 0,
              controls: 1, // ENABLE NATIVE CONTROLS
              disablekb: 0, // ENABLE KEYBOARD
              modestbranding: 1,
              rel: 0,
              enablejsapi: 1,
              origin:
                typeof window !== "undefined"
                  ? window.location.origin
                  : undefined,
              iv_load_policy: 3,
              fs: 1, // ENABLE FULLSCREEN
              cc_load_policy: 0,
            },
            events: {
              onStateChange: (event: any) => {
                if (event.data === (window as any).YT.PlayerState.ENDED) {
                  if (onEndedRef.current) onEndedRef.current();
                } else if (
                  event.data === (window as any).YT.PlayerState.PLAYING
                ) {
                  setLoadError(null);
                  setIsApiLoading(false);
                }
              },
              onReady: () => {
                isYoutubeReady.current = true;
                setIsApiLoading(false);
                setLoadError(null);
              },
              onError: (event: any) => {
                const errorMap: Record<number, string> = {
                  2: "Invalid video ID",
                  5: "HTML5 player error",
                  100: "Video not found or private",
                  101: "Embedded playback not allowed",
                  150: "Embedded playback not allowed",
                };
                setLoadError(
                  errorMap[event.data] || `Playback Error (${event.data})`
                );
                setIsApiLoading(false);
              },
            },
          }
        );
      } catch (e) {
        console.error("[VideoPlayer] Error creating YouTube player:", e);
        setLoadError("Failed to initialize player");
        setIsApiLoading(false);
      }
    };

    const setupScript = () => {
      if ((window as any).YT && (window as any).YT.Player) {
        initPlayer();
        return;
      }

      if (document.querySelector('script[src*="youtube.com/iframe_api"]')) {
        const checkInterval = setInterval(() => {
          if ((window as any).YT && (window as any).YT.Player) {
            clearInterval(checkInterval);
            initPlayer();
          }
        }, 100);
        return;
      }

      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      const firstScriptTag = document.getElementsByTagName("script")[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);

      const previousCallback = (window as any).onYouTubeIframeAPIReady;
      (window as any).onYouTubeIframeAPIReady = () => {
        if (previousCallback) previousCallback();
        initPlayer();
      };
    };

    setupScript();

    // Polling for Progress & Anti-Skip
    const interval = setInterval(() => {
      if (
        isYoutubeReady.current &&
        youtubePlayerRef.current &&
        youtubePlayerRef.current.getCurrentTime
      ) {
        try {
          const time = youtubePlayerRef.current.getCurrentTime();
          const duration = youtubePlayerRef.current.getDuration();

          // Anti-skip logic
          if (
            lastTimeRef.current !== undefined &&
            lastTimeRef.current !== null
          ) {
            const currentMax = lastTimeRef.current || 0;
            const isSkipping = !isCompletedRef.current && time > currentMax + 2;

            if (isSkipping) {
              // Big skip detected
              const now = Date.now();
              if (now - lastToastTimeRef.current > 3000) {
                toast.error(
                  "Don't skip ahead! Watch the video to earn BrainPoints."
                );
                lastToastTimeRef.current = now;
                youtubePlayerRef.current.seekTo(currentMax, true);
              }
              // Do NOT update progress
            } else {
              // Natural progression
              if (time > currentMax) {
                lastTimeRef.current = time;
              }
              // Safe to update progress
              if (onTimeUpdateRef.current)
                onTimeUpdateRef.current(time, duration);
            }
          } else {
            // Should verify why lastTimeRef is undefined, but if so, just update?
            // Usually it starts at 0.
            if (onTimeUpdateRef.current)
              onTimeUpdateRef.current(time, duration);
          }
        } catch {
          // Ignore errors
        }
      }
    }, 1000);

    return () => {
      clearInterval(interval);
      if (youtubePlayerRef.current) {
        try {
          // Note: Removing stopVideo() or destroy() here might be better for some React lifecycles,
          // but destroy() is standard cleanup.
          youtubePlayerRef.current.destroy();
        } catch (e) {
          console.error("Error during YT player cleanup", e);
        } finally {
          youtubePlayerRef.current = null;
          isYoutubeReady.current = false;
        }
      }
    };
  }, [videoSource, videoUrl, lastTimeRef]);

  const handleTimeUpdate = () => {
    if (videoSource === "YOUTUBE") return;
    if (!videoRef.current) return;
    const time = videoRef.current.currentTime;
    const duration = videoRef.current.duration;

    // Anti-skip for HTML5
    if (!isCompleted && time > (lastTimeRef.current || 0) + 2) {
      const now = Date.now();
      if (now - lastToastTimeRef.current > 3000) {
        toast.error("Don't skip ahead! Watch the video to earn BrainPoints.");
        lastToastTimeRef.current = now;
      }
      videoRef.current.currentTime = lastTimeRef.current || 0;
      // Do NOT update progress
    } else {
      lastTimeRef.current = time;
      onTimeUpdate(time, duration);
    }
  };

  const handleLoadedMetadata = () => {
    // Optional: could set duration state here if needed
  };

  // Placeholder if no uploaded video key but expected
  if (videoSource === "UPLOAD" && !videoKey) {
    return (
      <div className="aspect-video bg-muted rounded-xl flex flex-col items-center justify-center p-8 text-center border-2 border-dashed border-muted-foreground/20">
        <BookIcon className="size-16 text-primary/40 mb-4 animate-pulse" />
        <h3 className="text-xl font-semibold mb-2">Video Unavailable</h3>
        <p className="text-muted-foreground max-w-sm">
          This lesson does not have an uploaded video yet.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full aspect-video bg-black rounded-xl overflow-hidden shadow-2xl border border-white/10">
      {videoSource === "YOUTUBE" ? (
        <div className="w-full h-full relative">
          <div ref={youtubeContainerRef} className="w-full h-full bg-black" />
          {(isApiLoading || loadError) && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 z-50 p-4 text-center">
              {loadError ? (
                <>
                  <div className="text-red-400 font-bold mb-2">
                    Error Loading Video
                  </div>
                  <div className="text-white/60 text-xs mb-4">{loadError}</div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="bg-white/10 hover:bg-white/20 border-white/20"
                    onClick={(e) => {
                      e.stopPropagation();
                      window.location.reload();
                    }}
                  >
                    Retry
                  </Button>
                </>
              ) : (
                <>
                  <div className="size-8 rounded-full border-2 border-primary/20 border-t-primary animate-spin mb-4" />
                  <div className="text-white/40 text-sm font-medium animate-pulse">
                    Connecting...
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      ) : (
        <video
          ref={videoRef}
          key={constructedVideoUrl}
          className="w-full h-full object-contain"
          poster={thumbnailUrl}
          src={constructedVideoUrl}
          controls
          controlsList="nodownload"
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={onEnded}
          playsInline
        />
      )}
    </div>
  );
}

function getYouTubeID(url: string) {
  if (!url) return null;
  const regExp =
    /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[7].length === 11 ? match[7] : null;
}
