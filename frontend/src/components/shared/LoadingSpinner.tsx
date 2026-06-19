import React from "react";

interface LoadingSpinnerProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  /** When true (default), wraps the spinner in a centered flex container with padding */
  padded?: boolean;
}

export function LoadingSpinner({ className = "", size = "md", padded = true }: LoadingSpinnerProps) {
  const sizeClass = size === "sm" ? "h-4 w-4" : size === "lg" ? "h-8 w-8" : "h-6 w-6";
  const spinner = (
    <div className={`animate-spin ${sizeClass} border-2 border-[var(--color-primary)] border-t-transparent rounded-full`} />
  );

  if (padded) {
    return <div className={`flex justify-center py-12 ${className}`}>{spinner}</div>;
  }
  return spinner;
}
