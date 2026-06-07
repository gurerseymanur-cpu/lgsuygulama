import React, { useState, useEffect, useRef } from "react";
import { Bell, FireExtinguisher, Flame, Trash2, Trophy, Menu } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { UserState } from "../types";

interface TopbarProps {
  user: UserState;
  onClearNotifications: () => void;
  onMarkNotificationsRead: () => void;
  onOpenMenu?: () => void;
}

export default function Topbar({ user, onClearNotifications, onMarkNotificationsRead, onOpenMenu }: TopbarProps) {
  const [showNotifs, setShowNotifs] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ days: 8, hours: 19, minutes: 53, seconds: 20 });
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close notifications dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowNotifs(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // LGS Countdown logic
  useEffect(() => {
    let targetTime = localStorage.getItem("netmind_lgs_countdown_target");
    if (!targetTime) {
      const now = Date.now();
      // Target is 8 days, 19 hours, 53 minutes, 20 seconds in future initially
      const duration = (8 * 24 * 60 * 60 * 1000) + (19 * 60 * 60 * 1000) + (53 * 60 * 1000) + (20 * 1000);
      targetTime = String(now + duration);
      localStorage.setItem("netmind_lgs_countdown_target", targetTime);
    }

    const targetTimestamp = parseInt(targetTime);

    const interval = setInterval(() => {
      const now = Date.now();
      let diff = targetTimestamp - now;
      if (diff <= 0) {
        diff = 0;
        clearInterval(interval);
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const unreadCount = user.notifications.filter((n) => n.unread).length;

  const handleToggleNotifs = () => {
    const isOpening = !showNotifs;
    setShowNotifs(isOpening);
    if (isOpening) {
      onMarkNotificationsRead();
    }
  };

  const nextLevelXP = user.level * 100;
  const xpPercent = Math.min(100, Math.max(0, (user.xp / nextLevelXP) * 100));

  return (
    <header className="h-20 bg-slate-950/75 border-b border-slate-800 backdrop-blur-md flex items-center justify-between px-6 md:px-8 relative z-50">
      {/* Topbar Left - Streak & XP Widget */}
      <div className="flex items-center gap-3.5 md:gap-6">
        {/* Mobile Hamburger menu */}
        <button 
          id="mobile-nav-hamburger-btn"
          onClick={onOpenMenu}
          className="md:hidden p-2 bg-slate-900/90 hover:bg-slate-800 border border-slate-800/80 hover:border-indigo-500/30 text-slate-300 hover:text-white rounded-xl transition-all cursor-pointer outline-none flex items-center justify-center shadow-inner"
          title="Menüyü Aç"
        >
          <Menu className="w-5 h-5 text-indigo-400" />
        </button>
        {/* Streak Widget */}
        <div 
          className="bg-orange-500/10 border border-orange-500/25 px-4 py-2 rounded-full font-heading font-extrabold text-[#ff8e53] flex items-center gap-2 hover:scale-105 transition-transform duration-300 pointer-events-auto cursor-help shadow-[0_0_12px_rgba(255,107,53,0.15)]"
          title="Günlük Çalışma Serin! Her gün girerek serini koru!"
        >
          <Flame className="w-5 h-5 text-[#ff8a00] animate-bounce" />
          <span className="text-sm md:text-base">
            {user.streak} <span className="font-semibold text-xs md:text-sm">GÜN</span>
          </span>
        </div>

        {/* Level XP Widget */}
        <div className="flex flex-col gap-0.5 sm:gap-1 w-24 xs:w-36 sm:w-44 md:w-56">
          <div className="flex justify-between items-center text-[10px] sm:text-xs font-semibold font-heading">
            <span className="text-pink-400 flex items-center gap-0.5 font-bold">
              LVL <strong className="text-xs sm:text-sm">{user.level}</strong>
            </span>
            <span className="text-slate-400 font-medium text-[9px] sm:text-[11px]">{user.xp}/{nextLevelXP} XP</span>
          </div>
          <div className="h-1.5 sm:h-2 bg-slate-800 rounded-full border border-slate-750 overflow-hidden">
            <div 
              style={{ width: `${xpPercent}%` }} 
              className="h-full bg-gradient-to-r from-pink-500 to-violet-600 rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(236,72,153,0.4)]"
            />
          </div>
        </div>
      </div>

      {/* Topbar Right - Notifications (BİRAZ DAHA AŞAĞIDA) & Countdown */}
      <div className="flex items-center gap-4">
        {/* LGS Countdown Widget (Hidden on mobile to save UI space) */}
        <div className="hidden lg:flex items-center gap-4 bg-slate-900 border border-slate-800 rounded-xl px-4 py-1.5 shadow-md">
          <div className="font-heading font-bold text-[10px] uppercase tracking-wider text-pink-400 leading-tight border-r border-slate-800 pr-4 w-16">
            LGS'ye kalan
          </div>
          <div className="flex items-center gap-1.5 font-heading">
            {/* Days */}
            <div className="flex flex-col items-center min-w-9">
              <span className="text-[17px] font-extrabold text-white bg-slate-800 px-2 py-0.5 rounded-lg border border-slate-755">{String(timeLeft.days).padStart(2, "0")}</span>
              <span className="text-[8px] text-slate-400 font-bold mt-1">GÜN</span>
            </div>
            <span className="text-pink-400 font-black text-sm relative -top-2">:</span>

            {/* Hours */}
            <div className="flex flex-col items-center min-w-9">
              <span className="text-[17px] font-extrabold text-white bg-slate-800 px-2 py-0.5 rounded-lg border border-slate-755">{String(timeLeft.hours).padStart(2, "0")}</span>
              <span className="text-[8px] text-slate-400 font-bold mt-1">SAAT</span>
            </div>
            <span className="text-pink-400 font-black text-sm relative -top-2">:</span>

            {/* Mins */}
            <div className="flex flex-col items-center min-w-9">
              <span className="text-[17px] font-extrabold text-white bg-slate-800 px-2 py-0.5 rounded-lg border border-slate-755">{String(timeLeft.minutes).padStart(2, "0")}</span>
              <span className="text-[8px] text-slate-400 font-bold mt-1">DAKİKA</span>
            </div>
            <span className="text-pink-400 font-black text-sm relative -top-2">:</span>

            {/* Secs */}
            <div className="flex flex-col items-center min-w-9">
              <span className="text-[17px] font-extrabold text-white bg-slate-800 px-2 py-0.5 rounded-lg border border-slate-755 text-transparent bg-clip-text bg-gradient-to-b from-white to-pink-500">{String(timeLeft.seconds).padStart(2, "0")}</span>
              <span className="text-[8px] text-pink-400 font-bold mt-1">SANİYE</span>
            </div>
          </div>
        </div>

        {/* Dynamic & Beautiful Floating Notifications Dropdown Panel */}
        <div ref={dropdownRef} className="relative">
          <button 
            onClick={handleToggleNotifs}
            className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all border outline-none relative cursor-pointer ${
              showNotifs 
                ? "bg-pink-500/20 border-pink-500 text-pink-400" 
                : "bg-slate-900 border-slate-800 hover:bg-slate-800 hover:border-pink-500/45 text-slate-200"
            }`}
          >
            <Bell className={`w-5 h-5 ${unreadCount > 0 ? "animate-swing" : ""}`} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-pink-500 text-white text-[9px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-slate-950 shadow-md animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {/* LOWERED DROPDOWN LIST (Top spacing has been increased to top-[76px] to sit lower and float elegantly) */}
          <AnimatePresence>
            {showNotifs && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="absolute right-0 top-[76px] w-80 bg-slate-900 border border-slate-800 rounded-2xl shadow-[0_20px_40px_rgba(0,0,0,0.6),0_0_30px_rgba(236,72,153,0.15)] backdrop-blur-xl overflow-hidden"
              >
                {/* Header */}
                <div className="flex justify-between items-center px-4 py-3.5 border-b border-slate-800 bg-slate-950/20">
                  <h4 className="font-heading text-sm font-bold text-white flex items-center gap-1.5">
                    <Trophy className="w-4 h-4 text-pink-500" /> Koç Bildirimleri
                  </h4>
                  {user.notifications.length > 0 && (
                    <button 
                      onClick={onClearNotifications}
                      className="text-pink-500 hover:text-pink-400 text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Tümünü Sil
                    </button>
                  )}
                </div>

                {/* Notification List Container */}
                <div className="max-h-[300px] overflow-y-auto divide-y divide-slate-800 scrollbar-thin scrollbar-thumb-slate-800">
                  {user.notifications.length === 0 ? (
                    <div className="py-12 px-6 text-center text-slate-400 text-xs flex flex-col items-center gap-2">
                      <Bell className="w-8 h-8 text-slate-600 stroke-[1.5]" />
                      Yeni bir bildiriminiz bulunmuyor.
                    </div>
                  ) : (
                    user.notifications.map((n) => (
                      <div 
                        key={n.id} 
                        className={`p-4 flex gap-3 transition-colors hover:bg-slate-850 ${
                          n.unread ? "bg-pink-500/5 animate-pulse" : ""
                        }`}
                      >
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          n.icon.includes("fire") ? "bg-orange-500/10 text-orange-400" : 
                          n.icon.includes("robot") ? "bg-pink-500/10 text-pink-400" :
                          n.icon.includes("trophy") ? "bg-pink-500/10 text-pink-400" : "bg-violet-500/10 text-violet-400"
                        }`}>
                          {/* Fallback to simple icon or visual symbol */}
                          <Trophy className="w-4 h-4" />
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-xs text-slate-200 leading-relaxed font-medium">{n.text}</span>
                          <span className="text-[10px] text-slate-500 font-semibold">{n.time}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
