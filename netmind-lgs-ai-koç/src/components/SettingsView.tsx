import React, { useState } from "react";
import { 
  Settings, 
  User, 
  ShieldCheck, 
  Trash2, 
  Info, 
  SlidersHorizontal,
  Award
} from "lucide-react";
import { UserState } from "../types";

interface SettingsViewProps {
  user: UserState;
  onSaveProfile: (username: string, school: string, targetScore: number) => void;
  onSaveTheme: (theme: string) => void;
}

const HIGH_SCHOOLS_DATA = [
  { name: "Galatasaray Lisesi (İstanbul)", cutoff: 494.5, percentile: 0.04, quota: 100, city: "İstanbul" },
  { name: "İstanbul Erkek Lisesi (İstanbul)", cutoff: 494.2, percentile: 0.05, quota: 150, city: "İstanbul" },
  { name: "Kabataş Erkek Lisesi (İngilizce - İst)", cutoff: 491.5, percentile: 0.10, quota: 120, city: "İstanbul" },
  { name: "Ankara Fen Lisesi (Ankara)", cutoff: 490.8, percentile: 0.15, quota: 120, city: "Ankara" },
  { name: "İzmir Fen Lisesi (İzmir)", cutoff: 490.0, percentile: 0.18, quota: 125, city: "İzmir" },
  { name: "Atatürk Fen Lisesi (İstanbul)", cutoff: 488.2, percentile: 0.22, quota: 120, city: "İstanbul" },
  { name: "Cağaloğlu Anadolu Lisesi (İstanbul)", cutoff: 486.5, percentile: 0.28, quota: 150, city: "İstanbul" },
  { name: "Adana Fen Lisesi (Adana)", cutoff: 482.0, percentile: 0.40, quota: 120, city: "Adana" },
  { name: "Kadıköy Anadolu Lisesi (İstanbul)", cutoff: 478.5, percentile: 0.65, quota: 150, city: "İstanbul" },
  { name: "Tofaş Fen Lisesi (Bursa)", cutoff: 476.2, percentile: 0.75, quota: 120, city: "Bursa" }
];

const THEMES_CONFIG = [
  { id: "theme-indigo", name: "Klasik İndigo", bgClass: "bg-indigo-500", borderClass: "border-indigo-400" },
  { id: "theme-teal", name: "Dinamik Turkuaz", bgClass: "bg-teal-500", borderClass: "border-teal-400" },
  { id: "theme-emerald", name: "Başarı Zümrüdü", bgClass: "bg-emerald-500", borderClass: "border-emerald-400" },
  { id: "theme-amber", name: "Odak Kehribarı", bgClass: "bg-amber-500", borderClass: "border-amber-400" },
  { id: "theme-rose", name: "Siber Gül", bgClass: "bg-rose-500", borderClass: "border-rose-400" },
  { id: "theme-violet", name: "Akademi Moru", bgClass: "bg-violet-500", borderClass: "border-violet-400" }
];

