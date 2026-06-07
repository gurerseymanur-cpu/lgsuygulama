import React from "react";
import { 
  Dna, 
  LayoutDashboard, 
  Calculator, 
  MessageSquare, 
  Calendar, 
  Gamepad2, 
  Settings, 
  User, 
  LogOut,
  Sparkles,
  Compass,
  Trophy
} from "lucide-react";
import { UserState } from "../types";

interface SidebarProps {
  user: UserState;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onLogout: () => void;
}

export default function Sidebar({ user, activeTab, onTabChange, onLogout }: SidebarProps) {
  // Navigation tabs config
  const navItems = [
    { id: "dashboard", name: "Anasayfa", icon: LayoutDashboard },
    { id: "school-discover", name: "Lise Keşfet", icon: Compass },
    { id: "net-calculator", name: "Net Analizi", icon: Calculator },
    { id: "competitions", name: "Arkadaşlarla Yarış", icon: Trophy },
    { id: "ai-coach", name: "AI Sınav Koçu", icon: MessageSquare },
    { id: "study-planner", name: "Haftalık Plan", icon: Calendar },
    { id: "games", name: "Zeka Oyunları", icon: Gamepad2 },
    { id: "settings", name: "Ayarlar", icon: Settings },
  ];

  // Derive rank title based on level
  let rank = "LGS Girişkeni";
  if (user.level >= 3 && user.level < 5) rank = "LGS Asistanı";
  if (user.level >= 5 && user.level < 8) rank = "LGS Savaşçısı";
  if (user.level >= 8 && user.level < 12) rank = "LGS Şampiyonu";
  if (user.level >= 12) rank = "LGS Efsanesi";

  return (
    <aside className="w-64 bg-slate-900/90 border-r border-slate-800 backdrop-blur-xl flex flex-col z-40 relative">
      {/* Brand logo header */}
      <div className="p-6 flex items-center gap-3 border-b border-slate-800">
        <div className="w-10 h-10 bg-gradient-to-tr from-indigo-500 to-teal-500 rounded-xl flex items-center justify-center text-white shadow-[0_0_15px_rgba(99,102,241,0.3)] animate-pulse">
          <Dna className="w-5 h-5" />
        </div>
        <div className="flex flex-col">
          <h1 className="font-heading font-extrabold text-lg leading-tight bg-gradient-to-r from-indigo-300 to-teal-300 bg-clip-text text-transparent">
            NetMind
          </h1>
          <span className="text-[9px] text-indigo-400 tracking-widest uppercase font-extrabold flex items-center gap-1">
            <Sparkles className="w-2.5 h-2.5 animate-spin" style={{ animationDuration: '4s' }} /> LGS AI KOÇ
          </span>
        </div>
      </div>

      {/* Main navigation links */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <ul className="flex flex-col gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <li key={item.id}>
                <button
                  onClick={() => onTabChange(item.id)}
                  className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl font-heading font-semibold text-sm transition-all duration-250 cursor-pointer text-left outline-none ${
                    isActive
                      ? "bg-gradient-to-r from-indigo-500/15 to-slate-900/5 border-l-4 border-indigo-500 text-white shadow-inner"
                      : "text-slate-400 hover:bg-slate-800/80 hover:text-white"
                  }`}
                >
                  <Icon className={`w-[18px] h-[18px] ${isActive ? "text-indigo-400 drop-shadow-[0_0_8px_rgba(99,102,241,0.4)]" : "text-slate-400"}`} />
                  <span>{item.name}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Sidebar Footer student profile details */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/20 flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-750 flex items-center justify-center text-white shrink-0">
            <User className="w-5 h-5 text-indigo-400" />
          </div>
          <div className="flex flex-col overflow-hidden">
            <h4 className="font-heading text-xs font-bold text-white truncate">{user.username}</h4>
            <p className="text-[10px] text-indigo-400 font-semibold">{rank}</p>
          </div>
        </div>

        <button
          onClick={() => {
            if (confirm("Oturumu kapatmak istediğinizden emin misiniz?")) {
              onLogout();
            }
          }}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 hover:border-red-500/40 rounded-lg text-xs font-heading font-semibold transition-all duration-200 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" /> Oturumu Kapat
        </button>
      </div>
    </aside>
  );
}
