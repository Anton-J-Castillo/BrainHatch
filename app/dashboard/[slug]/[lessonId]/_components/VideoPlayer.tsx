/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  BookIcon,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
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
  title,
  onTimeUpdate,
  onEnded,
  videoRef,
  lastTimeRef,
  isCompleted = false,
}: VideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isApiLoading, setIsApiLoading] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const youtubePlayerRef = useRef<any>(null);
  const isYoutubeReady = useRef(false);
  const lastToastTimeRef = useRef(0); // Track last toast to debounce

  const constructedVideoUrl = useConstructUrl(videoKey || "");
  const thumbnailUrl = useConstructUrl(thumbnailKey || "");

  const youtubeContainerRef = useRef<HTMLDivElement>(null);

  const onTimeUpdateRef = useRef(onTimeUpdate);
  const onEndedRef = useRef(onEnded);
  const isCompletedRef = useRef(isCompleted);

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
    const maxRetries = 50; // 5 seconds total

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
        // Wait for ref
        setTimeout(initPlayer, 100);
        return;
      }

      try {
        console.log("[VideoPlayer] Initializing YT Player for ID:", videoId);
        youtubePlayerRef.current = new (window as any).YT.Player(
          youtubeContainerRef.current,
          {
            videoId: videoId,
            height: "100%",
            width: "100%",
            playerVars: {
              autoplay: 0,
              controls: 0,
              disablekb: 1,
              modestbranding: 1,
              rel: 0,
              enablejsapi: 1,
              origin:
                typeof window !== "undefined"
                  ? window.location.origin
                  : undefined,
              iv_load_policy: 3,
              fs: 0,
              cc_load_policy: 0,
            },
            events: {
              onStateChange: (event: any) => {
                if (event.data === (window as any).YT.PlayerState.ENDED) {
                  if (onEndedRef.current) onEndedRef.current();
                } else if (
                  event.data === (window as any).YT.PlayerState.PLAYING
                ) {
                  setIsPlaying(true);
                  setLoadError(null);
                  setIsApiLoading(false);
                } else if (
                  event.data === (window as any).YT.PlayerState.PAUSED
                ) {
                  setIsPlaying(false);
                }
              },
              onReady: () => {
                console.log("[VideoPlayer] YT Player Ready");
                isYoutubeReady.current = true;
                setIsApiLoading(false);
                setLoadError(null);
              },
              onError: (event: any) => {
                console.error("[VideoPlayer] YT Player Error:", event.data);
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

      // If already loading, just wait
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

    const interval = setInterval(() => {
      if (
        isYoutubeReady.current &&
        youtubePlayerRef.current &&
        youtubePlayerRef.current.getCurrentTime
      ) {
        try {
          const time = youtubePlayerRef.current.getCurrentTime();
          const duration = youtubePlayerRef.current.getDuration();
          // Use ref current value and pass duration
          if (onTimeUpdateRef.current) onTimeUpdateRef.current(time, duration);
          setCurrentTime(time);

          // CRITICAL FIX: Update lastTimeRef so anti-skip works for YouTube
          if (
            lastTimeRef.current !== undefined &&
            lastTimeRef.current !== null
          ) {
            // Track the maximum time watched (not current time)
            // This prevents false positives from buffering/seeking
            const currentMax = lastTimeRef.current || 0;

            // Only update if we're progressing forward naturally
            // Allow small jumps (buffering) but catch big skips
            if (time > currentMax) {
              // Natural progression - update max watched time
              lastTimeRef.current = time;
            } else if (!isCompletedRef.current && time > currentMax + 10) {
              // Big skip detected (more than 10 seconds ahead of max watched)
              // Debounce toast AND revert to prevent spam (only once per 3 seconds)
              const now = Date.now();
              if (now - lastToastTimeRef.current > 3000) {
                toast.error(
                  "Don't skip ahead! Watch the video to earn BrainPoints."
                );
                lastToastTimeRef.current = now;
                youtubePlayerRef.current.seekTo(currentMax, true);
              }
            }
          }

          const dur = youtubePlayerRef.current.getDuration();
          setDuration(dur);
        } catch {
          // Ignore errors during polling
        }
      }
    }, 1000);

    return () => {
      clearInterval(interval);
      if (youtubePlayerRef.current) {
        try {
          if (youtubePlayerRef.current.getIframe()) {
            youtubePlayerRef.current.stopVideo?.();
          }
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

  // --- Unified Controls Logic ---
  const togglePlay = useCallback(() => {
    if (videoSource === "YOUTUBE") {
      if (!youtubePlayerRef.current || !isYoutubeReady.current) return;
      if (isPlaying) {
        if (typeof youtubePlayerRef.current.pauseVideo === "function") {
          youtubePlayerRef.current.pauseVideo();
        }
      } else {
        if (typeof youtubePlayerRef.current.playVideo === "function") {
          youtubePlayerRef.current.playVideo();
        }
      }
      setIsPlaying(!isPlaying);
    } else {
      if (!videoRef.current) return;
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
    }
  }, [isPlaying, videoRef, videoSource]);

  const handleTimeUpdate = () => {
    // Only for native video. YouTube uses polling interval.
    if (videoSource === "YOUTUBE") return;

    if (!videoRef.current) return;
    const time = videoRef.current.currentTime;

    // Skip prevention
    if (!isCompleted && time > (lastTimeRef.current || 0) + 5) {
      const now = Date.now();
      if (now - lastToastTimeRef.current > 3000) {
        toast.error("Don't skip ahead! Watch the video to earn BrainPoints.");
        lastToastTimeRef.current = now;
      }
      videoRef.current.currentTime = lastTimeRef.current || 0;
    } else {
      lastTimeRef.current = time;
    }

    setCurrentTime(time);
    onTimeUpdate(time);
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleSliderChange = (value: number[]) => {
    const newTime = value[0];

    // Skip prevention logic
    const allowSeek = isCompleted || newTime <= (lastTimeRef.current || 0) + 5;

    if (videoSource === "YOUTUBE") {
      if (!youtubePlayerRef.current || !isYoutubeReady.current) return;
      if (allowSeek) {
        if (typeof youtubePlayerRef.current.seekTo === "function") {
          youtubePlayerRef.current.seekTo(newTime, true);
        }
        setCurrentTime(newTime);
      } else {
        // Snap back to the allowed time
        const reseekTime = lastTimeRef.current || 0;
        if (typeof youtubePlayerRef.current.seekTo === "function") {
          youtubePlayerRef.current.seekTo(reseekTime, true);
        }
        setCurrentTime(reseekTime); // Force UI update
        const now = Date.now();
        if (now - lastToastTimeRef.current > 3000) {
          toast.error("You must watch the video sequentially.");
          lastToastTimeRef.current = now;
        }
      }
    } else {
      if (!videoRef.current) return;
      if (allowSeek) {
        videoRef.current.currentTime = newTime;
        setCurrentTime(newTime);
      } else {
        // Snap back to the allowed time
        const reseekTime = lastTimeRef.current || 0;
        videoRef.current.currentTime = reseekTime;
        setCurrentTime(reseekTime); // Force UI update
        const now = Date.now();
        if (now - lastToastTimeRef.current > 3000) {
          toast.error("You must watch the video sequentially.");
          lastToastTimeRef.current = now;
        }
      }
    }
  };

  const toggleMute = () => {
    if (videoSource === "YOUTUBE") {
      if (!youtubePlayerRef.current || !isYoutubeReady.current) return;
      if (isMuted) {
        if (typeof youtubePlayerRef.current.unMute === "function") {
          youtubePlayerRef.current.unMute();
        }
      } else {
        if (typeof youtubePlayerRef.current.mute === "function") {
          youtubePlayerRef.current.mute();
        }
      }
      setIsMuted(!isMuted);
    } else {
      if (!videoRef.current) return;
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleVolumeChange = (value: number[]) => {
    const newVolume = value[0];

    if (videoSource === "YOUTUBE") {
      if (!youtubePlayerRef.current || !isYoutubeReady.current) return;
      if (typeof youtubePlayerRef.current.setVolume === "function") {
        youtubePlayerRef.current.setVolume(newVolume * 100); // YouTube wants 0-100
      }
      setVolume(newVolume);
      setIsMuted(newVolume === 0);
    } else {
      if (!videoRef.current) return;
      videoRef.current.volume = newVolume;
      setVolume(newVolume);
      setIsMuted(newVolume === 0);
    }
  };

  const toggleFullscreen = useCallback(async () => {
    if (!containerRef.current) return;
    const element = containerRef.current as any;
    const doc = document as any;

    if (!isFullscreen) {
      // Entering Fullscreen
      try {
        if (element.requestFullscreen) {
          await element.requestFullscreen();
        } else if (element.webkitRequestFullscreen) {
          await element.webkitRequestFullscreen();
        }

        // Try to lock orientation to landscape
        try {
          if (screen.orientation && (screen.orientation as any).lock) {
            await (screen.orientation as any).lock("landscape");
          } else if ((window.screen as any).lockOrientation) {
            (window.screen as any).lockOrientation("landscape");
          }
        } catch {
          console.warn("Orientation lock failed");
        }
      } catch {
        console.warn(
          "Native fullscreen failed, falling back to CSS fullscreen"
        );
      }
      setIsFullscreen(true);
    } else {
      // Exiting Fullscreen
      try {
        if (doc.exitFullscreen) {
          await doc.exitFullscreen();
        } else if (doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        }

        // Unlock orientation
        try {
          if (screen.orientation && (screen.orientation as any).unlock) {
            (screen.orientation as any).unlock();
          }
        } catch {
          // Ignore
        }
      } catch {
        console.warn("Native exit fullscreen failed");
      }
      setIsFullscreen(false);
    }
  }, [isFullscreen]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      const doc = document as any;
      setIsFullscreen(!!(doc.fullscreenElement || doc.webkitFullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener(
        "webkitfullscreenchange",
        handleFullscreenChange
      );
    };
  }, []);

  // Lock body scroll when fullscreen
  useEffect(() => {
    if (isFullscreen) {
      document.body.style.overflow = "hidden";
      // Force scroll to top of viewport for faux fullscreen
      window.scrollTo(0, 0);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isFullscreen]);

  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3000);
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  // NOTE: Removed early return for YouTube to enable custom controls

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

  const playerContent = (
    <div
      ref={containerRef}
      className={cn(
        "bg-black relative overflow-hidden transition-all duration-500",
        isFullscreen
          ? "fixed top-0 left-0 right-0 bottom-0 z-1000000 w-screen h-dvh bg-black animate-in fade-in duration-300 touch-none"
          : "rounded-xl shadow-2xl group border border-white/10 hover:ring-4 ring-primary/20 aspect-video"
      )}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => isPlaying && setShowControls(false)}
      onClick={togglePlay}
    >
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-full h-full max-w-full max-h-full flex items-center justify-center pointer-events-auto">
          {videoSource === "YOUTUBE" ? (
            <div className="w-full h-full relative">
              <div
                ref={youtubeContainerRef}
                className="w-full h-full bg-black shadow-inner"
              />
              {(isApiLoading || loadError) && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 z-50 p-4 text-center">
                  {loadError ? (
                    <>
                      <div className="text-red-400 font-bold mb-2">
                        Error Loading Video
                      </div>
                      <div className="text-white/60 text-xs mb-4">
                        {loadError}
                      </div>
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
                        Connecting to YouTube...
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
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleLoadedMetadata}
              onEnded={onEnded}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              playsInline
            />
          )}
        </div>
      </div>

      {/* Custom Controls Overlay */}
      <div
        className={cn(
          "absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-black/40 flex flex-col justify-between p-4 transition-opacity duration-300",
          showControls ? "opacity-100" : "opacity-0 cursor-none"
        )}
      >
        {/* Top: Title */}
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-white font-medium truncate drop-shadow-md text-sm sm:text-base">
            {title}
          </h3>
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {videoSource === "YOUTUBE" && videoUrl && (
              <a
                href={videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="text-white/70 hover:text-white transition-colors p-1"
                title="Watch on YouTube"
              >
                <ExternalLink className="size-3.5 sm:size-4" />
              </a>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20 h-7 w-7 sm:h-8 sm:w-8"
              onClick={(e) => {
                e.stopPropagation();
                // Playback rate mostly for native, complicated for YT combined
                const newRate = playbackRate === 2 ? 0.5 : playbackRate + 0.5;
                if (videoSource === "UPLOAD" && videoRef.current) {
                  videoRef.current.playbackRate = newRate;
                } else if (
                  videoSource === "YOUTUBE" &&
                  youtubePlayerRef.current &&
                  isYoutubeReady.current
                ) {
                  if (
                    typeof youtubePlayerRef.current.setPlaybackRate ===
                    "function"
                  ) {
                    youtubePlayerRef.current.setPlaybackRate(newRate);
                  }
                }
                setPlaybackRate(newRate);
              }}
            >
              <span className="text-[10px] sm:text-xs font-bold">
                {playbackRate}x
              </span>
            </Button>
          </div>
        </div>

        {/* Middle: Play Button Overlay */}
        <div className="flex-1 flex items-center justify-center min-h-0">
          {!isPlaying && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                togglePlay();
              }}
              className="bg-primary/90 text-primary-foreground p-4 sm:p-6 rounded-full shadow-2xl transform transition hover:scale-110 active:scale-95"
            >
              <Play className="size-8 sm:size-10 fill-current" />
            </button>
          )}
        </div>

        {/* Bottom: Controls */}
        <div
          className="sm:space-y-4 space-y-2 shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="group/slider relative">
            <Slider
              value={[currentTime]}
              max={duration || 100}
              step={0.1}
              onValueChange={handleSliderChange}
              className="cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between gap-2 sm:gap-4 h-8 sm:h-10">
            <div className="flex items-center gap-2 sm:gap-4 h-full">
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/20 h-full w-8 sm:w-10 shrink-0"
                onClick={togglePlay}
              >
                {isPlaying ? (
                  <Pause className="size-5 sm:size-6 fill-current" />
                ) : (
                  <Play className="size-5 sm:size-6 fill-current" />
                )}
              </Button>

              <div className="flex items-center gap-1 sm:gap-2 group/volume h-full">
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-white hover:bg-white/20 h-8 w-8 shrink-0"
                  onClick={toggleMute}
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="size-4 sm:size-5" />
                  ) : (
                    <Volume2 className="size-4 sm:size-5" />
                  )}
                </Button>
                <div className="hidden sm:block w-0 overflow-hidden group-hover/volume:w-24 transition-all duration-300">
                  <Slider
                    value={[isMuted ? 0 : volume]}
                    max={1}
                    step={0.01}
                    onValueChange={handleVolumeChange}
                    className="w-20"
                  />
                </div>
              </div>

              <div className="text-white text-[10px] sm:text-xs font-mono select-none whitespace-nowrap">
                {formatTime(currentTime)} / {formatTime(duration)}
              </div>
            </div>

            <div className="flex items-center h-full">
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/20 h-full w-8 sm:w-10"
                onClick={toggleFullscreen}
              >
                {isFullscreen ? (
                  <Minimize className="size-5 sm:size-6" />
                ) : (
                  <Maximize className="size-5 sm:size-6" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (!isMounted)
    return <div className="aspect-video bg-muted rounded-xl animate-pulse" />;

  return playerContent;
}

// Improved regex to handle various YouTube URL formats including shorts, youtu.be, etc.
function getYouTubeID(url: string) {
  if (!url) return null;
  const regExp =
    /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[7].length === 11 ? match[7] : null;
}
