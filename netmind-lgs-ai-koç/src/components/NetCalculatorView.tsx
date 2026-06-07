import React, { useState } from "react";
import { 
  Calculator, 
  Trash2, 
  BookOpen, 
  Info, 
  BrainCircuit, 
  Sparkles, 
  Check, 
  Award,
  ChevronRight,
  TrendingDown
} from "lucide-react";
import { UserState, ExamHistoryItem, ExamSubject } from "../types";
import { 
  SUBJECT_TOPICS, 
  SUBJECT_WEIGHTS, 
  SUBJECT_LIMITS, 
  SUBJECT_NAMES_TR 
} from "../data/topics";

interface NetCalculatorViewProps {
  user: UserState;
  onSaveExam: (exam: ExamHistoryItem) => void;
  onDeleteExam: (timestamp: string) => void;
  onClearHistory: () => void;
}

export default function NetCalculatorView({ user, onSaveExam, onDeleteExam, onClearHistory }: NetCalculatorViewProps) {
  // Input form state
  const [examName, setExamName] = useState("");
  const [subjectInputs, setSubjectInputs] = useState<{
    [key: string]: { correct: string; incorrect: string };
  }>({
    turkce: { correct: "", incorrect: "" },
    matematik: { correct: "", incorrect: "" },
    fen: { correct: "", incorrect: "" },
    inkilap: { correct: "", incorrect: "" },
    din: { correct: "", incorrect: "" },
    ingilizce: { correct: "", incorrect: "" },
  });

  // Modal selector topic state
  const [modalOpen, setModalOpen] = useState(false);
  const [currentSubject, setCurrentSubject] = useState("");
  const [tempSelectedTopics, setTempSelectedTopics] = useState<string[]>([]);
  
  // Weak topics accumulator for the test entry
  const [examWeakTopics, setExamWeakTopics] = useState<{ [key: string]: string[] }>({
    turkce: [], matematik: [], fen: [], inkilap: [], din: [], ingilizce: []
  });

  const subjects = Object.keys(SUBJECT_LIMITS);

  // Open modal topic selector
  const handleOpenTopics = (subject: string) => {
    setCurrentSubject(subject);
    setTempSelectedTopics(examWeakTopics[subject] || []);
    setModalOpen(true);
  };

  // Toggle selection
  const handleToggleTopic = (topic: string) => {
    setTempSelectedTopics(prev => 
      prev.includes(topic) ? prev.filter(t => t !== topic) : [...prev, topic]
    );
  };

  // Save temp topics to state
  const handleSaveModalTopics = () => {
    setExamWeakTopics(prev => ({
      ...prev,
      [currentSubject]: tempSelectedTopics
    }));
    setModalOpen(false);
  };

  // Input change on text boxes
  const handleInputChange = (sub: string, field: "correct" | "incorrect", value: string) => {
    setSubjectInputs(prev => ({
      ...prev,
      [sub]: {
        ...prev[sub],
        [field]: value
      }
    }));
  };

  // Submit test and calculations
  const handleSubmitExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!examName.trim()) {
      alert("Lütfen deneme adını girin!");
      return;
    }

    let validationFailed = false;
    const computedSubjects: { [key: string]: ExamSubject } = {};
    let totalNet = 0;
    let verbalNet = 0;
    let numericalNet = 0;
    const allWeakTopics: string[] = [];

    // Calculate Nets and validate limit sizes
    for (const sub of subjects) {
      const cVal = parseInt(subjectInputs[sub].correct) || 0;
      const iVal = parseInt(subjectInputs[sub].incorrect) || 0;
      const maxLimit = SUBJECT_LIMITS[sub];

      if (cVal + iVal > maxLimit) {
        alert(`${SUBJECT_NAMES_TR[sub]} için girilen toplam soru (${cVal + iVal}), maksimum limit olan ${maxLimit} değerini aşamaz!`);
        validationFailed = true;
        break;
      }

      // Compute standard LGS calculation: 3 wrong cancels 1 correct
      const net = Math.max(0, cVal - iVal / 3);
      computedSubjects[sub] = { correct: cVal, incorrect: iVal, net };

      totalNet += net;
      if (sub === "matematik" || sub === "fen") {
        numericalNet += net;
      } else {
        verbalNet += net;
      }

      // Collect weak topics
      const subWeaks = examWeakTopics[sub] || [];
      allWeakTopics.push(...subWeaks);
    }

    if (validationFailed) return;

    // LGS Score Mapping Formula (Calibrated strictly to user-focused realistic mapping)
    // Max possible weighted nets is 270. We obtain an equivalent net count out of 90 (equivalentNet).
    let weightedNets = 0;
    subjects.forEach(sub => {
      weightedNets += computedSubjects[sub].net * SUBJECT_WEIGHTS[sub];
    });

    const equivalentNet = weightedNets / 3; // Normalize to 90 scale
    let projectionScore = 194.0;

    if (equivalentNet >= 80) {
      projectionScore = 455.0 + (equivalentNet - 80) * 4.5; // 80 net = 455, 90 net = 500
    } else if (equivalentNet >= 70) {
      projectionScore = 420.0 + (equivalentNet - 70) * 3.5; // 70 net = 420, 80 net = 455
    } else if (equivalentNet >= 60) {
      projectionScore = 380.0 + (equivalentNet - 60) * 4.0; // 60 net = 380, 70 net = 420
    } else if (equivalentNet >= 50) {
      projectionScore = 340.0 + (equivalentNet - 50) * 4.0; // 50 net = 340, 60 net = 380
    } else {
      projectionScore = 194.0 + equivalentNet * 2.92; // 0 net = 194.0, 50 net = 340
    }

    // Secure LGS boundaries
    projectionScore = Math.max(194.0, Math.min(500.0, projectionScore));

    // Construct history item
    const newItem: ExamHistoryItem = {
      id: "exam_" + Date.now(),
      name: examName.trim(),
      date: new Date().toLocaleDateString("tr-TR"),
      subjects: computedSubjects,
      totalNet,
      verbalNet,
      numericalNet,
      score: projectionScore,
      weakTopics: allWeakTopics
    };

    onSaveExam(newItem);

    // Reset forms
    setExamName("");
    setSubjectInputs({
      turkce: { correct: "", incorrect: "" },
      matematik: { correct: "", incorrect: "" },
      fen: { correct: "", incorrect: "" },
      inkilap: { correct: "", incorrect: "" },
      din: { correct: "", incorrect: "" },
      ingilizce: { correct: "", incorrect: "" },
    });
    setExamWeakTopics({
      turkce: [], matematik: [], fen: [], inkilap: [], din: [], ingilizce: []
    });

    alert("Deneme LGS değeriniz başarıyla hesaplandı ve geçmişe eklendi!");
  };

  // Generate mock report analysis text
  const getLastExamFeedback = () => {
    if (user.examsHistory.length === 0) {
      return "Lütfen sol taraftan deneme verilerini girip analiz edin. AI Rehberiniz yanlış yaptığınız konulara göre zayıf ve güçlü yanlarınızı burada raporlayacaktır.";
    }
    const last = user.examsHistory[user.examsHistory.length - 1];
    if (last.totalNet >= 75) {
      return `Harika LGS Skoru! Toplam ${last.totalNet.toFixed(1)} net ve ${last.score.toFixed(1)} LGS Puanı elde ettin. AI Raporu: "MEB LGS standartlarına göre mükemmel seviyedesin. Çıkardığın ${last.weakTopics.length} eksik konuya odaklanırsan, sınavı ilk %1'lik dilimde bitirebilirsin!"`;
    } else if (last.totalNet >= 45) {
      return `Başarılı performans! Toplam ${last.totalNet.toFixed(1)} net ve ${last.score.toFixed(1)} LGS Puanına ulaştın. AI Raporu: "İyi bir temele sahipsin. Matematik ve Fen puan katsayısı (4) yüksek olduğu için, bu alanlardaki yanlışlarına çalışarak netlerini hızlıca 450+ seviyesine yükseltebilirsin. Programını güncelledim."`;
    } else {
      return `Güzel deneme! Toplam ${last.totalNet.toFixed(1)} net aldın. AI Raporu: "Gelişime açık alanlarımız var. Belirlediğin ${last.weakTopics.length} konuyu haftalık hedeflerine ekledim. Bunları tamamladıkça netlerinin hızla arttığını göreceksin."`;
    }
  };

  return (
    <div className="flex flex-col gap-8 pb-12">
      {/* View Header description */}
      <div className="flex flex-col gap-1.5 step-heading">
        <h2 className="font-heading font-extrabold text-2xl text-white flex items-center gap-2">
          <Calculator className="w-6 h-6 text-indigo-500 drop-shadow-[0_0_8px_rgba(99,102,241,0.5)]" /> LGS Net ve Başarı Analizi
        </h2>
        <p className="text-slate-400 text-sm font-medium">
          Ders bazlı doğru ve yanlış sayılarını girerek LGS puanını hesapla, eksik olduğunu hissettiğin konuları çalışma programına kaydet!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT COLUMN: Input Form calculator */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md">
            <form onSubmit={handleSubmitExam} className="flex flex-col gap-5">
              
              <div className="flex flex-col gap-2">
                <label className="font-heading text-xs uppercase tracking-wider font-extrabold text-indigo-405 text-indigo-400">
                  Deneme Adı / Yayın Evi / Kaynak
                </label>
                <input 
                  type="text" 
                  value={examName}
                  onChange={(e) => setExamName(e.target.value)}
                  placeholder="ÖRN: Özdebir LGS-1, MEB Kazanım Değerlendirme"
                  required
                  className="bg-slate-950 border border-slate-800 text-white text-sm px-4 py-3 rounded-xl focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                />
              </div>

              {/* Subject forms layout wrapper */}
              <div className="flex flex-col gap-6 mt-2">
                
                {/* Sözel Dersler Section */}
                <div className="flex flex-col gap-3">
                  <h4 className="font-heading text-xs tracking-widest font-black text-slate-400 border-b border-slate-800 pb-1.5">
                    SÖZEL DERSLER (Soru Limitleri)
                  </h4>
                  {["turkce", "inkilap", "din", "ingilizce"].map((sub) => (
                    <div key={sub} className="grid grid-cols-1 sm:grid-cols-12 items-center gap-3 bg-white/[0.01] border border-white/5 hover:bg-slate-950/40 p-3 rounded-xl transition-all duration-200">
                      <div className="sm:col-span-5 text-xs font-bold text-gray-205 text-slate-200">
                        {SUBJECT_NAMES_TR[sub]} <span className="text-slate-500 font-normal">({SUBJECT_LIMITS[sub]} Soru)</span>
                      </div>
                      <div className="sm:col-span-4 flex gap-2">
                        <input 
                          type="number"
                          min="0"
                          max={SUBJECT_LIMITS[sub]}
                          placeholder="Doğru"
                          value={subjectInputs[sub].correct}
                          onChange={(e) => handleInputChange(sub, "correct", e.target.value)}
                          className="w-full text-center bg-slate-950 border border-slate-800 border-b-2 border-b-indigo-500 text-white rounded-lg text-xs py-1.5 focus:border-indigo-500 outline-none"
                        />
                        <input 
                          type="number"
                          min="0"
                          max={SUBJECT_LIMITS[sub]}
                          placeholder="Yanlış"
                          value={subjectInputs[sub].incorrect}
                          onChange={(e) => handleInputChange(sub, "incorrect", e.target.value)}
                          className="w-full text-center bg-slate-950 border border-slate-800 border-b-2 border-b-slate-700 text-white rounded-lg text-xs py-1.5 focus:border-indigo-500 outline-none"
                        />
                      </div>
                      <div className="sm:col-span-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleOpenTopics(sub)}
                          className={`text-[10px] font-heading font-black px-2.5 py-1.5 rounded-lg border cursor-pointer w-full text-center transition-all ${
                            (examWeakTopics[sub] || []).length > 0
                              ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/30"
                              : "bg-slate-950 text-indigo-400 border-slate-850 hover:border-indigo-500/45"
                          }`}
                        >
                          {(examWeakTopics[sub] || []).length > 0 ? `${(examWeakTopics[sub] || []).length} Eksik` : "Eksik Konu Seç"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Sayısal Dersler Section */}
                <div className="flex flex-col gap-3">
                  <h4 className="font-heading text-xs tracking-widest font-black text-indigo-400 border-b border-slate-800 pb-1.5">
                    SAYISAL DERSLER (Soru Limitleri)
                  </h4>
                  {["matematik", "fen"].map((sub) => (
                    <div key={sub} className="grid grid-cols-1 sm:grid-cols-12 items-center gap-3 bg-slate-950/20 border border-slate-800 hover:bg-slate-950 p-3 rounded-xl transition-all duration-200">
                      <div className="sm:col-span-5 text-xs font-bold text-slate-200">
                        {SUBJECT_NAMES_TR[sub]} <span className="text-slate-500 font-normal">({SUBJECT_LIMITS[sub]} Soru)</span>
                      </div>
                      <div className="sm:col-span-4 flex gap-2">
                        <input 
                          type="number"
                          min="0"
                          max={SUBJECT_LIMITS[sub]}
                          placeholder="Doğru"
                          value={subjectInputs[sub].correct}
                          onChange={(e) => handleInputChange(sub, "correct", e.target.value)}
                          className="w-full text-center bg-slate-950 border border-slate-800 border-b-2 border-b-indigo-500 text-white rounded-lg text-xs py-1.5 focus:border-indigo-500 outline-none"
                        />
                        <input 
                          type="number"
                          min="0"
                          max={SUBJECT_LIMITS[sub]}
                          placeholder="Yanlış"
                          value={subjectInputs[sub].incorrect}
                          onChange={(e) => handleInputChange(sub, "incorrect", e.target.value)}
                          className="w-full text-center bg-slate-950 border border-slate-800 border-b-2 border-b-slate-700 text-white rounded-lg text-xs py-1.5 focus:border-indigo-500 outline-none"
                        />
                      </div>
                      <div className="sm:col-span-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleOpenTopics(sub)}
                          className={`text-[10px] font-heading font-black px-2.5 py-1.5 rounded-lg border cursor-pointer w-full text-center transition-all ${
                            (examWeakTopics[sub] || []).length > 0
                              ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/30"
                              : "bg-slate-950 text-indigo-400 border-slate-850 hover:border-indigo-500/40"
                          }`}
                        >
                          {(examWeakTopics[sub] || []).length > 0 ? `${(examWeakTopics[sub] || []).length} Eksik` : "Eksik Konu Seç"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

              </div>

              <button
                type="submit"
                className="w-full py-4 bg-gradient-to-r from-indigo-650 via-indigo-600 to-indigo-500 text-white font-heading font-bold text-sm rounded-xl cursor-pointer shadow-lg shadow-indigo-500/10 hover:scale-[1.01] hover:shadow-indigo-500/25 transition-all mt-4 border-none"
              >
                Denemeyi Hesaba Kaydet ve Analiz Et
              </button>

            </form>
          </div>

        </div>

        {/* RIGHT COLUMN: Results display card */}
        <div className="lg:col-span-4 flex flex-col gap-8">
          
          {/* Projections Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md text-center flex flex-col justify-between h-full min-h-[460px] items-center">
            <h3 className="font-heading text-sm font-bold text-white border-b border-slate-800 w-full pb-3 mb-4">
              Son Karar & LGS Sonuç Bilgileri
            </h3>
            
            <div className="w-32 h-32 bg-indigo-500/10 border-2 border-double border-indigo-500/30 rounded-full flex flex-col items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.2)] my-4">
              <span className="font-heading text-3xl font-black text-white">
                {user.examsHistory.length > 0 ? user.examsHistory[user.examsHistory.length - 1].score.toFixed(1) : "---"}
              </span>
              <span className="text-[9px] text-indigo-400 font-extrabold tracking-wider uppercase mt-1">LGS Puan</span>
            </div>

            <div className="grid grid-cols-3 gap-2 w-full my-4">
              <div className="bg-slate-950 border border-slate-850 rounded-xl p-2.5 flex flex-col">
                <span className="text-[9px] text-slate-400 uppercase tracking-wide">Net</span>
                <span className="font-heading text-sm font-bold text-indigo-400">
                  {user.examsHistory.length > 0 ? user.examsHistory[user.examsHistory.length - 1].totalNet.toFixed(1) : "---"}
                </span>
              </div>
              <div className="bg-slate-950 border border-slate-850 rounded-xl p-2.5 flex flex-col">
                <span className="text-[9px] text-slate-400 uppercase tracking-wide">Sözel</span>
                <span className="font-heading text-sm font-bold text-indigo-300">
                  {user.examsHistory.length > 0 ? user.examsHistory[user.examsHistory.length - 1].verbalNet.toFixed(1) : "---"}
                </span>
              </div>
              <div className="bg-slate-950 border border-slate-850 rounded-xl p-2.5 flex flex-col">
                <span className="text-[9px] text-slate-400 uppercase tracking-wide">Sayısal</span>
                <span className="font-heading text-sm font-bold text-white">
                  {user.examsHistory.length > 0 ? user.examsHistory[user.examsHistory.length - 1].numericalNet.toFixed(1) : "---"}
                </span>
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl text-left text-xs text-slate-300 w-full mt-2">
              <h4 className="font-heading text-indigo-400 font-bold mb-1.5 flex items-center gap-1.5">
                <BrainCircuit className="w-4 h-4 text-indigo-500" /> AI Koç Analiz Raporu
              </h4>
              <p className="leading-relaxed font-semibold text-slate-400">
                {getLastExamFeedback()}
              </p>
            </div>
          </div>

        </div>

      </div>

      {/* 3. EXAMS HISTORY DATA-TABLE LOG */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md">
        <div className="flex justify-between items-center border-b border-slate-800 pb-4 mb-4">
          <h3 className="font-heading text-base font-bold text-white flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-indigo-500" /> Çözülen LGS Denemeleri Kayıtları
          </h3>
          {user.examsHistory.length > 0 && (
            <button 
              onClick={onClearHistory}
              className="text-slate-400 hover:text-white text-xs font-heading font-black cursor-pointer flex items-center gap-1 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" /> Tüm Geçmişi Temizle
            </button>
          )}
        </div>

        <div className="overflow-x-auto w-full scrollbar-thin">
          <table className="w-full text-left font-sans text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-heading font-extrabold">
                <th className="py-3 px-4">Tarih</th>
                <th className="py-3 px-4">Deneme Adı/Kaynak</th>
                <th className="py-3 px-4">Sözel (D/Y)</th>
                <th className="py-3 px-4">Sayısal (D/Y)</th>
                <th className="py-3 px-4 text-center">Toplam Net</th>
                <th className="py-3 px-4 text-center">Proje LGS Skoru</th>
                <th className="py-3 px-4">Belirlenen Eksik Konular</th>
                <th className="py-3 px-4 text-right">Sil</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-semibold text-slate-300">
              {user.examsHistory.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-gray-400 font-medium font-heading">
                    Kayıtlı deneme bulunmuyor. Bir deneme kaydederek zayıf konularını ve LGS puanını analiz edebilirsin!
                  </td>
                </tr>
              ) : (
                [...user.examsHistory].sort((a,b) => b.id.localeCompare(a.id)).map((ex) => {
                  
                  // Compute sub aggregations
                  const verbalD = (ex.subjects.turkce?.correct || 0) + (ex.subjects.inkilap?.correct || 0) + (ex.subjects.din?.correct || 0) + (ex.subjects.ingilizce?.correct || 0);
                  const verbalY = (ex.subjects.turkce?.incorrect || 0) + (ex.subjects.inkilap?.incorrect || 0) + (ex.subjects.din?.incorrect || 0) + (ex.subjects.ingilizce?.incorrect || 0);
                  const numD = (ex.subjects.matematik?.correct || 0) + (ex.subjects.fen?.correct || 0);
                  const numY = (ex.subjects.matematik?.incorrect || 0) + (ex.subjects.fen?.incorrect || 0);

                  return (
                    <tr key={ex.id} className="hover:bg-slate-950/40">
                      <td className="py-3.5 px-4 font-mono select-none text-[10px] text-slate-500">{ex.date}</td>
                      <td className="py-3.5 px-4 font-heading font-extrabold text-white text-xs">{ex.name}</td>
                      <td className="py-3.5 px-4">{`Söz: ${verbalD}D / ${verbalY}Y`}</td>
                      <td className="py-3.5 px-4">{`Say: ${numD}D / ${numY}Y`}</td>
                      <td className="py-3.5 px-4 text-center font-black text-indigo-400">{ex.totalNet.toFixed(2)}</td>
                      <td className="py-3.5 px-4 text-center font-black text-white font-heading text-sm">{ex.score.toFixed(1)}</td>
                      <td className="py-3.5 px-4 flex flex-wrap gap-1 max-w-[200px]">
                        {ex.weakTopics.length === 0 ? (
                          <span className="text-slate-400 text-[10px]">Eksik Yok!</span>
                        ) : (
                          ex.weakTopics.slice(0, 2).map((t, i) => (
                            <span key={i} className="text-[9px] bg-indigo-500/10 border border-indigo-500/15 text-indigo-300 px-1.5 py-0.5 rounded-md truncate max-w-[90px]">{t}</span>
                          ))
                        )}
                        {ex.weakTopics.length > 2 && (
                          <span className="text-[9px] bg-slate-950 text-slate-400 px-1 rounded-md">+{ex.weakTopics.length - 2}</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                           onClick={() => onDeleteExam(ex.id)}
                          className="p-1.5 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-lg cursor-pointer hover:bg-rose-500/25 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* WEAK TOPICS SELECTOR POPUP MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="flex justify-between items-center px-5 py-4 border-b border-slate-800 bg-slate-950/40">
              <h3 className="font-heading text-sm font-bold text-white flex items-center gap-1.5">
                <BookOpen className="w-4.5 h-4.5 text-indigo-500" /> Zayıf LGS Konuları
              </h3>
              <button 
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-white text-lg font-bold cursor-pointer"
              >
                &times;
              </button>
            </div>

            <div className="p-5 flex flex-col gap-4">
              <p className="text-slate-400 text-[11px] font-semibold leading-relaxed">
                Yanlış yaptığın veya eksik hissettiğin konuları işaretle. Yapay Zeka bu konuları otomatik olarak çalışma programına dahil edecektir.
              </p>

              <div className="max-h-60 overflow-y-auto pr-1 divide-y divide-slate-800/50 flex flex-col scrollbar-thin">
                {(SUBJECT_TOPICS[currentSubject] || []).map((topic, index) => {
                  const isChecked = tempSelectedTopics.includes(topic);
                  return (
                    <label 
                      key={index}
                      className="flex items-center gap-3 py-2.5 cursor-pointer hover:bg-slate-950/50 select-none text-xs font-semibold text-slate-200"
                    >
                      <input 
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleTopic(topic)}
                        className="w-4 h-4 text-indigo-500 rounded border-slate-800 bg-slate-950 focus:ring-0 checked:bg-indigo-600"
                      />
                      <span className={isChecked ? "text-indigo-400" : "text-slate-350"}>{topic}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="px-5 py-4 border-t border-slate-800 bg-slate-950/40 flex justify-end gap-2.5">
              <button 
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 hover:bg-slate-950 text-slate-400 rounded-lg text-xs font-heading font-black cursor-pointer transition-colors"
              >
                İptal
              </button>
              <button 
                onClick={handleSaveModalTopics}
                className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-lg text-xs font-heading font-black cursor-pointer flex items-center gap-1 shadow-md shadow-indigo-950/20"
              >
                <Check className="w-3.5 h-3.5" /> Seçimleri Kaydet
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
