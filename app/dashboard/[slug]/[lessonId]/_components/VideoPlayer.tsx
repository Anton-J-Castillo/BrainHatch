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

  useEffect(() => {
    onTimeUpdateRef.current = onTimeUpdate;
    onEndedRef.current = onEnded;
  }, [onTimeUpdate, onEnded]);

  // --- YouTube IFrame API Setup ---
  useEffect(() => {
    if (videoSource !== "YOUTUBE" || !videoUrl) {
      return;
    }

    const videoId = getYouTubeID(videoUrl);
    if (!videoId) return;

    const initPlayer = () => {
      // Check if player is already initialized
      if (youtubePlayerRef.current) {
        return;
      }

      if (!(window as any).YT || !(window as any).YT.Player) {
        setTimeout(initPlayer, 100);
        return;
      }

      if (!youtubeContainerRef.current) return;

      try {
        youtubePlayerRef.current = new (window as any).YT.Player(
          youtubeContainerRef.current, // Use ref instead of ID string
          {
            videoId: videoId,
            height: "100%",
            width: "100%",
            playerVars: {
              autoplay: 0,
              controls: 0, // Disable native controls
              disablekb: 1, // Disable keyboard controls
              modestbranding: 1, // Minimize YouTube branding
              rel: 0, // Don't show related videos
              enablejsapi: 1,
              origin: window.location.origin,
              iv_load_policy: 3, // Hide video annotations
              fs: 0, // Hide fullscreen button
              cc_load_policy: 0, // Hide closed captions by default
            },
            events: {
              onStateChange: (event: any) => {
                if (event.data === 0) {
                  // Use ref current value
                  if (onEndedRef.current) onEndedRef.current();
                }
              },
              onReady: () => {
                isYoutubeReady.current = true;
              },
              onError: (event: any) => {
                console.error("YouTube Player Error:", event.data);
              },
            },
          }
        );
      } catch (e) {
        console.error("Error creating YouTube player", e);
      }
    };

    if (!(window as any).YT) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      const firstScriptTag = document.getElementsByTagName("script")[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
      (window as any).onYouTubeIframeAPIReady = initPlayer;
    } else {
      initPlayer();
    }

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
            } else if (!isCompleted && time > currentMax + 10) {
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
          // In strict mode, destroy might remove the iframe.
          // We need to restore the div if we want re-init to work, but
          // using a ref based approach usually handles this better if component unmounts.
          // If just updating, we might want to keep it?
          // For now, destroy safely.
          youtubePlayerRef.current.destroy();
          youtubePlayerRef.current = null;
          isYoutubeReady.current = false;
        } catch (e) {
          console.error("Error destroying YouTube player", e);
        }
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoSource, videoUrl]); // isCompleted and lastTimeRef are accessed via refs

  // --- Unified Controls Logic ---
  const togglePlay = useCallback(() => {
    if (videoSource === "YOUTUBE") {
      if (!youtubePlayerRef.current) return;
      if (isPlaying) {
        youtubePlayerRef.current.pauseVideo();
      } else {
        youtubePlayerRef.current.playVideo();
      }
      setIsPlaying(!isPlaying); // Optimistic update, but state change listener will confirm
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
      videoRef.current.currentTime = lastTimeRef.current || 0;
      toast.error("Don't skip ahead! Watch the video to earn BrainPoints.");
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
      if (!youtubePlayerRef.current) return;
      if (allowSeek) {
        youtubePlayerRef.current.seekTo(newTime, true);
        setCurrentTime(newTime);
      } else {
        // Snap back to the allowed time
        const reseekTime = lastTimeRef.current || 0;
        youtubePlayerRef.current.seekTo(reseekTime, true);
        setCurrentTime(reseekTime); // Force UI update
        toast.error("You must watch the video sequentially.");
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
        toast.error("You must watch the video sequentially.");
      }
    }
  };

  const toggleMute = () => {
    if (videoSource === "YOUTUBE") {
      if (!youtubePlayerRef.current) return;
      if (isMuted) {
        youtubePlayerRef.current.unMute();
      } else {
        youtubePlayerRef.current.mute();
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
      if (!youtubePlayerRef.current) return;
      youtubePlayerRef.current.setVolume(newVolume * 100); // YouTube wants 0-100
      setVolume(newVolume);
      setIsMuted(newVolume === 0);
    } else {
      if (!videoRef.current) return;
      videoRef.current.volume = newVolume;
      setVolume(newVolume);
      setIsMuted(newVolume === 0);
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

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

  return (
    <div
      ref={containerRef}
      className={cn(
        "aspect-video bg-black rounded-xl relative overflow-hidden shadow-2xl group transition-all duration-500 border border-white/10",
        isFullscreen
          ? "rounded-none h-screen w-screen"
          : "hover:ring-4 ring-primary/20"
      )}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => isPlaying && setShowControls(false)}
      onClick={togglePlay} // Clicking anywhere toggles play (including overlay)
    >
      {videoSource === "YOUTUBE" ? (
        <div
          ref={youtubeContainerRef}
          className="w-full h-full pointer-events-none"
        />
      ) : (
        // pointer-events-none on iframe container prevents YouTube native controls from capturing clicks,
        // allowing our custom overlay to work.
        <video
          ref={videoRef}
          key={constructedVideoUrl} // Re-mount video if URL changes
          className="w-full h-full object-contain"
          poster={thumbnailUrl}
          src={constructedVideoUrl} // Directly setting src is sometimes better than source tag
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={onEnded}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          playsInline
        />
      )}

      {/* Custom Controls Overlay */}
      <div
        className={cn(
          "absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-black/40 flex flex-col justify-between p-4 transition-opacity duration-300",
          showControls ? "opacity-100" : "opacity-0 cursor-none"
        )}
      >
        {/* Top: Title */}
        <div className="flex items-center justify-between">
          <h3 className="text-white font-medium truncate drop-shadow-md">
            {title}
          </h3>
          <div className="flex items-center gap-2">
            {videoSource === "YOUTUBE" && videoUrl && (
              <a
                href={videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="text-white/70 hover:text-white transition-colors"
                title="Watch on YouTube"
              >
                <ExternalLink className="size-4" />
              </a>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20 h-8 w-8"
              onClick={(e) => {
                e.stopPropagation();
                // Playback rate mostly for native, complicated for YT combined
                const newRate = playbackRate === 2 ? 0.5 : playbackRate + 0.5;
                if (videoSource === "UPLOAD" && videoRef.current) {
                  videoRef.current.playbackRate = newRate;
                } else if (
                  videoSource === "YOUTUBE" &&
                  youtubePlayerRef.current
                ) {
                  youtubePlayerRef.current.setPlaybackRate(newRate);
                }
                setPlaybackRate(newRate);
              }}
            >
              <span className="text-xs font-bold leading-none">
                {playbackRate}x
              </span>
            </Button>
          </div>
        </div>

        {/* Middle: Play Button Overlay */}
        <div className="flex-1 flex items-center justify-center">
          {!isPlaying && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                togglePlay();
              }}
              className="bg-primary/90 text-primary-foreground p-6 rounded-full shadow-2xl transform transition hover:scale-110 active:scale-95"
            >
              <Play className="size-10 fill-current" />
            </button>
          )}
        </div>

        {/* Bottom: Controls */}
        <div className="space-y-4" onClick={(e) => e.stopPropagation()}>
          <div className="group/slider relative">
            <Slider
              value={[currentTime]}
              max={duration || 100}
              step={0.1}
              onValueChange={handleSliderChange}
              className="cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/20 h-10 w-10 shrink-0"
                onClick={togglePlay}
              >
                {isPlaying ? (
                  <Pause className="size-6 fill-current" />
                ) : (
                  <Play className="size-6 fill-current" />
                )}
              </Button>

              <div className="flex items-center gap-2 group/volume">
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-white hover:bg-white/20 h-8 w-8 shrink-0"
                  onClick={toggleMute}
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="size-5" />
                  ) : (
                    <Volume2 className="size-5" />
                  )}
                </Button>
                <div className="w-0 overflow-hidden group-hover/volume:w-24 transition-all duration-300">
                  <Slider
                    value={[isMuted ? 0 : volume]}
                    max={1}
                    step={0.01}
                    onValueChange={handleVolumeChange}
                    className="w-20"
                  />
                </div>
              </div>

              <div className="text-white text-xs font-mono select-none">
                {formatTime(currentTime)} / {formatTime(duration)}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/20 h-10 w-10"
                onClick={toggleFullscreen}
              >
                {isFullscreen ? (
                  <Minimize className="size-6" />
                ) : (
                  <Maximize className="size-6" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Improved regex to handle various YouTube URL formats including shorts, youtu.be, etc.
function getYouTubeID(url: string) {
  if (!url) return null;
  const regExp =
    /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[7].length === 11 ? match[7] : null;
}
