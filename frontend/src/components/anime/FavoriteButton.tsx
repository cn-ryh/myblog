"use client";

import { useState } from "react";

interface FavoriteButtonProps {
  favorited?: boolean;
  onFavorite?: () => void;
  onUnfavorite?: () => void;
}

export default function FavoriteButton({ favorited = false, onFavorite, onUnfavorite }: FavoriteButtonProps) {
  const [isFavorited, setIsFavorited] = useState(favorited);
  const [animating, setAnimating] = useState(false);

  const handleClick = () => {
    if (isFavorited) {
      setIsFavorited(false);
      onUnfavorite?.();
    } else {
      setIsFavorited(true);
      setAnimating(true);
      onFavorite?.();
      setTimeout(() => setAnimating(false), 500);
    }
  };

  return (
    <button
      onClick={handleClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all duration-300 hover:scale-105 ${
        isFavorited
          ? "bg-yellow-50 border-yellow-300 text-yellow-600"
          : "bg-white border-yellow-200 text-gray-500 hover:bg-yellow-50 hover:text-yellow-600"
      }`}
    >
      <span className={`text-xl transition-transform duration-300 ${isFavorited && animating ? "scale-125" : ""}`}>
        {isFavorited ? "⭐" : "☆"}
      </span>
      <span className="text-sm font-medium">{isFavorited ? "已收藏" : "收藏"}</span>
    </button>
  );
}