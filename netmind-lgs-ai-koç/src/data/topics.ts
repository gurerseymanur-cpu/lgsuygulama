import { Badge, WeeklySchedule } from "../types";

export const SUBJECT_TOPICS: { [key: string]: string[] } = {
  turkce: [
    "Sözcükte Anlam",
    "Deyimler ve Atasözleri",
    "Cümlede Anlam",
    "Paragrafta Anlam (Okuma)",
    "Fiilimsiler (Eylemsiler)",
    "Cümlenin Ögeleri",
    "Fiilde Çatı",
    "Cümle Türleri",
    "Yazım Kuralları",
    "Noktalama İşaretleri",
    "Metin Türleri ve Söz Sanatları"
  ],
  matematik: [
    "Çarpanlar ve Katlar",
    "Üslü İfadeler",
    "Kareköklü İfadeler",
    "Veri Analizi",
    "Basit Olayların Olma Olasılığı",
    "Cebirsel İfadeler ve Özdeşlikler",
    "Doğrusal Denklemler",
    "Eşitsizlikler",
    "Üçgenler",
    "Eşlik ve Benzerlik",
    "Dönüşüm Geometrisi",
    "Geometrik Cisimler"
  ],
  fen: [
    "Mevsimler ve İklim",
    "DNA ve Genetik Kod",
    "Basınç (Katı, Sıvı, Gaz)",
    "Madde ve Endüstri",
    "Basit Makineler",
    "Enerji Dönüşümleri ve Çevre Bilimi",
    "Elektrik Yükleri ve Elektrik Enerjisi"
  ],
  inkilap: [
    "Bir Kahraman Doğuyor (Atatürk'ün Hayatı)",
    "Milli Uyanış: Bağımsızlık Yolunda Atılan Adımlar",
    "Milli Bir Destan: Ya İstiklal Ya Ölüm!",
    "Atatürkçülük ve Çağdaşlaşan Türkiye",
    "Demokratikleşme Çabaları",
    "Atatürk Dönemi Türk Dış Politikası",
    "Atatürk'ün Ölümü ve Sonrası"
  ],
  din: [
    "Kader İnancı",
    "Zekat ve Sadaka",
    "Din ve Hayat",
    "Hz. Muhammed'in Örnekliği",
    "Kur'an-ı Kerim ve Özellikleri"
  ],
  ingilizce: [
    "Unit 1: Friendship",
    "Unit 2: Teen Life",
    "Unit 3: In The Kitchen",
    "Unit 4: On The Phone",
    "Unit 5: The Internet",
    "Unit 6: Adventures",
    "Unit 7: Tourism",
    "Unit 8: Chores",
    "Unit 9: Science",
    "Unit 10: Natural Forces"
  ]
};

export const SUBJECT_WEIGHTS: { [key: string]: number } = {
  turkce: 4,
  matematik: 4,
  fen: 4,
  inkilap: 1,
  din: 1,
  ingilizce: 1
};

export const SUBJECT_LIMITS: { [key: string]: number } = {
  turkce: 20,
  matematik: 20,
  fen: 20,
  inkilap: 10,
  din: 10,
  ingilizce: 10
};

export const SUBJECT_NAMES_TR: { [key: string]: string } = {
  turkce: "Türkçe",
  matematik: "Matematik",
  fen: "Fen Bilimleri",
  inkilap: "T.C. İnkılap",
  din: "Din Kültürü",
  ingilizce: "İngilizce"
};

export const TOPIC_TO_SUBJECT_MAP: { [key: string]: string } = {};
Object.entries(SUBJECT_TOPICS).forEach(([subject, topics]) => {
  const trName = SUBJECT_NAMES_TR[subject] || subject;
  topics.forEach((topic) => {
    TOPIC_TO_SUBJECT_MAP[topic] = trName;
  });
});

