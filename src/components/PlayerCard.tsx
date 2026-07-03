import { useState } from "react";
import { Check, Vote, Loader2 } from "lucide-react";
import { Player } from "@/data/players";
import { useVoteStore } from "@/store/voteStore";

interface PlayerCardProps {
  player: Player;
  index: number;
}

export default function PlayerCard({ player, index }: PlayerCardProps) {
  const [imgError, setImgError] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const { votes, voteForPlayer, votedFor, voting } = useVoteStore();
  const hasVoted = votedFor.has(player.id);
  const voteCount = votes[player.id] || 0;

  const positionColors: Record<string, string> = {
    PG: "from-blue-500 to-cyan-400",
    SG: "from-purple-500 to-pink-400",
    SF: "from-green-500 to-emerald-400",
    PF: "from-orange-500 to-amber-400",
    C: "from-red-500 to-rose-400",
  };

  const teamColors: Record<string, string> = {
    "猛虎队": "border-orange-500/40",
    "飞龙队": "border-blue-500/40",
    "雷霆队": "border-red-500/40",
    "烈焰队": "border-green-500/40",
  };

  return (
    <div
      className="group relative rounded-xl overflow-hidden bg-gradient-to-b from-slate-800/80 to-slate-900/90 border border-slate-700/50 transition-all duration-300 hover:scale-[1.03] hover:shadow-2xl hover:shadow-orange-500/10"
      style={{
        animationDelay: `${index * 50}ms`,
        animation: "fadeInUp 0.5s ease-out both",
      }}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      {/* 队伍色条 */}
      <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${teamColors[player.team] || "border-slate-500/40"}`} />

      {/* 球员照片 */}
      <div className="relative w-full aspect-[3/4] overflow-hidden bg-slate-800">
        {!imgError ? (
          <img
            src={player.photoUrl}
            alt={player.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            onError={() => setImgError(true)}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-slate-700 to-slate-800">
            <span className="text-5xl font-black text-slate-500" style={{ fontFamily: "'Oswald', sans-serif" }}>
              #{player.number}
            </span>
            <span className="text-sm text-slate-500 mt-1">{player.name}</span>
          </div>
        )}

        {/* 号码覆盖层 */}
        <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-sm rounded-lg px-2 py-1">
          <span className="text-orange-400 font-bold text-lg" style={{ fontFamily: "'Oswald', sans-serif" }}>
            #{player.number}
          </span>
        </div>

        {/* 位置标签 */}
        <div className={`absolute top-2 right-2 bg-gradient-to-r ${positionColors[player.position] || "from-slate-500 to-slate-400"} rounded-lg px-2 py-1`}>
          <span className="text-white font-bold text-xs tracking-wider" style={{ fontFamily: "'Oswald', sans-serif" }}>
            {player.position}
          </span>
        </div>

        {/* 渐变遮罩 */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-slate-900 to-transparent" />

        {/* Hover投票覆盖 */}
        <div className={`absolute inset-0 bg-orange-500/10 transition-opacity duration-300 ${isHovering && !hasVoted ? "opacity-100" : "opacity-0"}`} />
      </div>

      {/* 球员信息 */}
      <div className="relative px-4 py-3">
        <h3 className="text-white font-bold text-lg leading-tight" style={{ fontFamily: "'Oswald', sans-serif" }}>
          {player.name}
        </h3>
        <div className="flex items-center justify-between mt-1">
          <span className="text-slate-400 text-sm">{player.team}</span>
          <span className="text-orange-400/80 text-sm font-semibold">
            {voteCount} 票
          </span>
        </div>

        {/* 投票按钮 */}
        <button
          onClick={() => !hasVoted && !voting && voteForPlayer(player.id)}
          disabled={hasVoted || voting}
          className={`mt-3 w-full py-2.5 rounded-lg font-bold text-sm tracking-wider transition-all duration-300 flex items-center justify-center gap-2 ${
            hasVoted
              ? "bg-green-500/20 text-green-400 border border-green-500/30 cursor-default"
              : voting
                ? "bg-slate-700 text-slate-400 cursor-wait"
                : "bg-gradient-to-r from-orange-500 to-amber-500 text-white hover:from-orange-400 hover:to-amber-400 hover:shadow-lg hover:shadow-orange-500/25 active:scale-95"
          }`}
          style={{ fontFamily: "'Oswald', sans-serif" }}
        >
          {hasVoted ? (
            <>
              <Check className="w-4 h-4" />
              已投票
            </>
          ) : voting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              投票中...
            </>
          ) : (
            <>
              <Vote className="w-4 h-4" />
              投TA一票
            </>
          )}
        </button>
      </div>
    </div>
  );
}
