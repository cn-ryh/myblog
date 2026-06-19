"use client";

import { useState } from "react";

interface LikeButtonProps {
  count?: number;
  liked?: boolean;
  onLike?: () => void;
  onUnlike?: () => void;
}

export default function LikeButton({ count = 0, liked = false, onLike, onUnlike }: LikeButtonProps) {
  const [isLiked, setIsLiked] = useState(liked);
  const [likeCount, setLikeCount] = useState(count);
  const [animating, setAnimating] = useState(false);

  const handleClick = () => {
    if (isLiked) {
      setIsLiked(false);
      setLikeCount(Math.max(0, likeCount - 1));
      onUnlike?.();
    } else {
      setIsLiked(true);
      setLikeCount(likeCount + 1);
      setAnimating(true);
      onLike?.();
      setTimeout(() => setAnimating(false), 500);
    }
  };

  return (
    <button
      onClick={handleClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all duration-300 hover:scale-105 ${
        isLiked
          ? "bg-pink-50 border-pink-300 text-pink-500"
          : "bg-white border-pink-200 text-gray-500 hover:bg-pink-50 hover:text-pink-500"
      }`}
    >
      <span className={`text-xl transition-transform duration-300 ${isLiked && animating ? "scale-125" : ""}`}>
        {isLiked ? "❤️" : "🤍"}
      </span>
      <span className="text-sm font-medium">{likeCount}</span>
    </button>
  );
}