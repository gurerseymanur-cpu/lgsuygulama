import React, { useState, useEffect } from "react";
import { 
  motion, 
  AnimatePresence 
} from "motion/react";
import { 
  Dna, 
  User, 
  Flame, 
  Compass, 
  Award, 
  LogOut, 
  Sparkles,
  LayoutDashboard,
  Calendar,
  MessageSquare,
  Gamepad2,
  Settings,
  Calculator,
  BrainCircuit,
  Lock,
  Menu,
  X,
  Trophy
} from "lucide-react";

import { UserState, ExamHistoryItem, PlannerTask, WeeklySchedule } from "./types";
import { BADGES, DEFAULT_STUDY_BLOCKS, TOPIC_TO_SUBJECT_MAP } from "./data/topics";

// Views Imports
import Topbar from "./components/Topbar";
import Sidebar from "./components/Sidebar";
import DashboardView from "./components/DashboardView";
import NetCalculatorView from "./components/NetCalculatorView";
import AiCoachView from "./components/AiCoachView";
import PlannerView from "./components/PlannerView";
import GamesView from "./components/GamesView";
import CompetitionsView from "./components/CompetitionsView";
import SettingsView from "./components/SettingsView";
import SchoolDiscoverView from "./components/SchoolDiscoverView";
import { LevelUpModal, BadgeModal } from "./components/Modals";

