import React, { useState, useEffect } from "react";
import { 
  Gamepad2, 
  ArrowLeft, 
  Hourglass, 
  Trophy, 
  SpellCheck, 
  BookOpen, 
  Infinity as InfIcon, 
  Sparkles, 
  Flame, 
  RefreshCw,
  Award,
  HelpCircle,
  Zap
} from "lucide-react";
import { UserState } from "../types";
import { VOCAB_PAIRS } from "../data/topics";

interface GamesViewProps {
  user: UserState;
  onGainXp: (amount: number) => void;
  onUnlockBadge: (badgeId: string) => void;
}

// 1. Formula Hunter Data
const FORMULA_QUESTIONS = [
  { q: "Dairenin Alan Formülü", opts: ["π.r²", "2.π.r", "a.b", "a.h/2"], correct: "π.r²" },
  { q: "Katı Basıncı Formülü (P)", opts: ["P = F / S", "P = h.d.g", "P = W / t", "P = m / V"], correct: "P = F / S" },
  { q: "DNA'nın Yapı Birimi Nedir?", opts: ["Nükleotid", "Gen", "Kromozom", "Nükleozom"], correct: "Nükleotid" },
  { q: "Sıvı Basıncı Formülü (P)", opts: ["P = h.d.g", "P = F / S", "P = W / t", "P = I².R"], correct: "P = h.d.g" },
  { q: "DNA'nın Görev Birimi Nedir?", opts: ["Gen", "Nükleotid", "Kromozom", "Çekirdek"], correct: "Gen" },
  { q: "Kareköklü Sayılarda: √a . √b", opts: ["√(a.b)", "√(a+b)", "a.b", "√(a/b)"], correct: "√(a.b)" },
  { q: "Güç Formülü (Elektrik)", opts: ["P = V.I", "P = V/R", "P = I.R", "P = F.x"], correct: "P = V.I" },
  { q: "Kaldıraç Dengesi Kuralı", opts: ["Kuvvet x Kuvvet Kolu = Yük x Yük Kolu", "Kuvvet x Yük = Kuvvet Kolu x Yük Kolu", "F = m.a", "Yük / Kuvvet = Kuvvet Kolu"], correct: "Kuvvet x Kuvvet Kolu = Yük x Yük Kolu" }
];

// 2. Space LGS Race Trivia Questions
const RACE_QUESTIONS = [
  { q: "Hangisi Türkçe cümlesinin yardımcı ögelerinden biridir?", opts: ["Yer Tamlayıcısı (Yer tamlayıcısı)", "Özne", "Yüklem", "Fiilimsi"], correct: "Yer Tamlayıcısı (Yer tamlayıcısı)" },
  { q: "Mevsimlerin oluşmasının iki temel nedeni nedir?", opts: ["Eksen eğikliği ve Güneş etrafında dolanması", "Dünya'nın kendi ekseninde dönmesi ve hızı", "Güneş lekeleri ve Ay'ın çekim gücü", "Dünya'nın küresel boyutu ve bulutlar"], correct: "Eksen eğikliği ve Güneş etrafında dolanması" },
  { q: "x² - 9 = 0 denkleminin LGS Matematik çözüm kümesi nedir?", opts: ["{3, -3}", "{3}", "{-3}", "{9}"], correct: "{3, -3}" },
  { q: "Aşağıdaki cümlelerin hangisinde fiilimsi KULLANILMAMIŞTIR?", opts: ["Dün akşam doğrudan bize geldi.", "Gelen çocuk çok tatlıydı.", "Okumayı çok severim.", "Koşarak okul bahçesine uçtu."], correct: "Dün akşam doğrudan bize geldi." },
  { q: "DNA eşlenirken sitoplazmadaki serbest nükleotid sayısı nasıl değişir?", opts: ["Azalır", "Artar", "Değişmez", "Önce artar sonra azalır"], correct: "Azalır" }
];

// 3. Hangman Words pool
const HANGMAN_WORDS = [
  { word: "NUKLEOTID", hint: "Fen Bilgisi: DNA sarmalının temel yapıtaşı" },
  { word: "FIILIMSI", hint: "Türkçe: Eylemsi olarak da adlandırılan dilbilgisi kuralı" },
  { word: "OZDESLIK", hint: "Matematik: Değişkenlerin tüm değerleri için doğru olan eşitlikler" },
  { word: "MEVSIMLER", hint: "Fen Bilgisi: Eksen eğikliği sonucu oluşan yıllık periyotlar" },
  { word: "YENINESIL", hint: "LGS: Sınavda çıkan uzun ve mantık-muhakeme soruları" }
];

