import React from "react";

interface EmptyStateProps {
  message: string;
  className?: string;
  children?: React.ReactNode;
}

export function EmptyState({ message, className = "", children }: EmptyStateProps) {
  return (
    <div className={`text-center py-12 admin-text-muted ${className}`}>
      <p>{message}</p>
      {children && <div className="mt-2">{children}</div>}
    </div>
  );
}
