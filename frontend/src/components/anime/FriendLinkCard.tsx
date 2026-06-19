"use client";

export interface FriendLink {
  id: number;
  name: string;
  url: string;
  avatar?: string;
  description?: string;
}

interface FriendLinkCardProps {
  friend: FriendLink;
}

export default function FriendLinkCard({ friend }: FriendLinkCardProps) {
  const colors = [
    "from-pink-300 to-purple-300",
    "from-purple-300 to-teal-300",
    "from-teal-300 to-cyan-300",
    "from-yellow-300 to-orange-300",
    "from-red-300 to-pink-300",
  ];
  const colorIndex = friend.id % colors.length;

  return (
    <a
      href={friend.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group bg-white rounded-2xl border border-pink-100 p-5 hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
    >
      <div className="flex items-center gap-4">
        {/* Avatar */}
        <div
          className={`w-14 h-14 rounded-xl bg-gradient-to-br ${colors[colorIndex]} flex items-center justify-center text-white text-2xl shadow-md group-hover:scale-110 transition-transform duration-300`}
        >
          {friend.avatar || friend.name.charAt(0)}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <h4 className="font-bold text-gray-700 group-hover:text-pink-500 transition-colors truncate">
            {friend.name}
          </h4>
          {friend.description && (
            <p className="text-sm text-gray-500 mt-1 line-clamp-1">{friend.description}</p>
          )}
        </div>

        {/* Arrow */}
        <span className="text-gray-400 group-hover:text-pink-500 group-hover:translate-x-1 transition-all duration-300">
          →
        </span>
      </div>
    </a>
  );
}