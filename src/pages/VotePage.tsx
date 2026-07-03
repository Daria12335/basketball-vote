import { useEffect } from "react";
import { Link } from "react-router-dom";
import { BarChart3 } from "lucide-react";
import { players } from "@/data/players";
import { useVoteStore } from "@/store/voteStore";
import Banner from "@/components/Banner";
import PlayerCard from "@/components/PlayerCard";
import Leaderboard from "@/components/Leaderboard";
import VoteModal from "@/components/VoteModal";

export default function VotePage() {
  const { initVotes, initialized, refreshVotes } = useVoteStore();

  useEffect(() => {
    initVotes();
  }, [initVotes]);

  // 每10秒自动刷新票数，让排行榜实时反映其他人的投票
  useEffect(() => {
    if (!initialized) return;
    const timer = setInterval(() => refreshVotes(), 10000);
    return () => clearInterval(timer);
  }, [initialized, refreshVotes]);

  if (!initialized) {
    return (
      <div className="min-h-screen bg-[#0a0e17] flex items-center justify-center">
        <div className="text-orange-400 text-xl animate-pulse" style={{ fontFamily: "'Oswald', sans-serif" }}>
          LOADING...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0e17]">
      {/* 顶部导航 */}
      <nav className="sticky top-0 z-40 bg-[#0a0e17]/80 backdrop-blur-md border-b border-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🏀</span>
            <span className="text-white font-black text-xl tracking-tight" style={{ fontFamily: "'Oswald', sans-serif" }}>
              ALL-STAR VOTE
            </span>
          </div>
          <Link
            to="/stats"
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:text-orange-400 hover:bg-slate-700 transition-all text-sm font-semibold"
          >
            <BarChart3 className="w-4 h-4" />
            数据统计
          </Link>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-6 space-y-8">
        {/* 赛事横幅 */}
        <Banner />

        {/* 主内容区 */}
        <div className="flex flex-col lg:flex-row gap-6">
          {/* 球员卡片网格 */}
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-1 h-6 bg-gradient-to-b from-orange-400 to-amber-500 rounded-full" />
              <h2 className="text-white font-bold text-xl" style={{ fontFamily: "'Oswald', sans-serif" }}>
                候选球员
              </h2>
              <span className="text-slate-500 text-sm ml-2">点击投票按钮为你喜爱的球员投上一票</span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {players.map((player, idx) => (
                <PlayerCard key={player.id} player={player} index={idx} />
              ))}
            </div>
          </div>

          {/* 排行榜侧边栏 */}
          <div className="lg:w-80 shrink-0">
            <div className="lg:sticky lg:top-20">
              <Leaderboard />
            </div>
          </div>
        </div>
      </div>

      {/* 投票成功弹窗 */}
      <VoteModal />

      {/* 底部 */}
      <footer className="mt-12 border-t border-slate-800/50 py-6">
        <div className="max-w-7xl mx-auto px-4 md:px-8 text-center text-slate-600 text-sm">
          2025 篮球全明星赛 · 球员人气投票平台
        </div>
      </footer>
    </div>
  );
}