export const BADGES: { [key: string]: Badge } = {
  first_exam: { 
    id: "first_exam", 
    name: "İlk Adım", 
    desc: "İlk deneme sonucunu başarıyla kaydettin!", 
    icon: "Rocket",
    howToGet: "Net Analizi sekmesinden ilk deneme sınav sonucunu sisteme kaydet.",
    xpReward: 100
  },
  vocab_master: { 
    id: "vocab_master", 
    name: "Kelime Avcısı", 
    desc: "Kelime Savaşçısı oyununu tamamladın!", 
    icon: "SpellCheck",
    howToGet: "Zeka Oyunları sekmesindeki İngilizce Kelime Eşleştirme oyununu sonuna kadar başarıyla bitir.",
    xpReward: 150
  },
  plan_master: { 
    id: "plan_master", 
    name: "Plan Ustası", 
    desc: "Çalışma planındaki zorlu görevlerden 5 tanesini bitirdin!", 
    icon: "CalendarCheck",
    howToGet: "Haftalık veya günlük plandaki görevlerden en az 5 tanesini işaretleyerek tamamla.",
    xpReward: 150
  },
  net_monster: { 
    id: "net_monster", 
    name: "Net Canavarı", 
    desc: "Bir denemede 75 net barajını aştın!", 
    icon: "Trophy",
    howToGet: "Sisteme kaydettiğin bir denemede 75 Net ve üzeri bir sonuca ulaş (Sözel + Sayısal toplamı).",
    xpReward: 250
  },
  ai_friend: { 
    id: "ai_friend", 
    name: "Dert Ortağı", 
    desc: "AI Rehber Koçun ile LGS stresi hakkında dertleştin!", 
    icon: "MessageCircle",
    howToGet: "AI Sınav Koçu sekmesinden yapay zekaya LGS çalışma stratejileri hakkında sorular sorarak sohbet et.",
    xpReward: 100
  },
  lgs_star: { 
    id: "lgs_star", 
    name: "LGS Yıldızı", 
    desc: "Seviye 5'e ulaşarak LGS Yıldızı unvanını kazandın!", 
    icon: "Star",
    howToGet: "Başarı puanları ve görevlerden XP toplayarak genel seviyeni 5. Seviyeye ulaştır.",
    xpReward: 200
  },
  math_genius: { 
    id: "math_genius", 
    name: "Matematik Dehası", 
    desc: "LGS Matematikten 18 ve üzeri net yapmayı başardın!", 
    icon: "Award",
    howToGet: "Hata defterini sıfırlayarak kaydettiğin bir deneme sınavında Matematik dersini 18 net ve üzeri çıkar.",
    xpReward: 300
  },
  perfect_verbal: { 
    id: "perfect_verbal", 
    name: "Sözel Kusursuzluk", 
    desc: "Sözel derslerden birinde 0 hata yaparak fulledin!", 
    icon: "Award",
    howToGet: "Türkçe, İnkılap Tarihi, Din Kültürü veya İngilizce derslerinin birinde 0 yanlış ile denemeyi tamamla.",
    xpReward: 250
  },
  scientific_mind: { 
    id: "scientific_mind", 
    name: "Fen Bilimi Dedektifi", 
    desc: "Fen Bilimlerinde 18 ve üzeri net çıkardın!", 
    icon: "Award",
    howToGet: "Girdiğin bir denemede Fen Bilimleri testinden en az 18 net elde et.",
    xpReward: 250
  },
  marathon_runner: { 
    id: "marathon_runner", 
    name: "Çalışma Maratoncusu", 
    desc: "Haftalık plandan tam 15 adet kapsamlı görevi başarıyla bitirdin!", 
    icon: "Award",
    howToGet: "Haftalık LGS programındaki görevlerden toplamda 15 tanesini tamamlayarak işaretle.",
    xpReward: 350
  },
  consistent_student: { 
    id: "consistent_student", 
    name: "LGS İstikrar Abidesi", 
    desc: "Giriş serini üst üste 5 güne ulaştırdın!", 
    icon: "Award",
    howToGet: "Zihinsel sürekliliği sağlamak amacıyla sisteme üst üste 5 gün boyunca her gün giriş yap.",
    xpReward: 250
  },
  ai_collaborator: { 
    id: "ai_collaborator", 
    name: "AI Hibrit Güç", 
    desc: "Yapay zeka ile 3 zor sorunun detaylı analizini yaptın!", 
    icon: "Award",
    howToGet: "Net Analizi ekranındaki AI Soru Analizörü (OCR) özelliğine 3 kere fotoğraf yükleyerek soru analiz ettir.",
    xpReward: 200
  },
  challenger: { 
    id: "challenger", 
    name: "Zayıf Konu Avcısı", 
    desc: "Eksik konularını belirleyip mücadeleye başladın!", 
    icon: "Award",
    howToGet: "Hata analiz penceresinden zayıf hissettiğin veya yanlış yaptığın 5 farklı konuyu tespit edip kaydet.",
    xpReward: 150
  },
  grandmaster: { 
    id: "grandmaster", 
    name: "LGS Derece Şampiyonu", 
    desc: "Muhteşem performans! LGS denemesinde 90 Net sınırına ulaştın veya geçtin!", 
    icon: "Award",
    howToGet: "LGS deneme kaydında Sözel ve Sayısal derslerden sıfıra yakın hata ile toplamda tam 90 Net elde et.",
    xpReward: 500
  }
};

