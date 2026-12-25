/* ------------------------------------------------------------------
   MK Portfolio — bilingual interface copy (Arabic + English).
   Swap languages at runtime: every static element carries data-i18n.
------------------------------------------------------------------- */
window.MK_I18N = {
  ar: {
    meta: {
      title: "محمد كريم — مطور ويب وأنظمة مبيعات",
      desc: "بورتفوليو محمد كريم: مطور ويب يبني أنظمة مبيعات وكاشير، تطبيقات ويندوز وPWA، ومتاجر إلكترونية. شوف المشاريع وتواصل معايا."
    },
    a11y: {
      skip: "تخطَّ إلى المحتوى",
      home: "محمد كريم — الرئيسية",
      langSwitch: "تبديل اللغة إلى الإنجليزية",
      openMenu: "افتح القائمة",
      closeMenu: "أغلق القائمة",
      mainNav: "التنقل الرئيسي",
      menuNav: "قائمة الجوال"
    },
    brand: { name: "محمد كريم", role: "مطور ويب" },
    nav: { work: "المشاريع", services: "الخدمات", about: "عني", contact: "تواصل", talk: "لنتحدث" },
    hero: {
      eyebrow: "مطور ويب — مصر",
      greeting: "أهلاً، أنا",
      words: ["محمد", "كريم"],
      caption: "مطور ويب شغوف بصناعة أنظمة\nسريعة وموثوقة للمبيعات والكاشير.",
      scroll: "مرّر للأسفل",
      available: "متاح لمشروع جديد",
      photoAlt: "محمد كريم — مطور ويب",
      portfolio: "بورتفوليو 2026"
    },
    ticker: ["تطوير ويب", "أنظمة كاشير", "أنظمة مبيعات", "أوفلاين أولاً", "تطبيقات ويندوز", "PWA", "متاجر إلكترونية", "React", "TypeScript"],
    work: {
      eyebrow: "01 — أعمال مختارة",
      titleHtml: "شغل <span class=\"txt-outline\">بيتكلم</span> عن نفسه.",
      lead: "٣ مشاريع حقيقية منشورة على GitHub — من كاشير الكافيهات، لتطبيق مبيعات ويندوز، لمتجر أحذية إلكتروني. كل واحد اتبنى من الفكرة للنشر.",
      hint: "كمّل لتحت",
      more: "شوف الكود على GitHub",
      source: "الكود المصدري",
      live: "تجربة مباشرة",
      featuresLabel: "أبرز الإمكانيات",
      stackLabel: "التقنيات"
    },
    services: {
      eyebrow: "02 — الخدمات والأسعار",
      titleHtml: "من الفكرة <span class=\"txt-outline\">للنظام.</span>",
      lead: "بتحوّل شغلك لنظام رقمي بسيط وسريع. دي الحاجات اللي أقدر أبنيها معاك:",
      includes: "يشمل",
      quote: "عرض سعر مخصص",
      cta: "اطلب عرض سعر",
      note: "التسعير حسب حجم المشروع ومتطلباته — ابعتلي تفاصيل فكرتك وخد عرض سعر واضح قبل ما نبدأ.",
      items: [
        {
          title: "أنظمة كاشير ومبيعات",
          text: "نظام نقطة بيع كامل لمحلك: بيع سريع، مخزون، فواتير، تقارير وتقفيل يومي — ويشتغل أوفلاين.",
          includes: ["شاشة بيع وأوزان", "مخزون وتلاجة", "فواتير وطباعة حرارية", "تقارير وتقفيل يومي"]
        },
        {
          title: "تطبيقات ويندوز و PWA",
          text: "نسخة سطح مكتب لويندوز + تطبيق ويب قابل للتثبيت يفتح ويشتغل من غير إنترنت.",
          includes: ["تطبيق Windows EXE", "PWA قابل للتثبيت", "وضع أوفلاين", "تحديثات سهلة"]
        },
        {
          title: "متاجر إلكترونية ومواقع",
          text: "متجر عربي متكامل أو موقع تعريفي سريع ومتجاوب — من التصميم لحد النشر.",
          includes: ["كتالوج وسلة", "دفع عند الاستلام", "لوحة تحكم", "متجاوب مع الموبايل"]
        }
      ]
    },
    about: {
      eyebrow: "03 — عني",
      titleHtml: "مبرمج <span class=\"txt-outline\">بيحب</span> الحاجات اللي تشتغل.",
      p1: "أنا محمد كريم، مطور ويب من مصر. أبني أنظمة مبيعات وكاشير، تطبيقات ويندوز، ومتاجر إلكترونية — من الواجهة للداتابيز للنشر.",
      p2: "بحب أحوّل المشاكل اليومية لأدوات بسيطة: واجهة سهلة، نظام موثوق، وصاحب الشغل يركّز في اللي يهم. أهم حاجة عندي إن النظام يشتغل من أول ضغطة لآخر تقفيل.",
      stats: [
        { value: "03", label: "مشاريع على GitHub" },
        { value: "01", label: "متجر شغّال لايف" },
        { value: "03", label: "منصات: Windows · Web · PWA" }
      ],
      stackLabel: "أدواتي",
      stack: ["React", "TypeScript", "JavaScript", "HTML & CSS", "Tailwind CSS", "Vite", "Node.js", "Express", "Electron", "PWA", "Firebase", "Recharts"],
      photoAlt: "محمد كريم — مطور ويب"
    },
    contact: {
      eyebrow: "04 — تواصل",
      titleHtml: "عندك فكرة؟ <span class=\"txt-outline\">خلّينا نبنيه.</span>",
      lead: "ابعتلي على واتساب أو اتصل — نتكلم عن مشروعك من غير أي التزام.",
      phoneLabel: "اتصال / واتساب",
      githubLabel: "GitHub",
      githubHandle: "@mk1916844-debug",
      call: "اتصل",
      whatsapp: "راسلني على واتساب",
      copy: "انسخ الرقم",
      copied: "تم نسخ الرقم ✓",
      visit: "زور GitHub",
      available: "متاح لمشاريع جديدة",
      waMessage: "أهلاً محمد، شفت البورتفوليو وحابب أتكلم معاك عن مشروع."
    },
    footer: {
      tagline: "مطور ويب من مصر — بيبني أنظمة مبيعات وكاشير ومتاجر إلكترونية.",
      rights: "© 2026 محمد كريم. كل الحقوق محفوظة.",
      top: "للأعلى ↑",
      made: "صُنع بحب في مصر"
    },
    toast: { copied: "تم نسخ الرقم ✓" }
  },

  en: {
    meta: {
      title: "Mohamed Karim — Web Developer & POS Systems",
      desc: "Portfolio of Mohamed Karim: a web developer building sales & cashier systems, Windows and PWA apps, and online stores. See the work and get in touch."
    },
    a11y: {
      skip: "Skip to content",
      home: "Mohamed Karim — home",
      langSwitch: "Switch language to Arabic",
      openMenu: "Open menu",
      closeMenu: "Close menu",
      mainNav: "Main navigation",
      menuNav: "Mobile navigation"
    },
    brand: { name: "Mohamed Karim", role: "Web Developer" },
    nav: { work: "Work", services: "Services", about: "About", contact: "Contact", talk: "Let's talk" },
    hero: {
      eyebrow: "Web developer — Egypt",
      greeting: "Hi, I'm",
      words: ["MOHAMED", "KARIM"],
      caption: "A web developer driven by crafting\nfast, reliable sales & cashier systems.",
      scroll: "Scroll to explore",
      available: "Available for new projects",
      photoAlt: "Mohamed Karim — web developer",
      portfolio: "Portfolio 2026"
    },
    ticker: ["Web development", "POS systems", "Cashier systems", "Offline-first", "Windows apps", "PWA", "E-commerce", "React", "TypeScript"],
    work: {
      eyebrow: "01 — Selected work",
      titleHtml: "Work that <span class=\"txt-outline\">speaks.</span>",
      lead: "Three real projects, published on GitHub — from a café cashier, to a Windows sales app, to an online shoe store. Each one built from idea to launch.",
      hint: "Keep scrolling",
      more: "See the code on GitHub",
      source: "Source code",
      live: "Live demo",
      featuresLabel: "What's inside",
      stackLabel: "Stack"
    },
    services: {
      eyebrow: "02 — Services & pricing",
      titleHtml: "From idea <span class=\"txt-outline\">to system.</span>",
      lead: "I turn the way you work into a simple, fast digital system. Here's what I can build with you:",
      includes: "Includes",
      quote: "Custom quote",
      cta: "Request a quote",
      note: "Pricing depends on the scope and requirements of your project — send me your idea and get a clear quote before we start.",
      items: [
        {
          title: "POS & sales systems",
          text: "A complete point-of-sale for your shop: fast selling, stock, receipts, reports and daily closing — and it works offline.",
          includes: ["Sales screen & weights", "Stock & fridge", "Receipts & thermal print", "Reports & daily closing"]
        },
        {
          title: "Windows & PWA apps",
          text: "A Windows desktop build plus an installable web app that opens and works without internet.",
          includes: ["Windows EXE app", "Installable PWA", "Offline mode", "Easy updates"]
        },
        {
          title: "E-commerce & websites",
          text: "A full Arabic online store or a fast, responsive portfolio site — from design to launch.",
          includes: ["Catalogue & cart", "Cash on delivery", "Admin dashboard", "Mobile responsive"]
        }
      ]
    },
    about: {
      eyebrow: "03 — About",
      titleHtml: "A developer who <span class=\"txt-outline\">likes</span> things that work.",
      p1: "I'm Mohamed Karim, a web developer from Egypt. I build sales and cashier systems, Windows apps and online stores — from interface to database to launch.",
      p2: "I enjoy turning everyday problems into simple tools: an easy interface, a reliable system, and an owner who can focus on what matters. What matters most to me: the system works from the first tap to the final closing.",
      stats: [
        { value: "03", label: "projects on GitHub" },
        { value: "01", label: "live store" },
        { value: "03", label: "platforms: Windows · Web · PWA" }
      ],
      stackLabel: "My toolkit",
      stack: ["React", "TypeScript", "JavaScript", "HTML & CSS", "Tailwind CSS", "Vite", "Node.js", "Express", "Electron", "PWA", "Firebase", "Recharts"],
      photoAlt: "Mohamed Karim — web developer"
    },
    contact: {
      eyebrow: "04 — Contact",
      titleHtml: "Got an idea? <span class=\"txt-outline\">Let's build it.</span>",
      lead: "Message me on WhatsApp or give me a call — let's talk about your project, no strings attached.",
      phoneLabel: "Phone / WhatsApp",
      githubLabel: "GitHub",
      githubHandle: "@mk1916844-debug",
      call: "Call",
      whatsapp: "Message on WhatsApp",
      copy: "Copy number",
      copied: "Number copied ✓",
      visit: "Visit GitHub",
      available: "Available for new projects",
      waMessage: "Hi Mohamed, I saw your portfolio and I'd like to talk about a project."
    },
    footer: {
      tagline: "Web developer from Egypt — building sales systems, cashiers and online stores.",
      rights: "© 2026 Mohamed Karim. All rights reserved.",
      top: "Back to top ↑",
      made: "Made with care in Egypt"
    },
    toast: { copied: "Number copied ✓" }
  }
};
