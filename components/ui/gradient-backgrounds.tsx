"use client";

import { cn } from "@/lib/utils";

interface GradientBackgroundProps {
  className?: string;
}

export default function GradientBackground({ className }: GradientBackgroundProps) {
  return (
    <div
      className={cn("absolute inset-0 z-0", className)}
      style={{
        backgroundImage: "radial-gradient(125% 125% at 50% 10%, #ffffff 40%, #10b981 100%)",
        backgroundSize: "100% 100%",
      }}
    />
  );
}