export default function SettingsView({ user, onSaveProfile, onSaveTheme }: SettingsViewProps) {
  const [username, setUsername] = useState(user.username);
  const [school, setSchool] = useState(user.school || "");
  const [targetScore, setTargetScore] = useState(user.targetScore);

  const [searchQuery, setSearchQuery] = useState("");

  const activeTheme = user.theme || "theme-indigo";

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      alert("Öğrenci adı boş bırakılamaz!");
      return;
    }
    onSaveProfile(username.trim(), school.trim(), targetScore);
    alert("Profil bilgileriniz başarıyla güncellendi!");
  };

  // Filter high schools list
  const filteredSchools = HIGH_SCHOOLS_DATA.filter((s) =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.city.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-8 pb-12">
      {/* Page Header desc */}
      <div className="flex flex-col gap-1.5 step-heading shrink-0 select-none">
        <h2 className="font-heading font-extrabold text-2xl text-white flex items-center gap-2">
          <Settings className="w-6 h-6 text-indigo-400 drop-shadow-[0_0_8px_rgba(99,102,241,0.4)]" /> Profil ve Hedef Lise Ayarları
        </h2>
        <p className="text-slate-400 text-sm font-medium">
          LGS öğrenci bilgilerini ve hedef puanını güncelleyebilir, en prestijli LGS liselerinin taban puanlarını Tercih Robotu ile kıyaslayabilirsin.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        
        {/* Left Column (Profile & Theme Settings) */}
        <div className="xl:col-span-4 flex flex-col gap-6">
          
          {/* Profile Card Form */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md backdrop-blur-md">
            <h3 className="font-heading text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3 mb-5">
              <User className="w-4.5 h-4.5 text-indigo-400" /> Öğrenci Profil Bilgileri
            </h3>

            <form onSubmit={handleProfileSave} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-slate-400 uppercase tracking-wide font-extrabold">
                  Adınız / Kullanıcı Adı
                </label>
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="bg-slate-950/60 border border-slate-800 text-white rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-slate-400 uppercase tracking-wide font-extrabold">
                  Hedef Lise / High School
                </label>
                <input 
                  type="text" 
                  value={school}
                  onChange={(e) => setSchool(e.target.value)}
                  placeholder="Örn: Galatasaray Lisesi, Kabataş Erkek Lisesi"
                  className="bg-slate-950/60 border border-slate-800 text-white rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-slate-400 uppercase tracking-wide font-extrabold">
                  Hedef LGS Puanı (100 - 500)
                </label>
                <input 
                  type="number" 
                  min="100"
                  max="500"
                  value={targetScore}
                  onChange={(e) => setTargetScore(parseInt(e.target.value) || 450)}
                  className="bg-slate-950/60 border border-slate-800 text-white rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500"
                />
              </div>

              <button 
                type="submit"
                className="mt-2 py-3 px-5 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-xl font-heading font-black text-xs cursor-pointer hover:shadow-lg shadow-indigo-950/20 active:scale-95 transition-all outline-none border-none animate-pulse hover:animate-none"
              >
                Uygula ve Değişiklikleri Kaydet
              </button>
            </form>
          </div>

          {/* Theme Customizer Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md backdrop-blur-md flex flex-col gap-4">
            <h3 className="font-heading text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <SlidersHorizontal className="w-4.5 h-4.5 text-indigo-400" /> Arayüz Tema ve Renk Paleti
            </h3>
            
            <p className="text-slate-400 text-[10.5px] leading-relaxed font-semibold">
              LGS çalışma ortamını canlandırmak istediğin rengi seç. Tüm butonlar ve ögeler anında seçimine göre filtrelenecektir!
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              {THEMES_CONFIG.map((t) => {
                const isSelected = activeTheme === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => onSaveTheme(t.id)}
                    className={`p-3 rounded-2xl border text-left flex flex-col gap-2 transition-all cursor-pointer outline-none relative overflow-hidden group ${
                      isSelected 
                        ? "bg-slate-950 border-indigo-400 shadow-[0_0_12px_rgba(99,102,241,0.25)] text-white" 
                        : "bg-slate-950/30 border-slate-800/80 hover:border-slate-700 hover:bg-slate-950/50 text-slate-300"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-3.5 h-3.5 rounded-full ${t.bgClass} border border-white/10 shadow-sm shrink-0`} />
                      <span className="text-[11px] font-bold tracking-tight font-heading">{t.name}</span>
                    </div>
                    {isSelected && (
                      <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-indigo-400 drop-shadow-[0_0_4px_rgba(99,102,241,0.8)]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        {/* LGS Lise Tercih Robotu Card */}
        <div className="xl:col-span-8 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md backdrop-blur-md flex flex-col gap-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-3 gap-2">
            <h3 className="font-heading text-sm font-bold text-white flex items-center gap-2">
              <Award className="w-4.5 h-4.5 text-amber-400" /> LGS Lise Tercih Robotu & Taban Puan Karşılaştırıcısı
            </h3>
            
            {/* Search filter input */}
            <input 
              type="text"
              placeholder="Şehir veya Lise Ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-white rounded-lg px-2.5 py-1 text-[11px] outline-none focus:border-indigo-500 max-w-xs"
            />
          </div>

          <p className="text-slate-400 text-[11px] leading-relaxed font-semibold">
            Belirlediğin <strong className="text-indigo-400">{user.targetScore} Hedef Puanı</strong> ile hangi liseleri kazanabileceğini aşağıda görebilirsin. Listelenen tüm puanlar MEB en güncel taban verileridir.
          </p>

          <div className="overflow-x-auto w-full scrollbar-thin">
            <table className="w-full text-left font-sans text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-indigo-400 font-heading font-extrabold bg-slate-950/40">
                  <th className="py-2.5 px-3">Okul Adı</th>
                  <th className="py-2.5 px-3 text-center">Taban Puan</th>
                  <th className="py-2.5 px-3 text-center">Yüzdelik Dilim</th>
                  <th className="py-2.5 px-3 text-center">Kontenjan</th>
                  <th className="py-2.5 px-3 text-right">Durumun</th>
                </tr>
              </thead>
              <tbody>
                {filteredSchools.map((s, idx) => {
                  const isEligible = user.targetScore >= s.cutoff;
                  const scoreDiff = s.cutoff - user.targetScore;
                  return (
                    <tr key={idx} className="border-b border-slate-800/60 hover:bg-slate-950/30 transition-colors">
                      <td className="py-3 px-3 font-bold text-white flex flex-col">
                        <span>{s.name}</span>
                        <span className="text-[10px] text-slate-500 font-medium">{s.city}</span>
                      </td>
                      <td className="py-3 px-3 text-center text-slate-200 font-bold">{s.cutoff}</td>
                      <td className="py-3 px-3 text-center text-indigo-300 font-bold">{s.percentile}%</td>
                      <td className="py-3 px-3 text-center text-slate-400">{s.quota} Kişi</td>
                      <td className="py-3 px-3 text-right">
                        {isEligible ? (
                          <span className="text-[9px] bg-teal-500/10 border border-teal-500/25 text-teal-400 font-extrabold px-2 py-1 rounded-md uppercase">
                            Yeterli! 🎉
                          </span>
                        ) : (
                          <span className="text-[9px] bg-amber-500/10 border border-amber-500/25 text-amber-400 font-extrabold px-2 py-1 rounded-md uppercase">
                            +{scoreDiff.toFixed(1)} Puan Lazım 💪
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
