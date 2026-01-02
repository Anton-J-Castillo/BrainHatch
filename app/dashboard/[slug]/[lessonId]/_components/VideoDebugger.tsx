"use client";

import { useConstructUrl } from "@/hooks/use-construct-url";

interface VideoDebuggerProps {
  videoKey: string;
}

export function VideoDebugger({ videoKey }: VideoDebuggerProps) {
  const constructedUrl = useConstructUrl(videoKey);

  // Only show in development or if explicitly enabled
  if (process.env.NODE_ENV !== "development") return null;

  const debugInfo = {
    key: videoKey,
    url: constructedUrl,
  };

  return (
    <div className="p-4 mb-4 bg-black/80 text-green-400 font-mono text-xs rounded-lg border border-green-500/30">
      <h4 className="font-bold mb-2 uppercase tracking-widest text-green-500">
        Video Debugger
      </h4>
      <div className="space-y-1">
        <div>Video Key: {debugInfo.key}</div>
        <div>URL: {debugInfo.url || "NOT SET"}</div>
        <div className="mt-2 pt-2 border-t border-green-500/20 text-green-500/60">
          Environment: {process.env.NODE_ENV}
        </div>
      </div>
    </div>
  );
}
