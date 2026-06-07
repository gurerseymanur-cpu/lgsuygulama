import React, { useState, useEffect } from "react";
import { 
  Rocket, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  Compass, 
  Award,
  Sparkles,
  Trophy,
  Star,
  Flame,
  Zap,
  BookOpen,
  Clock
} from "lucide-react";
import { UserState, ExamHistoryItem } from "../types";
import { BADGES } from "../data/topics";

const LGS_AKIL_KARTLARI = [
  {
    subject: "Matematik",
    title: "Tam Kare Özdeşlikleri",
    content: "İki terimin toplamının veya farkının karesi:\n• (a + b)² = a² + 2ab + b²\n• (a - b)² = a² - 2ab + b²\n\nLGS cebirsel sorularının yarısında karşımıza çıkar, kesin ezberle!",
    tip: "Ortadaki 2ab teriminin katsayısını ve işaretini yazmayı asla unutma!"
  },
  {
    subject: "Fen Bilimleri",
    title: "Sıvı Basıncı Yasası",
    content: "Sıvı Basıncı Formülü: P = h × d × g\n• h: Sıvının ölçülen derinliği (tepeden tabana olan mesafe)\n• d: Sıvının yoğunluğu\n• g: Yerçekimi ivmesi (sabit)",
    tip: "Kap tabanındaki sıvı basıncı kabın şekline veya sıvı hacmine asla bağlı değildir!"
  },
  {
    subject: "Türkçe",
    title: "Zarf-Fiil (Ulaç) Tuzakları",
    content: "Fiil kök veya gövdelerine gelen '-ken, -alı, -esiye, -meden, -ip, -erek, -ince, -meksizin' ekleridir. Cümlede zaman veya durum bildirerek yan cümlecik kurarlar.",
    tip: "Zarf-fiil eki alan kelimeler cümlede zarf tümleci olarak görev alır!"
  },
  {
    subject: "T.C. İnkılap",
    title: "Amasya Genelgesi Önemi",
    content: "Amasya Genelgesi, Kurtuluş Savaşı'nın GEREKÇESİ, AMACI ve YÖNTEMİNİ belirten ilk resmi belgedir:\n• Karar: 'Milletin bağımsızlığını, yine milletin azim ve kararı kurtaracaktır.'",
    tip: "Halk iradesine dayalı yeni bir devlet yönetiminin ilk sinyalidir!"
  },
  {
    subject: "Matematik",
    title: "EBOB / EKOK Ayırt Etme Sırrı",
    content: "• Bütünden parçaya gidiliyorsa (Örn: Çuvaldaki pirinçleri paketlere ayırma, arsayı parselleme) -> EBOB kullanılır.\n• Parçadan bütüne gidiliyorsa (Örn: Nöbet saati eşleşmeleri, zil çalması, tuğla dizme) -> EKOK kullanılır.",
    tip: "Soru kökündeki 'eş' veya 'eşit aralıklarla' ifadesi seni doğrudan EBOB'a götürür!"
  },
  {
    subject: "Fen Bilimleri",
    title: "Katı Basıncı Değişken Tespiti",
    content: "Katı Basıncı = Ağırlık (Kuvvet) / Yüzey Alanı.\n• Temas eden taban alanı küçüldükçe basınç artar (Örn: Raptiye ucu, bıçak ağzı, çivinin sivri kısmı).\n• Ağırlık arttıkça basınç doğru orantılı olarak artar.",
    tip: "Deney düzenekli sorularda bağımsız değişkeni iyi analiz et!"
  }
];

interface DashboardViewProps {
  user: UserState;
  onGoToTab: (tab: string) => void;
  onToggleTask: (taskId: string) => void;
}

