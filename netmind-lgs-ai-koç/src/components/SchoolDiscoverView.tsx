import React, { useState, useMemo } from "react";
import { 
  Compass, 
  MapPin, 
  School, 
  GraduationCap, 
  Award, 
  Search, 
  SlidersHorizontal, 
  Sliders, 
  Heart, 
  Target, 
  Sparkles, 
  ChevronRight, 
  X, 
  Building, 
  Bookmark, 
  Languages, 
  Users, 
  Info, 
  CheckCircle2, 
  HelpCircle 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { UserState } from "../types";

// Static real MEB-aligned Turkey elite high school data with LGS Score >= 300
export interface HighSchool {
  id: string;
  name: string;
  city: string;
  district: string;
  type: "Fen Lisesi" | "Anadolu Lisesi" | "Sosyal Bilimler Lisesi" | "Anadolu İmam Hatip Lisesi" | "Mesleki ve Teknik Anadolu Lisesi";
  baseScore: number;
  percentile: number;
  quota: number;
  language: string;
  dormitory: "Sadece Kız" | "Sadece Erkek" | "Kız & Erkek" | "Yok";
  desc: string;
}

const HIGH_SCHOOLS: HighSchool[] = [
  // İSTANBUL
  {
    id: "galatasaray",
    name: "Galatasaray Lisesi",
    city: "İstanbul",
    district: "Beyoğlu",
    type: "Anadolu Lisesi",
    baseScore: 500.00,
    percentile: 0.01,
    quota: 100,
    language: "Fransızca",
    dormitory: "Kız & Erkek",
    desc: "Türkiye'nin en köklü ve prestijli eğitim kurumlarından biri. Fransızca eğitim veren, her yıl LGS şampiyonlarının, Türkiye birincilerinin ilk tercihi olan efsanevi okul."
  },
  {
    id: "istanbul_erkek",
    name: "İstanbul Erkek Lisesi",
    city: "İstanbul",
    district: "Fatih",
    type: "Anadolu Lisesi",
    baseScore: 500.00,
    percentile: 0.01,
    quota: 150,
    language: "Almanca",
    dormitory: "Sadece Erkek",
    desc: "Alman eğitim sistemini (Abitur/Matura) uygulayan, matematik ve doğa bilimlerinde dünya standartlarında başarılar sunan ve tarihi binasıyla büyüleyen köklü okul."
  },
  {
    id: "kabatas_erkek_ing",
    name: "Kabataş Erkek Lisesi (İng)",
    city: "İstanbul",
    district: "Beşiktaş",
    type: "Anadolu Lisesi",
    baseScore: 497.50,
    percentile: 0.05,
    quota: 120,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Boğaz kıyısındaki tarihi kampüsüyle, akademik, sosyal, kulüp başarıları ve kültürel liderliğiyle bilinen Türkiye'nin zirve liselerinden."
  },
  {
    id: "ataturk_fen",
    name: "İstanbul Atatürk Fen Lisesi",
    city: "İstanbul",
    district: "Kadıköy",
    type: "Fen Lisesi",
    baseScore: 494.70,
    percentile: 0.09,
    quota: 120,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "İstanbul Anadolu yakasının en köklü bilim okulu. Donanımlı genetik, kodlama laboratuvarları ve her sene tıp ile mühendislik derecelerini domine eden yapısı."
  },
  {
    id: "cagaloglu_anadolu",
    name: "Cağaloğlu Anadolu Lisesi",
    city: "İstanbul",
    district: "Fatih",
    type: "Anadolu Lisesi",
    baseScore: 485.80,
    percentile: 0.32,
    quota: 150,
    language: "Almanca",
    dormitory: "Sadece Kız",
    desc: "Almanca Dil Diploması (DSD II) veren, muazzam köklü mezun dayanışma ağı, öğrenci festivalleri ve kültür mirasıyla tanınan prestijli saray okulu."
  },
  {
    id: "kadikoy_anadolu",
    name: "Kadıköy Anadolu Lisesi",
    city: "İstanbul",
    district: "Kadıköy",
    type: "Anadolu Lisesi",
    baseScore: 482.30,
    percentile: 0.45,
    quota: 150,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Kadıköy Maarif adıyla bilinen, kültürel özgürlük, sanat kulüpleri, tiyatro şenlikleri ve üstün İngilizce öğretimi sunan rüya gibi bir yarımada kampüsü."
  },
  {
    id: "sabanci_anadolu",
    name: "Beşiktaş Sakıp Sabancı Anadolu Lisesi",
    city: "İstanbul",
    district: "Beşiktaş",
    type: "Anadolu Lisesi",
    baseScore: 479.20,
    percentile: 0.55,
    quota: 120,
    language: "İngilizce",
    dormitory: "Yok",
    desc: "Sabancı Vakfı desteğiyle kurulan mükemmel düzeyde donanımlara, akıllı sınıflara ve her sene Boğaziçi ile İTÜ'ye en çok öğrenci gönderen mezun kadrolarına sahip lise."
  },
  {
    id: "kartal_aihl",
    name: "Kartal Anadolu İmam Hatip Lisesi",
    city: "İstanbul",
    district: "Kartal",
    type: "Anadolu İmam Hatip Lisesi",
    baseScore: 470.15,
    percentile: 1.15,
    quota: 150,
    language: "İngilizce",
    dormitory: "Sadece Erkek",
    desc: "Hem uluslararası IGCSE ve IB (Uluslararası Bakalorya) müfredatlarını uygulayan hem de fen inovasyon laboratuvarlarıyla ön plana çıkan, İHL zirvesi okul."
  },
  {
    id: "pertevniyal",
    name: "Pertevniyal Anadolu Lisesi",
    city: "İstanbul",
    district: "Fatih",
    type: "Anadolu Lisesi",
    baseScore: 465.10,
    percentile: 1.70,
    quota: 150,
    language: "İngilizce",
    dormitory: "Yok",
    desc: "Saray desteğiyle kurulmuş 150 yıllık devasa kültür. Güçlü basketbol takımı, gençlik kulüpleri, bilim şenlikleri ve her dönem çıkardığı başarılı devlet ve sanat insanları."
  },
  {
    id: "mumtaz_turhan_sbl",
    name: "Prof. Dr. Mümtaz Turhan Sosyal Bilimler Lisesi",
    city: "İstanbul",
    district: "Bahçelievler",
    type: "Sosyal Bilimler Lisesi",
    baseScore: 435.50,
    percentile: 3.50,
    quota: 120,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Türkiye'nin ilk Sosyal Bilimler Okulu. Uluslararası Bakalorya (IB) imkanı veren; geleceğin hukukçu, diplomat, sanat felsefecisi ve sosyologlarını yetiştiren öncü."
  },
  {
    id: "vefa_lisesi",
    name: "Vefa Lisesi",
    city: "İstanbul",
    district: "Fatih",
    type: "Anadolu Lisesi",
    baseScore: 471.20,
    percentile: 1.05,
    quota: 150,
    language: "Fransızca",
    dormitory: "Kız & Erkek",
    desc: "Köklü gelenekleri olan, her yıl Vefa Boza Günü ve şenlikleriyle öğrencilerine üstün entelektüel çevre sağlayan tarihi lise."
  },
  {
    id: "huseyin_avni_sozen",
    name: "Hüseyin Avni Sözen Anadolu Lisesi",
    city: "İstanbul",
    district: "Üsküdar",
    type: "Anadolu Lisesi",
    baseScore: 480.95,
    percentile: 0.48,
    quota: 120,
    language: "İngilizce",
    dormitory: "Yok",
    desc: "Üsküdar'da yer alan, mezunlarının akademik başarısı, İngilizce hazırlık sınıfı eğitimi ve her sene seçkin üniversitelere kazandırma başarısı ile tanınan lise."
  },
  {
    id: "sehremini_anadolu",
    name: "Şehremini Anadolu Lisesi",
    city: "İstanbul",
    district: "Fatih",
    type: "Anadolu Lisesi",
    baseScore: 458.10,
    percentile: 2.22,
    quota: 150,
    language: "İngilizce",
    dormitory: "Yok",
    desc: "Fatih ilçesinde spor, müzik ve tiyatro başarılarıyla ön planda olan, spor salonu ve akademik kadrosu güçlü nitelikli lise."
  },

  // ANKARA
  {
    id: "ankara_fen",
    name: "Ankara Fen Lisesi",
    city: "Ankara",
    district: "Çankaya",
    type: "Fen Lisesi",
    baseScore: 494.50,
    percentile: 0.08,
    quota: 120,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Türkiye'nin kurulan ilk fen lisesidir. Ulusal ve uluslararası bilim olimpiyatlarında en çok madalya kazanan, geleceğin büyük bilim insanlarını hazırlayan adres."
  },
  {
    id: "ankara_ataturk_anadolu",
    name: "Ankara Atatürk Anadolu Lisesi",
    city: "Ankara",
    district: "Altındağ",
    type: "Anadolu Lisesi",
    baseScore: 474.00,
    percentile: 0.90,
    quota: 180,
    language: "İngilizce",
    dormitory: "Yok",
    desc: "Başkentin en disiplinli, başarılı ve saygın liselerinden biri. Akademik kadrosunun seçkinliği ve her sene YKS Türkiye dereceleri ile ön plandadır."
  },
  {
    id: "aselsan_mtal",
    name: "ASELSAN Mesleki ve Teknik AL",
    city: "Ankara",
    district: "Yenimahalle",
    type: "Mesleki ve Teknik Anadolu Lisesi",
    baseScore: 462.80,
    percentile: 1.85,
    quota: 60,
    language: "İngilizce",
    dormitory: "Yok",
    desc: "Yapay zeka, insansız hava araçları ve savunma teknolojileri dikeyinde eğitim veren, ASELSAN tarafından desteklenen, staj ve istihdam öncelikli eşsiz okul."
  },
  {
    id: "cankaya_sbl",
    name: "Ankara Çankaya Sosyal Bilimler Lisesi",
    city: "Ankara",
    district: "Çankaya",
    type: "Sosyal Bilimler Lisesi",
    baseScore: 425.00,
    percentile: 4.80,
    quota: 120,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Özgür tartışma kulüpleri, bilimsel araştırma teknikleri eğitimi ve güçlü edebiyat/sosyoloji kadrosuyla Ankara'nın en elit sanat ve sosyal eğitim kurumu."
  },
  {
    id: "gazi_anadolu",
    name: "Ankara Gazi Anadolu Lisesi",
    city: "Ankara",
    district: "Yenimahalle",
    type: "Anadolu Lisesi",
    baseScore: 472.50,
    percentile: 0.98,
    quota: 150,
    language: "İngilizce",
    dormitory: "Yok",
    desc: "Ankara'nın en köklü ve modern kampüsüne sahip, spor faaliyetleri ve akademik başarısıyla öne çıkan lider anadolu lisesi."
  },
  {
    id: "ankara_cumhuriyet_fen",
    name: "Ankara Cumhuriyet Fen Lisesi",
    city: "Ankara",
    district: "Çankaya",
    type: "Fen Lisesi",
    baseScore: 479.10,
    percentile: 0.58,
    quota: 120,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Çankaya'da nitelikli eğitim kadrosu, modern fizik, kimya, biyoloji laboratuvarları ve üstün yerleştirme başarısıyla bilinen popüler fen lisesi."
  },
  {
    id: "kecioren_fen",
    name: "Keçiören Fen Lisesi",
    city: "Ankara",
    district: "Keçiören",
    type: "Fen Lisesi",
    baseScore: 469.30,
    percentile: 1.30,
    quota: 120,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Nitelikli eğitim yayınları, TÜBİTAK projelerindeki bölge dereceleri ve yüksek disiplinli yurt ortamıyla öne çıkan başarılı okul."
  },

  // İZMİR
  {
    id: "izmir_fen",
    name: "İzmir Fen Lisesi",
    city: "İzmir",
    district: "Bornova",
    type: "Fen Lisesi",
    baseScore: 492.80,
    percentile: 0.12,
    quota: 90,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Ege Bölgesi'nin zirvesi. Ege Üniversitesi kampüsü içinde yer alması sayesinde zengin kütüphane ve akademik danışmanlık olanaklarına doğrudan erişim sunar."
  },
  {
    id: "izmir_ataturk",
    name: "İzmir Atatürk Lisesi",
    city: "İzmir",
    district: "Konak",
    type: "Anadolu Lisesi",
    baseScore: 475.00,
    percentile: 0.85,
    quota: 150,
    language: "İngilizce",
    dormitory: "Sadece Erkek",
    desc: "Kuruluşu 1888'e dayanan tarihi lise. Atatürk'ün bizzat üç defa ziyaret ettiği, İzmir kültürünün, edebiyatının ve akademisinin en önemli miras yapılarından biri."
  },
  {
    id: "bornova_anadolu",
    name: "Bornova Anadolu Lisesi",
    city: "İzmir",
    district: "Bornova",
    type: "Anadolu Lisesi",
    baseScore: 481.55,
    percentile: 0.42,
    quota: 150,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "İzmir Bornova'da yeşillikler içindeki büyük kampüsü, köklü mezunları ve meşhur 'BAL' kültürü ile öne çıkan efsanevi okul."
  },
  {
    id: "buca_inci_fen",
    name: "Buca İnci-Özer Tırnaklı Fen Lisesi",
    city: "İzmir",
    district: "Buca",
    type: "Fen Lisesi",
    baseScore: 476.80,
    percentile: 0.68,
    quota: 120,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Laboratuvar olanakları, robotik takımı ve İzmir'deki güçlü başarı grafiği ile son yıllarda LGS birincilerinin favorisi olan fen lisesi."
  },

  // BURSA
  {
    id: "tofasing",
    name: "Bursa Tofaş Fen Lisesi",
    city: "Bursa",
    district: "Nilüfer",
    type: "Fen Lisesi",
    baseScore: 489.01,
    percentile: 0.20,
    quota: 120,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Otomotiv sanayi başkenti Bursa'da endüstri, robotik, yazılım ve teorik pozitif bilimlerde vizyoner projelere sahip son derece başarılı modern fen lisesi."
  },
  {
    id: "bursa_anadolu",
    name: "Bursa Anadolu Lisesi",
    city: "Bursa",
    district: "Nilüfer",
    type: "Anadolu Lisesi",
    baseScore: 469.10,
    percentile: 1.35,
    quota: 150,
    language: "İngilizce",
    dormitory: "Yok",
    desc: "Bursa'nın en eski ve başarılı anadolu lisesi. Sosyal kulüpleri, mezun desteği ve merkezi konumuyla mükemmel bir seçenek."
  },
  {
    id: "nilufer_imkb_fen",
    name: "Nilüfer Borsa İstanbul Fen Lisesi",
    city: "Bursa",
    district: "Nilüfer",
    type: "Fen Lisesi",
    baseScore: 481.50,
    percentile: 0.48,
    quota: 120,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Seçkin öğretmen kadrosu ve burs imkanları sunan, YKS dereceleriyle Bursa dikeyinde adından sıkça söz ettiren okul."
  },

  // ADANA
  {
    id: "adana_fen",
    name: "Adana Fen Lisesi",
    city: "Adana",
    district: "Çukurova",
    type: "Fen Lisesi",
    baseScore: 487.50,
    percentile: 0.24,
    quota: 120,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Çukurova Bölgesi'nin gururu. Her yıl YKS yerleştirmelerinde ilk 100 ve ilk 1000 sıralamalarında inanılmaz toplu tıp ve mühendislik başarıları yakalar."
  },
  {
    id: "adana_barajici",
    name: "Adana Seyhan Baraj İçi Anadolu Lisesi",
    city: "Adana",
    district: "Seyhan",
    type: "Anadolu Lisesi",
    baseScore: 395.20,
    percentile: 10.40,
    quota: 150,
    language: "İngilizce",
    dormitory: "Yok",
    desc: "Seyhan bölgesinde yer alan, nezih bir eğitim ortamına sahip, sosyal yönü güçlü köklü anadolu lisesi."
  },

  // ANTALYA
  {
    id: "antalya_yusuf_ziya",
    name: "Yusuf Ziya Öner Fen Lisesi",
    city: "Antalya",
    district: "Döşemealtı",
    type: "Fen Lisesi",
    baseScore: 484.20,
    percentile: 0.38,
    quota: 120,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Antalya'nın en yüksek puanlı okulu. Ormanlık alanın içindeki sakin kampüsü and üst düzey eğitim kadrosuyla tam bir olimpiyat ve bilim üssü."
  },
  {
    id: "antalya_adem_tolunay",
    name: "Adem Tolunay Anadolu Lisesi",
    city: "Antalya",
    district: "Muratpaşa",
    type: "Anadolu Lisesi",
    baseScore: 468.10,
    percentile: 1.38,
    quota: 150,
    language: "İngilizce",
    dormitory: "Yok",
    desc: "Muratpaşa ilçesinde, yabancı dil eğitimi ve YKS hazırlık programları ile son derece başarılı prestijli bir anadolu lisesi."
  },

  // KONYA
  {
    id: "konya_meram_fen",
    name: "Konya Meram Fen Lisesi",
    city: "Konya",
    district: "Meram",
    type: "Fen Lisesi",
    baseScore: 488.50,
    percentile: 0.22,
    quota: 120,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "İç Anadolu'nun parlayan yıldızlarından. Bilim olimpiyatlarındaki üstün dereceleri ve her yıl tıp fakültelerine rekor yerleştirme oranı olan okul."
  },

  // KAYSERİ
  {
    id: "kayseri_fen",
    name: "Kayseri Fen Lisesi",
    city: "Kayseri",
    district: "Melikgazi",
    type: "Fen Lisesi",
    baseScore: 481.10,
    percentile: 0.50,
    quota: 120,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Kayseri'nin ve Anadolu'nun bilim ve teknoloji öncülerinden. Üretken okul kültürü, her sınıfta güçlü rekabet ve muhteşem kampüs pansiyon imkanları."
  },

  // ESKİŞEHİR
  {
    id: "eskisehir_fatih_fen",
    name: "Eskişehir Fatih Fen Lisesi",
    city: "Eskişehir",
    district: "Odunpazarı",
    type: "Fen Lisesi",
    baseScore: 485.10,
    percentile: 0.32,
    quota: 120,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Eskişehir'in seçkin eğitim ortamında, yenilikçi laboratuvarları ve güçlü bilim olimpiyat takımıyla en prestijli bilim okulu."
  },

  // TRABZON
  {
    id: "trabzon_yomra_fen",
    name: "Trabzon Yomra Fen Lisesi",
    city: "Trabzon",
    district: "Yomra",
    type: "Fen Lisesi",
    baseScore: 468.00,
    percentile: 1.40,
    quota: 90,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Doğu Karadeniz bölgesinde mühendislik ve fen olimpiyatları dendiğinde ilk akla gelen, her sene üniversite sınavlarında zirve dereceler çıkaran lider fen okulu."
  },

  // SAMSUN
  {
    id: "samsun_fen",
    name: "Samsun Garip Yıldırım Fen Lisesi",
    city: "Samsun",
    district: "Atakum",
    type: "Fen Lisesi",
    baseScore: 478.40,
    percentile: 0.62,
    quota: 90,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Karadeniz'in eğitim vizyoneri. Atakum'da denize nazır kampüsü, olimpiyat ve TÜBİTAK projelerinde gösterdiği bölgesel liderlik ile ilk tercihlerden."
  },

  // DENİZLİ
  {
    id: "denizli_erbakir_fen",
    name: "Erbakır Fen Lisesi",
    city: "Denizli",
    district: "Merkezefendi",
    type: "Fen Lisesi",
    baseScore: 487.20,
    percentile: 0.25,
    quota: 120,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Denizli'nin sanayi ve teknoloji vizyonuna paralel yürütülen projeleri, nezih pansiyonu ve Türkiye dereceleriyle ünlü en popüler lisesi."
  },

  // KOCAELİ
  {
    id: "kocaeli_fen",
    name: "Kocaeli Fen Lisesi",
    city: "Kocaeli",
    district: "İzmit",
    type: "Fen Lisesi",
    baseScore: 486.55,
    percentile: 0.28,
    quota: 120,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Sanayi başkentinde yer alan, TÜBİTAK projelerinde bölge lideri ve yüksek mühendislik hedefleri koyan seçkin öğrencilerin buluşma noktası."
  },

  // GAZİANTEP
  {
    id: "gaziantep_vehbi_dincerler",
    name: "Vehbi Dinçerler Fen Lisesi",
    city: "Gaziantep",
    district: "Şehitkamil",
    type: "Fen Lisesi",
    baseScore: 482.90,
    percentile: 0.44,
    quota: 120,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Güneydoğu Anadolu'nun en yüksek taban puanlı, tam teşekküllü fen laboratuvarlarına sahip başarılı eğitim yuvası."
  },

  // DİYARBAKIR
  {
    id: "diyarbakir_cumhuriyet_fen",
    name: "Diyarbakır Rekabet Kurumu Cumhuriyet Fen Lisesi",
    city: "Diyarbakır",
    district: "Yenişehir",
    type: "Fen Lisesi",
    baseScore: 477.50,
    percentile: 0.65,
    quota: 120,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Bölgenin doktor ve üst düzey mühendis yetiştiren en köklü ve başarılı fen lisesi."
  },

  // BALIKESİR
  {
    id: "balikesir_turgut_solak",
    name: "Balıkesir Şehit Turgut Solak Fen Lisesi",
    city: "Balıkesir",
    district: "Karesi",
    type: "Fen Lisesi",
    baseScore: 481.20,
    percentile: 0.49,
    quota: 120,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Laboratuvar altyapısı, yeşil kampüsü ve yüksek düzeyde YKS başarısı olan Balıkesir'in en prestijli eğitim yuvası."
  },

  // MERSİN
  {
    id: "mersin_eyup_aygar",
    name: "Eyüp Aygar Fen Lisesi",
    city: "Mersin",
    district: "Yenişehir",
    type: "Fen Lisesi",
    baseScore: 483.40,
    percentile: 0.41,
    quota: 150,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Akdeniz'in en gözde okullarından, fiziki donanımları, spor sahaları ve tıp yerleşme rekorlarıyla bilinen lise."
  },

  // MALATYA
  {
    id: "malatya_erman_ilicak",
    name: "Erman Ilıcak Fen Lisesi",
    city: "Malatya",
    district: "Yeşilyurt",
    type: "Fen Lisesi",
    baseScore: 480.12,
    percentile: 0.52,
    quota: 120,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Malatya bölgesinde modern binası ve teknoloji odaklı eğitim anlayışıyla en iyi LGS puanıyla alan okul."
  },

  // ERZURUM
  {
    id: "erzurum_ibrahim_hakki",
    name: "Erzurum İbrahim Hakkı Fen Lisesi",
    city: "Erzurum",
    district: "Palandöken",
    type: "Fen Lisesi",
    baseScore: 471.40,
    percentile: 1.12,
    quota: 120,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Doğu Anadolu bölgesinin bilim ve olimpiyat meşalesi. Zorlu kış aylarında bile aktif kampüs hayatı ve sıcak yurt ortamıyla tıp adayı öğrencilerin bir numaralı adresi."
  },

  // SİVAS
  {
    id: "sivas_fen",
    name: "Sivas Fen Lisesi",
    city: "Sivas",
    district: "Merkez",
    type: "Fen Lisesi",
    baseScore: 458.20,
    percentile: 2.10,
    quota: 90,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Disiplinli yatılılık kültürü ve tıp fakültesi kazandırma oranındaki olağanüstü yerel başarısıyla, başarılı öğrencileri merkezine çeken güvenilir bilim yuvası."
  },

  // VAN
  {
    id: "van_turk_telekom",
    name: "Van Türk Telekom Fen Lisesi",
    city: "Van",
    district: "Edremit",
    type: "Fen Lisesi",
    baseScore: 462.10,
    percentile: 1.55,
    quota: 120,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Van Gölü kenarındaki harika manzaralı kampüsü, akıllı sınıfları ve her sene artan fen ile tıp yerleştirme başarılarıyla bilinen okul."
  },

  // HATAY
  {
    id: "hatay_fen",
    name: "Hatay Hatay Fen Lisesi",
    city: "Hatay",
    district: "Antakya",
    type: "Fen Lisesi",
    baseScore: 471.20,
    percentile: 1.18,
    quota: 120,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Hatay ilinin lider bilim yuvası. TÜBİTAK genç araştırmacı ödüllerinde dereceleri olan köklü fen kadrosuyla bölgenin en saygın okulu."
  },

  // MANİSA
  {
    id: "manisa_fen",
    name: "Manisa Fen Lisesi",
    city: "Manisa",
    district: "Yunusemre",
    type: "Fen Lisesi",
    baseScore: 475.10,
    percentile: 0.82,
    quota: 120,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Spil dağı eteğinde, yeşil enerjili modern okul binasında, başarılı mühendis ve hekim adaylarını yetiştiren Ege'nin gurur kaynaklarından."
  },

  // SAKARYA
  {
    id: "sakarya_cevat_ayhan",
    name: "Sakarya Cevat Ayhan Fen Lisesi",
    city: "Sakarya",
    district: "Adapazarı",
    type: "Fen Lisesi",
    baseScore: 477.50,
    percentile: 0.69,
    quota: 120,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Marmara Bölgesi'nde her yıl zirvedeki LGS netleri ile öğrenci çeken, üst düzey laboratuvar donanımına sahip saygın okul."
  },

  // MUĞLA
  {
    id: "mugla_koycegiz_fen",
    name: "Muğla Köyceğiz Fen Lisesi",
    city: "Muğla",
    district: "Köyceğiz",
    type: "Fen Lisesi",
    baseScore: 461.30,
    percentile: 1.62,
    quota: 90,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Ekolojik çevre ve sakin kampüs ortamına sahip, tıp ve mühendislikte yüksek puanlı mezunlar veren seçkin eğitim kurumu."
  },

  // AFYONKARAHİSAR
  {
    id: "afyon_suleyman_demirel",
    name: "Afyonkarahisar Süleyman Demirel Fen Lisesi",
    city: "Afyonkarahisar",
    district: "Merkez",
    type: "Fen Lisesi",
    baseScore: 468.20,
    percentile: 1.41,
    quota: 120,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Tarihi ve termal zenginlikleri ile bilinen şehirde, olimpiyat dereceleri ve bilimsel odaklılığı ile ünlü fen lisesi."
  },

  // GİRESUN
  {
    id: "giresun_fen",
    name: "Giresun Fen Lisesi",
    city: "Giresun",
    district: "Merkez",
    type: "Fen Lisesi",
    baseScore: 469.80,
    percentile: 1.25,
    quota: 90,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Karadeniz kıyısındaki modern binasında, köklü disiplini ve yüksek YKS başarı yüzdesi ile bölgesel parlayan okul."
  },

  // ŞANLIURFA
  {
    id: "sanliurfa_fen",
    name: "Şanlıurfa Şanlıurfa Fen Lisesi",
    city: "Şanlıurfa",
    district: "Haliliye",
    type: "Fen Lisesi",
    baseScore: 458.10,
    percentile: 2.18,
    quota: 125,
    language: "İngilizce",
    dormitory: "Kız & Erkek",
    desc: "Peygamberler diyarı kentin en disiplinli kadrosuna ve her sene tıp fakültelerine rekor hekim gönderen lisesi."
  }
];

interface SchoolDiscoverViewProps {
  user: UserState;
  onUpdateTargetSchool: (school: string, targetScore: number) => void;
  onGainXp: (amount: number, notificationText: string) => void;
}

export default function SchoolDiscoverView({ user, onUpdateTargetSchool, onGainXp }: SchoolDiscoverViewProps) {
  // Filters variables
  const [selectedCity, setSelectedCity] = useState("Hepsi");
  const [selectedType, setSelectedType] = useState("Hepsi");

  // Active comparison state
  const [userScoreInput, setUserScoreInput] = useState<string>(() => {
    // Try to auto-derive from the student's best score in examsHistory
    if (user.examsHistory && user.examsHistory.length > 0) {
      const best = Math.max(...user.examsHistory.map(e => e.score || 0));
      return best > 0 ? best.toFixed(2) : "";
    }
    return "";
  });

  // Selected school for detail overlay modal
  const [selectedSchool, setSelectedSchool] = useState<HighSchool | null>(null);
  const [isComparingMode, setIsComparingMode] = useState(true);

  // Derive unique cities
  const cities = useMemo(() => {
    const list = new Set(HIGH_SCHOOLS.map(s => s.city));
    return ["Hepsi", ...Array.from(list).sort()];
  }, []);

  // Filter high schools list
  const filteredSchools = useMemo(() => {
    return HIGH_SCHOOLS.filter(school => {
      // 1. City
      const matchCity = selectedCity === "Hepsi" || school.city === selectedCity;

      // 2. Type
      const matchType = selectedType === "Hepsi" || school.type === selectedType;

      return matchCity && matchType;
    });
  }, [selectedCity, selectedType]);

  // Compute LGS Match status logic
  const getCompareStatus = (schoolScore: number, schoolPercentile: number) => {
    const pNumber = parseFloat(userScoreInput);

    // If no inputs, return undefined
    if (isNaN(pNumber)) return null;

    const pointsDiff = pNumber - schoolScore;

    // Evaluate match strength
    // Green (Safe): Puan farkı >= +8
    // Orange (Sınırda/Zorlayıcı ama ucu ucuna): Puan farkı -12 ile +8 arası
    // Red (İmkansız / Çok Zor): Puan farkı < -12

    if (pointsDiff >= 8) {
      return {
        label: "Yüksek İhtimal",
        color: "bg-teal-500/10 text-teal-400 border-teal-500/25",
        dot: "bg-teal-500",
        desc: `Geçen yılın puanından ${pointsDiff.toFixed(1)} puan yukarısındasın.`
      };
    } else if (pointsDiff >= -12) {
      return {
        label: "Ucu Ucuna / Sınırda",
        color: "bg-amber-500/10 text-amber-400 border-amber-500/25",
        dot: "bg-amber-500",
        desc: `Sınırda, puanın taban puana çok yakın (${pointsDiff >= 0 ? "+" : ""}${pointsDiff.toFixed(1)} puan fark).`
      };
    } else {
      return {
        label: "Güçlü Hedef / Zorlayıcı",
        color: "bg-pink-500/10 text-pink-400 border-pink-500/25",
        dot: "bg-pink-500",
        desc: `Kazanmak için yaklaşık ${(Math.abs(pointsDiff)).toFixed(1)} puan daha alman gerekiyor.`
      };
    }
  };

  // Set target school handler
  const handleSelectAsTarget = (school: HighSchool) => {
    onUpdateTargetSchool(school.name, school.baseScore);
    
    // Gain XP for choosing targets
    const xpReward = 100;
    onGainXp(
      xpReward, 
      `🎯 Yeni LGS hedefini belirledin: ${school.name}! Target puanın ${school.baseScore} olarak güncellendi ve +100 XP kazandın!`
    );
    
    // Close modal
    setSelectedSchool(null);
  };

  // Reset filters helper
  const handleResetFilters = () => {
    setSelectedCity("Hepsi");
    setSelectedType("Hepsi");
  };

  return (
    <div className="flex flex-col gap-6 md:gap-8 pb-12 select-none antialiased">
      
      {/* 1. Header Information Panel */}
      <div className="flex flex-col gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-indigo-500/10 border border-indigo-400/20 text-indigo-400 rounded-xl">
            <Compass className="w-5 h-5 drop-shadow-[0_0_8px_rgba(99,102,241,0.5)]" />
          </div>
          <h2 className="font-heading font-extrabold text-2xl text-white">
            MEB LGS Lise Keşfet ve Tercih Rehberi
          </h2>
        </div>
        <p className="text-slate-400 text-xs sm:text-sm font-medium leading-relaxed max-w-3xl">
          Türkiye'nin lise yerleştirme puanlarına uygun, sadece sınavla (LGS) alan seçkin liseleri listele. Kendi tahmini puanın veya deneme netlerinle anında karşılaştır!
        </p>
      </div>

      {/* 2. Compare Widget Box (Top Panel) */}
      <div className="bg-slate-900/60 border border-slate-850 p-5 rounded-3xl flex flex-col gap-4 shadow-xl">
        <div className="flex items-center justify-between pointer-events-auto cursor-help">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-heading font-black text-white">LGS Puan Eşleştirme ve Analiz Laboratuvarı</h3>
          </div>
          <span className="text-[10px] bg-slate-800 text-slate-300 border border-slate-700 px-2 py-0.5 rounded-full font-black">
            AKILLI FİLTRELER
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-6 flex flex-col gap-1">
            <label className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest flex items-center gap-1">
              <span>Deneme / Tahmini LGS Puanın:</span>
              {user.examsHistory.length > 0 && (
                <span className="text-[8px] text-indigo-400 font-black lowercase">(en iyi denemenden çekildi)</span>
              )}
            </label>
            <input 
              type="number"
              step="0.01"
              min="100"
              max="500"
              value={userScoreInput}
              onChange={(e) => setUserScoreInput(e.target.value)}
              placeholder="Örn: 485.45"
              className="bg-slate-950 border border-slate-850 hover:border-slate-700 focus:border-indigo-500 text-white font-heading font-extrabold px-4 py-2.5 rounded-xl text-xs outline-none transition-all"
            />
          </div>

          <div className="md:col-span-6 flex items-end h-full pt-1">
            <div className="bg-slate-950/60 border border-slate-850/80 p-3 rounded-2xl w-full flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-pink-500/10 text-pink-400 border border-pink-500/20 flex items-center justify-center shrink-0">
                <Target className="w-4 h-4" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[10px] text-slate-400 font-bold leading-tight">Mevcut LGS Hedefin</span>
                <span className="text-white text-xs font-black truncate">{user.school || "Belirlenmedi"}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Filter Controls Deck */}
      <div className="bg-slate-900 border border-slate-850 p-5 rounded-3xl flex flex-col gap-5 shadow-2xl relative overflow-hidden">
        
        {/* Glowing visual lines */}
        <div className="absolute top-0 left-0 w-32 h-[1px] bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent" />

        <div className="flex flex-wrap gap-3 items-center justify-between border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-indigo-400" />
            <h3 className="font-heading font-black text-sm text-white">Detaylı Okul Arama Filtreleri</h3>
          </div>
          <button 
            type="button"
            onClick={handleResetFilters}
            className="text-[10px] font-black text-slate-400 hover:text-white transition-colors uppercase tracking-wider bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800/80 cursor-pointer"
          >
            Filtreleri Temizle
          </button>
        </div>

        {/* Filters Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Oturduğun Şehir / İl Seçimi (Residency Filter) */}
          <div className="flex flex-col gap-1">
            <span className="text-[9px] text-pink-400 font-black uppercase tracking-widest flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-pink-500 animate-pulse shrink-0" /> Oturduğum Şehir / İl
            </span>
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full bg-slate-950 border border-pink-500/25 hover:border-pink-500/50 text-pink-300 px-3 py-2 text-xs rounded-xl outline-none cursor-pointer font-bold transition-all shadow-[0_0_12px_rgba(244,63,94,0.04)]"
            >
              {cities.map((city) => (
                <option key={city} value={city} className="bg-slate-950 text-slate-300">
                  {city === "Hepsi" ? "Tüm Türkiye İlleri" : city}
                </option>
              ))}
            </select>
          </div>

          {/* Okul Türü */}
          <div className="flex flex-col gap-1">
            <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Okul Türü</span>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full bg-slate-950 border border-slate-850 hover:border-slate-750 focus:border-indigo-500 text-slate-300 px-3 py-2 text-xs rounded-xl outline-none cursor-pointer font-bold"
            >
              <option value="Hepsi">Tüm Okul Türleri</option>
              <option value="Fen Lisesi">Fen Lisesi</option>
              <option value="Anadolu Lisesi">Anadolu Lisesi</option>
              <option value="Sosyal Bilimler Lisesi">Sosyal Bilimler Lisesi</option>
              <option value="Anadolu İmam Hatip Lisesi">Anadolu İmam Hatip Lisesi</option>
              <option value="Mesleki ve Teknik Anadolu Lisesi">Meslek Lisesi / Teknik</option>
            </select>
          </div>

        </div>

      </div>

      {/* 4. Filter Counter Info */}
      <div className="flex items-center justify-between text-xs px-1">
        <span className="text-slate-400 font-semibold">
          Toplam <strong className="text-indigo-400 text-sm font-heading font-black">{filteredSchools.length}</strong> okul listeleniyor.
        </span>
        <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1 rounded-full font-bold flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5" /> Sadece LGS ile Alan Nitelikli Okullar
        </span>
      </div>

      {/* 5. Main High Schools Grid List */}
      {filteredSchools.length === 0 ? (
        <div className="bg-slate-950/40 border border-slate-900 rounded-3xl p-12 text-center flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500">
            <Info className="w-6 h-6" />
          </div>
          <h4 className="font-heading font-black text-white text-base">Aradığın Kriterde Okul Bulunmadı</h4>
          <p className="text-slate-500 text-xs max-w-sm">
            Lütfen puan sınırlarını gevşetmeyi veya arama kelimelerini kısaltmayı dene. Sadece taban puanı 300 ve üzeri okullar listelenmektedir.
          </p>
          <button 
            onClick={handleResetFilters}
            className="mt-2 px-4 py-2 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-xl text-xs font-black cursor-pointer hover:bg-indigo-500 hover:text-white transition-all"
          >
            Filtreleri Sıfırla
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredSchools.map((school, index) => {
            const compareMatch = getCompareStatus(school.baseScore, school.percentile);

            return (
              <motion.div
                key={school.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.4) }}
                className="bg-slate-900/45 hover:bg-slate-900 border border-slate-850 hover:border-indigo-500/35 rounded-3xl p-5 flex flex-col gap-4 shadow-md transition-all duration-300 relative group overflow-hidden"
              >
                {/* School Type badge */}
                <div className="flex items-start justify-between">
                  <span className={`text-[10px] font-black px-2.5 py-1 rounded-lg uppercase tracking-wide border ${
                    school.type === "Fen Lisesi" 
                      ? "bg-rose-500/10 text-rose-400 border-rose-500/15" 
                      : school.type === "Anadolu Lisesi"
                      ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/15"
                      : school.type === "Mesleki ve Teknik Anadolu Lisesi"
                      ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/15"
                      : "bg-amber-500/10 text-amber-400 border-amber-500/15"
                  }`}>
                    {school.type}
                  </span>
                  
                  {/* Quota Badge */}
                  <span className="text-[10px] text-slate-500 font-bold bg-slate-950/60 px-2 py-0.5 rounded-md border border-slate-850">
                    Kontenjan: {school.quota}
                  </span>
                </div>

                {/* School Title & Location */}
                <div className="flex flex-col gap-1">
                  <h4 className="font-heading font-extrabold text-sm text-white group-hover:text-indigo-400 transition-colors line-clamp-1">
                    {school.name}
                  </h4>
                  <div className="flex items-center gap-1.5 text-slate-500 text-[11px] font-bold">
                    <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span>{school.city} / {school.district}</span>
                  </div>
                </div>

                {/* Main statistics cards */}
                <div className="grid grid-cols-2 gap-2 bg-slate-950/50 p-2.5 rounded-2xl border border-slate-850">
                  <div className="flex flex-col justify-center text-center p-1.5">
                    <span className="text-[9px] text-slate-500 font-extrabold uppercase">Taban Puan</span>
                    <span className="text-white font-heading font-black text-sm">
                      {school.baseScore.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex flex-col justify-center text-center p-1.5 border-l border-slate-850/60 font-mono">
                    <span className="text-[9px] text-slate-500 font-extrabold uppercase">Yüzdelik Dilim</span>
                    <span className="text-indigo-400 font-bold text-sm">
                      %{school.percentile}%
                    </span>
                  </div>
                </div>

                {/* Match indicator pill */}
                {compareMatch && (
                  <div className={`border p-2.5 rounded-xl flex items-center gap-2 text-[10px] font-semibold ${compareMatch.color} select-none`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${compareMatch.dot} shrink-0 animate-ping`} />
                    <div className="flex-1 min-w-0">
                      <strong className="block font-bold">{compareMatch.label}</strong>
                      <span className="text-slate-400 font-medium truncate block leading-tight">{compareMatch.desc}</span>
                    </div>
                  </div>
                )}

                {/* Brief description text */}
                <p className="text-slate-400 text-[11px] font-medium leading-relaxed line-clamp-2">
                  {school.desc}
                </p>

                {/* Footer action */}
                <div className="mt-auto pt-2 flex items-center justify-between border-t border-slate-800/40 gap-2">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
                    <Languages className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span>{school.language}</span>
                  </div>
                  
                  <button
                    type="button"
                    onClick={() => setSelectedSchool(school)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500 hover:bg-indigo-600 active:scale-95 text-white text-[11px] font-heading font-black rounded-lg cursor-pointer transition-all outline-none"
                  >
                    Detayları Gör <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* 6. Dynamic Detail Info Modal Dialog popup windows */}
      <AnimatePresence>
        {selectedSchool && (
          <div className="fixed inset-0 z-[999] flex items-center justify-center p-4">
            
            {/* Modal Backdrop overlay mask */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedSchool(null)}
              className="absolute inset-0 bg-black backdrop-blur-sm"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-slate-900 border border-slate-800 w-full max-w-lg p-6 rounded-3xl shadow-2xl relative flex flex-col gap-5 z-20"
            >
              
              {/* Header Close section code */}
              <div className="flex justify-between items-start gap-3">
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-md uppercase tracking-widest font-black self-start">
                    {selectedSchool.type}
                  </span>
                  <h3 className="font-heading font-black text-lg text-white">
                    {selectedSchool.name}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedSchool(null)}
                  className="p-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-800/80 text-slate-400 hover:text-white rounded-xl transition-all cursor-pointer outline-none"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* School Core Grid Specs */}
              <div className="grid grid-cols-2 gap-3">
                
                {/* City & District */}
                <div className="bg-slate-950 p-3 rounded-2xl border border-slate-850 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-orange-500/10 text-orange-400 border border-orange-500/15 flex items-center justify-center shrink-0">
                    <MapPin className="w-4.5 h-4.5" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[9px] text-slate-500 font-extrabold uppercase">Konum</span>
                    <span className="text-white text-xs font-black truncate">{selectedSchool.city} / {selectedSchool.district}</span>
                  </div>
                </div>

                {/* Base score point threshold */}
                <div className="bg-slate-950 p-3 rounded-2xl border border-slate-850 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/15 flex items-center justify-center shrink-0">
                    <Award className="w-4.5 h-4.5" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[9px] text-slate-500 font-extrabold uppercase">Taban Puan</span>
                    <span className="text-emerald-400 text-xs font-black font-heading">{selectedSchool.baseScore.toFixed(2)} Puan</span>
                  </div>
                </div>

                {/* Quota limit */}
                <div className="bg-slate-950 p-3 rounded-2xl border border-slate-850 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/15 flex items-center justify-center shrink-0">
                    <Users className="w-4.5 h-4.5" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[9px] text-slate-500 font-extrabold uppercase">Yüzdelik & Kontenjan</span>
                    <span className="text-white text-xs font-black font-mono">%{selectedSchool.percentile} / {selectedSchool.quota}</span>
                  </div>
                </div>

                {/* Education language */}
                <div className="bg-slate-950 p-3 rounded-2xl border border-slate-850 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-violet-500/10 text-violet-400 border border-violet-500/15 flex items-center justify-center shrink-0">
                    <Languages className="w-4.5 h-4.5" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[9px] text-slate-500 font-extrabold uppercase">Dil / Pansiyon</span>
                    <span className="text-white text-xs font-black truncate">{selectedSchool.language} / {selectedSchool.dormitory}</span>
                  </div>
                </div>

              </div>

              {/* Informative text about the school */}
              <div className="flex flex-col gap-1 px-1">
                <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest block">Kurum Hakkında Açıklama</span>
                <p className="text-slate-300 text-xs font-medium leading-relaxed">
                  {selectedSchool.desc}
                </p>
              </div>

              {/* Live Match feedback (if score is available) */}
              {getCompareStatus(selectedSchool.baseScore, selectedSchool.percentile) && (
                <div className={`p-3 rounded-2xl border flex gap-3 ${getCompareStatus(selectedSchool.baseScore, selectedSchool.percentile)?.color}`}>
                  <div className="w-5 h-5 rounded-full bg-slate-950 flex items-center justify-center shrink-0 font-bold text-xs">💡</div>
                  <div className="flex-1 text-xs">
                    <span className="font-heading font-black block text-white leading-tight">Yapay Zeka Yerleştirme Değerlendirmesi:</span>
                    <span className="font-medium text-slate-300 leading-normal mt-0.5 block">
                      {getCompareStatus(selectedSchool.baseScore, selectedSchool.percentile)?.desc}
                    </span>
                  </div>
                </div>
              )}

              {/* Bottom modal actions */}
              <div className="flex gap-2.5 items-center mt-2">
                <button
                  type="button"
                  onClick={() => setSelectedSchool(null)}
                  className="flex-1 py-3 bg-slate-950 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white rounded-xl text-xs font-heading font-extrabold cursor-pointer transition-colors outline-none"
                >
                  Kapat
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectAsTarget(selectedSchool)}
                  className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:opacity-95 text-white rounded-xl text-xs font-heading font-black flex items-center justify-center gap-2 cursor-pointer transition-all shadow-md active:scale-95 border-none outline-none"
                >
                  <Target className="w-4.5 h-4.5" /> Hedefim Olarak Seç
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
