"use client";

import * as React from "react";
import { cn, getInitials } from "@/lib/utils";

export function Avatar({ src, name, className }: { src?: string | null; name: string; className?: string }) {
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null);
  return (
    <span
      className={cn(
        "relative inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent font-bold text-foreground select-none",
        className
      )}
    >
      {/* Initials sit underneath, so there's something to see while a photo loads */}
      <span aria-hidden="true">{getInitials(name)}</span>
      {src && src !== failedSrc && (
        // Avatars can live on any host, so they skip the image optimizer
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" onError={() => setFailedSrc(src)} className="absolute inset-0 size-full object-cover" />
      )}
    </span>
  );
}
