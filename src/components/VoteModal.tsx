import { useEffect, useState } from "react";
import { X, PartyPopper } from "lucide-react";
import { players } from "@/data/players";
import { useVoteStore } from "@/store/voteStore";

export default function VoteModal() {
  const { showVoteModal, lastVotedPlayerId, closeModal } = useVoteStore();
  const [animPhase, setAnimPhase] = useState(0);

  const player = players.find((p) => p.id === lastVotedPlayerId);

  useEffect(() => {
    if (showVoteModal) {
      setAnimPhase(1);
      const t1 = setTimeout(() => setAnimPhase(2), 300);
      const t2 = setTimeout(() => closeModal(), 2500);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    } else {
      setAnimPhase(0);
    }
  }, [showVoteModal, closeModal]);

  if (!showVoteModal || !player) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* 背景遮罩 */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={closeModal} />

      {/* 弹窗主体 */}
      <div
        className={`relative z-10 bg-gradient-to-b from-slate-800 to-slate-900 border border-orange-500/30 rounded-2xl p-8 max-w-sm w-full text-center shadow-2xl shadow-orange-500/10 transition-all duration-300 ${
          animPhase >= 1 ? "scale-100 opacity-100" : "scale-75 opacity-0"
        }`}
      >
        {/* 关闭按钮 */}
        <button
          onClick={closeModal}
          className="absolute top-3 right-3 text-slate-500 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* 篮球弹跳动画 */}
        <div className={`mb-4 transition-all duration-500 ${animPhase >= 2 ? "translate-y-0" : "-translate-y-8 opacity-0"}`}>
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 shadow-lg shadow-orange-500/30"
            style={{ animation: "bounce 0.6s ease-out" }}
          >
            <span className="text-3xl">🏀</span>
          </div>
        </div>

        {/* 成功文字 */}
        <div className={`transition-all duration-500 delay-200 ${animPhase >= 2 ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}>
          <PartyPopper className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
          <h3 className="text-2xl font-black text-white" style={{ fontFamily: "'Oswald', sans-serif" }}>
            投票成功！
          </h3>
          <p className="text-orange-300 mt-2 text-lg font-semibold">
            你为 <span className="text-orange-400">{player.name}</span> 投出了一票
          </p>
          <p className="text-slate-400 text-sm mt-1">
            #{player.number} · {player.position} · {player.team}
          </p>
        </div>

        {/* 感谢信息 */}
        <div className={`mt-6 transition-all duration-500 delay-300 ${animPhase >= 2 ? "opacity-100" : "opacity-0"}`}>
          <p className="text-slate-500 text-sm">感谢参与，继续为你喜爱的球员加油！</p>
        </div>
      </div>
    </div>
  );
}