export default function DashboardView({ user, onGoToTab, onToggleTask }: DashboardViewProps) {
  // Set up persistent countdown target so it stays at exactly 6 days, 15 hours, 35 minutes, 15 seconds initially
  // and ticks down properly. Once it reaches 0, it stays at 0.
  const [timeLeft, setTimeLeft] = useState(() => {
    const key = "netmind_lgs_target_time";
    let storedTarget = localStorage.getItem(key);
    if (!storedTarget) {
      // 6 days, 15 hours, 35 minutes, 15 seconds in MS
      const initialMs = (6 * 24 * 3600 + 15 * 3600 + 35 * 60 + 15) * 1000;
      const targetTime = Date.now() + initialMs;
      localStorage.setItem(key, targetTime.toString());
      return initialMs;
    }
    const rem = parseInt(storedTarget) - Date.now();
    return rem > 0 ? rem : 0;
  });
  const [cardIndex, setCardIndex] = useState(0);
  const [showBadgeAcademy, setShowBadgeAcademy] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(() => {
        const key = "netmind_lgs_target_time";
        const storedTarget = localStorage.getItem(key);
        if (!storedTarget) return 0;
        const rem = parseInt(storedTarget) - Date.now();
        if (rem <= 0) {
          clearInterval(timer);
          return 0;
        }
        return rem;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const dLeft = Math.max(0, Math.floor(timeLeft / (1000 * 60 * 60 * 24)));
  const hLeft = Math.max(0, Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)));
  const mLeft = Math.max(0, Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60)));
  const sLeft = Math.max(0, Math.floor((timeLeft % (1000 * 60)) / 1000));

  const currentAkilKarti = LGS_AKIL_KARTLARI[cardIndex];

  const handleNextCard = () => {
    setCardIndex((prev) => (prev + 1) % LGS_AKIL_KARTLARI.length);
  };
  // LGS stats calculations
  const totalExams = user.examsHistory.length;
  let maxNet = 0;
  let sumNet = 0;
  let scoreEstimate = 0;

  if (totalExams > 0) {
    user.examsHistory.forEach((ex) => {
      if (ex.totalNet > maxNet) maxNet = ex.totalNet;
      sumNet += ex.totalNet;
    });
    // Use last saved exam score as the latest projection
    scoreEstimate = user.examsHistory[user.examsHistory.length - 1].score;
  }

  const avgNet = totalExams > 0 ? sumNet / totalExams : 0;

  // Filter last 5 exams sorted chronologically for SVG chart
  const chartExams = [...user.examsHistory]
    .sort((a, b) => a.id.localeCompare(b.id))
    .slice(-5);

  // Derive SVG calculations
  const w = 540;
  const h = 180;
  const padding = 28;

  const getX = (idx: number) => {
    if (chartExams.length <= 1) return w / 2;
    return padding + (idx * (w - 2 * padding)) / (chartExams.length - 1);
  };

  const getY = (net: number) => {
    // Max LGS net is 90
    const percent = Math.min(90, Math.max(0, net)) / 90;
    return h - padding - percent * (h - 2 * padding);
  };

  // Generate SVG paths
  let pathD = "";
  let areaD = "";
  chartExams.forEach((ex, idx) => {
    const x = getX(idx);
    const y = getY(ex.totalNet);
    if (idx === 0) {
      pathD = `M ${x} ${y}`;
      areaD = `M ${x} ${h - padding} L ${x} ${y}`;
    } else {
      pathD += ` L ${x} ${y}`;
      areaD += ` L ${x} ${y}`;
    }
    if (idx === chartExams.length - 1) {
      areaD += ` L ${x} ${h - padding} Z`;
    }
  });

  // Get current day's default task lists
  const days = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
  const todayName = days[new Date().getDay()];
  
  // Weekly Schedule items can be fetched from localStorage
  let weeklyPlanJSON = localStorage.getItem("netmind_lgs_weekly_plan");
  let todayTasks = [];
  if (weeklyPlanJSON) {
    try {
      const parsedPlan = JSON.parse(weeklyPlanJSON);
      todayTasks = parsedPlan[todayName] || [];
    } catch (e) {
      // ignore
    }
  }

  // If no tasks found, show a couple of placeholders
  if (todayTasks.length === 0) {
    todayTasks = [
      { id: "fallback_1", subject: "Matematik", topic: "Soru Çözümü", desc: "Seçtiğin herhangi bir konudan 20 LGS sorusu çöz.", xp: 15 },
      { id: "fallback_2", subject: "Türkçe", topic: "Paragraf Avı", desc: "Hız kazanmak için 10 paragraf sorusu.", xp: 10 }
    ];
  }

  const uncompletedTasks = todayTasks.filter(t => !user.completedPlanTasks.includes(t.id));

  // Count unlocked badges relative to total badges
  const totalBadgesCount = Object.keys(BADGES).length;
  const unlockedBadgesCount = user.unlockedBadges.length;
  const badgeCompletionPercent = Math.round((unlockedBadgesCount / totalBadgesCount) * 105);

  const getBadgeEmoji = (id: string) => {
    switch (id) {
      case "first_exam": return "🚀";
      case "vocab_master": return "📝";
      case "plan_master": return "📅";
      case "net_monster": return "👾";
      case "ai_friend": return "💬";
      case "lgs_star": return "⭐";
      case "math_genius": return "📐";
      case "perfect_verbal": return "📚";
      case "scientific_mind": return "🔬";
      case "marathon_runner": return "🏃‍♂️";
      case "consistent_student": return "🔥";
      case "ai_collaborator": return "🤖";
      case "challenger": return "🎯";
      case "grandmaster": return "👑";
      default: return "🏆";
    }
  };

  return (
    <div className="flex flex-col gap-8 pb-12">
      {/* 1. Academic Welcome Banner Card */}
      <div className="bg-gradient-to-br from-[#111c30] via-[#0b1424] to-[#122036] border border-[#1e2e4a] rounded-3xl p-6 md:p-8 flex items-center justify-between relative overflow-hidden shadow-xl shadow-slate-950/40">
        <div className="flex flex-col gap-2.5 relative z-10">
          <span className="text-[10px] bg-indigo-500/10 text-indigo-400 font-extrabold uppercase px-2.5 py-1 rounded-full border border-indigo-500/25 w-max">
            Akademik LGS Hazırlık Merkezi
          </span>
          <h2 className="font-heading font-extrabold text-2xl md:text-3xl text-white">
            Hoş Geldin, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 via-amber-300 to-teal-200">{user.username}</span>!
          </h2>
          <p className="text-slate-300 text-sm md:text-base font-medium max-w-xl">
            Hedef Okul: <strong className="text-amber-400">{user.school || "Lütfen Ayarlardan Belirtin"}</strong>. 
            Bugün LGS hedefine {user.weakTopics.length > 0 ? `${user.weakTopics.length} kritik eksiğini kapatıp` : "yeni başarı rozetleri ekleyip"} seviye atlamaya hazır mısın?
          </p>
        </div>
        <div className="relative pr-4 hidden md:block z-10">
          <div className="w-16 h-16 bg-gradient-to-br from-indigo-600/30 to-teal-500/30 border border-indigo-500/20 rounded-full flex items-center justify-center text-white drop-shadow-[0_0_12px_rgba(99,102,241,0.25)] animate-pulse">
            <Trophy className="w-8 h-8 text-amber-400" />
          </div>
        </div>
        {/* Abstract background graphics */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 left-10 w-44 h-44 bg-teal-500/5 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* 2. Primary Dashboard Layout Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        
        {/* Left Column (8 Span) */}
        <div className="xl:col-span-8 flex flex-col gap-8">
          
          {/* Performance Summary SVG Chart card */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md">
            <div className="flex justify-between items-center border-b border-slate-800 pb-4 mb-6">
              <h3 className="font-heading text-base md:text-lg font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-indigo-400" /> Başarı Grafiğin
              </h3>
              <span className="text-xs text-slate-400 font-semibold">Son 5 Deneme Net Analizi</span>
            </div>

            {/* SVG Chart Render */}
            <div className="h-44 w-full relative mb-6">
              <svg className="w-full h-full" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
                {/* Y-axis helper lines */}
                {[0, 1, 2, 3, 4].map((i) => {
                  const yVal = padding + (i * (h - 2 * padding)) / 4;
                  const netVal = 90 - i * 22.5;
                  return (
                    <g key={i}>
                      <line 
                        x1={padding} 
                        y1={yVal} geometry-preset="none"
                        x2={w - padding} 
                        y2={yVal} 
                        className="stroke-slate-800 stroke-1" 
                        strokeDasharray="4 4"
                      />
                      <text 
                        x={padding - 8} 
                        y={yVal + 3} 
                        className="fill-slate-500 font-heading text-[9px] text-right" 
                        textAnchor="end"
                      >
                        {netVal}
                      </text>
                    </g>
                  );
                })}

                {chartExams.length === 0 ? (
                  <text 
                    x={w / 2} 
                    y={h / 2} 
                    className="fill-slate-400 font-heading text-xs" 
                    textAnchor="middle"
                  >
                    Grafik için en az bir deneme eklemelisiniz.
                  </text>
                ) : (
                  <>
                    {/* Fill Area path */}
                    {chartExams.length > 1 && (
                      <path 
                        d={areaD} 
                        className="fill-gradient opacity-15"
                        fill="url(#chart-glow-gradient)"
                      />
                    )}
                    {/* Line path */}
                    <path 
                      d={pathD} 
                      className="fill-none stroke-indigo-500 stroke-[3.5]" 
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {/* Gradient defs */}
                    <defs>
                      <linearGradient id="chart-glow-gradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6366f1" stopOpacity="0.35" />
                        <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    {/* Circle nodes */}
                    {chartExams.map((ex, idx) => (
                      <g key={ex.id}>
                        <circle 
                          cx={getX(idx)} 
                          cy={getY(ex.totalNet)} 
                          r="5.5" 
                          className="fill-indigo-400 stroke-slate-900 stroke-[2.5] cursor-help hover:r-[7.5] transition-all duration-200"
                        />
                        <title>{`${ex.name}\nNet: ${ex.totalNet.toFixed(2)}\nPuan: ${ex.score.toFixed(1)}`}</title>
                      </g>
                    ))}
                  </>
                )}
              </svg>
            </div>

            {/* Core statistics Row display */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-950/40 rounded-2xl p-4 border border-slate-800">
              <div className="flex flex-col items-center">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-extrabold mb-1">En Yüksek Net</span>
                <span className="font-heading text-lg font-black text-indigo-400">{maxNet.toFixed(2)}</span>
              </div>
              <div className="flex flex-col items-center border-l border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-extrabold mb-1">Ortalama Net</span>
                <span className="font-heading text-lg font-black text-teal-400">{avgNet.toFixed(2)}</span>
              </div>
              <div className="flex flex-col items-center border-l border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-extrabold mb-1">Çözülen Deneme</span>
                <span className="font-heading text-lg font-black text-emerald-400">{totalExams}</span>
              </div>
              <div className="flex flex-col items-center border-l border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-extrabold mb-1">Puan Tahmini</span>
                <span className="font-heading text-lg font-black text-amber-400">{scoreEstimate > 0 ? scoreEstimate.toFixed(1) : "---"}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Weak Topics summary box */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3.5 mb-4">
                <h3 className="font-heading text-sm md:text-base font-bold text-white flex items-center gap-2">
                  <AlertTriangle className="w-4.5 h-4.5 text-amber-400" /> Güçlendirilecek Konular
                </h3>
              </div>
              <div className="max-h-60 overflow-y-auto pr-1">
                {user.weakTopics.length === 0 ? (
                  <div className="text-center py-8 text-xs text-slate-400 font-medium">
                    Harika! Belirlenmiş LGS eksiğin bulunmuyor. Deneme sınavı detayları girerek analiz raporu edinebilirsin!
                  </div>
                ) : (
                  <ul className="flex flex-col gap-2.5">
                    {[...new Set(user.weakTopics)].slice(0, 4).map((topic, idx) => (
                      <li key={idx} className="flex justify-between items-center bg-slate-950/40 hover:bg-slate-850 p-3 rounded-xl border border-slate-800/80 border-l-4 border-l-indigo-500 transition-all duration-200">
                        <span className="text-xs text-slate-200 font-bold max-w-[180px] truncate">{topic}</span>
                        <span className="text-[9px] bg-slate-800 text-indigo-400 font-extrabold px-2 py-0.5 rounded uppercase border border-slate-700/50">LGS Eksik</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Active Daily Tasks card indicator */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3.5 mb-4">
                <h3 className="font-heading text-sm md:text-base font-bold text-white flex items-center gap-2">
                  <CheckCircle className="w-4.5 h-4.5 text-emerald-400" /> Günlük Ders Görevleri
                </h3>
              </div>
              <div className="flex flex-col gap-3 max-h-60 overflow-y-auto pr-1">
                {uncompletedTasks.length === 0 ? (
                  <div className="text-center py-8 text-xs text-indigo-400 font-black flex flex-col items-center gap-1.5">
                    <Sparkles className="w-6 h-6 text-amber-400 animate-pulse" />
                    Harika! Bugünün tüm çalışma planı tamamlanmış durumda!
                  </div>
                ) : (
                  uncompletedTasks.map((t) => (
                    <div 
                      key={t.id}
                      onClick={() => onToggleTask(t.id)}
                      className="flex items-center gap-3 bg-slate-950/40 hover:bg-slate-800 p-3 rounded-xl border border-slate-800 cursor-pointer group transition-all duration-250"
                    >
                      <input 
                        type="checkbox"
                        checked={user.completedPlanTasks.includes(t.id)}
                        onChange={() => {}} // toggled on container tap
                        className="w-4.5 h-4.5 rounded text-indigo-600 shrink-0 border-slate-700 focus:ring-indigo-500"
                      />
                      <div className="flex flex-col overflow-hidden flex-1 select-none">
                        <span className="text-xs text-white font-bold truncate group-hover:text-indigo-400 transition-colors">{t.subject}</span>
                        <span className="text-[10px] text-slate-400 truncate mt-0.5">{t.topic}</span>
                      </div>
                      <span className="text-[10px] bg-indigo-500/10 text-indigo-400 font-extrabold px-2 py-0.5 rounded-full">+{t.xp} XP</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (4 Span) */}
        <div className="xl:col-span-4 flex flex-col gap-8">
          
          {/* LGS Geri Sayım Sayacı Card */}
          <div className="bg-gradient-to-br from-[#121829] to-[#0f1322] border border-slate-850 rounded-3xl p-5 shadow-lg flex flex-col gap-3 relative overflow-hidden">
            <div className="flex items-center gap-2 text-indigo-400 font-heading font-black text-xs uppercase tracking-wider relative z-10">
              <Clock className="w-4 h-4 text-indigo-400 drop-shadow-[0_0_6px_rgba(99,102,241,0.5)] animate-spin-slow" style={{ animationDuration: '8s' }} /> LGS Geri Sayım Sayacı
            </div>
            
            <div className="grid grid-cols-4 gap-2 relative z-10 my-1">
              <div className="bg-slate-950/80 border border-slate-850 p-2.5 rounded-2xl flex flex-col items-center">
                <span className="font-heading font-black text-lg text-white">{dLeft}</span>
                <span className="text-[8px] text-slate-400 font-extrabold uppercase tracking-wide">GÜN</span>
              </div>
              <div className="bg-slate-950/80 border border-slate-850 p-2.5 rounded-2xl flex flex-col items-center">
                <span className="font-heading font-black text-lg text-indigo-400">{hLeft}</span>
                <span className="text-[8px] text-slate-400 font-extrabold uppercase tracking-wide">SAAT</span>
              </div>
              <div className="bg-slate-950/80 border border-slate-850 p-2.5 rounded-2xl flex flex-col items-center">
                <span className="font-heading font-black text-lg text-teal-400">{mLeft}</span>
                <span className="text-[8px] text-slate-400 font-extrabold uppercase tracking-wide">DAKİKA</span>
              </div>
              <div className="bg-slate-950/80 border border-slate-850 p-2.5 rounded-2xl flex flex-col items-center">
                <span className="font-heading font-black text-lg text-amber-500">{sLeft}</span>
                <span className="text-[8px] text-slate-400 font-extrabold uppercase tracking-wide">SANİYE</span>
              </div>
            </div>
            
            <p className="text-[10px] text-slate-400 leading-relaxed font-semibold relative z-10 text-center">
              Unutma, her saniye senin hedeflerine giden yoldaki en kıymetli madenindir! Azmini asla kaybetme! 🔥
            </p>
          </div>

          {/* LGS Akıl Kartı / Formül Kartı */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-md flex flex-col gap-3 relative overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 relative z-10">
              <span className="text-[9px] bg-indigo-500/15 text-indigo-300 font-extrabold uppercase px-2 py-0.5 rounded-md border border-indigo-500/25">
                LGS Akıl Kartı • {currentAkilKarti.subject}
              </span>
              <span className="text-[9px] text-slate-500 font-extrabold">Kart {cardIndex + 1}/{LGS_AKIL_KARTLARI.length}</span>
            </div>
            
            <div className="flex flex-col gap-1 relative z-10">
              <h4 className="font-heading font-black text-sm text-white">{currentAkilKarti.title}</h4>
              <p className="text-slate-200 text-xs font-medium leading-relaxed whitespace-pre-line bg-slate-950/40 p-3.5 border border-slate-850 rounded-2xl my-1.5 font-mono">
                {currentAkilKarti.content}
              </p>
              
              <div className="bg-amber-500/5 border border-amber-500/10 rounded-xl p-2.5 flex flex-col gap-0.5 mt-1">
                <span className="text-[8px] text-amber-400 font-extrabold uppercase tracking-wider flex items-center gap-1">
                  💡 Şampiyonun Altın İpucu
                </span>
                <p className="text-[9.5px] text-slate-300 font-semibold leading-relaxed">
                  {currentAkilKarti.tip}
                </p>
              </div>
            </div>
            
            <button 
              onClick={handleNextCard}
              className="w-full mt-1.5 py-2.5 px-3 bg-slate-950 hover:bg-slate-850 hover:text-white text-indigo-400 border border-slate-850 rounded-xl font-heading font-extrabold text-[10px] cursor-pointer flex items-center justify-center gap-1 transition-colors outline-none"
            >
              Sonraki Bilgi Kartı ➡️
            </button>
          </div>

          {/* Motivation Coach speech card */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md relative overflow-hidden">
            <div className="flex flex-col items-center text-center gap-4 py-2 relative z-10">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500/20 to-teal-500/20 border border-indigo-500/25 flex items-center justify-center text-3xl shadow-[0_0_15px_rgba(99,102,241,0.25)] animate-bounce" style={{ animationDuration: '3s' }}>
                🤖
              </div>
              <div className="flex flex-col">
                <h4 className="font-heading text-sm font-bold text-indigo-400 tracking-wide uppercase">AI Rehber Öğretmen</h4>
                <p className="text-slate-400 text-[10px] font-bold mt-0.5">Sorumlu Sınav Koçun</p>
              </div>
              <p className="text-slate-200 text-xs italic leading-relaxed font-medium bg-slate-950/40 border border-slate-800 rounded-2xl p-4">
                "Başarı, her gün bıkmadan tekrarlanan küçük adımların birleşmesidir. Bugün atacağın her bir adım, seni hayalindeki liseye bir adım daha yaklaştıracak. Haydi, zayıf olduğun konulardan birine çalışarak güce güç katalım!"
              </p>
              <button 
                onClick={() => onGoToTab("ai-coach")}
                className="w-full py-2.5 px-4 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white font-heading font-extrabold text-xs rounded-xl shadow-lg hover:shadow-indigo-500/20 hover:scale-[1.02] transition-all flex items-center justify-center gap-1.5 cursor-pointer mt-1 border-none"
              >
                <Compass className="w-4 h-4" /> AI Rehberlik Odasına Geç
              </button>
            </div>
            {/* abstract designs */}
            <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-500/5 rounded-full blur-xl pointer-events-none" />
          </div>

          {/* Badges Mini Showcase display Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3.5 mb-5">
              <h3 className="font-heading text-sm md:text-base font-bold text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400" /> Rozet Kilitleri
              </h3>
              <span className="text-[10px] text-amber-400 font-extrabold bg-amber-500/10 px-2 py-0.5 rounded-full">
                {unlockedBadgesCount} / {totalBadgesCount} Kazanıldı
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2.5">
              {Object.keys(BADGES).slice(0, 8).map((key) => {
                const b = BADGES[key];
                const isUnlocked = user.unlockedBadges.includes(b.id);
                return (
                  <div 
                    key={b.id} 
                    title={`${b.name}: ${b.desc}`}
                    className={`flex flex-col items-center text-center gap-1.5 p-2 rounded-xl border transition-all duration-300 relative group cursor-help ${
                      isUnlocked 
                        ? "bg-indigo-500/5 border-indigo-500/35 opacity-100 shadow-[0_4px_12px_rgba(99,102,241,0.1)] hover:scale-[1.08]" 
                        : "bg-slate-950/40 border-slate-850/60 opacity-30"
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${
                      isUnlocked ? "bg-gradient-to-tr from-indigo-500 to-teal-500 text-white" : "bg-slate-800 text-slate-500"
                    }`}>
                      {getBadgeEmoji(b.id)}
                    </div>
                    <span className="text-[8px] text-slate-300 font-bold truncate w-full">{b.name}</span>
                  </div>
                );
              })}
            </div>
            <p className="text-[10px] text-slate-400 text-center font-medium mt-4">
              Tüm rozetler ve kazanma yönergeleri için aşağıdaki <strong className="text-indigo-400">Rozet Merkezini</strong> incele.
            </p>
            <div className="mt-3.5 flex justify-center">
              <button
                id="rozet-merkezi-togg-btn"
                onClick={() => {
                  setShowBadgeAcademy(prev => !prev);
                  if (!showBadgeAcademy) {
                    setTimeout(() => {
                      document.getElementById("rozet-akademisi-merkezi")?.scrollIntoView({ behavior: "smooth" });
                    }, 100);
                  }
                }}
                className="py-1.5 px-4 bg-indigo-500/10 border border-indigo-500/20 hover:border-indigo-400 text-indigo-400 hover:text-white rounded-xl text-[11px] font-heading font-extrabold cursor-pointer transition-all flex items-center gap-1.5 shadow-sm outline-none"
              >
                <Award className="w-3.5 h-3.5 text-amber-400" />
                {showBadgeAcademy ? "Rozet Merkezini Gizle ⌃" : "Rozet Merkezini Aç ⌄"}
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* 3. Comprehensive Quest & Badge Showcase Panel (NEW FULL-WIDTH SECTION) */}
      {showBadgeAcademy && (
        <div id="rozet-akademisi-merkezi" className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-md">
          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-5 mb-6 gap-4">
            <div className="flex flex-col gap-1">
              <h3 className="font-heading text-lg md:text-xl font-extrabold text-white flex items-center gap-2.5">
                <Trophy className="w-6 h-6 text-amber-400" /> Rozet Sınav Akademisi & Seviye Yükseltme Odası
              </h3>
              <p className="text-xs text-slate-400 font-medium">
                Zorlu LGS milestones ve AI ödev hedeflerini yerine getirerek prestijli rozetleri aç! Her rozet doğrudan büyük miktarda XP (Seviye Skoru) verir.
              </p>
            </div>
            
            <div className="flex flex-col gap-1.5 items-end shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 font-bold">Kazanım Seviyesi:</span>
                <span className="text-sm font-black text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-full">
                  {unlockedBadgesCount} / {totalBadgesCount} Ödül
                </span>
              </div>
              <div className="w-36 h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                <div 
                  className="h-full bg-gradient-to-r from-indigo-500 to-teal-400 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, badgeCompletionPercent)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Badges Guide and Progression Checklist */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Object.keys(BADGES).map((key) => {
              const b = BADGES[key];
              const isUnlocked = user.unlockedBadges.includes(b.id);
              return (
                <div 
                  key={b.id}
                  className={`border rounded-2xl p-4 flex flex-col gap-3 justify-between transition-all duration-300 ${
                    isUnlocked 
                      ? "bg-slate-950/40 border-indigo-500/30 shadow-indigo-950/20 opacity-100 ring-1 ring-indigo-500/10" 
                      : "bg-slate-950/20 border-slate-800/80 opacity-70 hover:opacity-100"
                  }`}
                >
                  <div className="flex gap-3">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 font-bold ${
                      isUnlocked 
                        ? "bg-gradient-to-br from-indigo-500 to-teal-500 text-white shadow-lg shadow-indigo-950/25 animate-pulse" 
                        : "bg-slate-900 border border-slate-800 text-slate-500"
                    }`}>
                      {getBadgeEmoji(b.id)}
                    </div>
                    
                    <div className="flex flex-col overflow-hidden">
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-heading text-xs font-black text-white truncate">{b.name}</h4>
                        {isUnlocked ? (
                          <span className="text-[7px] bg-teal-500/10 text-teal-400 font-extrabold uppercase px-1 rounded border border-teal-500/20">Açıldı</span>
                        ) : (
                          <span className="text-[7px] bg-slate-800 text-slate-400 font-extrabold uppercase px-1 rounded">Kilitli</span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-350 font-medium leading-relaxed mt-0.5">{b.desc}</p>
                    </div>
                  </div>

                  <div className="bg-slate-950/60 rounded-xl p-2.5 border border-slate-800/65 mt-2 flex flex-col gap-1">
                    <span className="text-[8px] text-indigo-400 font-extrabold uppercase tracking-widest">Nasıl Alınır? Entegrasyon Amacı</span>
                    <p className="text-[9px] text-slate-400 font-semibold leading-relaxed">
                      {b.howToGet}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-800/60 pt-3.5 mt-2">
                    <div className="flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5 text-amber-400" />
                      <span className="text-[10px] text-slate-300 font-extrabold">+{b.xpReward} XP Seviye Bonusu</span>
                    </div>
                    <span className="text-[9px] text-slate-400 font-bold uppercase">
                      {isUnlocked ? "✅ Tamamlandı" : "⏳ Devam Ediyor"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