// 4. Sözel Mantık / Akıl Yürütme Soruları (Game 6)
const LOGIC_QUESTIONS = [
  { q: "Ahmet, Burak, Cemil ve Deniz yan yana oturuyor. Burak Ahmet'in sağında, Cemil Deniz'in solundadır. Ahmet en solda ise Cemil nerede oturmaktadır?", opts: ["En sağda", "Ahmet'in hemen sağında", "Deniz'in hemen sağında", "Burak'ın hemen solunda"], correct: "En sağda" },
  { q: "Bir sınıfta Türkçe'den geçen herkes Matematik'ten de geçmiştir. İngilizce'den geçen kimse Türkçe'den geçememiştir. Buna göre hangisi kesinlikle doğrudur?", opts: ["İngilizce'den geçen Matematik'ten de geçmiştir", "İngilizce'den geçen Matematik'ten geçememiştir", "Türkçe'den geçen İngilizce'den geçememiştir", "Matematik'ten geçen Türkçe'den de geçmiştir"], correct: "Türkçe'den geçen İngilizce'den geçememiştir" },
  { q: "Pazartesi, Salı ve Çarşamba günleri Ali, Buse ve Can sırasıyla nöbetçidir. Can'ın nöbetçi olduğu günden hemen önceki gün Ali nöbetçidir. Buse hangi gün nöbetçidir?", opts: ["Pazartesi", "Salı", "Çarşamba", "Pazar"], correct: "Pazartesi" },
  { q: "K, L, M ve N adlı kitaplar kalınlıklarına göre sıralanmıştır. K, L'den kalın M'den ince; N ise K'den kalın M'den incedir. En ince kitap hangisidir?", opts: ["L", "K", "M", "N"], correct: "L" },
  { q: "Ali'nin boyu Veli'den uzun, Selami'den kısadır. Osman'ın boyu ise Ali'den kısa ama Veli'den uzundur. En kısa boylu kimdir?", opts: ["Veli", "Ali", "Osman", "Selami"], correct: "Veli" }
];

// 5. Hızlı Okuma & Türkçe Dehası Soruları (Game 7)
const SPEED_QUESTIONS = [
  { q: "Hangi seçenekteki kelime grubunun yazımı tamamen DOĞRUDUR?", opts: ["Her şey, birtakım, güler yüz", "Herşey, birkaç, baş başa", "Birtakım, hiçi bir, ardarda", "Rastgele, şevkat, idda"], correct: "Her şey, birtakım, güler yüz" },
  { q: "Atatürk'ün 'Ben size taarruzu emretmiyorum, ölmeyi emrediyorum!' sözünü söylediği tarihi cephe hangisidir?", opts: ["Çanakkale Cephesi", "Kafkas Cephesi", "Suriye Cephesi", "Trablusgarp Cephesi"], correct: "Çanakkale Cephesi" },
  { q: "Aşağıdaki kelimelerden hangisinin zıt anlamlısı yanlış eşleşmiştir?", opts: ["Tutsak - Hür", "Cömert - Cimri", "Doğal - Yapay", "Özgün - Klasik"], correct: "Özgün - Klasik" },
  { q: "LGS Sözel alanda her bir Türkçe sorusunun ortalama katsayı puanı ne kadardır?", opts: ["4 katsayı", "1 katsayı", "3 katsayı", "2 katsayı"], correct: "4 katsayı" },
  { q: "Fiilimsi eki alan fakat zamanla bir nesnenin adı haline gelen kalıplaşmış isim hangisidir?", opts: ["Dondurma", "Koşarak", "Gelen", "Okumak"], correct: "Dondurma" }
];

