import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Lang = "en" | "ar";

type Dict = Record<string, { en: string; ar: string }>;

const dict: Dict = {
  "nav.shop": { en: "Shop", ar: "تسوق" },
  "nav.brands": { en: "Brands", ar: "العلامات" },
  "nav.tryon": { en: "Virtual Try-On", ar: "التجربة الافتراضية" },
  "nav.search": { en: "Search", ar: "بحث" },
  "hero.eyebrow": { en: "Made in Egypt — Worn Worldwide", ar: "صُنع في مصر — يُلبس في كل مكان" },
  "hero.title": { en: "Local labels, global wardrobe.", ar: "علامات محلية، خزانة عالمية." },
  "hero.subtitle": {
    en: "LOKIT curates the next generation of Egyptian fashion houses. Discover, try on, and own pieces designed at home.",
    ar: "لوكِت يجمع الجيل الجديد من بيوت الأزياء المصرية. اكتشف، جرّب، وامتلك قطعًا صُممت بأيادي مصرية.",
  },
  "hero.cta.shop": { en: "Shop the edit", ar: "تسوق المجموعة" },
  "hero.cta.tryon": { en: "Try it on", ar: "جرّبها" },
  "section.brands": { en: "Featured houses", ar: "علامات مميزة" },
  "section.trending": { en: "Trending now", ar: "الأكثر رواجًا" },
  "section.tryon.title": { en: "See it on you, instantly.", ar: "شوفها عليك، فورًا." },
  "section.tryon.body": {
    en: "Upload a full-body photo and let our AI dress you in any LOKIT piece — no fitting room required.",
    ar: "ارفع صورة كاملة ودَع الذكاء الاصطناعي يُلبسك أي قطعة من لوكِت — بدون غرفة قياس.",
  },
  "section.tryon.cta": { en: "Open the studio", ar: "افتح الاستوديو" },
  "footer.tag": { en: "© LOKIT — Cairo, Egypt", ar: "© لوكِت — القاهرة، مصر" },
  "price.from": { en: "From", ar: "من" },
  "egp": { en: "EGP", ar: "ج.م" },
  "product.size": { en: "Size", ar: "المقاس" },
  "product.color": { en: "Color", ar: "اللون" },
  "product.add": { en: "Add to bag", ar: "أضف للحقيبة" },
  "product.tryon": { en: "Try on with AI", ar: "جرّبها بالذكاء الاصطناعي" },
  "tryon.upload": { en: "Upload your photo", ar: "ارفع صورتك" },
  "tryon.uploadHint": { en: "Full body, plain background works best", ar: "صورة كاملة وخلفية بسيطة تعطي أفضل نتيجة" },
  "tryon.choose": { en: "Choose a piece", ar: "اختر قطعة" },
  "tryon.generate": { en: "Generate try-on", ar: "أنشئ التجربة" },
  "tryon.generating": { en: "Styling you…", ar: "نُلبسك القطعة…" },
  "tryon.result": { en: "Your look", ar: "إطلالتك" },
  "tryon.download": { en: "Download", ar: "تحميل" },
  "tryon.before": { en: "Before", ar: "قبل" },
  "tryon.after": { en: "After", ar: "بعد" },
  "tryon.error": { en: "Something went wrong. Try another photo.", ar: "حدث خطأ. جرّب صورة أخرى." },
  // Header
  "nav.home": { en: "Home", ar: "الرئيسية" },
  "nav.wishlist": { en: "Wishlist", ar: "المفضلة" },
  "nav.cart": { en: "My Cart", ar: "حقيبتي" },
  "nav.account": { en: "My Account", ar: "حسابي" },
  "nav.signin": { en: "Sign In", ar: "تسجيل الدخول" },
  "nav.signup": { en: "Sign Up", ar: "إنشاء حساب" },
  "nav.notifications": { en: "Notifications", ar: "الإشعارات" },
  // Home
  "home.shopByCategory": { en: "Shop by Category", ar: "تسوق حسب الفئة" },
  "home.all": { en: "All", ar: "الكل" },
  "home.viewAll": { en: "View All Products", ar: "عرض كل المنتجات" },
  "home.about.title": { en: "About Lokit", ar: "عن لوكِت" },
  "home.about.p1": {
    en: "At Lokit, we believe fashion should be effortless, expressive, and accessible to everyone.",
    ar: "في لوكِت، نؤمن أن الأناقة يجب أن تكون سهلة ومُعبّرة ومتاحة للجميع.",
  },
  "home.about.p2": {
    en: "Our mission is to bring you stylish, high-quality pieces that blend comfort, confidence, and modern design.",
    ar: "مهمتنا أن نقدم لك قطعًا أنيقة عالية الجودة تجمع بين الراحة والثقة والتصميم العصري.",
  },
  "home.about.contact": { en: "Contact Us", ar: "تواصل معنا" },
  "home.feature.quality": { en: "High Quality", ar: "جودة عالية" },
  "home.feature.qualitySub": { en: "Premium, long-lasting materials", ar: "خامات فاخرة تدوم طويلًا" },
  "home.feature.checked": { en: "Quality Checked", ar: "مفحوص الجودة" },
  "home.feature.checkedSub": { en: "Carefully inspected products", ar: "منتجات مفحوصة بعناية" },
  "home.feature.shipping": { en: "Free Shipping", ar: "شحن مجاني" },
  "home.feature.shippingSub": { en: "Order over 150 $", ar: "للطلبات فوق 150 دولار" },
  "home.feature.support": { en: "24/7 Support", ar: "دعم على مدار الساعة" },
  "home.feature.supportSub": { en: "Always here to help.", ar: "نحن هنا دائمًا للمساعدة." },
  "home.testimonials.title": { en: "What our customers are saying", ar: "ماذا يقول عملاؤنا" },
  "home.sale": { en: "SALE", ar: "تخفيضات" },
  "home.newCollection": { en: "New Collection", ar: "مجموعة جديدة" },
  // Footer
  "footer.copyright": { en: "Copyright © Lokit 2025. All Rights Reserved.", ar: "حقوق النشر © لوكِت 2025. جميع الحقوق محفوظة." },
};

type I18nCtx = {
  lang: Lang;
  t: (k: keyof typeof dict) => string;
  setLang: (l: Lang) => void;
  toggle: () => void;
  dir: "ltr" | "rtl";
};

const Ctx = createContext<I18nCtx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("en");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = (localStorage.getItem("lokit_lang") as Lang | null) ?? "en";
    if (saved === "en" || saved === "ar") setLang(saved);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    if (typeof window !== "undefined") localStorage.setItem("lokit_lang", lang);
  }, [lang]);

  const value = useMemo<I18nCtx>(
    () => ({
      lang,
      setLang,
      toggle: () => setLang((l) => (l === "en" ? "ar" : "en")),
      dir: lang === "ar" ? "rtl" : "ltr",
      t: (k) => dict[k]?.[lang] ?? String(k),
    }),
    [lang],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
