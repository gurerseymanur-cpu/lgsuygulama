import React, { useState } from "react";
import { 
  Calendar, 
  RotateCw, 
  CheckSquare, 
  Square,
  Sparkles,
  BookmarkCheck,
  Zap,
  CheckCircle2,
  ListTodo
} from "lucide-react";
import { UserState, PlannerTask, WeeklySchedule } from "../types";

interface PlannerViewProps {
  user: UserState;
  onToggleTask: (taskId: string) => void;
  onGeneratePlan: () => void;
}

export default function PlannerView({ user, onToggleTask, onGeneratePlan }: PlannerViewProps) {
  const [activeDay, setActiveDay] = useState("Pazartesi");
  const days = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];

  // Fetch plan from localStorage or state
  let weeklyPlan: WeeklySchedule = {};
  const savedPlan = localStorage.getItem("netmind_lgs_weekly_plan");
  if (savedPlan) {
    try {
      weeklyPlan = JSON.parse(savedPlan);
    } catch (e) {
      // ignore
    }
  }

  // Calculate completion percentage
  let totalTasksCount = 0;
  let completedCount = 0;

  Object.keys(weeklyPlan).forEach(day => {
    totalTasksCount += weeklyPlan[day].length;
    weeklyPlan[day].forEach(task => {
      if (user.completedPlanTasks.includes(task.id)) {
        completedCount++;
      }
    });
  });

  const percent = totalTasksCount > 0 ? Math.round((completedCount / totalTasksCount) * 100) : 0;
  const dayTasks = weeklyPlan[activeDay] || [];

  return (
    <div className="flex flex-col gap-8 pb-12">
      {/* Header descriptives */}
      <div className="flex flex-col gap-1.5 step-heading">
        <h2 className="font-heading font-extrabold text-2xl text-white flex items-center gap-2">
          <Calendar className="w-6 h-6 text-indigo-400 drop-shadow-[0_0_8px_rgba(99,102,241,0.4)]" /> Kişiselleştirilmiş Çalışma Programı
        </h2>
        <p className="text-slate-400 text-sm font-medium">
          Ders denemelerindeki yanlışlarına göre AI haftalık programını günceller. Görevleri tamamla, XP topla, seviye atla!
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Progress & Day switcher tabs */}
        <div className="xl:col-span-12 flex flex-col gap-8">
          
          {/* Plan stats tracker block */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-800 pb-4 mb-5">
              <div>
                <h3 className="font-heading text-base font-extrabold text-white flex items-center gap-2">
                  <BookmarkCheck className="w-5 h-5 text-indigo-400" /> Haftalık İlerleme Durumu
                </h3>
                <p className="text-xs text-slate-400 font-semibold mt-1">
                  Toplam {totalTasksCount} görevden {completedCount} tanesini başarıyla tamamladın.
                </p>
              </div>
              <button
                onClick={() => {
                  onGeneratePlan();
                  alert("Yanlış yapılan LGS konularına göre haftalık programın güncellendi!");
                }}
                className="py-2.5 px-4 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white font-heading font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer hover:shadow-lg shadow-indigo-950/20 active:scale-95 transition-all outline-none border-none"
              >
                <RotateCw className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '6s' }} /> Çalışma Planını Yeniden Üret
              </button>
            </div>

            {/* Progress percent stats */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center text-xs font-bold font-heading text-slate-300">
                <span>Haftalık Tamamlama Oranı</span>
                <span className="text-indigo-400">{percent}%</span>
              </div>
              <div className="h-2.5 bg-slate-950/60 border border-slate-800/80 rounded-full overflow-hidden">
                <div 
                  style={{ width: `${percent}%` }}
                  className="h-full bg-gradient-to-r from-indigo-500 to-teal-400 rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(99,102,241,0.2)]"
                />
              </div>
            </div>
          </div>

          {/* Schedule Switcher + Tasks checklist Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            
            {/* Horizontal-Vertical day buttons */}
            <div className="md:col-span-1 flex flex-col gap-2">
              {days.map((day) => {
                const isActive = activeDay === day;
                const completedInDay = (weeklyPlan[day] || []).filter(t => user.completedPlanTasks.includes(t.id)).length;
                const totalInDay = (weeklyPlan[day] || []).length;
                const isAllDone = totalInDay > 0 && completedInDay === totalInDay;

                return (
                  <button
                    key={day}
                    onClick={() => setActiveDay(day)}
                    className={`w-full text-left px-5 py-3.5 outline-none rounded-2xl border font-heading font-extrabold text-xs transition-all duration-200 cursor-pointer flex justify-between items-center ${
                      isActive
                        ? "bg-gradient-to-r from-indigo-600 to-indigo-500 border-indigo-400 text-white shadow-lg shadow-indigo-950/15"
                        : isAllDone
                        ? "bg-indigo-500/5 border-indigo-500/20 text-indigo-400 hover:bg-slate-950/30"
                        : "bg-slate-950/15 border-slate-900 text-slate-400 hover:bg-slate-950/45"
                    }`}
                  >
                    <span>{day}</span>
                    {totalInDay > 0 && (
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                        isActive 
                          ? "bg-white/20 text-white" 
                          : isAllDone 
                          ? "bg-indigo-500/10 text-indigo-400" 
                          : "bg-slate-950 border border-slate-850 text-slate-500"
                      }`}>
                        {completedInDay}/{totalInDay}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Day Tasks checklist screen */}
            <div className="md:col-span-3 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md min-h-[320px]">
              <h3 className="font-heading text-base font-extrabold text-indigo-400 border-b border-slate-800 pb-3 mb-5 flex items-center gap-2">
                <ListTodo className="w-5 h-5 text-indigo-500" /> {activeDay} Günü Görevleri
              </h3>

              <div className="flex flex-col gap-3.5">
                {dayTasks.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 font-semibold text-xs my-auto">
                    Bu gün için henüz bir görev planlanmamış! Çalışma planını yeniden üret butonuna tıklayarak haftalık özet hazırlayabilirsin.
                  </div>
                ) : (
                  dayTasks.map((task) => {
                    const isCompleted = user.completedPlanTasks.includes(task.id);
                    return (
                      <div 
                        key={task.id}
                        onClick={() => onToggleTask(task.id)}
                        className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer flex gap-4 items-center group relative overflow-hidden ${
                          isCompleted
                            ? "bg-emerald-500/5 border-emerald-500/20"
                            : task.isWeakTopicTarget
                            ? "bg-amber-500/[0.035] border-amber-500/25"
                            : "bg-slate-950/35 border-slate-950 hover:border-indigo-500/40 hover:bg-slate-950/60"
                        }`}
                      >
                        <div className="shrink-0">
                          {isCompleted ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                          ) : (
                            <div className={`w-5 h-5 rounded border ${
                              task.isWeakTopicTarget ? "border-amber-500/55" : "border-slate-850 group-hover:border-indigo-400"
                            }`} />
                          )}
                        </div>

                        <div className="flex flex-col flex-1 overflow-hidden select-none">
                          <span className={`text-xs font-heading font-black truncate text-white leading-normal flex items-center gap-1.5 ${
                            isCompleted ? "line-through text-slate-500" : ""
                          }`}>
                            {task.subject} - {task.topic}
                            {task.isWeakTopicTarget && !isCompleted && (
                              <span className="text-[9px] bg-amber-500/10 text-amber-500 font-bold px-1.5 py-0.5 rounded uppercase tracking-wider">Hassas Eksik</span>
                            )}
                          </span>
                          <span className={`text-[10px] text-slate-400 mt-1 leading-relaxed ${
                            isCompleted ? "line-through text-slate-650" : ""
                          }`}>
                            {task.desc}
                          </span>
                        </div>

                        <span className={`text-[11px] font-heading font-extrabold px-3 py-1 rounded-full shrink-0 ${
                          isCompleted ? "bg-slate-950 text-slate-500" : "bg-indigo-500/10 text-indigo-400"
                        }`}>
                          +{task.xp} XP
                        </span>

                        {/* subtle diagonal tag for errors */}
                        {task.isWeakTopicTarget && !isCompleted && (
                          <div className="absolute top-0 right-0 w-2.5 h-full bg-amber-500 opacity-60" />
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
