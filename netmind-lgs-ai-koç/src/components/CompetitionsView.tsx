import React, { useState, useEffect } from "react";
import { 
  Trophy, 
  Users, 
  Flame, 
  UserPlus, 
  UserMinus,
  Search, 
  Sparkles, 
  Crown, 
  Award,
  Check, 
  X,
  AlertCircle,
  Zap,
  Target,
  Sparkle,
  TrendingUp,
  Send,
  UserCheck
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { UserState } from "../types";

interface CompetitionsViewProps {
  user: UserState;
  onGainXp: (amount: number, msg: string) => void;
}

interface Leader {
  userId: string;
  username: string;
  level: number;
  xp: number;
  streak: number;
  school: string;
  totalQuestions: number;
}

interface Friendship {
  id: string;
  senderId: string;
  senderUsername: string;
  senderLevel: number;
  senderXp: number;
  receiverId: string;
  receiverUsername: string;
  status: "pending" | "accepted";
  createdAt: string;
  friendDetails: {
    username: string;
    level: number;
    xp: number;
    streak: number;
    school: string;
    totalQuestions: number;
  };
}

export default function CompetitionsView({ user, onGainXp }: CompetitionsViewProps) {
  // Navigation Tabs for the modern dashboard - simple and clean spacing tabs
  const [activeTab, setActiveTab] = useState<"leaderboard" | "friends" | "champions">("leaderboard");
  
  // Real database states
  const [leaders, setLeaders] = useState<Leader[] | null>(null);
  const [friendships, setFriendships] = useState<Friendship[]>([]);
  
  // Search & input fields
  const [newFriendUsername, setNewFriendUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Gamified floaters (flying emojis on praise or nudge)
  const [floaters, setFloaters] = useState<{ id: string; emoji: string; x: number; y: number }[]>([]);

  // Fetch Database Data (Leaders & Friendships)
  const fetchData = async () => {
    try {
      const leadersRes = await fetch("/api/leaderboard");
      if (leadersRes.ok) {
        const data = await leadersRes.json();
        setLeaders(data.leaders || []);
      }
      
      const friendsRes = await fetch(`/api/friends/${encodeURIComponent(user.username)}`);
      if (friendsRes.ok) {
        const data = await friendsRes.json();
        setFriendships(data.friendships || []);
      }
    } catch (err) {
      console.error("Yarışma verileri yüklenemedi:", err);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, [user.username]);

  // Push floating emoji animations on-screen
  const addFloater = (emoji: string) => {
    const id = `floater_${Date.now()}_${Math.random()}`;
    const newFloater = {
      id,
      emoji,
      x: 20 + Math.random() * 60, // random horizontal range
      y: 30 + Math.random() * 40
    };
    setFloaters(prev => [...prev, newFloater]);
    setTimeout(() => {
      setFloaters(prev => prev.filter(f => f.id !== id));
    }, 1200);
  };

  // Nudge friend (Dürtme)
  const handleNudge = (friendName: string) => {
    addFloater("⚡");
    addFloater("🔥");
    addFloater("🚀");
    setSuccessMsg(`⚡ ${friendName} arkadaşına tempo artırma sinyali gönderildi!`);
    onGainXp(5, `${friendName} rakibine çalışma uyarısı yolladın! +5 XP`);
  };

  // Congratulate friend (Tebrik)
  const handleCongratulate = (friendName: string) => {
    addFloater("🏆");
    addFloater("🌟");
    addFloater("🎉");
    setSuccessMsg(`🎉 ${friendName} arkadaşının başarısını tebrik ettin!`);
    onGainXp(10, `${friendName} adlı arkadaşını LGS gayretinden ötürü kutladın! +10 XP`);
  };

  // Friend Request Send
  const handleSendFriendRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    const targetName = newFriendUsername.trim();
    if (!targetName) return;

    if (targetName.toLowerCase() === user.username.toLowerCase()) {
      setErrorMsg("Kendinizle arkadaş olamazsınız.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/friends/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderUsername: user.username,
          receiverUsername: targetName
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Uyuşan LGS öğrencisi bulunamadı.");
      } else {
        setSuccessMsg(`Tebrikler! ${targetName} adlı arkadaşına teklif iletildi.`);
        setNewFriendUsername("");
        fetchData();
        onGainXp(15, `Yeni bir LGS yarış arkadaşlığı başlattın! +15 XP`);
      }
    } catch (err) {
      setErrorMsg("Bağlantı esnasında hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  // Accept Friend Request
  const handleAcceptRequest = async (friendshipId: string, name: string) => {
    try {
      const res = await fetch("/api/friends/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: friendshipId })
      });
      if (res.ok) {
        setSuccessMsg(`${name} ile arkadaşlık bağınız kuruldu! İyi çalışmalar. 🎉`);
        fetchData();
        onGainXp(30, `${name} ile arkadaş oldun! +30 XP`);
      }
    } catch (err) {
      console.error("Kabul işlemi başarısız:", err);
    }
  };

  // Delete / Ignore Invitation
  const handleDeleteFriendship = async (friendshipId: string, name: string) => {
    const isPending = friendships.find(f => f.id === friendshipId)?.status === "pending";
    const confirmMessage = isPending 
      ? `${name} kullanıcısının isteğini reddetmek istiyor musunuz?`
      : `${name} adlı arkadaşı listenizden çıkarmak istediğinize emin misiniz?`;
      
    if (!confirm(confirmMessage)) return;

    try {
      const res = await fetch("/api/friends/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: friendshipId })
      });
      if (res.ok) {
        setSuccessMsg("İşlem başarıyla tamamlandı.");
        fetchData();
      }
    } catch (err) {
      console.error("Bağlantı sonlandırma başarısız:", err);
    }
  };

  const myRankIdx = leaders ? leaders.findIndex(l => l.username.toLowerCase() === user.username.toLowerCase()) : -1;
  const myRankNum = myRankIdx !== -1 ? myRankIdx + 1 : null;

  // Filter incoming pending vs accepted lists
  const incomingPendingRequests = friendships.filter(
    f => f.status === "pending" && f.receiverUsername.toLowerCase() === user.username.toLowerCase()
  );
  const acceptedFriends = friendships.filter(f => f.status === "accepted");

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full px-4 py-2" id="competitions-view">
      
      {/* FLOATING ACTION EMOJIS CONSOLE */}
      <AnimatePresence>
        {floaters.map(f => (
          <motion.div
            key={f.id}
            initial={{ opacity: 0, scale: 0.3, y: 100 }}
            animate={{ opacity: [0, 1, 1, 0], scale: [0.6, 1.8, 1.5, 1], y: -220, x: [0, -20, 20, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.4, ease: "easeOut" }}
            className="fixed text-5xl pointer-events-none z-50 text-center select-none filter drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)]"
            style={{ left: `${f.x}%`, top: `${f.y}%` }}
          >
            {f.emoji}
          </motion.div>
        ))}
      </AnimatePresence>

      {/* STUNNING DASHBOARD HEADER BANNER */}
      <div className="relative overflow-hidden rounded-3xl border border-indigo-500/10 bg-slate-950/80 p-8 shadow-2xl backdrop-blur-md">
        {/* Abstract futuristic grid and gradients */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-35" />
        <div className="absolute -right-20 -top-20 w-80 h-80 bg-gradient-to-br from-indigo-500/20 to-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-20 w-80 h-80 bg-gradient-to-tr from-teal-500/10 to-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 bg-gradient-to-br from-indigo-500/20 to-indigo-600/10 border border-indigo-500/30 rounded-2xl flex items-center justify-center text-indigo-400 shrink-0 shadow-lg shadow-indigo-950/40">
              <Trophy className="w-7 h-7 text-indigo-400 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider bg-indigo-500/25 text-indigo-300 px-2 py-0.5 rounded-full">
                  LİVE TURNUVA
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              </div>
              <h2 className="font-heading font-black text-2xl text-white tracking-tight mt-1">
                LGS Yarış Arenası
              </h2>
              <p className="text-xs text-slate-400 mt-1 max-w-xl leading-relaxed">
                Platform kurallarına göre diğer gerçek LGS öğrencileri ile çalışma tempolarını kıyasla, XP kazanıp zirveye oyna!
              </p>
            </div>
          </div>

          <div className="flex gap-4 items-center self-stretch md:self-auto">
            {myRankNum && (
              <div className="flex-1 md:flex-initial bg-slate-900/90 border border-indigo-500/20 p-4 rounded-2xl flex items-center gap-4 shadow-xl">
                <div className="w-10 h-10 bg-gradient-to-tr from-amber-500/10 to-transparent rounded-xl flex items-center justify-center border border-amber-500/20">
                  <Flame className="w-5 h-5 text-amber-500 animate-bounce" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] text-slate-500 font-extrabold uppercase tracking-widest">GÜNCEL SIRANIZ</span>
                  <span className="text-lg font-black text-white font-mono">
                    #{myRankNum} <span className="text-slate-500 text-xs font-normal">/ {leaders ? leaders.length : 0}</span>
                  </span>
                </div>
              </div>
            )}
            
            <div className="flex-1 md:flex-initial bg-slate-900/90 border border-slate-800 p-4 rounded-2xl flex items-center gap-4 shadow-xl">
              <div className="w-10 h-10 bg-gradient-to-tr from-teal-500/10 to-transparent rounded-xl flex items-center justify-center border border-teal-500/20">
                <Sparkle className="w-5 h-5 text-teal-400" />
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] text-slate-500 font-extrabold uppercase tracking-widest">AKTİF SEVİYENİZ</span>
                <span className="text-lg font-black text-teal-400 font-mono">
                  Lvl {user.level}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ULTRA CONCISE METALLIC TABS */}
      <div className="flex flex-wrap gap-1.5 p-1.5 bg-slate-950/60 rounded-2xl border border-slate-850/80 self-start shadow-inner">
        <button
          onClick={() => setActiveTab("leaderboard")}
          className={`px-5 py-2.5 rounded-xl text-xs font-black font-heading transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === "leaderboard" 
              ? "bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-lg shadow-indigo-950/50" 
              : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/40"
          }`}
        >
          <Trophy className="w-4 h-4" />
          Sıralama Cetveli
        </button>
        <button
          onClick={() => setActiveTab("friends")}
          className={`px-5 py-2.5 rounded-xl text-xs font-black font-heading transition-all cursor-pointer flex items-center gap-2 relative ${
            activeTab === "friends" 
              ? "bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-lg shadow-indigo-950/50" 
              : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/40"
          }`}
        >
          <Users className="w-4 h-4" />
          LGS Çalışma Arkadaşlarım
          {incomingPendingRequests.length > 0 && (
            <span className="w-2.5 h-2.5 bg-pink-500 rounded-full animate-pulse ml-0.5" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("champions")}
          className={`px-5 py-2.5 rounded-xl text-xs font-black font-heading transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === "champions" 
              ? "bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-lg shadow-indigo-950/50" 
              : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/40"
          }`}
        >
          <Crown className="w-4 h-4 text-amber-400 animate-spin" />
          Şampiyonlar Podyumu
        </button>
      </div>

      {/* ALERTS SYSTEM WITH MINIMAL GLASS EFFECT */}
      <AnimatePresence mode="wait">
        {successMsg && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-emerald-500/10 border-l-4 border-emerald-500 text-emerald-400 p-4 rounded-2xl text-xs font-semibold flex items-center gap-3 backdrop-blur-sm"
          >
            <div className="w-6 h-6 rounded-lg bg-emerald-500/20 flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <span>{successMsg}</span>
            <button onClick={() => setSuccessMsg(null)} className="ml-auto text-emerald-600 hover:text-emerald-400 p-1 rounded-lg hover:bg-emerald-550/10 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {errorMsg && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-red-500/10 border-l-4 border-red-500 text-red-400 p-4 rounded-2xl text-xs font-semibold flex items-center gap-3 backdrop-blur-sm"
          >
            <div className="w-6 h-6 rounded-lg bg-red-500/20 flex items-center justify-center">
              <AlertCircle className="w-3.5 h-3.5 text-red-400" />
            </div>
            <span>{errorMsg}</span>
            <button onClick={() => setErrorMsg(null)} className="ml-auto text-red-600 hover:text-red-400 p-1 rounded-lg hover:bg-red-500/10 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN VIEW AREA */}
      <div className="bg-slate-950/40 border border-slate-900 rounded-[32px] p-6 shadow-2xl relative min-h-[400px]">
        
        {/* LEADERBOARD VIEW */}
        {activeTab === "leaderboard" && (
          <div className="flex flex-col gap-6">
            <div className="flex justify-between items-center pb-3 border-b border-slate-900">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-indigo-400" />
                <h3 className="font-heading font-black text-sm text-slate-200 tracking-wider uppercase">
                  CANLI AKADEMİK SIRALAMA
                </h3>
              </div>
              <span className="text-[10px] text-slate-500 font-black tracking-widest uppercase bg-slate-900 px-3 py-1 rounded-xl">
                AKTİF LGS ÇALIŞANLARI
              </span>
            </div>

            {leaders === null ? (
              <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-500 text-xs">
                <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                <span>Performans verileri hesaplanıyor...</span>
              </div>
            ) : leaders.length === 0 ? (
              <div className="py-20 flex flex-col items-center text-center gap-4">
                <div className="w-16 h-16 bg-slate-900 border border-slate-800 rounded-3xl flex items-center justify-center text-slate-600 shadow-inner">
                  <Users className="w-8 h-8 animate-pulse" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-300">Henüz Kayıtlı LGS Adayı Bulunmuyor</h4>
                  <p className="text-xs text-slate-500 max-w-sm mt-1 leading-relaxed">
                    Sıralamanın dolması ve rekabetin heyecanı için yeni hesaplar oluşturarak sisteme katılımı artırabilirsiniz!
                  </p>
                </div>
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-slate-900/60 bg-slate-950/60">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-900 bg-slate-950/80 text-slate-400 text-[10px] font-black uppercase tracking-wider">
                        <th className="py-4 px-6 text-center w-20">Sıralama</th>
                        <th className="py-4 px-6">Öğrenci Profili</th>
                        <th className="py-4 px-6">Hedeflenen LGS Lisesi</th>
                        <th className="py-4 px-6 text-center">Deneyim Seviyesi</th>
                        <th className="py-4 px-6 text-right">Kazanılan Güç</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900/40 text-xs">
                      {leaders.map((leader, index) => {
                        const rankNum = index + 1;
                        const isMe = leader.username.toLowerCase() === user.username.toLowerCase();
                        
                        let rankDesign: React.ReactNode = `${rankNum}`;
                        if (rankNum === 1) {
                          rankDesign = (
                            <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 font-extrabold text-sm shadow-md shadow-amber-500/5">
                              1🥇
                            </div>
                          );
                        } else if (rankNum === 2) {
                          rankDesign = (
                            <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-400/10 border border-slate-400/30 text-slate-300 font-extrabold text-sm">
                              2🥈
                            </div>
                          );
                        } else if (rankNum === 3) {
                          rankDesign = (
                            <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-orange-600/10 border border-orange-600/30 text-orange-500 font-extrabold text-sm">
                              3🥉
                            </div>
                          );
                        } else {
                          rankDesign = <span className="font-mono text-slate-500 font-bold">{rankNum}</span>;
                        }

                        return (
                          <tr 
                            key={leader.userId} 
                            className={`transition-colors leading-relaxed hover:bg-slate-900/30 ${
                              isMe 
                                ? "bg-indigo-600/5 text-indigo-100" 
                                : "text-slate-300"
                            }`}
                          >
                            <td className="py-4 px-6 text-center font-heading font-black">
                              {rankDesign}
                            </td>
                            <td className="py-4 px-6 font-semibold">
                              <div className="flex items-center gap-3">
                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-black font-heading text-sm shadow ${
                                  isMe ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/30" : "bg-slate-900 text-slate-300 border border-slate-800"
                                }`}>
                                  {leader.username.substring(0, 2).toUpperCase()}
                                </div>
                                <div className="flex flex-col">
                                  <span className="font-heading font-black text-slate-100">{leader.username}</span>
                                  {isMe && (
                                    <span className="text-[8px] text-indigo-400 font-extrabold uppercase mt-0.5">SİZİN HESABINIZ</span>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="py-4 px-6 text-slate-400 font-medium max-w-xs truncate">
                              <div className="flex items-center gap-1.5">
                                <Target className="w-3.5 h-3.5 text-slate-600" />
                                <span>{leader.school || "LGS Hedef Okulu Belirtilmiş"}</span>
                              </div>
                            </td>
                            <td className="py-4 px-6 text-center">
                              <span className="px-3 py-1 bg-slate-900 border border-slate-800 rounded-lg font-mono text-[10px] text-teal-400 font-bold tracking-wider">
                                SEVİYE {leader.level}
                              </span>
                            </td>
                            <td className="py-4 px-6 text-right font-black font-mono text-indigo-400 text-sm">
                              {leader.xp.toLocaleString()} <span className="text-[10px] text-slate-500 font-normal">XP</span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* FRIENDS SEARCH AND CONTACT LIST */}
        {activeTab === "friends" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Friends list & Inbox pending panel */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              
              {/* Inbox of pending invitations with modern micro cards */}
              {incomingPendingRequests.length > 0 && (
                <div className="flex flex-col gap-4 bg-indigo-950/15 border border-indigo-500/20 p-5 rounded-2xl shadow-lg">
                  <h4 className="text-[10px] text-indigo-400 font-extrabold uppercase tracking-wider flex items-center gap-2">
                    <UserCheck className="w-4 h-4" />
                    YENİ ARKADAŞLIK TEKLİFLERİNİZ ({incomingPendingRequests.length})
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {incomingPendingRequests.map(req => (
                      <div 
                        key={req.id} 
                        className="flex justify-between items-center bg-slate-950 border border-slate-900 p-3.5 rounded-xl text-xs"
                      >
                        <div className="flex flex-col gap-0.5">
                          <span className="font-heading font-black text-slate-200">{req.senderUsername}</span>
                          <span className="text-[9px] text-teal-400 font-mono">Lvl {req.senderLevel} • {req.senderXp} XP</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleAcceptRequest(req.id, req.senderUsername)}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg p-1.5 font-bold cursor-pointer transition-colors shadow"
                            title="Kabul Et"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteFriendship(req.id, req.senderUsername)}
                            className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-lg p-1.5 font-bold cursor-pointer transition-colors"
                            title="Yoksay / Reddet"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Connected Friends grid */}
              <div className="flex flex-col gap-4">
                <div className="flex justify-between items-center pb-2 border-b border-slate-900">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    👥 ARKADAŞ LİSTESİ ({acceptedFriends.length})
                  </h4>
                  <span className="text-[9px] text-slate-500 font-bold">ETKİLEŞİMLİ</span>
                </div>
                
                {acceptedFriends.length === 0 ? (
                  <div className="py-20 flex flex-col items-center justify-center text-center gap-4 bg-slate-900/20 rounded-2xl border border-slate-900/40 p-6">
                    <div className="w-14 h-14 bg-slate-900/60 rounded-full flex items-center justify-center text-slate-600 shadow-inner">
                      <Users className="w-6 h-6 animate-pulse" />
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-slate-400">Henüz Arkadaşınız Yok</h5>
                      <p className="text-[11px] text-slate-500 max-w-xs leading-relaxed mt-1">
                        LGS hazırlık maratonunda arkadaş edinmek motivasyonunu artırır! Sağdaki panelden dostunun her nerede olursa olsun kullanıcı adını yazarak arkadaşlık yolla.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {acceptedFriends.map(f => {
                      const d = f.friendDetails || {
                        level: f.senderLevel || 1,
                        xp: f.senderXp || 0,
                        streak: 1,
                        school: "LGS Hedefi",
                        totalQuestions: 0
                      };
                      const friendName = f.senderUsername.toLowerCase() === user.username.toLowerCase() 
                        ? f.receiverUsername 
                        : f.senderUsername;

                      return (
                        <div 
                          key={f.id} 
                          className="bg-slate-950/80 border border-slate-900 p-5 rounded-2xl flex flex-col gap-4 relative hover:border-indigo-500/20 transition-all shadow-xl group"
                        >
                          <div className="flex justify-between items-start">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-indigo-500/5 rounded-xl border border-indigo-500/10 flex items-center justify-center text-sm font-heading font-black text-indigo-400">
                                {friendName.substring(0, 2).toUpperCase()}
                              </div>
                              <div className="flex flex-col">
                                <span className="font-heading font-black text-sm text-slate-200 group-hover:text-white transition-colors">{friendName}</span>
                                <span className="text-[10px] text-slate-500 font-medium truncate max-w-[150px]">{d.school || "LGS Hedefi"}</span>
                              </div>
                            </div>
                            <button
                              onClick={() => handleDeleteFriendship(f.id, friendName)}
                              className="text-slate-600 hover:text-red-400 p-2 rounded-xl hover:bg-red-500/5 transition-colors cursor-pointer"
                              title="Arkadaşı Sil"
                            >
                              <UserMinus className="w-4 h-4" />
                            </button>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-3 bg-slate-900/60 p-3 rounded-2xl text-center">
                            <div className="flex flex-col gap-0.5">
                              <span className="text-[8px] text-slate-500 font-extrabold uppercase tracking-wider">DERECE</span>
                              <span className="text-xs font-mono font-black text-teal-400">Lvl {d.level}</span>
                            </div>
                            <div className="flex flex-col gap-0.5">
                              <span className="text-[8px] text-slate-500 font-extrabold uppercase tracking-wider">XP SKORU</span>
                              <span className="text-xs font-mono font-black text-indigo-400">{d.xp.toLocaleString()}</span>
                            </div>
                          </div>

                          {/* Interactive Praise & Warn widgets inside clean grid */}
                          <div className="grid grid-cols-2 gap-2 border-t border-slate-900/60 pt-3">
                            <button
                              onClick={() => handleNudge(friendName)}
                              className="py-2 px-3 bg-indigo-950/40 hover:bg-indigo-950/80 border border-indigo-500/20 text-indigo-400 font-heading font-black text-[10px] rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 focus:scale-95"
                            >
                              <Zap className="w-3.5 h-3.5 text-indigo-400 fill-indigo-400 animate-pulse" />
                              Dürt (Uyar)
                            </button>
                            <button
                              onClick={() => handleCongratulate(friendName)}
                              className="py-2 px-3 bg-amber-500/5 hover:bg-amber-500/10 border border-amber-500/20 text-amber-500 font-heading font-black text-[10px] rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 focus:scale-95"
                            >
                              👏 Tebrik Et
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Friend addition elegant sidebar panel */}
            <div className="bg-slate-950/80 border border-slate-900 p-6 rounded-2xl flex flex-col gap-5 self-start shadow-xl">
              <div>
                <h4 className="text-xs font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-indigo-400" />
                  YENİ ARKADAŞ EKLE
                </h4>
                <p className="text-[11px] text-slate-400 leading-relaxed font-medium mt-1">
                  Sınıfındaki, okulundaki veya etüt merkezindeki dostlarını tek adımda LGS ağımıza dâhil et!
                </p>
              </div>
              
              <form onSubmit={handleSendFriendRequest} className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-[9px] text-slate-500 font-black uppercase tracking-widest">ÖĞRENCİ KULLANICI ADI</label>
                  <div className="relative">
                    <input 
                      type="text"
                      required
                      value={newFriendUsername}
                      onChange={(e) => setNewFriendUsername(e.target.value)}
                      placeholder="Örn: seymanur"
                      className="w-full bg-slate-900 border border-slate-800 text-white rounded-xl px-4.5 py-3 pl-10 text-xs outline-none focus:border-indigo-500/60 transition-all placeholder:text-slate-600 font-bold"
                    />
                    <Search className="w-3.5 h-3.5 text-slate-600 absolute left-3.5 top-3.5" />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-indigo-650 hover:bg-indigo-650 text-white font-heading font-black text-xs rounded-xl shadow-md cursor-pointer transition-colors flex items-center justify-center gap-2 disabled:bg-slate-900"
                >
                  <Send className="w-3.5 h-3.5" />
                  {loading ? "Aranıyor..." : "Arkadaş Daveti Gönder"}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* CHAMPIONS PODIUM SCREEN */}
        {activeTab === "champions" && (
          <div className="flex flex-col gap-8">
            <div className="flex justify-between items-center pb-3 border-b border-slate-900">
              <div className="flex items-center gap-2">
                <Crown className="w-4 h-4 text-amber-500" />
                <h3 className="font-heading font-black text-sm text-amber-500 tracking-wider uppercase">
                  HAFTALIK ŞAMPİYONLAR KÜRSÜSÜ
                </h3>
              </div>
              <span className="text-[9px] text-slate-500 font-black tracking-widest uppercase bg-slate-900 px-3 py-1 rounded-xl">
                LGS Zirvesi
              </span>
            </div>

            {leaders === null ? (
              <div className="py-20 flex items-center justify-center text-slate-500 text-xs">
                Yükleniyor...
              </div>
            ) : leaders.length === 0 ? (
              <div className="py-20 flex flex-col items-center justify-center text-center">
                <Crown className="w-12 h-12 text-slate-700 animate-pulse mb-3" />
                <h5 className="text-xs font-bold text-slate-400">Podyumda Henüz Kimse Yok</h5>
                <p className="text-[10px] text-slate-500">
                  Uygulamaya yeni hesaplar ekleyerek podyumu anında zenginleştirebilirsiniz!
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-10">
                
                {/* Stunning Premium Flat Podium Layout */}
                <div className="flex flex-col md:flex-row justify-center items-end gap-8 md:gap-4 mt-6 px-4">
                  
                  {/* SECOND PLACE */}
                  {leaders[1] && (
                    <div className="w-full md:w-52 flex flex-col items-center order-2 md:order-1">
                      <div className="w-14 h-14 rounded-2xl bg-slate-800 border-2 border-slate-400 flex items-center justify-center text-white relative shadow-lg">
                        <Award className="w-7 h-7 text-slate-400" />
                        <span className="absolute -top-1.5 -right-1.5 bg-slate-400 text-slate-950 text-[10px] font-black rounded-lg w-5 h-5 flex items-center justify-center">2</span>
                      </div>
                      <span className="font-heading font-black text-sm text-slate-200 mt-2.5 truncate w-full text-center">{leaders[1].username}</span>
                      <span className="text-xs text-slate-400 font-mono font-bold">{leaders[1].xp.toLocaleString()} XP</span>
                      
                      <div className="w-full h-24 bg-gradient-to-t from-slate-950 to-slate-900/60 border-t border-slate-700/30 rounded-t-2xl mt-4 flex items-center justify-center shadow-lg">
                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest">🥈 GÜMÜŞ POD</span>
                      </div>
                    </div>
                  )}

                  {/* FIRST PLACE CHAMPION */}
                  {leaders[0] && (
                    <div className="w-full md:w-56 flex flex-col items-center order-1 md:order-2">
                      <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border-2 border-amber-400 flex items-center justify-center text-white relative shadow-[0_0_24px_rgba(245,158,11,0.25)]">
                        <Crown className="w-9 h-9 text-amber-400" />
                        <span className="absolute -top-1.5 -right-1.5 bg-amber-400 text-slate-950 text-[10px] font-black rounded-lg w-5 h-5 flex items-center justify-center shadow">1</span>
                      </div>
                      <span className="font-heading font-black text-base text-teal-400 mt-2.5 truncate w-full text-center">{leaders[0].username}</span>
                      <span className="text-xs text-amber-300 font-black font-mono">{leaders[0].xp.toLocaleString()} XP</span>
                      
                      <div className="w-full h-32 bg-gradient-to-t from-indigo-950/80 to-indigo-900 border-t border-indigo-500/50 rounded-t-3xl mt-4 flex items-center justify-center shadow-2xl">
                        <span className="text-xs font-black text-amber-400 uppercase tracking-widest flex items-center gap-1">👑 LGS ŞAMPİYONU</span>
                      </div>
                    </div>
                  )}

                  {/* THIRD PLACE */}
                  {leaders[2] && (
                    <div className="w-full md:w-52 flex flex-col items-center order-3 md:order-3">
                      <div className="w-14 h-14 rounded-2xl bg-orange-950/20 border-2 border-orange-600 flex items-center justify-center text-white relative shadow-lg">
                        <Award className="w-7 h-7 text-orange-600" />
                        <span className="absolute -top-1.5 -right-1.5 bg-orange-600 text-slate-950 text-[10px] font-black rounded-lg w-5 h-5 flex items-center justify-center">3</span>
                      </div>
                      <span className="font-heading font-black text-sm text-slate-200 mt-2.5 truncate w-full text-center">{leaders[2].username}</span>
                      <span className="text-xs text-slate-400 font-mono font-bold">{leaders[2].xp.toLocaleString()} XP</span>
                      
                      <div className="w-full h-18 bg-gradient-to-t from-slate-950 to-slate-900/60 border-t border-orange-950/30 rounded-t-2xl mt-4 flex items-center justify-center shadow-lg">
                        <span className="text-xs font-black text-orange-400 uppercase tracking-widest">🥉 BRONZ POD</span>
                      </div>
                    </div>
                  )}

                </div>

                {/* Remaining Top 10 list */}
                {leaders.length > 3 && (
                  <div className="flex flex-col gap-3 pt-6 border-t border-slate-900/80">
                    <h4 className="text-[10px] text-slate-500 font-black tracking-widest uppercase">DERECEDEKİ DİĞER SPORCULAR</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {leaders.slice(3, 10).map((rem, ri) => {
                        const scoreIndex = ri + 4;
                        return (
                          <div 
                            key={rem.userId} 
                            className="flex justify-between items-center bg-slate-950/60 border border-slate-900 p-3.5 rounded-2xl text-xs hover:border-slate-800 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <span className="font-mono text-slate-500 font-bold text-sm">#{scoreIndex}</span>
                              <span className="font-black text-slate-200">{rem.username}</span>
                            </div>
                            <span className="font-mono text-indigo-400 font-black">{rem.xp.toLocaleString()} XP</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

              </div>
            )}
          </div>
        )}

      </div>

    </div>
  );
}
