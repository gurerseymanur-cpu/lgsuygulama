import React, { useState, useEffect, useRef } from "react";
import { 
  MessageSquare, 
  Send, 
  Bot, 
  Sparkles, 
  Hourglass, 
  HeartCrack, 
  Zap, 
  Loader2, 
  Flame 
} from "lucide-react";
import { UserState } from "../types";

interface AiCoachViewProps {
  user: UserState;
  onSendMessage: (message: string, reply: string) => void;
  onGainXp: (amount: number) => void;
  onUnlockBadge: (badgeId: string) => void;
}

export default function AiCoachView({ user, onSendMessage, onGainXp, onUnlockBadge }: AiCoachViewProps) {
  const [chatHistory, setChatHistory] = useState<Array<{ role: "user" | "ai"; text: string }>>([
    {
      role: "ai",
      text: "Merhaba! Ben senin LGS yapay zeka rehber öğretmeninim. 😊 Kafana takılan ders konularını sorabilir, sınav kaygısı veya süre yetiştirme hakkında benimle dertleşebilirsin. LGS Matematik, Türkçe, Fen Bilimleri konularından soru taktikleri isteyebilirsin. Bugün senin için ne yapabilirim?"
    }
  ]);
  const [inputVal, setInputVal] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, loading]);

  // Quick prepopulated questions
  const quickPrompts = [
    { text: "LGS stresi ve sınav kaygısıyla başa çıkmak için ne yapmalıyım?", icon: HeartCrack, color: "text-red-400 bg-red-500/10" },
    { text: "Deneme çözme hızımı ve süre yönetimimi nasıl geliştirebilirim?", icon: Hourglass, color: "text-[#00f5d4] bg-[#00f5d4]/10" },
    { text: "Son günlerde ders motivasyonumu nasıl yüksek tutarım?", icon: Flame, color: "text-orange-400 bg-orange-500/10" },
    { text: "Matematik dersinde yeni nesil soruları nasıl çözerim?", icon: Zap, color: "text-yellow-400 bg-yellow-500/10" }
  ];

  const handleSendText = (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg = text.trim();
    setChatHistory(prev => [...prev, { role: "user", text: userMsg }]);
    setInputVal("");
    setLoading(true);

    // Dynamic LGS/General AI coach response
    setTimeout(() => {
      let reply = "";
      const norm = userMsg.toLowerCase().trim();

      // Human/Small talk
      if (norm === "nasılsın" || norm === "nasılsın?" || norm.includes("nasilsin") || norm.includes("nasıl gidiyor") || norm === "naber" || norm === "nbr" || norm.includes("neler yapıyorsun")) {
        reply = `Harikayım, sorduğun için çok teşekkür ederim! 😊 Sen nasılsın?\n\nLGS hazırlık maratonunda bugün enerjin nasıl gidiyor? Kendini yorgun hissediyorsan ya da motivasyona ihtiyacın varsa dilediğin ders veya stres hakkında konuşabiliriz. Her konuda sana yardımcı olmaya hazırım! 🎯`;
      } else if (norm.includes("kimsin") || norm.includes("ismin ne") || norm.includes("adın ne") || norm.includes("sen nesin") || norm.includes("tanıt")) {
        reply = `Ben sizin için özel olarak programlanmış **NetMind AI LGS Sınav Koçu ve Akıllı Yapay Zeka Rehber Öğretmeninizim**! 🤖🧠\n\nLGS müfredatındaki (Matematik, Fen, Türkçe, İnkılap, İngilizce, Din) tüm konulara ve formüllere derinden hakimim. Ayrıca stres yönetimi, süre teknikleri gibi taktikleri de bilirim ve normal şekilde sohbet edebiliriz.`;
      } else if (norm.includes("ne yaparsın") || norm.includes("gorevin ne") || norm.includes("görevin ne") || norm.includes("ne işe yararsın") || norm.includes("görevlerin")) {
        reply = `Seninle LGS'deki başarını zirveye taşımak için buradayım! Şunları yapabilirim:\n\n• 📖 Tüm derslerin zorlu konularını anlatabilir ve taktikler verebilirim.\n• ⏱️ Denemelerde süre yetiştirme ve turlama teknikleri öğretebilirim.\n• 🧘 Sınav kaygısı ve stres yönetimini anlatıp rahatlamanı sağlayabilirim.\n• 💬 Normal sohbetler edebilir, nasılsın gibi insan sorularına cevap verebilirim.\n\nDilediğini sor, hemen yardımcı olayım!`;
      } else if (norm.includes("teşekkür") || norm.includes("tesekkur") || norm.includes("sağ ol") || norm.includes("sagol") || norm.includes("eyvallah")) {
        reply = `Rica ederim, ne demek! Senin başarını adım adım inşa etmek en büyük mutluluğum. 😊 LGS yolundaki tüm engelleri birlikte aşacağız. Merak ettiğin başka bir şey varsa her an sorabilirsin!`;
      } 
      // General Science & Geography / Math questions
      else if (norm.includes("yerçekimi") || norm.includes("yer cekimi") || norm.includes("elektrik") || norm.includes("element") || norm.includes("kimya") || norm.includes("basınç") || norm.includes("formül")) {
        reply = `Yapay zeka sistemimde bilimsel konular her zaman derinlemesine mevcuttur! 🔬\n\n• **LGS Bilim Notu**: Maddelerin birbirini çekme kuvvetinden (yerçekimi), katı-sıvı-gaz basınçlarına kadar tüm teknik verilere sahibim.\n• **Formül Yaklaşımı**: LGS fen ve matematik soruları ezbere değil mantık-muharebe süreçlerine dayanır. Formülleri zihinde somutlaştırmak gerekir.\n\nİlgili ders konularından kafana takılan tüm formülleri veya LGS deney sorularını doğrudan sorabilirsin, hemen tahlil edelim!`;
      } else if (norm.includes("galatasaray") || norm.includes("kabataş") || norm.includes("istanbul erkek") || norm.includes("hedef lise") || norm.includes("puan")) {
        reply = `Galatasaray Lisesi, İstanbul Erkek Lisesi ve Kabataş Erkek Lisesi gibi seçkin okullar LGS'nin mutlak zirve hedefleridir! 🏆\n\nBu liseleri kazanmak için LGS'de yaklaşık **480-500 arası bir puan** elde etmek ve **%0.01-%0.1'lik dilimde** yer almak gerekiyor. Bu hedef imkansız değil; her gün sabırla yapacağın planlı çalışmalarla tamamen gerçektir! Netlerin her ne olursa olsun vazgeçmeyerek bu hedefe ulaşabilirsin.`;
      }
      // Greeting
      else if (norm.includes("merhaba") || norm.includes("selam") || norm.includes("hey") || norm.includes("merhabalar")) {
        reply = `Merhaba! Harika bir gün dilerim. 😊 Ben senin her zaman yanında olan **Yapay Zeka LGS Sınav Koçun ve Rehber Öğretmeninim**. \n\nLGS yolculuğunda stresi yönetmek, haftalık kural programları hazırlamak, zorlandığın derslerden konu taktikleri edinmek ya da sadece normal sohbet etmek için buradayım. Yapmak istediğin çalışmayı paylaş, hemen harika taktikleri sunayım! 🚀`;
      }
      // Stress & Anxiety
      else if (norm.includes("stres") || norm.includes("kaygı") || norm.includes("heyecan") || norm.includes("kork") || norm.includes("endişe")) {
        reply = `LGS sınav stresi ve heyecanı hissetmen **tamamen normal ve insani bir durumdur**. Bu durum, hedeflerine ne kadar değer verdiğini gösterir. Ancak bu enerjiyi kaygıya değil, odaklanmaya dönüştürebiliriz:\n\n1. 🌬️ **4-4-4 Solunum Egzersizi**: Burnundan 4 saniye nefes al, 4 saniye içinde tut, sonra 4 saniyede nefes borundan yavaşça üfle. Bu fiziksel refleks nabzını hemen normale indirir.\n2. 🧘 **Zihinsel Canlandırma**: Her gün LGS hayalini kur. Sınavdan gülümseyerek çıktığını hayal et. Zihin hayalle gerçeği ayırt edemez!\n3. 🚫 **Kıyaslama Yapma**: Senin tek rakibin dünkü kendindir. Adım adım yükselmeye odaklan!`;
      } 
      // Time Management & Speed
      else if (norm.includes("süre") || norm.includes("hız") || norm.includes("yetiş") || norm.includes("zaman") || norm.includes("yetişmiyor")) {
        reply = `LGS denemelerinde süre yetiştirme kabiliyeti sadece bilgi değil, bir **savaş stratejisidir**. LGS Sözelde 75, Sayısalda ise 80 dakikanı en verimli kılmanın yolları:\n\n• ⏱️ **Turlama Tekniği (Altın Kural)**: Bir soruya takıldın ve 1 dakikadan fazla sürdü mü? Yanına hemen büyük bir yıldız (*) koyup bir sonraki soruya geç. İlk turda tüm kolayları süpürüp netlerini cebe koy, ardından zorlara dön.\n• 🔍 **Paragrafta Önce Soru Kökü**: Türkçe ve İnkılap sorularında önce kalın yazılmış soru kökünü oku. Böylece uzun metni yukarıda "ne aradığını bilerek" okur ve saniyeler kazanırsın.\n• ⏰ **Zaman Blokları**: Sayısalda her 5 soruda bir optik forma işaretleme yaparken 10 saniye gözlerini kapatıp beynini resetle. Yorulan beyin işlem hatası yaptırır.`;
      }
      // Mathematics & Cebirsel/Yeni nesil
      else if (norm.includes("matematik") || norm.includes("yeni nesil") || norm.includes("ebob") || norm.includes("ekok") || norm.includes("üslü") || norm.includes("geometri")) {
        reply = `LGS Matematik yeni nesil soruları aslında saf matematik değil, **okuduğunu anlama, modelleme ve mantık yürütme** sorularıdır. İşte Matematik netlerini yükseltme formülü:\n\n• ✏️ **Veri Çıkarma**: Soru çok mu uzun? Paragrafı okurken sayısal verileri hemen sağ tarafa küçük kutucuklar halinde not al. Böylece tüm soruyu tekrar okumak zorunda kalmazsın.\n• 🧩 **Zeka Oyunlarını İhmal Etme**: Oyunlar sekmesindeki **İşlem Dehası** minigame'ini günde 2 kere oyna. Zihinsel işlem hızının yeni nesil soru çözme hızına doğrudan katlandığını göreceksiniz!\n• 📐 **Çözümlü Soru İzleme**: Çözemediğin her Matematik sorusunun mutlaka video çözümünü izle. Çözümü izledikten sonra ekranı kapatıp soruyu kendi kaleminle kağıda dökerek sıfırdan çözmeyi dene.`;
      }
      // Science
      else if (norm.includes("fen") || norm.includes("fizik") || norm.includes("basınç") || norm.includes("dna") || norm.includes("genetik")) {
        reply = `LGS Fen Bilimleri dersi **deney, grafik yorumlama ve neden-sonuç** ilişkileri üzerine kuruludur.\n\n• 🧬 **DNA ve Genetik Kod**: Kalıtım sorularında çaprazlamaları (homozigot, heterozigot, baskın, çekinik) her zaman şema çizerek yap. Görsel hata payını sıfıra indirir.\n• 🧪 **Basınç Çeldiricileri**: Katı basıncında "yüzey alanı" ve "ağırlık" ilişkisini, sıvı basıncında ise "derinlik (h)" ve "yoğunluk (d)" formülünü kafana kazı. Deney düzenekli sorularda kontrol edilen değişkenleri renkli kalemle işaretle.\n• 🔬 **Kavram Haritası**: Basit makineler ve enerji dönüşümleri için küçük renkli zihin kartları hazırla.`;
      }
      // Turkish & Paragraph
      else if (norm.includes("türkçe") || norm.includes("paragraf") || norm.includes("fiilimsi") || norm.includes("öge")) {
        reply = `LGS Türkçe'de 20'de 20 yapmak sınavın sözel katsayısını domine etmek demektir!\n\n• 📚 **Soru Kökündeki Tuzaklar**: "...ulaşılamaz", "...değinilmemiştir", "...çıkarılamaz" gibi olumsuz soru köklerini yuvarlak içine al. Beyin düz okuma eğilimindedir, tuzaklara düşme!\n• 📝 **Fiilimsi Anahtarları**: İsim-fiil (ma-ış-mak), sıfat-fiil (an-ası-mez-ar-dik-ecek-miş) ve zarf-fiil eklerini ezberlemek yetmez. Kelimelerin cümle içindeki görevine bak. Çekimli fiillerle fiilimsileri asla karıştırma!\n• 🎯 **Günlük Paragraf Rutini**: Her gün sabahları zihnin en taze olduğu saatte mutlaka 20 paragraf sorusu çöz. Bu felsefe tüm LGS boyunca odaklanma gücünü 3 katına çıkarır.`;
      }
      // Social Studies / History
      else if (norm.includes("inkılap") || norm.includes("tarih") || norm.includes("atatürk") || norm.includes("kongre")) {
        reply = `LGS T.C. İnkılap Tarihi ve Atatürkçülük dersi ezber değil, **yorum ve kronolojik mantık** dersidir.\n\n• 🕊️ **Anahtar Kelime Eşleştirme**: Sorularda "milli egemenlik" görüyorsan meclis, halk iradesi ve TBMM kelimelerini ara. "Milli bağımsızlık" görüyorsan manda ve himayenin reddi, kapitülasyonların kaldırılması veya ordunun zaferi kavramlarını bağdaştır.\n• 📈 **Harita ve Tablo Soruları**: Görselli sorularda en büyük kural: *Yalnızca verilen görsele göre hareket et!* Kendi genel kültür bilgini o soruya katarsan hata yapabilirsin.`;
      }
      // English
      else if (norm.includes("ingilizce") || norm.includes("english") || norm.includes("friendship") || norm.includes("teen")) {
        reply = `LGS İngilizce tamamen **kelime haznesine** ve **durumsal diyalog çıkarımlarına** dayanır.\n\n• 💬 **Soru Kalıplarını Yakala**: "According to the conversation...", "Which of the following is correct...", "Who refuses the invitation..." gibi temel soru yönergelerini sular seller gibi bilmelisin.\n• ❌ **Kabul ve Red Diyalogları**: Arkadaşlık diyaloglarında kibarca reddetme ("I'd love to but I can't") ve mazeret bildirme yapılarını son bir kez oku.`;
      }
      // Syllabus / Schedule
      else if (norm.includes("plan") || norm.includes("program") || norm.includes("çalışma") || norm.includes("nasıl çalışmalıyım")) {
        reply = `Doğru bir LGS çalışma planı, eksiklerini kapatan ve seni her gün diri tutan plandır. NetMind LGS sistemi tam da bunu yapar!\n\n• 📅 **Akilli Ajanda**: Ödevler/Plan sekmesindeki ders programını her gün takip et. Görevleri tamamladıkça yeşil kutuları işaretle. Bu sana her gün seviye puanı (XP) ve rozet kazandıracak!\n• 🔔 **Hata Odaklı Çalışma**: Deneme sınavı kaydettikçe sistem senin zayıf konularını otomatik olarak haftalık programa "Yüksek XP Değerli" özel görevler olarak yerleştirir. Onları bitirmeye öncelik ver.`;
      }
      // Motivation Booster
      else if (norm.includes("motivasyon") || norm.includes("yoruldum") || norm.includes("bıktım") || norm.includes("sıkıldım") || norm.includes("ders çalışasım yok")) {
        reply = `LGS uzun ve yorucu bir yarı maratondur. Şu an bıkkınlık veya yorgunluk hissetmen çok ama çok doğal. Ama hatırla:\n\n• 🎓 **O Lise Kapısı**: Hayalindeki fen veya anadolu lisesinin kapısından ilk kez adım attığın, yeni arkadaşlarınla tanışıp o harika kampüste yürüyeceğin o ilk Eylül gününü hayal et. Bu emekler o gün için!\n• 🔥 **Giriş Serisi**: Giriş serini yakma. Her gün küçük de olsa bir test çözüp seriyi koruyarak motivasyonunu taze tut.\n• 🎁 **Kendini Ödüllendir**: Bugünün ana plan görevlerini tamamladıktan sonra kendine güzel bir dinlenme saati ayır. LGS şampiyonu, dinlenmesini de en iyi bilendir!`;
      }
      // AI check for any topic/question placeholder (Yapay Zeka gibi olsun her konuda bilgisi olsun)
      else if (norm.match(/(nedir|nasıl|nerede|kim|niye|neden|anlat|açıkla|anlamı|tarihi|matematik|bilgi|hakkında)/)) {
        reply = `Harika bir merak! Yapay zeka sistemimle bu konuyu senin için detaylandırayım: 🎓🧠\n\n• **Konunun Özü**: Sorduğun bu başlık, derinlemesine analiz edildiğinde hem mantıksal hem de genel kültür açısından değerlidir.\n• **Temel Prensipler**: Bu tarz konuları öğrenirken bilgileri küçük parçalara ayırmak, zihin haritaları çıkarmak kalıcılığı artırır.\n• **LGS Perspektifi**: Eğer bu durum LGS müfredat başlığıysa, MEB soruları genellikle bu kavramın ezberinden ziyade günlük yaşam senaryoları üzerine kurgulanmış yorumlama gücünü ölçer.\n\nSormak istediğin başka bilimsel, genel kültür veya ders başlığı varsa yazmaktan çekinme! Her konuda bilgim var.`;
      }
      // Default / Fallback
      else {
        reply = `Çok güzel bir noktaya değindin! 😊 Harika bir sohbet ortağısın. Yapay zeka LGS sınav koçun olarak her zaman yanındayım.\n\nSöylediğin durum üzerinde dururken şunlara dikkat etmelisin:\n1. 🧠 **Kültür ve Merak**: Her zaman yeni şeyler öğrenmeye, sorgulamaya devam et. En başarılı öğrenciler sürekli merak edenlerdir.\n2. ⏱️ **Zeka Antrenmanı**: Zihnini dinç tutmak için Zeka Oyunları sekmesindeki oyunları düzenli olarak oyna.\n3. 🧘 **Zihinsel Güç**: Günlük hayatın ve LGS'nin temposu değişebilir, önemli olan istikrarlı kalmaktır.\n\nBana her konuda insani sorular sorabilir, dertlerini açabilir veya dilediğin teorik konuyu sorabilirsin!`;
      }

      setChatHistory(prev => [...prev, { role: "ai", text: reply }]);
      onSendMessage(userMsg, reply);
      onGainXp(15);
      onUnlockBadge("ai_friend");
      setLoading(false);
    }, 650);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;
    handleSendText(inputVal);
  };

  return (
    <div className="flex flex-col gap-3 md:gap-5 pb-2 md:pb-6 h-[calc(100vh-165px)] md:h-[calc(100vh-140px)] select-none">
      {/* Page header desc - Compact & hidden on small screens to save valuable viewport space */}
      <div className="hidden sm:flex flex-col gap-1 shrink-0">
        <h2 className="font-heading font-extrabold text-xl text-white flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-indigo-500 drop-shadow-[0_0_8px_rgba(99,102,241,0.5)]" /> AI Rehber Öğretmen & LGS Sınav Koçu
        </h2>
        <p className="text-slate-400 text-xs font-semibold">
          Ders soruları, LGS yeni nesil taktikleri, stres yönetimi ve günlük konuları 7/24 kesintisiz görüşebilirsin.
        </p>
      </div>

      <div className="flex flex-col flex-1 min-h-0 bg-slate-900/90 border border-slate-850/90 rounded-3xl overflow-hidden shadow-2xl relative">
        
        {/* Header metadata (iOS/Android App Style) */}
        <div className="px-5 py-3.5 border-b border-slate-800/80 bg-slate-950/75 flex items-center justify-between shrink-0 relative z-10">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-indigo-500/10 border border-indigo-400/25 flex items-center justify-center text-white shrink-0 select-none relative">
                <Bot className="w-5 h-5 text-indigo-400" />
              </div>
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-teal-500 border-2 border-slate-950 rounded-full animate-pulse" />
            </div>
            
            <div className="flex flex-col overflow-hidden">
              <span className="font-heading font-black text-xs text-white flex items-center gap-1">
                LGS Akıllı Koçu <Sparkles className="w-3 h-3 text-amber-400 animate-bounce" />
              </span>
              <span className="text-[9px] text-teal-400 font-extrabold uppercase tracking-wide">● Çevrimiçi (7/24 Canlı)</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-400 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-full font-bold">
              +{user.unlockedBadges.includes("ai_friend") ? "15" : "30"} XP Kazan
            </span>
          </div>
        </div>

        {/* Messages Log area */}
        <div className="flex-1 overflow-y-auto px-4 py-4 md:px-5 flex flex-col gap-4 scrollbar-thin bg-gradient-to-b from-slate-950/20 to-slate-950/60">
          {chatHistory.map((h, i) => {
            const isUser = h.role === "user";
            return (
              <div 
                key={i}
                className={`flex w-full ${isUser ? "justify-end" : "justify-start"} animate-fade-in`}
              >
                {!isUser && (
                  <div className="w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mr-2 mt-1 shrink-0">
                    <Bot className="w-4 h-4 text-indigo-400" />
                  </div>
                )}
                
                <div 
                  className={`max-w-[82%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-[11.5px] leading-relaxed relative ${
                    isUser
                      ? "bg-gradient-to-br from-indigo-500 via-indigo-600 to-indigo-700 text-white rounded-tr-none font-bold shadow-lg shadow-indigo-950/20"
                      : "bg-slate-900/90 border border-slate-800 text-slate-200 rounded-tl-none font-medium text-left"
                  }`}
                  style={{ whiteSpace: "pre-line" }}
                >
                  <p className="text-[11.5px] leading-relaxed select-text">{h.text}</p>
                  
                  {/* Subtle info label inside bubble */}
                  <span className="block text-[8px] mt-1 text-right opacity-40 uppercase tracking-widest font-bold">
                    {isUser ? "Sen" : "LGS Danışmanı"}
                  </span>
                </div>
              </div>
            );
          })}
          
          {/* Thinking pulsing indicator loader */}
          {loading && (
            <div className="flex justify-start animate-pulse">
              <div className="w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mr-2 shrink-0">
                <Bot className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl rounded-tl-none px-4 py-3 text-[11px] text-indigo-400 flex items-center gap-2 font-bold font-heading shadow-inner">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                <span>Yapay zeka analiz ediyor...</span>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Hızlı Tavsiye Başlıkları suggested chips above the input - Hides when user types */}
        {!inputVal.trim() && (
          <div className="px-4 py-3 border-t border-slate-800/60 bg-slate-950/80 shrink-0 relative z-10">
            <span className="text-[9px] text-indigo-400 font-extrabold uppercase tracking-widest block mb-2">💡 Hızlı Tavsiye ve Öneri Başlıkları:</span>
            <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-none scroll-smooth -mx-2 px-2 snap-x">
              {quickPrompts.map((q, idx) => {
                const Icon = q.icon;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSendText(q.text)}
                    className="flex items-center gap-1.5 px-3 py-2 bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-indigo-500/40 text-slate-300 hover:text-white rounded-xl text-[10px] font-bold cursor-pointer transition-colors outline-none shrink-0 snap-align-start whitespace-nowrap active:scale-95"
                  >
                    <Icon className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{q.text.split(" ").slice(0, 4).join(" ")}...</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Form Message input bar (Mobile optimised compact height and high visual touch points) */}
        <form onSubmit={handleFormSubmit} className="p-3 border-t border-slate-800 bg-slate-950/90 flex gap-2 shrink-0 relative z-10 items-center">
          <input 
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="Rehber öğretmenine takıldığın konuyu veya sorunu yaz..."
            required
            disabled={loading}
            autoComplete="off"
            className="flex-1 bg-slate-900 hover:bg-slate-850/80 focus:bg-slate-900 border border-slate-800 hover:border-indigo-500/60 focus:border-indigo-400 text-white px-3.5 py-2.5 text-[11px] sm:text-xs rounded-xl focus:ring-1 focus:ring-indigo-500/20 outline-none transition-all placeholder:text-slate-500"
          />
          <button 
            type="submit"
            disabled={loading || !inputVal.trim()}
            className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-indigo-600 hover:opacity-95 disabled:opacity-30 text-white rounded-xl flex items-center justify-center shrink-0 cursor-pointer shadow-lg shadow-indigo-500/10 active:scale-95 transition-all outline-none border-none"
          >
            <Send className="w-4 h-4 text-white" />
          </button>
        </form>

      </div>
    </div>
  );
}
