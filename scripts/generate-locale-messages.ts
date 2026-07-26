/**
 * Generates locale message JSON files from embedded translations.
 * Run: npx tsx scripts/generate-locale-messages.ts
 */
import { writeFileSync, readFileSync } from "fs";
import { join } from "path";

const messagesDir = join(process.cwd(), "messages");
const en = JSON.parse(readFileSync(join(messagesDir, "en.json"), "utf-8"));

type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

const translations: Record<string, DeepPartial<typeof en>> = {
  ar: {
    common: {
      appName: "ExamPilot AI",
      tagline: "منصة تعلم شهادة CFM",
      loading: "جاري التحميل...",
      retry: "إعادة المحاولة",
      save: "حفظ",
      cancel: "إلغاء",
      close: "إغلاق",
      search: "بحث",
      searchPlaceholder: "ابحث في المواضيع والأسئلة...",
      notifications: "الإشعارات",
      openMenu: "فتح القائمة",
      language: "اللغة",
      selectLanguage: "اختر اللغة",
      saving: "جاري الحفظ…",
      export: "تصدير",
      confirm: "تأكيد",
      back: "رجوع",
      next: "التالي",
      submit: "إرسال",
      delete: "حذف",
      edit: "تعديل",
      viewAll: "عرض الكل",
      learnMore: "اعرف المزيد",
      noResults: "لا توجد نتائج",
      refreshing: "جاري التحديث...",
    },
    navigation: {
      dashboard: "لوحة التحكم",
      dashboardDesc: "نظرة عامة والتقدم",
      study: "الدراسة",
      studyDesc: "تعلم مواضيع CFM",
      practice: "التدريب",
      practiceDesc: "أسئلة حسب الموضوع",
      mockExams: "امتحانات تجريبية",
      mockExamsDesc: "محاكاة كاملة",
      aiTutor: "مدرس الذكاء الاصطناعي",
      aiTutorDesc: "شروحات فورية",
      aiMentor: "مرشد الذكاء الاصطناعي",
      aiMentorDesc: "إرشاد شخصي",
      mistakeBank: "بنك الأخطاء",
      mistakeBankDesc: "مراجعة الأسئلة الخاطئة",
      flashcards: "بطاقات تعليمية",
      flashcardsDesc: "تكرار متباعد",
      knowledgeMap: "خريطة المعرفة",
      knowledgeMapDesc: "إتقان المواضيع",
      analytics: "التحليلات",
      analyticsDesc: "رؤى الأداء",
      achievements: "الإنجازات",
      achievementsDesc: "شارات ومعالم",
      studyPlanner: "مخطط الدراسة",
      studyPlannerDesc: "الجدول والأهداف",
      settings: "الإعدادات",
      settingsDesc: "التفضيلات",
      marketplace: "السوق",
      marketplaceDesc: "تصفح موارد الدراسة",
      billing: "الفوترة",
      billingDesc: "الخطط والفواتير",
      community: "المجتمع",
      communityDesc: "تواصل مع المتعلمين",
    },
    auth: {
      loginTitle: "تسجيل الدخول إلى حسابك",
      loginDescription: "أدخل بيانات الاعتماد للوصول إلى لوحة الدراسة.",
      registerTitle: "إنشاء حسابك",
      registerDescription: "ابدأ رحلة شهادة CFM اليوم.",
      email: "البريد الإلكتروني",
      password: "كلمة المرور",
      fullName: "الاسم الكامل",
      signIn: "تسجيل الدخول",
      signOut: "تسجيل الخروج",
      createAccount: "إنشاء حساب",
      creatingAccount: "جاري إنشاء الحساب...",
      signingIn: "جاري تسجيل الدخول...",
      alreadyHaveAccount: "لديك حساب بالفعل؟",
      noAccount: "ليس لديك حساب؟",
      registerLink: "أنشئ واحداً",
      loginLink: "سجل الدخول",
      forgotPassword: "نسيت كلمة المرور؟",
      minPasswordLength: "8 أحرف على الأقل",
      invalidCredentials: "بريد إلكتروني أو كلمة مرور غير صحيحة.",
      registrationFailed: "فشل التسجيل. يرجى المحاولة مرة أخرى.",
      connectionError: "تعذر الاتصال. يرجى المحاولة مرة أخرى.",
    },
    settings: {
      title: "الإعدادات",
      description: "إدارة حسابك وتفضيلات الدراسة.",
      profile: "الملف الشخصي",
      languageRegion: "اللغة والمنطقة",
      languageDescription: "اختر لغة العرض المفضلة. يتم تطبيق التغييرات فوراً.",
      languageSaved: "تم حفظ تفضيل اللغة.",
    },
    aiTutor: {
      title: "مدرس الذكاء الاصطناعي",
      description: "احصل على شروحات فورية لأي موضوع CFM.",
      placeholder: "اسأل سؤالاً عن أي موضوع CFM...",
      send: "إرسال",
      thinking: "جاري التفكير...",
    },
    errors: {
      generic: "حدث خطأ. يرجى المحاولة مرة أخرى.",
      notFound: "الصفحة غير موجودة",
      unauthorized: "يجب تسجيل الدخول للوصول إلى هذه الصفحة.",
    },
  },
  fr: {
    common: {
      loading: "Chargement...",
      retry: "Réessayer",
      save: "Enregistrer",
      cancel: "Annuler",
      searchPlaceholder: "Rechercher des sujets, questions...",
      language: "Langue",
      selectLanguage: "Choisir la langue",
    },
    navigation: {
      dashboard: "Tableau de bord",
      study: "Étude",
      practice: "Entraînement",
      mockExams: "Examens blancs",
      aiTutor: "Tuteur IA",
      settings: "Paramètres",
      marketplace: "Marketplace",
      billing: "Facturation",
      community: "Communauté",
    },
    auth: {
      loginTitle: "Connectez-vous à votre compte",
      registerTitle: "Créez votre compte",
      signIn: "Se connecter",
      createAccount: "Créer un compte",
      email: "E-mail",
      password: "Mot de passe",
      fullName: "Nom complet",
    },
    settings: {
      title: "Paramètres",
      languageRegion: "Langue et région",
      languageDescription: "Choisissez votre langue d'affichage. Les changements s'appliquent immédiatement.",
    },
  },
  es: {
    common: {
      loading: "Cargando...",
      retry: "Reintentar",
      save: "Guardar",
      cancel: "Cancelar",
      searchPlaceholder: "Buscar temas, preguntas...",
      language: "Idioma",
      selectLanguage: "Seleccionar idioma",
    },
    navigation: {
      dashboard: "Panel",
      study: "Estudio",
      practice: "Práctica",
      mockExams: "Exámenes simulados",
      aiTutor: "Tutor IA",
      settings: "Configuración",
      marketplace: "Marketplace",
      billing: "Facturación",
      community: "Comunidad",
    },
    auth: {
      loginTitle: "Inicia sesión en tu cuenta",
      registerTitle: "Crea tu cuenta",
      signIn: "Iniciar sesión",
      createAccount: "Crear cuenta",
      email: "Correo electrónico",
      password: "Contraseña",
      fullName: "Nombre completo",
    },
    settings: {
      title: "Configuración",
      languageRegion: "Idioma y región",
      languageDescription: "Elige tu idioma de visualización. Los cambios se aplican de inmediato.",
    },
  },
  de: {
    common: {
      loading: "Wird geladen...",
      retry: "Erneut versuchen",
      save: "Speichern",
      cancel: "Abbrechen",
      searchPlaceholder: "Themen, Fragen suchen...",
      language: "Sprache",
      selectLanguage: "Sprache auswählen",
    },
    navigation: {
      dashboard: "Dashboard",
      study: "Lernen",
      practice: "Üben",
      mockExams: "Probeklausuren",
      aiTutor: "KI-Tutor",
      settings: "Einstellungen",
      marketplace: "Marktplatz",
      billing: "Abrechnung",
      community: "Community",
    },
    auth: {
      loginTitle: "Bei Ihrem Konto anmelden",
      registerTitle: "Konto erstellen",
      signIn: "Anmelden",
      createAccount: "Konto erstellen",
      email: "E-Mail",
      password: "Passwort",
      fullName: "Vollständiger Name",
    },
    settings: {
      title: "Einstellungen",
      languageRegion: "Sprache & Region",
      languageDescription: "Wählen Sie Ihre Anzeigesprache. Änderungen werden sofort angewendet.",
    },
  },
  it: {
    common: {
      loading: "Caricamento...",
      save: "Salva",
      cancel: "Annulla",
      language: "Lingua",
      selectLanguage: "Seleziona lingua",
    },
    navigation: {
      dashboard: "Dashboard",
      study: "Studio",
      practice: "Pratica",
      mockExams: "Simulazioni d'esame",
      aiTutor: "Tutor IA",
      settings: "Impostazioni",
    },
    auth: {
      loginTitle: "Accedi al tuo account",
      signIn: "Accedi",
      createAccount: "Crea account",
    },
    settings: {
      title: "Impostazioni",
      languageRegion: "Lingua e regione",
    },
  },
  pt: {
    common: {
      loading: "Carregando...",
      save: "Salvar",
      cancel: "Cancelar",
      language: "Idioma",
      selectLanguage: "Selecionar idioma",
    },
    navigation: {
      dashboard: "Painel",
      study: "Estudo",
      practice: "Prática",
      mockExams: "Simulados",
      aiTutor: "Tutor IA",
      settings: "Configurações",
    },
    auth: {
      loginTitle: "Entre na sua conta",
      signIn: "Entrar",
      createAccount: "Criar conta",
    },
    settings: {
      title: "Configurações",
      languageRegion: "Idioma e região",
    },
  },
  tr: {
    common: {
      loading: "Yükleniyor...",
      save: "Kaydet",
      cancel: "İptal",
      language: "Dil",
      selectLanguage: "Dil seçin",
    },
    navigation: {
      dashboard: "Kontrol Paneli",
      study: "Çalışma",
      practice: "Pratik",
      mockExams: "Deneme Sınavları",
      aiTutor: "Yapay Zeka Eğitmeni",
      settings: "Ayarlar",
    },
    auth: {
      loginTitle: "Hesabınıza giriş yapın",
      signIn: "Giriş yap",
      createAccount: "Hesap oluştur",
    },
    settings: {
      title: "Ayarlar",
      languageRegion: "Dil ve bölge",
    },
  },
  ur: {
    common: {
      loading: "لوڈ ہو رہا ہے...",
      save: "محفوظ کریں",
      cancel: "منسوخ",
      language: "زبان",
      selectLanguage: "زبان منتخب کریں",
    },
    navigation: {
      dashboard: "ڈیش بورڈ",
      study: "مطالعہ",
      practice: "مشق",
      mockExams: "فرضی امتحانات",
      aiTutor: "AI ٹیوٹر",
      settings: "ترتیبات",
    },
    auth: {
      loginTitle: "اپنے اکاؤنٹ میں سائن ان کریں",
      signIn: "سائن ان",
      createAccount: "اکاؤنٹ بنائیں",
    },
    settings: {
      title: "ترتیبات",
      languageRegion: "زبان اور علاقہ",
    },
  },
  hi: {
    common: {
      loading: "लोड हो रहा है...",
      save: "सहेजें",
      cancel: "रद्द करें",
      language: "भाषा",
      selectLanguage: "भाषा चुनें",
    },
    navigation: {
      dashboard: "डैशबोर्ड",
      study: "अध्ययन",
      practice: "अभ्यास",
      mockExams: "मॉक परीक्षा",
      aiTutor: "AI ट्यूटर",
      settings: "सेटिंग्स",
    },
    auth: {
      loginTitle: "अपने खाते में साइन इन करें",
      signIn: "साइन इन",
      createAccount: "खाता बनाएं",
    },
    settings: {
      title: "सेटिंग्स",
      languageRegion: "भाषा और क्षेत्र",
    },
  },
  zh: {
    common: {
      loading: "加载中...",
      save: "保存",
      cancel: "取消",
      language: "语言",
      selectLanguage: "选择语言",
    },
    navigation: {
      dashboard: "仪表板",
      study: "学习",
      practice: "练习",
      mockExams: "模拟考试",
      aiTutor: "AI 导师",
      settings: "设置",
    },
    auth: {
      loginTitle: "登录您的账户",
      signIn: "登录",
      createAccount: "创建账户",
    },
    settings: {
      title: "设置",
      languageRegion: "语言和地区",
    },
  },
  ja: {
    common: {
      loading: "読み込み中...",
      save: "保存",
      cancel: "キャンセル",
      language: "言語",
      selectLanguage: "言語を選択",
    },
    navigation: {
      dashboard: "ダッシュボード",
      study: "学習",
      practice: "練習",
      mockExams: "模擬試験",
      aiTutor: "AIチューター",
      settings: "設定",
    },
    auth: {
      loginTitle: "アカウントにサインイン",
      signIn: "サインイン",
      createAccount: "アカウント作成",
    },
    settings: {
      title: "設定",
      languageRegion: "言語と地域",
    },
  },
  ko: {
    common: {
      loading: "로딩 중...",
      save: "저장",
      cancel: "취소",
      language: "언어",
      selectLanguage: "언어 선택",
    },
    navigation: {
      dashboard: "대시보드",
      study: "학습",
      practice: "연습",
      mockExams: "모의고사",
      aiTutor: "AI 튜터",
      settings: "설정",
    },
    auth: {
      loginTitle: "계정에 로그인",
      signIn: "로그인",
      createAccount: "계정 만들기",
    },
    settings: {
      title: "설정",
      languageRegion: "언어 및 지역",
    },
  },
  id: {
    common: {
      loading: "Memuat...",
      save: "Simpan",
      cancel: "Batal",
      language: "Bahasa",
      selectLanguage: "Pilih bahasa",
    },
    navigation: {
      dashboard: "Dasbor",
      study: "Belajar",
      practice: "Latihan",
      mockExams: "Ujian Simulasi",
      aiTutor: "Tutor AI",
      settings: "Pengaturan",
    },
    auth: {
      loginTitle: "Masuk ke akun Anda",
      signIn: "Masuk",
      createAccount: "Buat akun",
    },
    settings: {
      title: "Pengaturan",
      languageRegion: "Bahasa & Wilayah",
    },
  },
};

function deepMerge<T extends Record<string, unknown>>(base: T, override: DeepPartial<T>): T {
  const result = { ...base };
  for (const key of Object.keys(override) as (keyof T)[]) {
    const baseVal = base[key];
    const overrideVal = override[key];
    if (
      overrideVal &&
      typeof overrideVal === "object" &&
      !Array.isArray(overrideVal) &&
      baseVal &&
      typeof baseVal === "object"
    ) {
      result[key] = deepMerge(
        baseVal as Record<string, unknown>,
        overrideVal as DeepPartial<Record<string, unknown>>
      ) as T[keyof T];
    } else if (overrideVal !== undefined) {
      result[key] = overrideVal as T[keyof T];
    }
  }
  return result;
}

for (const [locale, override] of Object.entries(translations)) {
  const merged = deepMerge(en, override);
  writeFileSync(join(messagesDir, `${locale}.json`), JSON.stringify(merged, null, 2) + "\n");
  console.log(`Generated messages/${locale}.json`);
}

console.log("Done — all locale message files generated.");
