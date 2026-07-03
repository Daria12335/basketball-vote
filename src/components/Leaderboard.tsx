import { useEffect, useState } from "react";
import { Trophy, TrendingUp } from "lucide-react";
import { players } from "@/data/players";
import { useVoteStore } from "@/store/voteStore";

export default function Leaderboard() {
  const { votes } = useVoteStore();
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    setAnimate(true);
    const timer = setTimeout(() => setAnimate(false), 600);
    return () => clearTimeout(timer);
  }, [votes]);

  const ranking = Object.entries(votes)
    .map(([playerId, v]) => {
      const player = players.find((p) => p.id === playerId);
      return { playerId, votes: v, player };
    })
    .filter((r) => r.player)
    .sort((a, b) => b.votes - a.votes)
    .slice(0, 10);

  const maxVotes = ranking.length > 0 ? ranking[0].votes : 1;

  const medalColors = [
    "text-yellow-400",
    "text-slate-300",
    "text-amber-600",
  ];

  return (
    <div className="bg-slate-900/80 border border-slate-700/50 rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-700/50 flex items-center gap-2">
        <Trophy className="w-5 h-5 text-yellow-400" />
        <h2 className="text-white font-bold text-lg" style={{ fontFamily: "'Oswald', sans-serif" }}>
          实时排行榜
        </h2>
        <TrendingUp className="w-4 h-4 text-orange-400 ml-auto animate-pulse" />
      </div>

      <div className="p-4 space-y-2">
        {ranking.length === 0 ? (
          <div className="text-center py-8 text-slate-500 text-sm">
            暂无投票数据
          </div>
        ) : (
          ranking.map((item, idx) => (
            <div
              key={item.playerId}
              className={`flex items-center gap-3 p-2 rounded-lg transition-all duration-300 ${
                animate ? "translate-x-1" : ""
              } ${idx === 0 ? "bg-yellow-500/5 border border-yellow-500/10" : "hover:bg-slate-800/50"}`}
            >
              {/* 排名 */}
              <div className={`w-7 h-7 flex items-center justify-center rounded-full font-bold text-sm ${
                idx < 3
                  ? `${medalColors[idx]} bg-slate-800 border border-current/20`
                  : "text-slate-500 bg-slate-800/50"
              }`} style={{ fontFamily: "'Oswald', sans-serif" }}>
                {idx + 1}
              </div>

              {/* 球员信息 */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-white font-semibold text-sm truncate">
                    {item.player!.name}
                  </span>
                  <span className="text-slate-500 text-xs">
                    {item.player!.position}
                  </span>
                </div>
                {/* 进度条 */}
                <div className="mt-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-400 transition-all duration-500"
                    style={{ width: maxVotes > 0 ? `${(item.votes / maxVotes) * 100}%` : "0%" }}
                  />
                </div>
              </div>

              {/* 票数 */}
              <div className="text-orange-400 font-bold text-sm min-w-[3rem] text-right" style={{ fontFamily: "'Oswald', sans-serif" }}>
                {item.votes}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
