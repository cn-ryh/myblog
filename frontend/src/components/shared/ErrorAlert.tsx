import React from "react";

interface ErrorAlertProps {
  message: string;
  className?: string;
  onDismiss?: () => void;
}

export function ErrorAlert({ message, className = "", onDismiss }: ErrorAlertProps) {
  if (!message) return null;
  return (
    <div className={`p-3 mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded flex items-center justify-between ${className}`}>
      <span>{message}</span>
      {onDismiss && (
        <button type="button" onClick={onDismiss} className="ml-2 text-red-400 hover:text-red-600">
          &times;
        </button>
      )}
    </div>
  );
}