export default function GamesView({ user, onGainXp, onUnlockBadge }: GamesViewProps) {
  const [activeGame, setActiveDay] = useState<string | null>(null); // "vocab" | "formulas" | "race" | "hangman" | "math_deha" | "logic_genius" | "speed_read"
  const [score, setScore] = useState(0);
  const [timer, setTimer] = useState(0);
  const [gameState, setGameState] = useState<"intro" | "playing" | "ended">("intro");

  // Game specific variables
  const [deck, setDeck] = useState<any[]>([]);
  const [selectedCards, setSelectedCards] = useState<number[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<number[]>([]);
  
  const [formulaIndex, setFormulaIndex] = useState(0);
  const [raceIndex, setRaceIndex] = useState(0);
  const [racePosition, setRacePosition] = useState(20); // rocket left offset

  // Hangman parameters
  const [hmWord, setHmWord] = useState({ word: "", hint: "" });
  const [hmGuessed, setHmGuessed] = useState<string[]>([]);
  const [hmStrikes, setHmStrikes] = useState(0);

  // Mental arithmetic parameters
  const [mathNode, setMathNode] = useState({ q: "", ans: 0 });
  const [mathUserAns, setMathUserAns] = useState("");

  // New games parameters
  const [logicIndex, setLogicIndex] = useState(0);
  const [speedIndex, setSpeedIndex] = useState(0);

  const exitToGamesHub = () => {
    setActiveDay(null);
    setGameState("intro");
    setScore(0);
    setTimer(0);
  };

  // Timer intervals
  useEffect(() => {
    let interval: any;
    if (activeGame && gameState === "playing") {
      interval = setInterval(() => {
        if (activeGame === "vocab" || activeGame === "math_deha") {
          // Timer counts UP
          setTimer(prev => prev + 1);
        } else {
          // Count down for speed quiz
          setTimer(prev => {
            if (prev <= 1) {
              setGameState("ended");
              clearInterval(interval);
              return 0;
            }
            return prev - 1;
          });
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeGame, gameState]);

  /* ====================================================
     1. KELİME SAVAŞÇISI (VOCAB INTERACTION CARD GAME)
     ==================================================== */
  const startVocabMatchGame = () => {
    const doublePairs: any[] = [];
    const shuffledPairs = [...VOCAB_PAIRS].sort(() => Math.random() - 0.5).slice(0, 6);
    
    shuffledPairs.forEach((p, idx) => {
      doublePairs.push({ id: idx, type: "en", text: p.en });
      doublePairs.push({ id: idx, type: "tr", text: p.tr });
    });

    setDeck(doublePairs.sort(() => Math.random() - 0.5));
    setSelectedCards([]);
    setMatchedPairs([]);
    setScore(0);
    setTimer(0);
    setGameState("playing");
  };

  const handleCardClick = (idx: number) => {
    if (selectedCards.length >= 2 || selectedCards.includes(idx) || matchedPairs.includes(deck[idx].id)) {
      return;
    }

    const nextSelection = [...selectedCards, idx];
    setSelectedCards(nextSelection);

    if (nextSelection.length === 2) {
      const first = deck[nextSelection[0]];
      const second = deck[nextSelection[1]];

      // Check Match
      if (first.id === second.id && first.type !== second.type) {
        setMatchedPairs(prev => [...prev, first.id]);
        setScore(prev => prev + 10);
        setSelectedCards([]);

        // Victory calculation
        if (matchedPairs.length + 1 === 6) {
          setGameState("ended");
          const xpGained = Math.max(15, 40 - Math.floor(timer / 2));
          onGainXp(xpGained);
          onUnlockBadge("vocab_master");
        }
      } else {
        setTimeout(() => {
          setSelectedCards([]);
        }, 1000);
      }
    }
  };

  /* ====================================================
     2. FORMÜL AVCISI (FORMULA SPEED CHC GAME)
     ==================================================== */
  const startFormulaGame = () => {
    setFormulaIndex(0);
    setScore(0);
    setTimer(30); // 30 sec time limit
    setGameState("playing");
  };

  const handleFormulaAnswer = (opt: string, correct: string) => {
    if (opt === correct) {
      setScore(prev => prev + 10);
    } else {
      setTimer(prev => Math.max(0, prev - 4));
    }

    if (formulaIndex + 1 < FORMULA_QUESTIONS.length) {
      setFormulaIndex(prev => prev + 1);
    } else {
      setGameState("ended");
      onGainXp(20);
    }
  };

  /* ====================================================
     3. NET YARIŞI (SPACE LGS RACE PILOT)
     ==================================================== */
  const startSpaceRaceGame = () => {
    setRaceIndex(0);
    setRacePosition(20);
    setScore(0);
    setTimer(45);
    setGameState("playing");
  };

  const handleRaceAnswer = (opt: string, correct: string) => {
    if (opt === correct) {
      setScore(prev => prev + 10);
      setRacePosition(prev => Math.min(380, prev + 80));
      
      if (racePosition + 80 >= 380) {
        setGameState("ended");
        onGainXp(35);
        onUnlockBadge("net_monster");
      }
    } else {
      setRacePosition(prev => Math.max(20, prev - 40));
    }

    if (raceIndex + 1 < RACE_QUESTIONS.length) {
      setRaceIndex(prev => prev + 1);
    } else {
      setGameState("ended");
      onGainXp(15);
    }
  };

  /* ====================================================
     4. İŞLEM DEHASI (MATH ARITHMETIC SPEED)
     ==================================================== */
  const startMathDehaGame = () => {
    setScore(0);
    setTimer(0);
    generateMathQuestion();
    setGameState("playing");
  };

  const generateMathQuestion = () => {
    const types = ["exponent", "root", "algebra"];
    const type = types[Math.floor(Math.random() * types.length)];
    let q = "";
    let ans = 0;

    if (type === "exponent") {
      const base = Math.floor(Math.random() * 5) + 2; 
      const pow = Math.floor(Math.random() * 3) + 2; 
      q = `${base} üzeri ${pow} kaçtır?`;
      ans = Math.pow(base, pow);
    } else if (type === "root") {
      const root = Math.floor(Math.random() * 10) + 1; 
      q = `Karekök √${root * root} dışarıya nasıl çıkar?`;
      ans = root;
    } else {
      const a = Math.floor(Math.random() * 20) + 5;
      const b = Math.floor(Math.random() * 15) + 2;
      q = `${a} + ${b} işleminin sonucu kaçtır?`;
      ans = a + b;
    }

    setMathNode({ q, ans });
    setMathUserAns("");
  };

  const handleMathCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const userVal = parseInt(mathUserAns);

    if (userVal === mathNode.ans) {
      setScore(prev => prev + 10);
      onGainXp(3);
      if (score + 10 >= 50) {
        setGameState("ended");
        onGainXp(15);
      } else {
        generateMathQuestion();
      }
    } else {
      setMathUserAns("");
    }
  };

  /* ====================================================
     5. ADAM ASMACA (LGS WORD HANGMAN)
     ==================================================== */
  const startHangmanGame = () => {
    const node = HANGMAN_WORDS[Math.floor(Math.random() * HANGMAN_WORDS.length)];
    setHmWord(node);
    setHmGuessed([]);
    setHmStrikes(0);
    setScore(0);
    setTimer(60);
    setGameState("playing");
  };

  const handleHangmanLetter = (char: string) => {
    if (hmGuessed.includes(char) || hmStrikes >= 6 || gameState !== "playing") return;

    setHmGuessed(prev => [...prev, char]);

    if (!hmWord.word.includes(char)) {
      setHmStrikes(prev => {
        const next = prev + 1;
        if (next >= 6) {
          setGameState("ended");
        }
        return next;
      });
    } else {
      const lettersInWord = hmWord.word.split("");
      const isWinner = lettersInWord.every(l => [...hmGuessed, char].includes(l));
      if (isWinner) {
        setScore(50);
        setGameState("ended");
        onGainXp(25);
      }
    }
  };

  /* ====================================================
     6. MANTIK MUHAKEME BİLGESİ (LOGICAL REASONING)
     ==================================================== */
  const startLogicGame = () => {
    setLogicIndex(0);
    setScore(0);
    setTimer(50); // 50 seconds count down
    setGameState("playing");
  };

  const handleLogicAnswer = (opt: string, correct: string) => {
    if (opt === correct) {
      setScore(prev => prev + 15);
    } else {
      setTimer(prev => Math.max(0, prev - 6));
    }

    if (logicIndex + 1 < LOGIC_QUESTIONS.length) {
      setLogicIndex(prev => prev + 1);
    } else {
      setGameState("ended");
      onGainXp(30);
      onUnlockBadge("logic_master");
    }
  };

  /* ====================================================
     7. HIZ OKUMA & TÜRKÇE GÜCÜ (SPEED READING)
     ==================================================== */
  const startSpeedGame = () => {
    setSpeedIndex(0);
    setScore(0);
    setTimer(25); // 25 seconds count down
    setGameState("playing");
  };

  const handleSpeedAnswer = (opt: string, correct: string) => {
    if (opt === correct) {
      setScore(prev => prev + 12);
    } else {
      setTimer(prev => Math.max(0, prev - 3));
    }

    if (speedIndex + 1 < SPEED_QUESTIONS.length) {
      setSpeedIndex(prev => prev + 1);
    } else {
      setGameState("ended");
      onGainXp(25);
    }
  };

  return (
    <div className="flex flex-col gap-8 pb-12">
      {/* Header section descriptions */}
      <div className="flex flex-col gap-1.5 step-heading shrink-0 select-none">
        <h2 className="font-heading font-extrabold text-2xl text-white flex items-center gap-2">
          <Gamepad2 className="w-6 h-6 text-indigo-400 drop-shadow-[0_0_8px_rgba(99,102,241,0.4)] animate-pulse" /> LGS Zeka & Motivasyon Oyunları
        </h2>
        <p className="text-slate-400 text-sm font-medium">
          Ders çalışırken beynin yorulduğunda buradaki LGS müfredat odaklı zeka ve akıl yürütme oyunlarıyla hem dinlen hem de sözel-sayısal hızını artır!
        </p>
      </div>

      {/* GAMES MENU HUB PANEL */}
      {!activeGame ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          
          {/* Game Selection Card 1 */}
          <div className="bg-slate-900 border border-slate-800 hover:border-indigo-500/40 p-6 rounded-3xl flex flex-col items-center gap-4 text-center group transition-all duration-300 backdrop-blur-md">
            <div className="w-14 h-14 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 text-2xl group-hover:bg-gradient-to-br from-indigo-500 to-teal-500 group-hover:scale-110 transition-all select-none col-span-1">
              <SpellCheck className="w-6 h-6 shrink-0" />
            </div>
            <div className="flex flex-col gap-1.5 mt-2">
              <h3 className="font-heading font-bold text-white text-base">Kelime Savaşçısı</h3>
              <p className="text-slate-400 text-xs min-h-[45px] leading-relaxed">
                LGS İngilizce ünitelerindeki en can alıcı kelimeleri kart eşleştirme hafıza bulmacasıyla kalıcı olarak hafızana kazı!
              </p>
            </div>
            <div className="flex justify-between w-full text-[10px] text-slate-500 font-extrabold uppercase border-t border-slate-800/60 pt-3">
              <span>Sözel / Dil</span>
              <span className="text-indigo-400 font-bold">Gelişmiş XP</span>
            </div>
            <button 
              onClick={() => {
                setActiveDay("vocab");
                setGameState("intro");
              }}
              className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-xl font-heading font-extrabold text-xs cursor-pointer hover:shadow-lg shadow-indigo-950/25 active:scale-95 transition-all outline-none border-none"
            >
              Macerayı Başlat
            </button>
          </div>

          {/* Game Selection Card 2 */}
          <div className="bg-slate-900 border border-slate-800 hover:border-indigo-500/40 p-6 rounded-3xl flex flex-col items-center gap-4 text-center group transition-all duration-300 backdrop-blur-md">
            <div className="w-14 h-14 rounded-full bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-yellow-400 text-2xl group-hover:bg-gradient-to-br from-yellow-500 to-amber-500 group-hover:scale-110 transition-all select-none">
              <Award className="w-6 h-6 shrink-0" />
            </div>
            <div className="flex flex-col gap-1.5 mt-2">
              <h3 className="font-heading font-bold text-white text-base">Formül Avcısı</h3>
              <p className="text-slate-400 text-xs min-h-[45px] leading-relaxed">
                Matematik ve Fen derslerindeki can alıcı katsayı, asit-baz, üslü kural formüllerini zamana karşı yarışarak ezberle!
              </p>
            </div>
            <div className="flex justify-between w-full text-[10px] text-slate-500 font-extrabold uppercase border-t border-slate-800/60 pt-3">
              <span>Sayısal / Hız</span>
              <span className="text-yellow-400 font-bold">Gelişmiş XP</span>
            </div>
            <button 
              onClick={() => {
                setActiveDay("formulas");
                setGameState("intro");
              }}
              className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-xl font-heading font-extrabold text-xs cursor-pointer hover:shadow-lg shadow-indigo-950/25 active:scale-95 transition-all outline-none border-none"
            >
              Avı Başlat
            </button>
          </div>

          {/* Game Selection Card 3 */}
          <div className="bg-slate-900 border border-slate-800 hover:border-indigo-500/40 p-6 rounded-3xl flex flex-col items-center gap-4 text-center group transition-all duration-300 backdrop-blur-md">
            <div className="w-14 h-14 rounded-full bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-teal-400 text-2xl group-hover:bg-gradient-to-br from-indigo-600 to-teal-500 group-hover:scale-110 transition-all select-none">
              <Gamepad2 className="w-6 h-6 shrink-0" />
            </div>
            <div className="flex flex-col gap-1.5 mt-2">
              <h3 className="font-heading font-bold text-white text-base">Net Yarışı (Space Pilot)</h3>
              <p className="text-slate-400 text-xs min-h-[45px] leading-relaxed">
                Karşına çıkan karışık Türkçe-Matematik-Fen sorularına doğru cevap vererek LGS uzay gemini hızlandırıp bitişe sür!
              </p>
            </div>
            <div className="flex justify-between w-full text-[10px] text-slate-500 font-extrabold uppercase border-t border-slate-800/60 pt-3">
              <span>Karma / Hız</span>
              <span className="text-teal-400 font-bold">Yüksek XP</span>
            </div>
            <button 
              onClick={() => {
                setActiveDay("race");
                setGameState("intro");
              }}
              className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-xl font-heading font-extrabold text-xs cursor-pointer hover:shadow-lg shadow-indigo-950/25 active:scale-95 transition-all outline-none border-none"
            >
              Uçuşu Başlat
            </button>
          </div>

          {/* Game Selection Card 4 - Mental math arithmetic */}
          <div className="bg-slate-900 border border-slate-800 hover:border-indigo-500/40 p-6 rounded-3xl flex flex-col items-center gap-4 text-center group transition-all duration-300 backdrop-blur-md">
            <div className="w-14 h-14 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 text-2xl group-hover:bg-gradient-to-br from-blue-500 to-teal-500 group-hover:scale-110 transition-all select-none">
              <BookOpen className="w-6 h-6 shrink-0" />
            </div>
            <div className="flex flex-col gap-1.5 mt-2">
              <h3 className="font-heading font-bold text-white text-base">İşlem Dehası</h3>
              <p className="text-slate-400 text-xs min-h-[45px] leading-relaxed">
                LGS Matematik işlemlerinde (üslü, köklü, cebirsel) pratik ve zihinden hızlı işlem yapma yeteneğini test et!
              </p>
            </div>
            <div className="flex justify-between w-full text-[10px] text-slate-500 font-extrabold uppercase border-t border-slate-800/60 pt-3">
              <span>Matematik / Analiz</span>
              <span className="text-blue-400 font-bold">Orta XP</span>
            </div>
            <button 
              onClick={() => {
                setActiveDay("math_deha");
                setGameState("intro");
              }}
              className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-xl font-heading font-extrabold text-xs cursor-pointer hover:shadow-lg shadow-indigo-950/25 active:scale-95 transition-all outline-none border-none"
            >
              Derse Katıl
            </button>
          </div>

          {/* Game Selection Card 5 - Adam Asmaca */}
          <div className="bg-slate-900 border border-slate-800 hover:border-indigo-500/40 p-6 rounded-3xl flex flex-col items-center gap-4 text-center group transition-all duration-300 backdrop-blur-md">
            <div className="w-14 h-14 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500 text-2xl group-hover:bg-gradient-to-br from-red-500 to-orange-500 group-hover:scale-110 transition-all select-none">
              <RefreshCw className="w-6 h-6 shrink-0" />
            </div>
            <div className="flex flex-col gap-1.5 mt-2">
              <h3 className="font-heading font-bold text-white text-base">LGS Adam Asmaca</h3>
              <p className="text-slate-400 text-xs min-h-[45px] leading-relaxed">
                Her turda LGS Türkçe, Fen ve Matematik derslerinden gizlenen gizli kavramları harf harf tahmin et!
              </p>
            </div>
            <div className="flex justify-between w-full text-[10px] text-slate-500 font-extrabold uppercase border-t border-slate-800/60 pt-3">
              <span>Genel Kültür</span>
              <span className="text-red-400 font-bold">Yüksek XP</span>
            </div>
            <button 
              onClick={() => {
                setActiveDay("hangman");
                setGameState("intro");
              }}
              className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-xl font-heading font-extrabold text-xs cursor-pointer hover:shadow-lg shadow-indigo-950/25 active:scale-95 transition-all outline-none border-none"
            >
              Tahmin Et
            </button>
          </div>

          {/* Game Selection Card 6 - Sözel Mantık / Akıl Yürütme */}
          <div className="bg-slate-900 border border-slate-800 hover:border-indigo-500/40 p-6 rounded-3xl flex flex-col items-center gap-4 text-center group transition-all duration-300 backdrop-blur-md">
            <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 text-2xl group-hover:bg-gradient-to-br from-emerald-500 to-teal-500 group-hover:scale-110 transition-all select-none">
              <Zap className="w-6 h-6 shrink-0" />
            </div>
            <div className="flex flex-col gap-1.5 mt-2">
              <h3 className="font-heading font-bold text-white text-base">Mantık Muhakeme Bilgesi</h3>
              <p className="text-slate-400 text-xs min-h-[45px] leading-relaxed">
                Sınavda en çok elenen Sözel Mantık ve şematik akıl yürütme sorularını eğlenceli bilmecelerle öğren!
              </p>
            </div>
            <div className="flex justify-between w-full text-[10px] text-slate-500 font-extrabold uppercase border-t border-slate-800/60 pt-3">
              <span>Muhakeme / Zeka</span>
              <span className="text-emerald-400 font-bold">Yüksek XP</span>
            </div>
            <button 
              onClick={() => {
                setActiveDay("logic_genius");
                setGameState("intro");
              }}
              className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-xl font-heading font-extrabold text-xs cursor-pointer hover:shadow-lg shadow-indigo-950/25 active:scale-95 transition-all outline-none border-none"
            >
              Mantık Yürüt
            </button>
          </div>

          {/* Game Selection Card 7 - Hızlı Okuma & Algı */}
          <div className="bg-slate-900 border border-slate-800 hover:border-indigo-500/40 p-6 rounded-3xl flex flex-col items-center gap-4 text-center group transition-all duration-300 backdrop-blur-md">
            <div className="w-14 h-14 rounded-full bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400 text-2xl group-hover:bg-gradient-to-br from-pink-500 to-rose-500 group-hover:scale-110 transition-all select-none">
              <Flame className="w-6 h-6 shrink-0" />
            </div>
            <div className="flex flex-col gap-1.5 mt-2">
              <h3 className="font-heading font-bold text-white text-base">Hız Okuma & Türkçe Dehası</h3>
              <p className="text-slate-400 text-xs min-h-[45px] leading-relaxed">
                Yazım kuralları, harf tuzakları ve hızlı odaklanma testleri ile LGS sınavındaki okuma hızını tavan yaptır!
              </p>
            </div>
            <div className="flex justify-between w-full text-[10px] text-slate-500 font-extrabold uppercase border-t border-slate-800/60 pt-3">
              <span>Hız / Sözel</span>
              <span className="text-pink-400 font-bold">Gelişmiş XP</span>
            </div>
            <button 
              onClick={() => {
                setActiveDay("speed_read");
                setGameState("intro");
              }}
              className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-xl font-heading font-extrabold text-xs cursor-pointer hover:shadow-lg shadow-indigo-950/25 active:scale-95 transition-all outline-none border-none"
            >
              Hızlı Oku
            </button>
          </div>

        </div>
      ) : (
        /* ACTIVE INGAME WRAPPER */
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md flex flex-col gap-6">
          <div className="flex justify-between items-center border-b border-slate-800 pb-4 shrink-0">
            <button
              onClick={exitToGamesHub}
              className="py-1.5 px-3 bg-slate-950 border border-slate-800 hover:bg-slate-950/85 text-slate-350 font-heading text-xs font-black rounded-lg cursor-pointer flex items-center gap-1 outline-none transition-all"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Bölümlere Dön
            </button>

            <h3 className="font-heading text-sm md:text-base font-black text-white">
              {activeGame === "vocab" ? "Kelime Savaşçısı (Memory Card)" :
               activeGame === "formulas" ? "Formül Avcısı (Hızlı Quiz)" : 
               activeGame === "race" ? "Net Yarışı (Space Racer)" :
               activeGame === "math_deha" ? "İşlem Dehası" : 
               activeGame === "logic_genius" ? "Mantık Muhakeme Bilgesi" :
               activeGame === "speed_read" ? "Hız Okuma & Türkçe Dehası" : "LGS Adam Asmaca"}
            </h3>

            <div className="flex items-center gap-4 text-xs font-heading font-extrabold text-slate-300 select-none">
              <span className="flex items-center gap-1.5 font-bold"><Hourglass className="w-4 h-4 text-indigo-400" /> {activeGame === "vocab" || activeGame === "math_deha" ? `Süre: ${timer}s` : `Kalan: ${timer}s`}</span>
              <span className="flex items-center gap-1.5 font-bold"><Trophy className="w-4 h-4 text-yellow-500" /> Skor: {score}</span>
            </div>
          </div>

          <div className="flex-1 bg-slate-950/40 border border-slate-800/65 rounded-2xl p-6 flex items-center justify-center min-h-[300px] relative">
            
            {/* INTRO SCREEN OR EXPLAINER FOR ACTIVE GAME */}
            {gameState === "intro" && (
              <div className="flex flex-col items-center text-center gap-4 max-w-sm">
                <div className="w-16 h-16 bg-indigo-500/10 border border-indigo-500/20 rounded-full flex items-center justify-center text-indigo-400 text-3xl shadow-[0_0_15px_rgba(99,102,241,0.25)] select-none">
                  🕹️
                </div>
                <div>
                  <h4 className="font-heading text-sm font-bold text-white uppercase">Oyuna Hazır Mısın?</h4>
                  <p className="text-slate-400 text-xs mt-1.5 leading-relaxed font-semibold">
                    {activeGame === "vocab" ? "LGS kelimelerini Türkçe kart karşılıklarıyla en hızlı sürede eşleştirerek zihin tazeliği topla." :
                     activeGame === "formulas" ? "Zor katsayılı asit-baz ve kareköklü sayı formülleri gelecek. Süre bitmeden doğru şıkları seç, her hata 4sn götürür!" :
                     activeGame === "race" ? "Sözel ve sayısal LGS trivia sorularını çöz. Doğru yanıtlar uzay gemini bitişe uçurur!" :
                     activeGame === "math_deha" ? "Zihinden üslü kareler, tamsayılar ve cebirsel denklemler çöz. 50 skora ulaşarak oyunu tamamla." : 
                     activeGame === "logic_genius" ? "LGS şampiyonlarının en güçlü kozu olan mantıksal sıralama, bağıntı kurma ve konumlandırma bilmecelerini çöz!" :
                     activeGame === "speed_read" ? "Hız Okumayla zaman kazan! Hatalı yazılan kelimeleri, paragrafları ve LGS katsayı detaylarını anında bul!" :
                     "LGS Türkçe ve Fen kavramlarını gizlendikleri bulmacadan harf harf tahmin edip bul. 6 hata sınırın var!"}
                  </p>
                </div>
                <button
                  onClick={() => {
                    if (activeGame === "vocab") startVocabMatchGame();
                    else if (activeGame === "formulas") startFormulaGame();
                    else if (activeGame === "race") startSpaceRaceGame();
                    else if (activeGame === "math_deha") startMathDehaGame();
                    else if (activeGame === "logic_genius") startLogicGame();
                    else if (activeGame === "speed_read") startSpeedGame();
                    else startHangmanGame();
                  }}
                  className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white font-heading font-black text-xs rounded-xl shadow-lg cursor-pointer border-none"
                >
                  Oyunu Başlat
                </button>
              </div>
            )}

            {/* ENDED GAME SUMMARY SCREEN */}
            {gameState === "ended" && (
              <div className="flex flex-col items-center text-center gap-4">
                <div className="w-16 h-16 bg-yellow-500/10 border border-yellow-500/20 rounded-full flex items-center justify-center text-yellow-500 text-3xl shadow-[0_0_15px_rgba(234,179,8,0.25)] select-none animate-bounce">
                  🏆
                </div>
                <div>
                  <h4 className="font-heading text-base font-bold text-white uppercase">Süreç Tamamlandı!</h4>
                  <p className="text-slate-400 text-xs mt-1.5 font-semibold leading-relaxed">
                    Eşsiz gayretinden ötürü LGS AI antrenörün seni alkışlıyor. <br />
                    Elde Ettiğin Nihai Skor: <strong className="text-yellow-405 text-yellow-400">{score} PUAN</strong>
                  </p>
                </div>
                <button
                  onClick={() => {
                    if (activeGame === "vocab") startVocabMatchGame();
                    else if (activeGame === "formulas") startFormulaGame();
                    else if (activeGame === "race") startSpaceRaceGame();
                    else if (activeGame === "math_deha") startMathDehaGame();
                    else if (activeGame === "logic_genius") startLogicGame();
                    else if (activeGame === "speed_read") startSpeedGame();
                    else startHangmanGame();
                  }}
                  className="py-2.5 px-6 bg-indigo-600 hover:bg-indigo-500 text-white font-heading font-extrabold text-xs rounded-xl shadow-lg cursor-pointer transition-all border-none"
                >
                  Tekrar Oyna / Yenile
                </button>
              </div>
            )}

            {/* PRESENT IN-GAME 1 BOARD: VOCAB MATCHING */}
            {gameState === "playing" && activeGame === "vocab" && (
              <div className="grid grid-cols-3 md:grid-cols-4 gap-3 max-w-lg w-full">
                {deck.map((card, idx) => {
                  const isSelected = selectedCards.includes(idx);
                  const isMatched = matchedPairs.includes(card.id);
                  return (
                    <div
                      key={idx}
                      onClick={() => handleCardClick(idx)}
                      className={`h-20 rounded-xl flex items-center justify-center text-center p-2 text-[10px] sm:text-xs font-bold leading-tight cursor-pointer select-none transition-all duration-300 border ${
                        isMatched
                          ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300 scale-95"
                          : isSelected
                          ? "bg-indigo-500/20 border-indigo-400 text-indigo-300 scale-105 shadow-[0_0_10px_rgba(99,102,241,0.3)]"
                          : "bg-white/[0.02] border-white/10 hover:border-indigo-400 text-gray-500 hover:text-white"
                      }`}
                    >
                      {isMatched || isSelected ? card.text : "LGS ?"}
                    </div>
                  );
                })}
              </div>
            )}

            {/* PRESENT IN-GAME 2 BOARD: FORMULA HUNTER QUIZ */}
            {gameState === "playing" && activeGame === "formulas" && (
              <div className="flex flex-col gap-5 w-full max-w-md">
                <div className="bg-white/[0.02] border border-white/5 p-5 rounded-2xl text-center text-sm font-black text-indigo-300">
                  {FORMULA_QUESTIONS[formulaIndex].q}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {FORMULA_QUESTIONS[formulaIndex].opts.map((opt, i) => (
                    <button
                      key={i}
                      onClick={() => handleFormulaAnswer(opt, FORMULA_QUESTIONS[formulaIndex].correct)}
                      className="py-3 px-4 bg-white/5 border border-white/10 hover:border-teal-400 hover:bg-white/[0.08] text-white rounded-xl text-xs font-heading font-black cursor-pointer transition-colors outline-none"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* PRESENT IN-GAME 3 BOARD: NET YARIŞI SPACE ROCKET RACE */}
            {gameState === "playing" && activeGame === "race" && (
              <div className="flex flex-col gap-6 w-full max-w-lg">
                {/* Visual racing track */}
                <div className="h-16 bg-black/40 border border-white/5 rounded-full relative overflow-hidden flex items-center px-4">
                  {/* rocket */}
                  <div 
                    style={{ left: `${racePosition}px` }}
                    className="absolute text-teal-400 text-2xl drop-shadow-[0_0_8px_#00f5d4] transition-all duration-500 select-none scale-x-[-1]"
                  >
                    🚀
                  </div>
                  {/* finish line checkers */}
                  <div className="absolute right-4 w-4 h-[70%] bg-checkered bg-white/80 rounded" />
                </div>

                <div className="bg-white/[0.02] border border-white/5 p-4 rounded-2xl text-center text-xs font-extrabold text-indigo-300 leading-relaxed">
                  {RACE_QUESTIONS[raceIndex].q}
                </div>
                <div className="flex flex-col gap-2.5">
                  {RACE_QUESTIONS[raceIndex].opts.map((opt, i) => (
                    <button
                      key={i}
                      onClick={() => handleRaceAnswer(opt, RACE_QUESTIONS[raceIndex].correct)}
                      className="py-2.5 px-4 bg-white/5 border border-white/10 hover:border-indigo-400 text-left hover:bg-white/[0.08] text-white rounded-xl text-xs font-semibold cursor-pointer outline-none transition-colors"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* PRESENT IN-GAME 4 BOARD: İŞLEM DEHASI MENTAL MATHEMATICS */}
            {gameState === "playing" && activeGame === "math_deha" && (
              <form onSubmit={handleMathCheck} className="flex flex-col items-center text-center gap-5 w-full max-w-sm">
                <div className="bg-white/[0.02] border border-white/5 p-5 rounded-2xl text-base font-extrabold font-heading text-teal-400 w-full">
                  {mathNode.q}
                </div>
                <div className="flex gap-2 w-full">
                  <input 
                    type="number"
                    value={mathUserAns}
                    onChange={(e) => setMathUserAns(e.target.value)}
                    placeholder="Sonucu klavyeden yazın..."
                    required
                    className="flex-1 text-center bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500"
                  />
                  <button 
                    type="submit"
                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-heading font-black text-xs rounded-xl cursor-pointer border-none"
                  >
                    Onayla
                  </button>
                </div>
              </form>
            )}

            {/* PRESENT IN-GAME 5 BOARD: ADAM ASMACA */}
            {gameState === "playing" && activeGame === "hangman" && (
              <div className="flex flex-col items-center gap-5 w-full max-w-md">
                <div className="text-yellow-400 text-xs font-semibold leading-relaxed">
                  İpucu: {hmWord.hint}
                </div>

                {/* Secret word underlines */}
                <div className="flex gap-2 text-lg font-mono font-black text-white py-2">
                  {hmWord.word.split("").map((letter, i) => {
                    const isGuessed = hmGuessed.includes(letter);
                    return (
                      <span key={i} className="border-b-2 border-white min-w-4 text-center">
                        {isGuessed ? letter : "_"}
                      </span>
                    );
                  })}
                </div>

                {/* strikes count */}
                <div className="text-[10px] text-red-500 font-extrabold uppercase select-none">
                  Hata Katsayısı: {hmStrikes} / 6
                </div>

                {/* keyboard list */}
                <div className="flex flex-wrap gap-1.5 justify-center max-w-xs shrink-0 select-none">
                  {"ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ".split("").map((char) => {
                    const wasGushed = hmGuessed.includes(char);
                    return (
                      <button
                        key={char}
                        disabled={wasGushed}
                        onClick={() => handleHangmanLetter(char)}
                        className={`w-7 h-7 font-bold text-[10px] rounded cursor-pointer transition-colors ${
                          wasGushed
                            ? "bg-white/5 border border-white/5 text-slate-600"
                            : "bg-white/10 border border-white/15 text-white hover:bg-indigo-600"
                        }`}
                      >
                        {char}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* PRESENT IN-GAME 6 BOARD: MANTIK MUHAKEME BİLGESİ */}
            {gameState === "playing" && activeGame === "logic_genius" && (
              <div className="flex flex-col gap-5 w-full max-w-md">
                <div className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl text-center text-xs sm:text-sm font-black text-indigo-300 leading-relaxed">
                  {LOGIC_QUESTIONS[logicIndex].q}
                </div>
                <div className="flex flex-col gap-3">
                  {LOGIC_QUESTIONS[logicIndex].opts.map((opt, i) => (
                    <button
                      key={i}
                      onClick={() => handleLogicAnswer(opt, LOGIC_QUESTIONS[logicIndex].correct)}
                      className="py-3 px-4 bg-white/5 border border-white/10 hover:border-indigo-400 hover:bg-white/[0.08] text-white rounded-xl text-left text-xs font-semibold cursor-pointer transition-colors outline-none"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* PRESENT IN-GAME 7 BOARD: HIZ OKUMA VE TÜRKÇE ANALİZİ */}
            {gameState === "playing" && activeGame === "speed_read" && (
              <div className="flex flex-col gap-5 w-full max-w-md">
                <div className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl text-center text-xs sm:text-sm font-black text-teal-300 leading-relaxed">
                  {SPEED_QUESTIONS[speedIndex].q}
                </div>
                <div className="flex flex-col gap-3">
                  {SPEED_QUESTIONS[speedIndex].opts.map((opt, i) => (
                    <button
                      key={i}
                      onClick={() => handleSpeedAnswer(opt, SPEED_QUESTIONS[speedIndex].correct)}
                      className="py-3 px-4 bg-white/5 border border-white/10 hover:border-teal-400 hover:bg-white/[0.08] text-white rounded-xl text-left text-xs font-semibold cursor-pointer transition-colors outline-none"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