// App theme particles interface
interface Confetti {
  id: string;
  x: number;
  y: number;
  color: string;
  rotation: number;
  delay: number;
}

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [confettis, setConfettis] = useState<Confetti[]>([]);
  const [levelUpOpen, setLevelUpOpen] = useState(false);
  const [badgeOpen, setBadgeOpen] = useState(false);
  const [activeBadgeId, setActiveBadgeId] = useState<string | null>(null);

  // Authentication mode and input values
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authUsername, setAuthUsername] = useState("");
  const [authSchool, setAuthSchool] = useState("");
  const [authPassword, setAuthPassword] = useState("");

  const [user, setUser] = useState<UserState>({
    isLoggedIn: false,
    username: "LGS Savaşçısı",
    school: "Galatasaray Lisesi",
    targetScore: 480,
    level: 1,
    xp: 0,
    streak: 1,
    lastActiveDate: "",
    unlockedBadges: [],
    examsHistory: [],
    weakTopics: [],
    completedPlanTasks: [],
    notifications: [],
    theme: "theme-indigo"
  });

  // Load state and evaluate consecutive Day active counts (streak counting)
  useEffect(() => {
    const saved = localStorage.getItem("netmind_lgs_state");
    if (saved) {
      try {
        const parsed: UserState = JSON.parse(saved);
        
        // Evaluate streaks
        const todayStr = new Date().toDateString();
        const lastStr = parsed.lastActiveDate;
        let streak = parsed.streak || 1;

        if (lastStr && lastStr !== todayStr) {
          const lastDate = new Date(lastStr);
          const today = new Date(todayStr);
          const diffDays = Math.ceil(Math.abs(today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
          
          if (diffDays === 1) {
            streak += 1;
            // Push streak notification
            const welcomeNotif = {
              id: "streak_" + Date.now(),
              text: `Giriş serin ${streak} güne ulaştı! 🔥 Azmini kaybetme, LGS için mükemmel çalışıyorsun!`,
              time: new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }),
              unread: true,
              icon: "Flame"
            };
            parsed.notifications = [welcomeNotif, ...(parsed.notifications || [])];
          } else if (diffDays > 1) {
            streak = 1; // broken streak reset
          }
        }

        parsed.streak = streak;
        parsed.lastActiveDate = todayStr;
        setUser(parsed);
      } catch (e) {
        console.error("State restore failed: ", e);
      }
    }
  }, []);

  // Synchronize dynamic color theme classes with document body
  useEffect(() => {
    const activeTheme = user.theme || "theme-indigo";
    const doc = document.documentElement;
    
    // Clean old theme classes
    const classes = Array.from(doc.classList);
    classes.forEach(c => {
      if (c.startsWith("theme-")) {
        doc.classList.remove(c);
      }
    });
    doc.classList.add(activeTheme);
  }, [user.theme]);

  // Save changes to localStorage on states update
  const saveState = (updatedUser: UserState) => {
    setUser(updatedUser);
    localStorage.setItem("netmind_lgs_state", JSON.stringify(updatedUser));

    // Background sync to server database if logged in
    if (updatedUser.isLoggedIn && updatedUser.username) {
      const totalQuestions = updatedUser.examsHistory 
        ? updatedUser.examsHistory.reduce((acc, current) => acc + (current.subjects ? Object.values(current.subjects).reduce((subAcc, s: any) => subAcc + (s.correct + s.incorrect), 0) : 0), 0)
        : 0;

      fetch("/api/user/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: updatedUser.username,
          xp: updatedUser.xp,
          level: updatedUser.level,
          streak: updatedUser.streak,
          school: updatedUser.school,
          totalQuestions
        })
      }).catch(err => console.error("Stats sync failed:", err));
    }
  };

  // Launch Confetti falling particles
  const triggerConfettiExplosion = () => {
    const colors = ["#8a2be2", "#00f5d4", "#ff6b35", "#ffbe0b", "#ff006e", "#3a86c8"];
    const generated: Confetti[] = Array.from({ length: 45 }).map((_, i) => ({
      id: `confetti_${Date.now()}_${i}`,
      x: Math.random() * 100, // percentage left
      y: -20,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      delay: Math.random() * 2
    }));
    setConfettis(generated);
    // Cleanup after short delay
    setTimeout(() => setConfettis([]), 4500);
  };

  // Authentication process handler
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authUsername.trim() || !authPassword.trim()) {
      alert("Lütfen tüm alanları doldurun!");
      return;
    }

    const trimmedUsername = authUsername.trim();
    const trimmedPassword = authPassword.trim();

    if (authMode === "register") {
      try {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: trimmedUsername,
            password: trimmedPassword,
            school: authSchool.trim()
          })
        });
        const data = await res.json();
        if (!res.ok) {
          alert(data.error || "Üye kaydı başarısız.");
          return;
        }

        const newUser: UserState = {
          isLoggedIn: true,
          username: trimmedUsername,
          school: authSchool.trim() || "Galatasaray Lisesi",
          targetScore: 480,
          level: 1,
          xp: 0,
          streak: 1,
          lastActiveDate: new Date().toDateString(),
          unlockedBadges: [],
          examsHistory: [],
          weakTopics: [],
          completedPlanTasks: [],
          notifications: [
            {
              id: "notif_welcome_1",
              text: "NetMind LGS AI Koç uygulamasına hoş geldin! 🎉 LGS hazırlık sürecinde sana rehberlik etmek için burayan.",
              time: new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }),
              unread: true,
              icon: "Trophy"
            },
            {
              id: "notif_welcome_2",
              text: "Ödevler sekmesini ziyaret edip ders programını eşleştirerek ilk adımı atabilirsin!",
              time: new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }),
              unread: true,
              icon: "Calendar"
            }
          ],
          theme: "theme-indigo"
        };
        
        saveState(newUser);
        // Auto-generate starting plan
        setTimeout(() => generateOrRefreshPlan(newUser, false), 50);
        alert("Başarıyla LGS hazırlık profiliniz oluşturuldu!");
      } catch (err) {
        alert("Bağlantı hatası oluştu.");
      }
    } else {
      // Login flow calling server
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: trimmedUsername,
            password: trimmedPassword
          })
        });

        const data = await res.json();
        if (res.ok && data.success) {
          const profile = data.profile;
          let localState: any = {};
          const saved = localStorage.getItem("netmind_lgs_state");
          if (saved) {
            try {
              const parsed = JSON.parse(saved);
              if (parsed.username.toLowerCase() === trimmedUsername.toLowerCase()) {
                localState = parsed;
              }
            } catch (e) {}
          }

          const loggedInUser: UserState = {
            isLoggedIn: true,
            username: profile.username,
            school: profile.school || localState.school || "Galatasaray Lisesi",
            targetScore: localState.targetScore || 480,
            level: profile.level || localState.level || 1,
            xp: profile.xp || localState.xp || 0,
            streak: profile.streak || localState.streak || 1,
            lastActiveDate: new Date().toDateString(),
            unlockedBadges: localState.unlockedBadges || [],
            examsHistory: localState.examsHistory || [],
            weakTopics: localState.weakTopics || [],
            completedPlanTasks: localState.completedPlanTasks || [],
            notifications: localState.notifications || [
              {
                id: "notif_welcome_login",
                text: `${profile.username}, tekrar hoş geldin! Başarılar dileriz. 🚀`,
                time: new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }),
                unread: true,
                icon: "Trophy"
              }
            ],
            theme: localState.theme || "theme-indigo"
          };

          saveState(loggedInUser);
          return;
        } else {
          if (trimmedUsername === "admin") {
            const guestUser: UserState = {
              isLoggedIn: true,
              username: "admin",
              school: "Galatasaray Lisesi",
              targetScore: 450,
              level: 1,
              xp: 20,
              streak: 1,
              lastActiveDate: new Date().toDateString(),
              unlockedBadges: [],
              examsHistory: [],
              weakTopics: [],
              completedPlanTasks: [],
              notifications: [
                {
                  id: "notif_welcome_guest",
                  text: "Konuk oturumu ile bağlandın. Başarılar dileriz! 🚀",
                  time: new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }),
                  unread: true,
                  icon: "Trophy"
                }
              ]
            };
            saveState(guestUser);
            setTimeout(() => generateOrRefreshPlan(guestUser, false), 50);
            return;
          }

          alert(data.error || "Kullanıcı adı veya şifre hatalı.");
        }
      } catch (err) {
        // Fallback to local storage if offline/server issue
        const saved = localStorage.getItem("netmind_lgs_state");
        if (saved) {
          try {
            const parsed: UserState = JSON.parse(saved);
            if (parsed.username.toLowerCase() === trimmedUsername.toLowerCase()) {
              parsed.isLoggedIn = true;
              saveState(parsed);
              return;
            }
          } catch (e) {}
        }
        alert("Giriş yaparken hata oluştu. Lütfen bağlantınızı kontrol edin.");
      }
    }
  };

  const handleLogout = () => {
    const updated = { ...user, isLoggedIn: false };
    saveState(updated);
  };

  // XP Gains & Dynamic level increases tracker
  const handleGainXP = (amount: number, customUserState?: UserState) => {
    const targetUser = customUserState || user;
    let nextXp = targetUser.xp + amount;
    let level = targetUser.level;
    let leveledUp = false;

    while (nextXp >= level * 100) {
      nextXp -= level * 100;
      level += 1;
      leveledUp = true;
    }

    const updatedNotifications = [...targetUser.notifications];
    if (leveledUp) {
      updatedNotifications.unshift({
        id: "level_notif_" + Date.now(),
        text: `Tebrikler! Seviye ${level} oldun ve LGS hedefine dev bir adım daha yaklaştın! 🥳`,
        time: new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }),
        unread: true,
        icon: "Trophy"
      });
      setLevelUpOpen(true);
      triggerConfettiExplosion();
    }

    // Check level achievements badges
    let unlockedBadges = [...targetUser.unlockedBadges];
    if (level >= 5 && !unlockedBadges.includes("lgs_star")) {
      unlockedBadges.push("lgs_star");
      setActiveBadgeId("lgs_star");
      setBadgeOpen(true);
      triggerConfettiExplosion();
    }

    saveState({
      ...targetUser,
      xp: nextXp,
      level,
      notifications: updatedNotifications,
      unlockedBadges
    });
  };

  // Unlock Milestone Badges helper
  const handleUnlockBadge = (badgeId: string, customUserState?: UserState) => {
    const targetUser = customUserState || user;
    if (targetUser.unlockedBadges.includes(badgeId)) return;

    const b = BADGES[badgeId];
    const rewardXP = b?.xpReward || 100;
    const unlocked = [...targetUser.unlockedBadges, badgeId];
    const notifs = [...targetUser.notifications];
    notifs.unshift({
      id: "badge_notif_" + Date.now(),
      text: `Müthiş! "${b?.name || badgeId}" başarı rozetinin kilidini açtın! +${rewardXP} XP bonus kazandın! 🏆`,
      time: new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }),
      unread: true,
      icon: "Trophy"
    });

    setActiveBadgeId(badgeId);
    setBadgeOpen(true);
    triggerConfettiExplosion();

    // Award bonus XP
    handleGainXP(rewardXP, {
      ...targetUser,
      unlockedBadges: unlocked,
      notifications: notifs
    });
  };

  // Sync Checklist task completion
  const handleToggleTask = (taskId: string) => {
    let completed = [...user.completedPlanTasks];
    const isChecked = completed.includes(taskId);

    // Compute XP value
    let xpReward = 10;
    const currentPlan = JSON.parse(localStorage.getItem("netmind_lgs_weekly_plan") || "{}");
    Object.keys(currentPlan).forEach(day => {
      const found = currentPlan[day].find((t: any) => t.id === taskId);
      if (found) xpReward = found.xp;
    });

    if (isChecked) {
      completed = completed.filter(id => id !== taskId);
      saveState({ ...user, completedPlanTasks: completed });
    } else {
      completed.push(taskId);
      // Give notifications update & unlock check
      const tempUser = { ...user, completedPlanTasks: completed };
      if (completed.length >= 5) {
        handleUnlockBadge("plan_master", tempUser);
      } else {
        handleGainXP(xpReward, tempUser);
      }
    }
  };

  // Save new computed test result exam
  const handleSaveExam = (exam: ExamHistoryItem) => {
    const history = [...user.examsHistory, exam];
    const weakTopics = [...user.weakTopics, ...exam.weakTopics];
    
    // Notifications log
    const notifs = [...user.notifications];
    notifs.unshift({
      id: "exam_done_" + Date.now(),
      text: `"${exam.name}" deneme skorunu kaydettin! Gösterdiğin çabadan ötürü seni tebrik ederiz! +40 XP kazandın.`,
      time: new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }),
      unread: true,
      icon: "Trophy"
    });

    const stepUser = {
      ...user,
      examsHistory: history,
      weakTopics,
      notifications: notifs
    };

    // Unlock checks
    if (exam.totalNet >= 75) {
      handleUnlockBadge("net_monster", stepUser);
    } else {
      handleUnlockBadge("first_exam", stepUser);
    }

    // Auto recalculate study plan blocks with the newly found topic deficits (forced true!)
    generateOrRefreshPlan(stepUser, true);
  };

  // Delete saved LGS exam
  const handleDeleteExam = (id: string) => {
    const exam = user.examsHistory.find(e => e.id === id);
    if (!exam) return;

    let weakTopics = [...user.weakTopics];
    if (exam.weakTopics && exam.weakTopics.length > 0) {
      exam.weakTopics.forEach(t => {
        const idx = weakTopics.indexOf(t);
        if (idx > -1) weakTopics.splice(idx, 1);
      });
    }

    const history = user.examsHistory.filter(e => e.id !== id);
    const stepUser = { ...user, examsHistory: history, weakTopics };
    generateOrRefreshPlan(stepUser, true);
  };

  const handleClearHistory = () => {
    const stepUser = { ...user, examsHistory: [], weakTopics: [] };
    generateOrRefreshPlan(stepUser, true);
  };

  const handleSaveProfile = (username: string, school: string, targetScore: number) => {
    saveState({ ...user, username, school, targetScore });
  };

  const handleSaveTheme = (theme: string) => {
    saveState({ ...user, theme });
  };

  const handleClearNotifications = () => {
    saveState({ ...user, notifications: [] });
  };

  const handleMarkNotificationsRead = () => {
    const read = user.notifications.map((n) => ({ ...n, unread: false }));
    saveState({ ...user, notifications: read });
  };

  const handleSendMessage = (message: string, reply: string) => {
    // Save to server chat context on settings
  };

  // Generate study weekly blocks dynamically focused on error topics
  const generateOrRefreshPlan = (targetUser: UserState, forceRegenerate = false) => {
    const savedPlan = localStorage.getItem("netmind_lgs_weekly_plan");
    if (savedPlan && !forceRegenerate) {
      return;
    }

    const days = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
    const plan: WeeklySchedule = {};

    // Clone defaults initially
    days.forEach(day => {
      plan[day] = JSON.parse(JSON.stringify(DEFAULT_STUDY_BLOCKS[day]));
    });

    // Inject weak topics dynamically
    const errorTopics = [...new Set(targetUser.weakTopics)];
    if (errorTopics.length > 0) {
      errorTopics.forEach((topic, idx) => {
        const dayIdx = idx % 7; // Spread across all 7 days of the week
        const targetDay = days[dayIdx];
        const subject = TOPIC_TO_SUBJECT_MAP[topic] || "Karma";

        const customTask: PlannerTask = {
          id: `weak_assigned_${Date.now()}_${idx}`,
          subject,
          topic,
          desc: `LGS denemesinde yanlış çözdüğün "${topic}" konusu ile alakalı 30 adet yeni nesil güçlendirme sorusu çöz ve çözümleri analiz et. (Hedefe Yönelik AI Takviyesi)`,
          xp: 30,
          isWeakTopicTarget: true
        };

        plan[targetDay].unshift(customTask);
      });
    }

    // Attach proper ID coordinates
    days.forEach(day => {
      plan[day].forEach((task, index) => {
        if (!task.id.startsWith("weak_")) {
          task.id = `assigned_task_${day.toLowerCase()}_${index}`;
        }
      });
    });

    localStorage.setItem("netmind_lgs_weekly_plan", JSON.stringify(plan));
    
    if (forceRegenerate) {
      saveState({
        ...targetUser,
        completedPlanTasks: [] // reset completed counts on force refresh
      });
    } else {
      saveState(targetUser);
    }
  };

  // Render view router components
  const renderActiveView = () => {
    switch (activeTab) {
      case "dashboard":
        return (
          <DashboardView 
            user={user} 
            onGoToTab={setActiveTab} 
            onToggleTask={handleToggleTask} 
          />
        );
      case "school-discover":
        return (
          <SchoolDiscoverView 
            user={user}
            onUpdateTargetSchool={(schoolName, baseScore) => handleSaveProfile(user.username, schoolName, baseScore)}
            onGainXp={(amount, msg) => {
              const notifs = [...user.notifications];
              notifs.unshift({
                id: "discover_target_" + Date.now(),
                text: msg,
                time: new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }),
                unread: true,
                icon: "Trophy"
              });
              handleGainXP(amount, {
                ...user,
                notifications: notifs
              });
            }}
          />
        );
      case "net-calculator":
        return (
          <NetCalculatorView 
            user={user} 
            onSaveExam={handleSaveExam}
            onDeleteExam={handleDeleteExam}
            onClearHistory={handleClearHistory}
          />
        );
      case "competitions":
        return (
          <CompetitionsView 
            user={user}
            onGainXp={(amount, msg) => {
              const notifs = [...user.notifications];
              notifs.unshift({
                id: "competitions_" + Date.now(),
                text: msg,
                time: new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }),
                unread: true,
                icon: "Trophy"
              });
              handleGainXP(amount, {
                ...user,
                notifications: notifs
              });
            }}
          />
        );
      case "ai-coach":
        return (
          <AiCoachView 
            user={user}
            onSendMessage={handleSendMessage}
            onGainXp={(amount) => handleGainXP(amount)}
            onUnlockBadge={(badge) => handleUnlockBadge(badge)}
          />
        );
      case "study-planner":
        return (
          <PlannerView 
            user={user}
            onToggleTask={handleToggleTask}
            onGeneratePlan={() => generateOrRefreshPlan(user, true)}
          />
        );
      case "games":
        return (
          <GamesView 
            user={user}
            onGainXp={(amount) => handleGainXP(amount)}
            onUnlockBadge={(badge) => handleUnlockBadge(badge)}
          />
        );
      case "settings":
        return (
          <SettingsView 
            user={user}
            onSaveProfile={handleSaveProfile}
            onSaveTheme={handleSaveTheme}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-[#0b0f19] text-gray-200 min-h-screen font-sans flex relative overflow-hidden select-none">
      
      {/* 1. Confetti explosive canvas logic */}
      <div className="absolute inset-0 pointer-events-none z-[999] overflow-hidden">
        {confettis.map((c) => (
          <div 
            key={c.id}
            style={{
              left: `${c.x}%`,
              backgroundColor: c.color,
              animationDelay: `${c.delay}s`,
              transform: `rotate(${c.rotation}deg)`
            }}
            className="absolute w-2 h-3.5 rounded-sm opacity-80 animate-confettiFall"
          />
        ))}
      </div>

      {/* Auth Screen Overlay if not logged in */}
      {!user.isLoggedIn ? (
        <div className="fixed inset-0 z-50 bg-[#070b13] flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 max-w-sm w-full p-8 rounded-3xl shadow-2xl flex flex-col gap-6 relative">
            <div className="flex flex-col items-center text-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-teal-500 rounded-xl flex items-center justify-center text-white text-2xl shadow-lg shadow-indigo-950/40">
                <BrainCircuit className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <h2 className="font-heading font-black text-white text-2xl tracking-wide bg-gradient-to-r from-white to-indigo-300 bg-clip-text text-transparent">
                  NetMind LGS
                </h2>
                <p className="text-[10px] text-teal-400 font-extrabold uppercase mt-1 tracking-wider">
                  AI Destekli Akıllı Sınav Koçu
                </p>
              </div>
            </div>

            {/* login register tab toggles */}
            <div className="flex bg-slate-950 border border-slate-800 p-1 rounded-xl">
              <button 
                onClick={() => setAuthMode("login")}
                className={`flex-1 py-1.5 rounded-lg text-xs font-heading font-black cursor-pointer transition-colors ${
                  authMode === "login" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                Giriş Yap
              </button>
              <button 
                onClick={() => setAuthMode("register")}
                className={`flex-1 py-1.5 rounded-lg text-xs font-heading font-black cursor-pointer transition-colors ${
                  authMode === "register" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                Kayıt Ol
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-slate-400 uppercase tracking-widest font-extrabold">Kullanıcı Adı</label>
                <input 
                  type="text" 
                  value={authUsername}
                  onChange={(e) => setAuthUsername(e.target.value)}
                  placeholder="Örn: LGS Savaşçısı, admin"
                  required
                  className="bg-slate-950 border border-slate-800 text-white rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500"
                />
              </div>

              {authMode === "register" && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] text-slate-400 uppercase tracking-widest font-extrabold">Hedef High School / Lise</label>
                  <input 
                    type="text" 
                    value={authSchool}
                    onChange={(e) => setAuthSchool(e.target.value)}
                    placeholder="Örn: Galatasaray Lisesi"
                    className="bg-slate-950 border border-slate-800 text-white rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500"
                  />
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-slate-400 uppercase tracking-widest font-extrabold">Şifre</label>
                <input 
                  type="password" 
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="bg-slate-950 border border-slate-800 text-white rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500"
                />
              </div>

              <button 
                type="submit"
                className="w-full mt-2 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-heading font-black text-xs rounded-xl shadow-lg cursor-pointer transition-colors"
              >
                {authMode === "login" ? "Giriş Yap" : "Hesap Oluştur"}
              </button>
            </form>
          </div>
        </div>
      ) : (
        /* MAIN APPLICATION WRAPPER */
        <div className="flex w-screen h-screen overflow-hidden">
          
          {/* Main Sidebar rails (Desktop only) */}
          <div className="hidden md:flex">
            <Sidebar 
              user={user} 
              activeTab={activeTab} 
              onTabChange={setActiveTab} 
              onLogout={handleLogout} 
            />
          </div>

          {/* Core Content viewport frame */}
          <div className="flex-1 flex flex-col h-full overflow-hidden relative">
            <Topbar 
              user={user} 
              onClearNotifications={handleClearNotifications}
              onMarkNotificationsRead={handleMarkNotificationsRead}
              onOpenMenu={() => setIsMobileMenuOpen(true)}
            />

            {/* View Containers inside scrollbars wrapper */}
            <main className="flex-1 overflow-y-auto px-6 py-8 md:px-10 md:py-8 bg-[#0b0f19] relative z-10 pb-6 md:pb-8">
              {renderActiveView()}
            </main>

            {/* Mobile Left Drawer Navigation Menu */}
            <AnimatePresence>
              {isMobileMenuOpen && (
                <>
                  {/* Backdrop */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.5 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="fixed inset-0 bg-black z-50 md:hidden animate-fade-in"
                  />
                  
                  {/* Drawer content sliding container */}
                  <motion.div
                    initial={{ x: "-100%" }}
                    animate={{ x: 0 }}
                    exit={{ x: "-100%" }}
                    transition={{ type: "spring", damping: 25, stiffness: 220 }}
                    className="fixed top-0 bottom-0 left-0 w-72 bg-[#0c1020] border-r border-slate-800 z-[100] md:hidden flex flex-col shadow-2xl"
                  >
                    {/* Header close panel block */}
                    <div className="p-4 flex justify-between items-center border-b border-slate-800/60 bg-slate-950/25">
                      <span className="text-xs font-black text-indigo-400 font-heading uppercase tracking-widest flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '4s' }} /> NetMind LGS
                      </span>
                      <button
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="p-1.5 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded-xl cursor-pointer outline-none transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Highly Polished Profile section */}
                    <div className="p-5 border-b border-slate-800/60 bg-slate-950/15 flex flex-col gap-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-indigo-500 to-indigo-600 border border-indigo-400/30 flex items-center justify-center text-white shrink-0 shadow-md">
                          <User className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <h4 className="font-heading text-sm font-extrabold text-white truncate">{user.username}</h4>
                          <span className="text-[10px] text-teal-400 font-black tracking-wide uppercase leading-tight">
                            {user.level >= 12 ? "LGS Efsanesi" : user.level >= 8 ? "LGS Şampiyonu" : user.level >= 5 ? "LGS Savaşçısı" : user.level >= 3 ? "LGS Asistanı" : "LGS Girişkeni"}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          setIsMobileMenuOpen(false);
                          if (confirm("Oturumu kapatmak istediğinizden emin misiniz?")) {
                            handleLogout();
                          }
                        }}
                        className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/15 hover:border-red-500/45 rounded-xl text-xs font-heading font-black transition-all cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" /> Oturumu Kapat
                      </button>
                    </div>

                    {/* Drawer Navigation Links list vertically (art arda aşağıda değil) */}
                    <nav className="flex-1 p-4 overflow-y-auto">
                      <ul className="flex flex-col gap-1.5">
                        {[
                          { id: "dashboard", name: "Anasayfa", icon: LayoutDashboard },
                          { id: "school-discover", name: "Lise Keşfet", icon: Compass },
                          { id: "study-planner", name: "Haftalık Plan", icon: Calendar },
                          { id: "ai-coach", name: "AI Sınav Koçu", icon: MessageSquare },
                          { id: "games", name: "Zeka Oyunları", icon: Gamepad2 },
                          { id: "net-calculator", name: "Net Analizi / Hesaplama", icon: Calculator },
                          { id: "competitions", name: "Arkadaşlarla Yarış", icon: Trophy },
                          { id: "settings", name: "Ayarlar", icon: Settings }
                        ].map((item) => {
                          const Icon = item.icon;
                          const isActive = activeTab === item.id;
                          return (
                            <li key={item.id}>
                              <button
                                onClick={() => {
                                  setActiveTab(item.id);
                                  setIsMobileMenuOpen(false);
                                }}
                                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl font-heading font-extrabold text-xs transition-all duration-200 cursor-pointer text-left outline-none ${
                                  isActive
                                    ? "bg-gradient-to-r from-indigo-500/15 to-slate-900/5 border-l-4 border-indigo-500 text-white shadow-inner"
                                    : "text-slate-400 hover:bg-slate-800/80 hover:text-white"
                                }`}
                              >
                                <Icon className={`w-4 h-4 ${isActive ? "text-indigo-400 drop-shadow-[0_0_8px_rgba(99,102,241,0.4)]" : "text-slate-400"}`} />
                                <span>{item.name}</span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </nav>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

        </div>
      )}

      {/* POPUP REWARDS CELEBRATIONS MODALS */}
      <LevelUpModal 
        level={user.level} 
        isOpen={levelUpOpen} 
        onClose={() => setLevelUpOpen(false)} 
      />
      <BadgeModal 
        badge={activeBadgeId ? BADGES[activeBadgeId] : null} 
        isOpen={badgeOpen} 
        onClose={() => setBadgeOpen(false)} 
      />

    </div>
  );
}