export const DEFAULT_STUDY_BLOCKS: WeeklySchedule = {
  Pazartesi: [
    { id: "task_pzt_1", subject: "Matematik", topic: "Çarpanlar ve Katlar", desc: "Konu tekrarını tamamla, ardından 35 yeni nesil LGS sorusu çöz. Çözemediğin her soruyu Hata Defterine ekle.", xp: 20 },
    { id: "task_pzt_2", subject: "Türkçe", topic: "Paragrafta Anlam (Okuma)", desc: "25 paragraf sorusunu süre tutarak (30 dakika) çöz. Çözüm süresini ve şıklar arasındaki çeldiricileri incele.", xp: 15 },
    { id: "task_pzt_3", subject: "Fen Bilimleri", topic: "Mevsimler ve İklim", desc: "Mevsimlerin oluşumu ve eksen eğikliği MEB kazanım testlerini (20 soru) bitir. Çapraz kavramları özet defterine yaz.", xp: 18 },
    { id: "task_pzt_4", subject: "Hızlı Kelime Tekrarı", topic: "Unit 1: Friendship", desc: "Aktif hatırlama (Active Recall) kartlarıyla 15 dakika boyunca İngilizce ünitesinin can alıcı kelimelerini test et.", xp: 10 }
  ],
  Salı: [
    { id: "task_sal_1", subject: "Fen Bilimleri", topic: "DNA ve Genetik Kod", desc: "DNA'nın yapısı, replikasyonu ve nükleotid kavramlarından 40 adet yeni nesil soru çöz. Hata analizlerini çıkar.", xp: 22 },
    { id: "task_sal_2", subject: "Türkçe", topic: "Fiilimsiler (Eylemsiler)", desc: "İsim-fiil, sıfat-fiil ve zarf-fiil ayrımını gösteren zihin haritası hazırla, 25 pratik sorusu çöz.", xp: 15 },
    { id: "task_sal_3", subject: "İngilizce", topic: "Unit 1: Friendship", desc: "Diyalog tamamlama ve çıkarım sorularından oluşan 20 özgün soru çöz. Yanlış yaptığın kelimeleri not et.", xp: 15 },
    { id: "task_sal_4", subject: "Matematik Rutini", topic: "Çarpanlar ve Katlar", desc: "EBOB-EKOK LGS mantığındaki günlük 15 adet sözel hikayeli seçkin problemi analiz ederek çöz.", xp: 15 }
  ],
  Çarşamba: [
    { id: "task_car_1", subject: "Matematik", topic: "Üslü İfadeler", desc: "Üslü sayılarda temel kurallar ve çarpma/bölme işlemlerinden LGS zorluğunda 35 soru çöz. Her hatayı enformasyon defterine yaz.", xp: 22 },
    { id: "task_car_2", subject: "T.C. İnkılap", topic: "Bir Kahraman Doğuyor (Atatürk'ün Hayatı)", desc: "Atatürk'ün çocukluk dönemi ve askerlik hayatını etkileyen şehirler ünitesinden özet çıkar, 30 soru çöz.", xp: 18 },
    { id: "task_car_3", subject: "Fen Bilimleri", topic: "Mevsimler ve İklim", desc: "Rüzgarlar, basınç alanları ve iklim-hava hareketleri farkları üzerine 25 analiz sorusu cevapla.", xp: 15 },
    { id: "task_car_4", subject: "Zihin Egzersizi", topic: "İşlem Dehası Oyunu", desc: "Matematiksel hızını artırmak için Zeka Oyunları panelinde en az 2 el İşlem Dehası oyunu oyna.", xp: 12 }
  ],
  Perşembe: [
    { id: "task_per_1", subject: "Fen Bilimleri", topic: "DNA ve Genetik Kod", desc: "Mendel çaprazlamaları, genotip ve fenotip oranları üzerine 35 özgün kalıtım sorusu çöz. Çözüm yollarını rasyonalize et.", xp: 20 },
    { id: "task_per_2", subject: "Din Kültürü", topic: "Kader İnancı", desc: "Kader, kaza, ömür ve rızık kavramlarından 20 kavrama sorusu çöz. Ayet yorumlama gücünü kuvvetlendir.", xp: 15 },
    { id: "task_per_3", subject: "Matematik", topic: "Üslü İfadeler", desc: "Çok büyük ve çok küçük sayılar, bilimsel gösterim kurallarından LGS formatında çözümlü 20 soru üzerinde pratik yap.", xp: 18 },
    { id: "task_per_4", subject: "Kitap Okuma & Muhakeme", topic: "Paragraf Gücü", desc: "Kitap okuma seansı yap (20 sayfa), ardından paragraf çeldiricilerinden oluşan 10 soru çöz.", xp: 10 }
  ],
  Cuma: [
    { id: "task_cum_1", subject: "Türkçe", topic: "Cümlenin Ögeleri", desc: "Yüklem, özne, nesne ve tümleç bulma kurallarından LGS zorluğunda 30 soru çöz. Cümle tahlili seansı yap.", xp: 18 },
    { id: "task_cum_2", subject: "Matematik", topic: "Kareköklü İfadeler", desc: "Karekök dışına çıkarma ve karekök içine alma, sıralama kurallarından 35 adet yeni nesil soru çöz. Pomodoro tekniği kullan.", xp: 25 },
    { id: "task_cum_3", subject: "İngilizce", topic: "Unit 2: Teen Life", desc: "Sıklık zarfları, ilgi alanları ve gençlerin günlük rutinleri kelimelerinden 20 soru çöz.", xp: 15 },
    { id: "task_cum_4", subject: "Haftalık Soru Analizi", topic: "Yanlış Defteri", desc: "Bu hafta boyunca biriken tüm çözemediğin soruları çıkar, kendin sıfırdan çözmeyi dene.", xp: 20 }
  ],
  Cumartesi: [
    { id: "task_cmt_1", subject: "Fen Bilimleri", topic: "Basınç (Katı, Sıvı, Gaz)", desc: "Katı ve sıvı basıncı ağırlık/yüzey alanı değişkenleri tahlilleri yapan 35 adet bento-tarzı deney tablosu sorusu çöz.", xp: 22 },
    { id: "task_cmt_2", subject: "Matematik", topic: "Kareköklü İfadeler", desc: "Kareköklü sayılarda toplama, çıkarma ve ondalıklı gösterimlerin karekökleri konularından 30 yeni nesil soru çöz.", xp: 20 },
    { id: "task_cmt_3", subject: "T.C. İnkılap", topic: "Milli Uyanış: Bağımsızlık Yolunda Atılan Adımlar", desc: "Amasya Genelgesi, Erzurum ve Sivas Kongre kararlarını karşılaştır, 25 soru ile pekiştir.", xp: 18 },
    { id: "task_cmt_4", subject: "Etkileşim", topic: "AI Koç Danışmanlığı", desc: "Haftalık ders bıkkınlığını hafifletmek ve haftalık değerlendirme almak için AI Koçuna sorular sor.", xp: 12 }
  ],
  Pazar: [
    { id: "task_paz_1", subject: "LGS Deneme Sınavı", topic: "Tam LGS Denemesi", desc: "Süre tutarak MEB kurallarına uygun 1 adet sözel (75 dk) + sayısal (80 dk) deneme sınavı çöz. Yanlışlarını detaylı tahlil et.", xp: 45 },
    { id: "task_paz_2", subject: "Hata Defteri Değerlendirmesi", topic: "AI Soru Analizi", desc: "Denemede yapamadığın en zor 1 ya da 2 Matematik/Fen sorusunun fotoğrafını Yapay Zekaya analiz ettir.", xp: 25 },
    { id: "task_paz_3", subject: "Haftalık Sözel Hızlanma", topic: "Hızlı Okuma Pratiği", desc: "Sözcük ve paragraf turlama taktiklerini test etmek için 2 tur Hızlı Okuma & Türkçe Dehası oyunu oyna.", xp: 15 },
    { id: "task_paz_4", subject: "Motivasyon ve Deşarj", topic: "Zeka Geliştirici Oyun", desc: "Zihnini tazelemek ve gelecek haftaya dinamik girmek için Kelime Savaşçısı veya Mantık Muhakeme oyunu oyna.", xp: 12 }
  ]
};

export const VOCAB_PAIRS = [
  { en: "Friendship", tr: "Arkadaşlık" },
  { en: "Teen Life", tr: "Genç Yaşamı" },
  { en: "In The Kitchen", tr: "Mutfakta" },
  { en: "On The Phone", tr: "Telefonda" },
  { en: "The Internet", tr: "İnternet" },
  { en: "Adventures", tr: "Maceralar" },
  { en: "Tourism", tr: "Turizm" },
  { en: "Chores", tr: "Ev İşleri" },
  { en: "Science", tr: "Bilim" },
  { en: "Natural Forces", tr: "Doğal Afetler" }
];
