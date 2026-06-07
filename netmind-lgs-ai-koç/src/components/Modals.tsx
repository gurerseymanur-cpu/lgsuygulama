import React from "react";
import { Trophy, Star, X, Sparkles, Award } from "lucide-react";
import { Badge } from "../types";

interface LevelUpModalProps {
  level: number;
  isOpen: boolean;
  onClose: () => void;
}

export function LevelUpModal({ level, isOpen, onClose }: LevelUpModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-[100] flex items-center justify-center p-4">
      <div className="bg-gradient-to-b from-[#180b33] to-[#07050d] border border-[#8a2be2]/30 rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl relative animate-scaleUp">
        
        {/* glowing award icon */}
        <div className="w-20 h-28 bg-gradient-to-br from-yellow-400 to-[#8a2be2] rounded-full flex items-center justify-center text-4xl text-white mx-auto mb-5 shadow-[0_0_25px_rgba(234,179,8,0.4)] relative">
          <Trophy className="w-12 h-12 text-yellow-300 animate-bounce" />
          <div className="absolute top-0 right-0 w-4 h-4 bg-teal-400 rounded-full animate-ping" />
        </div>

        <h2 className="font-heading font-black text-2xl text-white uppercase tracking-wide">
          SEVİYE ATLADIN! 🎉
        </h2>
        <p className="text-sm font-heading font-extrabold text-[#a78bfa] mt-1">
          Artık Seviye {level} oldun!
        </p>

        <p className="text-xs text-gray-400 italic leading-relaxed mt-4 bg-white/[0.02] p-4 rounded-xl border border-white/5">
          "Harika bir ilerleme! LGS hedefine dev bir adım daha yaklaştın. AI koçun seninle gurur duyuyor!"
        </p>

        <button
          onClick={onClose}
          className="w-full mt-6 py-3 bg-[#00f5d4] hover:bg-[#00f5d4]/85 text-black font-heading font-black text-xs rounded-xl shadow-lg shadow-teal-500/10 active:scale-95 transition-all outline-none"
        >
          Çalışmaya Devam Et!
        </button>
      </div>
    </div>
  );
}

interface BadgeModalProps {
  badge: Badge | null;
  isOpen: boolean;
  onClose: () => void;
}

export function BadgeModal({ badge, isOpen, onClose }: BadgeModalProps) {
  if (!isOpen || !badge) return null;

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-[100] flex items-center justify-center p-4">
      <div className="bg-gradient-to-b from-[#0b1c28] to-[#07050d] border border-teal-500/35 rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl relative animate-scaleUp">
        
        {/* glowing award icon */}
        <div className="w-20 h-28 bg-gradient-to-br from-[#00f5d4] to-[#8a2be2] rounded-full flex items-center justify-center text-4xl text-white mx-auto mb-5 shadow-[0_0_25px_rgba(0,245,212,0.4)]">
          <Award className="w-12 h-12 text-[#00f5d4] animate-pulse" />
        </div>

        <h2 className="font-heading font-black text-xs uppercase tracking-widest text-[#00f5d4]">
          Yeni Başarı Kilidi Açıldı! 🏆
        </h2>
        <h3 className="font-heading font-black text-xl text-white mt-1.5 leading-normal">
          {badge.name}
        </h3>
        <p className="text-xs text-gray-400 mt-2 leading-relaxed max-w-[240px] mx-auto font-medium">
          {badge.desc}
        </p>

        <button
          onClick={onClose}
          className="w-full mt-6 py-3 bg-[#8a2be2] hover:bg-[#8a2be2]/85 text-white font-heading font-black text-xs rounded-xl shadow-lg shadow-purple-500/20 active:scale-95 transition-all outline-none"
        >
          Harika!
        </button>
      </div>
    </div>
  );
}
